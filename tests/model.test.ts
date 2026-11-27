import { describe, expect, it } from 'vitest';
import { invitationSchema, exampleInvitation, nameFields, templates, supportedMapsUrl, validDate, groupedEvents, readableSlug, welcome, eventName, resolveVenue } from '../src/shared/model';

describe('authoritative shared validation',()=>{
  it('accepts the complete example and every design',()=>{
    for (const template of templates) expect(invitationSchema.safeParse({...exampleInvitation(),template:template.id}).success).toBe(true);
  });
  it.each(nameFields)('requires %s',key=>{
    for (const bad of ['', '  ', '\t\n']) expect(invitationSchema.safeParse({...exampleInvitation(),[key]:bad}).success).toBe(false);
  });
  it('preserves meaningful user text in both scripts',()=>{
    const v={...exampleInvitation(),brideName:'  रिया शर्मा  ',groomName:'Aman & <Verma>'};
    expect(invitationSchema.parse(v).brideName).toBe('  रिया शर्मा  ');
  });
  it('rejects impossible dates, times, enums, oversized data and malformed IDs',()=>{
    expect(validDate('2026-02-29')).toBe(false);expect(validDate('2028-02-29')).toBe(true);
    for(const patch of [{weddingDate:'2026-04-31'},{language:'fr'},{template:'unknown'},{timeZone:'UTC'},{brideName:'a'.repeat(121)}]) expect(invitationSchema.safeParse({...exampleInvitation(),...patch}).success).toBe(false);
    for(const patch of [{localDate:'2026-02-30'},{startTime:'24:00'},{startTime:'12:60'},{id:'not-a-uuid'},{kind:'other'},{kind:'custom',customName:'  '},{useMainVenue:false,venueName:'  '}]) {
      const v=exampleInvitation();v.events=[{...v.events[0],...patch} as typeof v.events[number]];expect(invitationSchema.safeParse(v).success).toBe(false);
    }
  });
  it('requires both venue and city for separate functions; permits empty schedule',()=>{
    const v=exampleInvitation();v.events[0].city='';expect(invitationSchema.safeParse(v).success).toBe(false);
    v.events=[];expect(invitationSchema.safeParse(v).success).toBe(true);
  });
  it('rejects duplicate event IDs',()=>{
    const v=exampleInvitation();v.events[0].id=crypto.randomUUID();v.events[1].id=v.events[0].id;
    expect(invitationSchema.safeParse(v).success).toBe(false);
  });
});

describe('Maps safety',()=>{
  it.each(['https://www.google.com/maps/search/?api=1&query=Jaipur','https://google.com/maps','https://maps.google.com/maps/place/Jaipur','https://maps.app.goo.gl/example'])('accepts %s',v=>expect(supportedMapsUrl(v)).toBe(true));
  it.each(['javascript:alert(1)','https://google.com.evil.test/maps','https://evil.test/maps','http://www.google.com/maps','https://www.google.com/search','https://user:pass@google.com/maps','https://maps.app.goo.gl/','https://goo.gl/maps/example','https://google.com:444/maps'])('rejects %s',v=>expect(supportedMapsUrl(v)).toBe(false));
});

describe('schedule, language, venue and slugs',()=>{
  it('groups local dates then start times and retains entered order for ties',()=>{
    const v=exampleInvitation();v.events=[v.events[2],v.events[1],v.events[0],{...v.events[0],kind:'mehndi'}];
    const groups=groupedEvents(v.events);
    expect(groups.map(g=>g[0])).toEqual(['2026-12-11','2026-12-12']);
    expect(groups[0][1].map(e=>e.kind)).toEqual(['haldi','mehndi','sangeet']);
  });
  it('localizes defaults and preset names, while preserving custom text',()=>{
    const v=exampleInvitation();v.language='hi';
    expect(welcome(v)).toContain('सादर आमंत्रित');expect(eventName(v.events[2],'hi')).toBe('विवाह');
    v.welcomeMessage='Our own words';expect(welcome(v)).toBe('Our own words');
    expect(eventName({...v.events[0],kind:'custom',customName:'Family lunch'},'hi')).toBe('Family lunch');
  });
  it('resolves the latest main venue without overwriting separate venues',()=>{
    const v=exampleInvitation();v.venueName='Updated venue';
    expect(resolveVenue(v,v.events[1]).venueName).toBe('Updated venue');expect(resolveVenue(v,v.events[0]).venueName).toBe('Suraj Courtyard');
  });
  it('uses readable first names and falls back safely',()=>{
    expect(readableSlug('Riya Sharma','Aman Verma')).toBe('riya-and-aman');
    expect(readableSlug('रिया','अमन')).toBe('wedding');expect(readableSlug('***','!!!')).toBe('wedding');
  });
});
