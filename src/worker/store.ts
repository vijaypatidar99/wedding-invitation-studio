import { type Invitation, type WeddingEvent, readableSlug } from '../shared/model';
export interface Env { DB: D1Database; ASSETS: Fetcher }
export interface Stored { id: string; slug: string; edit_token_hash: string; invitation: Invitation }
const columns = ['brideName','groomName','brideMotherName','brideFatherName','groomMotherName','groomFatherName','weddingDate','venueName','city','mapsUrl','welcomeMessage','language','template','timeZone','musicTrack','paletteId'] as const;
const sqlName = (s: string) => s.replace(/[A-Z]/g, c => '_' + c.toLowerCase());
const values = (v: Invitation) => columns.map(k => (k === 'welcomeMessage' ? v[k].trim() ? v[k] : null : k === 'mapsUrl' ? v[k] || null : v[k]));
type Row = Record<string, string | null>;
export async function load(db: D1Database, slug: string): Promise<Stored | null> {
  const row = await db.prepare('SELECT * FROM invitations WHERE slug = ?').bind(slug).first<Row>();
  if (!row) return null;
  const { results } = await db.prepare('SELECT * FROM events WHERE invitation_id = ? ORDER BY local_date, start_time, sort_order, id').bind(row.id).all<Row & { use_main_venue: number }>();
  const v = Object.fromEntries(columns.map(k => [k, row[sqlName(k)] ?? (k === 'musicTrack' ? 'off' : k === 'paletteId' ? 'default' : '')])) as unknown as Invitation;
  v.events = results.map(e => ({ id: e.id!, kind: e.kind as WeddingEvent['kind'], customName: e.custom_name ?? '', localDate: e.local_date!, startTime: e.start_time!,
    useMainVenue: e.use_main_venue === 1, venueName: e.venue_name ?? '', city: e.city ?? '', mapsUrl: e.maps_url ?? '' }));
  return { id: row.id!, slug: row.slug!, edit_token_hash: row.edit_token_hash!, invitation: v };
}
export async function hashToken(token: string) {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))), b => b.toString(16).padStart(2, '0')).join('');
}
export function newToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export async function authorized(request: Request, stored: Stored) {
  const token = request.headers.get('Authorization')?.match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1];
  if (!token) return false;
  const actual = await hashToken(token);
  // Fixed-length comparison without an early mismatch exit.
  let difference = 0;
  for (let i = 0; i < 64; i++) difference |= actual.charCodeAt(i) ^ stored.edit_token_hash.charCodeAt(i);
  return difference === 0;
}
export function eventInserts(db: D1Database, id: string, events: WeddingEvent[], now: string, existingCreated?: Map<string, string>) {
  return events.map((e, index) => db.prepare(`INSERT INTO events
    (id,invitation_id,kind,custom_name,local_date,start_time,use_main_venue,venue_name,city,maps_url,sort_order,created_at,updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(e.id ?? crypto.randomUUID(), id, e.kind, e.customName || null, e.localDate, e.startTime, e.useMainVenue ? 1 : 0,
      e.venueName || null, e.city || null, e.mapsUrl || null, index, e.id ? existingCreated?.get(e.id) ?? now : now, now));
}
export async function createInvitation(db: D1Database, v: Invitation) {
  const id = crypto.randomUUID(), token = newToken(), hash = await hashToken(token), now = new Date().toISOString();
  const base = readableSlug(v.brideName, v.groomName);
  for (let attempt = 0; attempt < 8; attempt++) {
    const slug = attempt === 0 ? base : `${base}-${Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>b.toString(16).padStart(2,'0')).join('')}`;
    try {
      await db.batch([
        db.prepare(`INSERT INTO invitations (id,slug,edit_token_hash,${columns.map(sqlName).join(',')},created_at,updated_at) VALUES (${Array(columns.length + 5).fill('?').join(',')})`).bind(id, slug, hash, ...values(v), now, now),
        ...eventInserts(db, id, v.events.map(e=>({...e,id:undefined})), now),
      ]);
      return { slug, token };
    } catch (error) {
      if (!String(error).includes('UNIQUE constraint failed: invitations.slug')) throw error;
    }
  }
  throw new Error('Slug retry limit exceeded');
}
export async function updateInvitation(db: D1Database, stored: Stored, v: Invitation) {
  const prior = await db.prepare('SELECT id,created_at FROM events WHERE invitation_id = ?').bind(stored.id).all<{ id: string; created_at: string }>();
  const created = new Map(prior.results.map(e=>[e.id,e.created_at]));
  if (v.events.some(e => e.id && !created.has(e.id))) return false;
  const now = new Date().toISOString();
  await db.batch([
    db.prepare(`UPDATE invitations SET ${columns.map(c=>sqlName(c)+' = ?').join(',')}, updated_at = ? WHERE id = ?`).bind(...values(v), now, stored.id),
    db.prepare('DELETE FROM events WHERE invitation_id = ?').bind(stored.id),
    ...eventInserts(db, stored.id, v.events, now, created),
  ]);
  return true;
}
