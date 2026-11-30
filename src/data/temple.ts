// Temple information used across the website.
// Day-to-day content (hours, festivals, banner, services, contact details) lives in
// src/data/site/*.json, which the committee edits at /admin/ (Decap CMS).
// Fixed facts (name, address, time zone) stay here.
import contact from './site/contact.json';
import hoursFile from './site/hours.json';
import festivalsFile from './site/festivals.json';
import servicesFile from './site/services.json';
import announcementFile from './site/announcement.json';

const digits = contact.phoneE164.replace(/\D/g, '');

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
  phone: contact.phone,
  phoneE164: contact.phoneE164,
  whatsapp: `https://wa.me/${digits}`,
  email: contact.email,
  timeZone: 'America/Toronto',
  // WhatsApp channel invite link for festival updates (empty: a WhatsApp message asking to join).
  updatesLink: contact.updatesLink,
  // Parking directions (empty: the question is hidden in the visitor guide).
  parking: contact.parking,
  // Empty values are hidden on the site.
  social: {
    facebook: contact.facebook,
    instagram: contact.instagram,
    youtube: contact.youtube,
  },
};

export const fullAddress = `${temple.address.street}, ${temple.address.city}, ${temple.address.region} ${temple.address.postalCode}`;
export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${temple.name}, ${fullAddress}`)}`;
export const mapsEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(fullAddress)}&z=15&output=embed`;

// Opening hours. day: 0 = Sunday … 6 = Saturday. Times are 24h, Toronto time.
export type Slot = [string, string];
const DAY_NUM: Record<string, number> = { Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6 };
export const hours: { day: number; name: string; slots: Slot[] }[] = hoursFile.days.map((d) => ({
  day: DAY_NUM[d.name],
  name: d.name,
  slots: (d.slots ?? []).map((x) => [x.open, x.close] as Slot),
}));

export const hoursNote = hoursFile.note;

export function fmtTime(t: string) {
  const [h, m] = t.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export const services: { title: string; text: string }[] = servicesFile.services;

// Festivals & events. A festival with a date (YYYY-MM-DD) gets the countdown and calendar buttons;
// without one it shows its season and "Date to be announced".
export const events: { title: string; date?: string; season: string; text: string }[] = festivalsFile.festivals.map((f) => ({
  title: f.title,
  season: f.season,
  text: f.text,
  ...(f.date ? { date: String(f.date).slice(0, 10) } : {}),
}));

// Donation methods. An empty e-Transfer email hides that option.
export const donation = {
  etransferEmail: contact.etransferEmail,
  note: 'Every offering, large or small, sustains Amma’s daily worship, her festivals, prasadam and the care of her home.',
};

// Homepage announcement banner. Empty text hides it.
export const announcement: { text: string; link: string; linkLabel: string } = announcementFile;

// WhatsApp link for festival updates: the temple's channel if set, otherwise a message asking to join.
export const updatesHref = temple.updatesLink ||
  `${temple.whatsapp}?text=${encodeURIComponent('Namaste, please add me to the temple’s festival and pooja updates.')}`;

// Who built the website (footer). url: a website, mailto: or WhatsApp link; empty shows the name without a link.
export const credit = { label: 'Website by', name: 'VBION Software Solutions', url: 'https://vbion.ca/' };

// Sacred verses shown on the site. Devanagari, transliteration and a plain-English meaning.
export const verses = {
  ashtakam: {
    source: 'Sri Mahalakshmi Ashtakam, verse 1',
    lines: ['नमस्तेऽस्तु महामाये श्रीपीठे सुरपूजिते ।', 'शङ्खचक्रगदाहस्ते महालक्ष्मि नमोऽस्तु ते ॥'],
    roman: ['Namaste’stu Mahāmāye Śrīpīṭhe Surapūjite,', 'Śaṅkha-chakra-gadā-haste Mahālakṣmi namo’stu te.'],
    meaning: 'Salutations to you, O Mahamaya, seated on the Sri Peetham and worshipped by the gods. You who hold the conch, the discus and the mace, O Mahalakshmi, salutations to you.',
  },
  yaDevi: {
    source: 'Devi Mahatmyam',
    lines: ['या देवी सर्वभूतेषु लक्ष्मीरूपेण संस्थिता ।', 'नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥'],
    roman: ['Yā devī sarvabhūteṣu Lakṣmī-rūpeṇa saṁsthitā,', 'namastasyai namastasyai namastasyai namo namaḥ.'],
    meaning: 'To the Goddess who dwells in all beings as Lakshmi, salutations to her, salutations to her, salutations again and again.',
  },
};

// "Your first darshan" guide. Keep answers to what the temple has confirmed.
export const firstVisit: { q: string; a: string }[] = [
  { q: 'When is the best time to come?', a: 'Any time the temple is open. Fridays are especially sacred to Sri Mahalakshmi, and the temple opens early, at 7:00 AM, for the Friday Lakshmi Pooja. Evenings are a peaceful time for darshan.' },
  { q: 'What should I wear?', a: 'Modest, traditional attire is appreciated. Come as you are; Amma welcomes every devotee.' },
  { q: 'What about footwear?', a: 'Please remove your footwear before entering the shrine.' },
  { q: 'Can I bring an offering?', a: 'Flowers, fruits and coconuts are traditional offerings to the Divine Mother. You are just as welcome to come with nothing but devotion.' },
  ...(temple.parking ? [{ q: 'Where do I park?', a: temple.parking }] : []),
  { q: 'Can I take photos?', a: 'Please ask the priest before taking photos inside the sanctum.' },
  { q: 'Are children welcome?', a: 'Yes. Families and children of all ages are welcome to receive Amma’s blessings.' },
  { q: 'How do I arrange a pooja?', a: 'Send a booking request online, or call or WhatsApp the temple. The temple will confirm the date, the time and the details with you.' },
];

// Choices on the pooja and seva booking form.
export const poojaOptions = [
  'Archana',
  'Abhishekam',
  'Special pooja for an occasion',
  'Nitya seva',
  'Seva sponsorship',
  'Annadanam / prasadam sponsorship',
  'Vratham pooja',
  'Griha pravesam / home pooja',
  'Other (please describe below)',
];

export const nakshatras = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];
