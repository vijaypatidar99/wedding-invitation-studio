import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { readFileSync } from 'node:fs';
import { createInvitation, load, updateInvitation, authorized, hashToken } from '../src/worker/store';
import { exampleInvitation } from '../src/shared/model';
let mf: Miniflare, db: D1Database;
beforeAll(async()=>{
  mf=new Miniflare(convertV4MiniflareOptions({ modules:true, script:'export default {fetch(){return new Response("OK")}}', compatibilityDate:'2025-11-25', d1Databases:['DB'] }));
  db=await mf.getD1Database('DB') as unknown as D1Database;
  const original=readFileSync('migrations/0001_invitations_events.sql','utf8').split(';').map(s=>s.trim()).filter(Boolean);
  await db.batch(original.map(s=>db.prepare(s)));
  await db.prepare(`INSERT INTO invitations (id,slug,edit_token_hash,bride_name,groom_name,bride_mother_name,bride_father_name,groom_mother_name,groom_father_name,wedding_date,venue_name,city,language,template,time_zone,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind('legacy-id','legacy-riya-and-aman','0'.repeat(64),'Riya Sharma','Aman Verma','Sunita Sharma','Rajesh Sharma','Meena Verma','Suresh Verma','2026-12-12','Gulmohar Palace','Jaipur','en','royal-marigold','Asia/Kolkata','2026-11-26T00:00:00Z','2026-11-26T00:00:00Z').run();
  const upgrade=(readFileSync('migrations/0002_optional_music.sql','utf8')+readFileSync('migrations/0003_curated_palettes.sql','utf8')).split(';').map(s=>s.trim()).filter(Boolean);
  await db.batch(upgrade.map(s=>db.prepare(s)));
},30000);
afterAll(async()=>{await mf?.dispose();});
describe('real local D1 transactional storage',()=>{
  it('upgrades a pre-redesign invitation without changing its link or design',async()=>{
    const stored=(await load(db,'legacy-riya-and-aman'))!;
    expect(stored.invitation.musicTrack).toBe('off');expect(stored.invitation.template).toBe('royal-marigold');expect(stored.invitation.brideMotherName).toBe('Sunita Sharma');
  });
  it('creates concurrently with unique slugs and only hashed tokens',async()=>{
    const records=await Promise.all(Array.from({length:4},()=>createInvitation(db,exampleInvitation())));
    expect(new Set(records.map(r=>r.slug)).size).toBe(4);
    for(const r of records){const stored=(await load(db,r.slug))!;expect(stored.edit_token_hash).toBe(await hashToken(r.token));expect(stored.edit_token_hash).not.toBe(r.token);expect(stored.invitation.events).toHaveLength(3);}
  });
  it('rolls back creation completely if an event insert fails',async()=>{
    const v=exampleInvitation();v.brideName='RollbackOnly';v.events[1].startTime='99:99';
    await expect(createInvitation(db,v)).rejects.toThrow();
    expect(await load(db,'rollbackonly-and-aman')).toBeNull();
  });
  it('requires the correct invitation token',async()=>{
    const a=await createInvitation(db,exampleInvitation()),b=await createInvitation(db,exampleInvitation());
    const stored=(await load(db,a.slug))!;
    expect(await authorized(new Request('http://localhost'),stored)).toBe(false);
    expect(await authorized(new Request('http://localhost',{headers:{Authorization:`Bearer ${b.token}`}}),stored)).toBe(false);
    expect(await authorized(new Request('http://localhost',{headers:{Authorization:`Bearer ${a.token}`}}),stored)).toBe(true);
  });
  it('keeps slug and event ID on edit, persists removal, and rejects foreign event IDs',async()=>{
    const a=await createInvitation(db,exampleInvitation()),b=await createInvitation(db,exampleInvitation());
    const stored=(await load(db,a.slug))!,other=(await load(db,b.slug))!;
    const eventId=stored.invitation.events[1].id;
    stored.invitation.brideName='Changed name';stored.invitation.events[1].localDate='2026-12-12';stored.invitation.events[1].startTime='17:00';stored.invitation.events.shift();
    expect(await updateInvitation(db,stored,stored.invitation)).toBe(true);
    const updated=(await load(db,a.slug))!;expect(updated.slug).toBe(a.slug);expect(updated.invitation.events).toHaveLength(2);expect(updated.invitation.events[0].id).toBe(eventId);
    updated.invitation.events[0].id=other.invitation.events[0].id;
    expect(await updateInvitation(db,updated,updated.invitation)).toBe(false);
    expect((await load(db,a.slug))!.invitation.events[0].id).toBe(eventId);
  });
  it('rolls back the invitation and event deletion when an insert fails',async()=>{
    const a=await createInvitation(db,exampleInvitation());const stored=(await load(db,a.slug))!;
    const changed=structuredClone(stored.invitation);changed.city='Must roll back';changed.events[1].startTime='99:99';
    await expect(updateInvitation(db,stored,changed)).rejects.toThrow();
    const reloaded=(await load(db,a.slug))!;expect(reloaded.invitation.city).toBe('Jaipur');expect(reloaded.invitation.events).toHaveLength(3);
  });
  it('creates a fallback slug and enforces foreign keys',async()=>{
    const v=exampleInvitation();v.brideName='रिया';v.groomName='अमन';const a=await createInvitation(db,v);expect(a.slug.startsWith('wedding')).toBe(true);
    await expect(db.prepare('UPDATE events SET invitation_id = ? WHERE id = ?').bind('missing',(await load(db,a.slug))!.invitation.events[0].id).run()).rejects.toThrow();
  });
});
