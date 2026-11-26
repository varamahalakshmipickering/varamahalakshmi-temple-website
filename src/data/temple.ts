// Single source of truth for all temple information.
// Edit this file to update details across the whole website.

export const temple = {
  name: 'Sri Varamahalakshmi Temple',
  shortName: 'Sri Mahalakshmi Temple',
  altNames: ['Sri Mahalakshmi Temple - Canada', 'Sri Varamahalakshmi Peetam'],
  tagline: 'Sri Mahalakshmi Temple · Canada',
  invocation: 'ॐ श्री महालक्ष्म्यै नमः',
  address: {
    street: '955 Brock Rd, Unit 1C',
    city: 'Pickering',
    region: 'ON',
    postalCode: 'L1W 2X9',
    country: 'CA',
  },
  phone: '+1 (416) 879-0966',
  phoneE164: '+14168790966',
  whatsapp: 'https://wa.me/14168790966',
  email: 'shridwar.ca@gmail.com',
  rating: { value: 4.8, count: 12, source: 'Google' },
  timeZone: 'America/Toronto',
  // Fill these in when available; empty values are hidden on the site.
  social: {
    facebook: '',
    instagram: '',
    youtube: '',
  },
};

export const fullAddress = `${temple.address.street}, ${temple.address.city}, ${temple.address.region} ${temple.address.postalCode}`;
export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${temple.name}, ${fullAddress}`)}`;
export const mapsEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(fullAddress)}&z=15&output=embed`;

// Opening hours. day: 0 = Sunday … 6 = Saturday. Times are 24h, Toronto time.
export type Slot = [string, string];
export const hours: { day: number; name: string; slots: Slot[] }[] = [
  { day: 1, name: 'Monday', slots: [['09:00', '13:00'], ['17:00', '20:00']] },
  { day: 2, name: 'Tuesday', slots: [['07:00', '13:00']] },
  { day: 3, name: 'Wednesday', slots: [['09:00', '13:00'], ['17:00', '20:00']] },
  { day: 4, name: 'Thursday', slots: [['09:00', '13:00'], ['17:00', '20:00']] },
  { day: 5, name: 'Friday', slots: [['07:00', '12:00'], ['17:00', '20:00']] },
  { day: 6, name: 'Saturday', slots: [['09:00', '13:00'], ['17:00', '20:00']] },
  { day: 0, name: 'Sunday', slots: [['09:00', '13:00'], ['17:00', '20:00']] },
];

export const hoursNote = 'Hours may change on festival days. Please call or WhatsApp to confirm.';

export function fmtTime(t: string) {
  const [h, m] = t.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export const services = [
  {
    title: 'Daily Rituals',
    icon: '🪔',
    text: 'Daily abhishekam, alankaram, archana and aarti to Sri Mahalakshmi during temple hours.',
  },
  {
    title: 'Nitya Seva',
    icon: '🌺',
    text: 'Take part in the temple’s daily worship by sponsoring or offering seva on a regular basis.',
  },
  {
    title: 'Special Poojas',
    icon: '🙏',
    text: 'Poojas for birthdays, anniversaries, griha pravesam, new beginnings and other occasions. Contact the temple to arrange.',
  },
  {
    title: 'Seva Sponsorships',
    icon: '🌼',
    text: 'Sponsor a pooja, festival or annadanam in the name of your family. Contact the temple for details.',
  },
  {
    title: 'Prasadam',
    icon: '🍚',
    text: 'Prasadam is shared with devotees after poojas and on festival days.',
  },
];

// Festivals & events. Set `date` (YYYY-MM-DD) when the temple confirms it;
// events without a date show the season and "Date to be announced".
export const events: { title: string; date?: string; season: string; text: string }[] = [
  {
    title: 'Friday Lakshmi Pooja',
    season: 'Every Friday',
    text: 'Fridays are special to Sri Mahalakshmi. The temple opens early at 7:00 AM.',
  },
  {
    title: 'Varamahalakshmi Vratham',
    season: 'Shravana month (July / August)',
    text: 'The temple’s main festival, with Vratham pooja, kalasha sthapana and special alankaram.',
  },
  {
    title: 'Navaratri',
    season: 'September / October',
    text: 'Nine nights of worship of the Divine Mother, with daily alankarams and cultural programs.',
  },
  {
    title: 'Deepavali & Lakshmi Pooja',
    season: 'October / November',
    text: 'Festival of lights with Lakshmi Pooja for prosperity and well-being.',
  },
  {
    title: 'Ugadi / New Year',
    season: 'March / April',
    text: 'New Year celebrations with special pooja and panchanga sravanam.',
  },
];

// Donation methods. Leave etransferEmail empty to hide that option.
export const donation = {
  etransferEmail: '', // TODO: confirm the temple's Interac e-Transfer email
  note: 'Donations support daily worship, festivals, prasadam and the upkeep of the temple.',
};


// Homepage announcement banner. Set `text` to '' to hide it.
export const announcement = {
  text: 'Every Friday: Special Lakshmi Pooja, temple opens at 7:00 AM',
  link: '/events/',
  linkLabel: 'See festivals',
};
