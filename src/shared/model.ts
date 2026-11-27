import { z } from 'zod';
import { allowedPalette } from './palettes';

export const templates = [
  { id: 'royal-marigold', name: 'Royal Marigold', note: 'Saffron, vermilion & celebration' },
  { id: 'floral-pastel', name: 'Floral Pastel', note: 'Blush botanicals & open space' },
  { id: 'classic-ivory', name: 'Classic Ivory', note: 'Fine lines & timeless stationery' },
  { id: 'palace-arch', name: 'Palace Arch', note: 'Burgundy & regal architecture' },
  { id: 'garden-courtyard', name: 'Garden Courtyard', note: 'Sage leaves & a garden programme' },
  { id: 'midnight-sangeet', name: 'Midnight Sangeet', note: 'Indigo, gold & an evening to remember' },
  { id: 'heritage-block-print', name: 'Heritage Block Print', note: 'Terracotta & textile traditions' },
  { id: 'lotus-sandstone', name: 'Lotus & Sandstone', note: 'Muted rose & sculpted simplicity' },
  { id: 'monsoon-blue', name: 'Monsoon Blue', note: 'Indigo patterns & intimate details' },
  { id: 'modern-editorial', name: 'Modern Editorial', note: 'Bold type & understated elegance' },
] as const;
export type TemplateId = typeof templates[number]['id'];
export const nameFields = [
  ['brideName', 'Bride'], ['groomName', 'Groom'],
  ['brideMotherName', "Bride’s mother"], ['brideFatherName', "Bride’s father"],
  ['groomMotherName', "Groom’s mother"], ['groomFatherName', "Groom’s father"],
] as const;
export const kinds = ['haldi', 'mehndi', 'sangeet', 'wedding', 'reception', 'custom'] as const;
const requiredText = (max: number) => z.string().max(max, `Use at most ${max} characters.`).refine(v => v.trim().length > 0, 'This field is required.');
export function validDate(v: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || v < '1900-01-01' || v > '2200-12-31') return false;
  const d = new Date(v + 'T00:00:00Z');
  return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0, 10) === v;
}
export function supportedMapsUrl(v: string) {
  try {
    const u = new URL(v);
    if (u.protocol !== 'https:' || u.username || u.password || u.port) return false;
    return (['google.com', 'www.google.com', 'maps.google.com'].includes(u.hostname) && (u.pathname === '/maps' || u.pathname.startsWith('/maps/')))
      || (u.hostname === 'maps.app.goo.gl' && u.pathname.length > 1);
  } catch { return false; }
}
const maps = z.string().max(2048).refine(v => v === '' || supportedMapsUrl(v), 'Enter a supported HTTPS Google Maps link.');
const date = z.string().refine(validDate, 'Enter a valid date between 1900 and 2200.');
export const eventSchema = z.object({
  id: z.uuid().optional(), kind: z.enum(kinds), customName: z.string().max(120),
  localDate: date, startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter a valid start time.'),
  useMainVenue: z.boolean(), venueName: z.string().max(200), city: z.string().max(120), mapsUrl: maps,
}).superRefine((e, ctx) => {
  for (const field of e.useMainVenue ? [] : ['venueName', 'city'] as const) {
    if (!e[field].trim()) ctx.addIssue({ code: 'custom', path: [field], message: 'This field is required.' });
  }
  if (e.kind === 'custom' && !e.customName.trim()) ctx.addIssue({ code: 'custom', path: ['customName'], message: 'Name your function.' });
});
export const invitationSchema = z.object({
  brideName: requiredText(120), groomName: requiredText(120), brideMotherName: requiredText(120), brideFatherName: requiredText(120),
  groomMotherName: requiredText(120), groomFatherName: requiredText(120),
  weddingDate: date, venueName: requiredText(200), city: requiredText(120), mapsUrl: maps,
  welcomeMessage: z.string().max(2000), language: z.enum(['en', 'hi']),
  template: z.enum(templates.map(t => t.id) as [TemplateId, ...TemplateId[]]),
  paletteId: z.string().max(60).default('default'),
  musicTrack: z.enum(['off', 'strings', 'flute']).default('off'),
  timeZone: z.literal('Asia/Kolkata'), events: z.array(eventSchema).max(50, 'Use at most 50 functions.'),
}).superRefine((v, ctx) => {
  if (!allowedPalette(v.template,v.paletteId)) ctx.addIssue({code:'custom',path:['paletteId'],message:'Choose a colour palette for the selected design.'});
  const ids = v.events.flatMap(e => e.id ? [e.id] : []);
  if (new Set(ids).size !== ids.length) ctx.addIssue({ code: 'custom', path: ['events'], message: 'Duplicate event IDs are not allowed.' });
});
export type Invitation = z.infer<typeof invitationSchema>;
export type WeddingEvent = Invitation['events'][number];
export function blankInvitation(): Invitation {
  return { brideName: '', groomName: '', brideMotherName: '', brideFatherName: '', groomMotherName: '', groomFatherName: '',
    weddingDate: '', venueName: '', city: '', mapsUrl: '', welcomeMessage: '', language: 'en', template: 'royal-marigold', musicTrack: 'off', paletteId: 'default', timeZone: 'Asia/Kolkata', events: [] };
}
export function exampleInvitation(): Invitation {
  return { ...blankInvitation(), brideName: 'Riya Sharma', groomName: 'Aman Verma', brideMotherName: 'Sunita Sharma', brideFatherName: 'Rajesh Sharma',
    groomMotherName: 'Meena Verma', groomFatherName: 'Suresh Verma', weddingDate: '2026-12-12', venueName: 'Gulmohar Palace', city: 'Jaipur',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Gulmohar+Palace+Jaipur',
    events: [
      { kind: 'haldi', customName: '', localDate: '2026-12-11', startTime: '10:00', useMainVenue: false, venueName: 'Suraj Courtyard', city: 'Jaipur', mapsUrl: '' },
      { kind: 'sangeet', customName: '', localDate: '2026-12-11', startTime: '18:00', useMainVenue: true, venueName: '', city: '', mapsUrl: '' },
      { kind: 'wedding', customName: '', localDate: '2026-12-12', startTime: '19:00', useMainVenue: true, venueName: '', city: '', mapsUrl: '' },
    ] };
}
export const translations = {
  en: { welcome: 'Welcome to our wedding', defaultWelcome: 'Together with our families, we warmly invite you to celebrate our wedding.',
    brideParents: 'Bride’s parents', groomParents: 'Groom’s parents', schedule: 'Wedding celebrations', directions: 'Get Directions', timezone: 'All times: Asia/Kolkata',
    haldi: 'Haldi', mehndi: 'Mehndi', sangeet: 'Sangeet', wedding: 'Wedding', reception: 'Reception', custom: 'Custom function', closing: 'We look forward to celebrating with you.' },
  hi: { welcome: 'हमारे शुभ विवाह में आपका स्वागत है', defaultWelcome: 'हम अपने परिवारों के साथ आपको अपने शुभ विवाह समारोह में सादर आमंत्रित करते हैं।',
    brideParents: 'वधू के माता-पिता', groomParents: 'वर के माता-पिता', schedule: 'विवाह समारोह', directions: 'दिशा-निर्देश देखें', timezone: 'सभी समय: एशिया/कोलकाता',
    haldi: 'हल्दी', mehndi: 'मेहंदी', sangeet: 'संगीत', wedding: 'विवाह', reception: 'स्वागत समारोह', custom: 'अन्य समारोह', closing: 'आपकी उपस्थिति से हमारी खुशियाँ पूर्ण होंगी।' },
} as const;
export function welcome(v: Invitation) { return v.welcomeMessage.trim() ? v.welcomeMessage : translations[v.language].defaultWelcome; }
export function formatDate(value: string, language: Invitation['language']) {
  if (!validDate(value)) return language === 'hi' ? 'विवाह की तिथि' : 'Your wedding date';
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(value + 'T12:00:00+05:30'));
}
export function formatTime(value: string, language: Invitation['language']) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return '—';
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date(`2026-01-01T${value}:00+05:30`));
}
export function eventName(e: WeddingEvent, language: Invitation['language']) { return e.kind === 'custom' ? e.customName : translations[language][e.kind]; }
export function groupedEvents(events: WeddingEvent[]) {
  const days = new Map<string, WeddingEvent[]>();
  events.map((e, i) => ({ e, i })).sort((a, b) => a.e.localDate.localeCompare(b.e.localDate) || a.e.startTime.localeCompare(b.e.startTime) || a.i - b.i).forEach(({ e }) => {
    days.set(e.localDate, [...(days.get(e.localDate) ?? []), e]);
  });
  return [...days.entries()];
}
export function resolveVenue(v: Invitation, e: WeddingEvent) { return e.useMainVenue ? v : e; }
export function readableSlug(bride: string, groom: string) {
  const clean = (v: string) => v.trim().split(/\s+/)[0].normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 35);
  const a = clean(bride), b = clean(groom);
  return a && b ? `${a}-and-${b}` : 'wedding';
}
