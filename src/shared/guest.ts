export const guestViews = ['welcome', 'family', 'functions'] as const;
export type GuestView = typeof guestViews[number];
export function guestRoute(path: string): {slug: string; view: GuestView} | null {
  const match = path.match(/^\/i\/([a-z0-9-]+)(?:\/(family|functions))?\/?$/);
  return match ? { slug: match[1], view: (match[2] ?? 'welcome') as GuestView } : null;
}
export function viewHref(base:string,view:GuestView){return `${base}#${view==='welcome'?'blessing':view}`;}
export const guestLabels = {
  en: { welcome: 'Welcome', family: 'Family', functions: 'Functions', explore: 'View Schedule', familyTitle: 'Two families. One celebration.', familyNote: 'With the love and blessings of our families', bride: 'The bride', groom: 'The groom', dateNav: 'Wedding days', play: 'Play Music', pause: 'Pause Music', musicError: 'Music could not play. Tap to try again.', empty: 'The celebrations are taking shape. Please check back soon.', skip: 'Skip to invitation', invitation: 'Wedding invitation', navigation: 'Invitation views', mainVenue: 'The wedding venue' },
  hi: { welcome: 'स्वागत', family: 'परिवार', functions: 'समारोह', explore: 'कार्यक्रम देखें', familyTitle: 'दो परिवारों का शुभ मिलन', familyNote: 'परिवारों के स्नेह एवं आशीर्वाद सहित', bride: 'वधू', groom: 'वर', dateNav: 'समारोह की तिथियाँ', play: 'संगीत चलाएँ', pause: 'संगीत रोकें', musicError: 'संगीत नहीं चल सका। फिर से प्रयास करें।', empty: 'समारोह की जानकारी जल्द साझा की जाएगी। कृपया फिर देखें।', skip: 'निमंत्रण पर जाएँ', invitation: 'शुभ विवाह निमंत्रण', navigation: 'निमंत्रण के भाग', mainVenue: 'विवाह स्थल' },
} as const;
export const tracks = [
  { id: 'off', name: 'Music off' },
  { id: 'strings', name: 'Saffron Dawn · gentle plucked strings', src: '/audio/saffron-dawn.wav' },
  { id: 'flute', name: 'Courtyard Air · soft flute & drone', src: '/audio/courtyard-air.wav' },
] as const;
