// "Today's special": a short devotional line on why the day is sacred, from its Panchangam.
// Used by the homepage card at build time and again in the browser.

type Fest = { name: string; kind: string };
type Day = {
  date: string; weekday: number; vara: string; sunset: string; nightMoonrise: string | null; tithiNo: number; masa: string; rahu: string;
  tithi: { name: string }; nakshatra: { name: string }; festivals: Fest[];
};

// Major festivals, matched by name.
const FESTIVAL: [RegExp, string][] = [
  [/^Ugadi/, 'The Telugu and Kannada New Year. Begin the year with an oil bath, Ugadi pachadi and the hearing of the new year’s Panchangam.'],
  [/^Sri Rama Navami/, 'The birth of Lord Sri Rama. Devotees chant Rama nama and offer panakam and vada pappu.'],
  [/^Hanuman Jayanti/, 'The birth of Sri Hanuman, the greatest devotee of Lord Rama. A day for the Hanuman Chalisa.'],
  [/^Akshaya Tritiya/, 'A day whose blessings never diminish. Prayers, charity and new beginnings made today are said to grow without end.'],
  [/^Guru Purnima/, 'A day to honour our gurus and teachers, and Sri Veda Vyasa.'],
  [/^Naga Panchami/, 'Prayers to the Naga devatas for the protection and well-being of the family.'],
  [/^Raksha Bandhan/, 'Sisters tie the rakhi of love and protection. Also the day of Upakarma, the renewal of the sacred thread.'],
  [/^Sri Varalakshmi Vratham/, 'The most sacred day of our temple. Women worship Sri Varalakshmi, the Mother who grants every boon, for the well-being of the family.'],
  [/^Sri Krishna Janmashtami/, 'The birth of Lord Sri Krishna at midnight. Devotees fast and sing his glories.'],
  [/^Vinayaka Chaturthi/, 'The birth of Lord Ganesha. Worship him first, with modakas and fresh leaves and flowers.'],
  [/^Navaratri begins/, 'Nine nights of worship of the Divine Mother as Durga, Lakshmi and Saraswati begin today.'],
  [/^Durgashtami/, 'Worship of Sri Durga, the Mother who destroys all evil.'],
  [/^Maha Navami/, 'Ayudha Pooja: books, tools and instruments are honoured with prayers.'],
  [/^Vijayadashami/, 'The victory of good over evil. An auspicious day to begin learning.'],
  [/^Dhanteras/, 'Sri Mahalakshmi and Lord Dhanvantari are worshipped, and lamps are lit at dusk.'],
  [/^Naraka Chaturdashi/, 'Lord Krishna’s victory over Narakasura. An early oil bath and lamps welcome the light.'],
  [/^Deepavali/, 'The Festival of Lights. In the evening Sri Mahalakshmi is welcomed into every home with lamps and Lakshmi Pooja.'],
  [/^Karthika Purnima/, 'The holiest full moon of Kartika. Lamps are lit in temples and homes.'],
  [/^Vasant Panchami/, 'Sri Saraswati Pooja: blessings for learning, music and the arts.'],
  [/^Ratha Saptami/, 'The birthday of Surya Bhagavan. Prayers to the Sun for health and strength.'],
  [/^Maha Shivaratri/, 'The great night of Lord Shiva. Devotees fast, keep vigil and offer abhishekam through the night.'],
  [/^Holika Dahan/, 'The bonfire of Holika: the victory of Prahlada’s devotion over pride.'],
  [/^Holi/, 'The festival of colours and the joy of spring.'],
  [/^Makara Sankranti/, 'The Sun begins its northward journey. A harvest festival of gratitude, with Pongal, sesame and jaggery.'],
  [/^Tamil New Year/, 'Puthandu, the Tamil solar New Year. Families begin the day with prayers and an auspicious first sight.'],
  [/^Vaikuntha Ekadashi/, 'The gates of Vaikuntha open. The holiest Ekadashi of the year, devoted to Lord Vishnu.'],
];

const OBSERVANCE: Record<string, (d: Day, f: Fest) => string> = {
  ekadashi: () => 'Ekadashi is dear to Lord Vishnu. Devotees fast or eat simply and chant his names.',
  purnima: () => 'The full moon: an auspicious day for Satyanarayana Pooja and prayers to the Divine Mother.',
  amavasya: () => 'The new moon: a day to offer prayers in remembrance of our ancestors.',
  vrat: (d, f) =>
    /Sankashti/.test(f.name)
      ? `Sacred to Lord Ganesha, the remover of obstacles. Devotees fast until moonrise${d.nightMoonrise ? ` (${d.nightMoonrise})` : ''}.`
      : `Sacred to Lord Shiva. The twilight hour around sunset (${d.sunset}) is especially holy.`,
  sankranti: (_d, f) => `The Sun enters ${f.name.replace(' Sankranti', '')} today, beginning a new solar month.`,
  friday: () => 'Friday is Sri Mahalakshmi’s own day. The temple opens at 7:00 AM for the Friday Lakshmi Pooja.',
};

// On a day with no observance, the day of the week.
const WEEKDAY = [
  'The day of Surya Bhagavan. Offer prayers to the Sun for health and clarity.',
  'Monday is dear to Lord Shiva: a good day for Shiva abhishekam.',
  'A day for prayers to Sri Hanuman, Lord Subrahmanya and Devi Durga.',
  'A good day to worship Lord Ganesha and to begin learning.',
  'A day to seek the blessings of the Guru and Lord Vishnu.',
  'Friday is Sri Mahalakshmi’s own day. The temple opens at 7:00 AM for the Friday Lakshmi Pooja.',
  'A day for Lord Venkateswara and Sri Hanuman.',
];

const shortName = (f: Fest) => (f.kind === 'friday' ? 'Friday Lakshmi Pooja' : f.name.split(' · ')[0]);
const ORDER = ['major', 'ekadashi', 'purnima', 'amavasya', 'vrat', 'sankranti'];

export function todaySpecial(d: Day): { title: string; text: string } {
  const sorted = [...d.festivals].filter((f) => f.kind !== 'friday').sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  const friday = d.festivals.find((f) => f.kind === 'friday');
  const picked = [...sorted.slice(0, friday ? 1 : 2), ...(friday ? [friday] : [])];
  if (!picked.length) return { title: `${d.vara} · ${d.tithi.name}`, text: WEEKDAY[d.weekday] };
  const meaning = (f: Fest) => (f.kind === 'major' ? FESTIVAL.find(([re]) => re.test(f.name))?.[1] : OBSERVANCE[f.kind]?.(d, f)) ?? '';
  return { title: picked.map(shortName).join(' · '), text: picked.map(meaning).filter(Boolean).join(' ') };
}

// Moon phase icon (SVG path on a radius-7 disc) for the tithi running at sunrise.
export function moonPath(tithiNo: number): string {
  const r = 7;
  const a = ((tithiNo + 0.5) * 12 * Math.PI) / 180;
  const rx = (Math.abs(Math.cos(a)) * r).toFixed(2);
  const waxing = tithiNo < 15;
  const sweep = waxing ? (Math.cos(a) > 0 ? 0 : 1) : Math.cos(a) < 0 ? 0 : 1;
  return `M0 ${-r}A${r} ${r} 0 0 ${waxing ? 1 : 0} 0 ${r}A${rx} ${r} 0 0 ${sweep} 0 ${-r}Z`;
}

// The homepage tile: the day's festival (or tithi), then the tithi and nakshatra, then Rahu kalam.
// Fridays are left to the Friday Lakshmi Pooja tile beside it.
export function panchangTile(d: Day) {
  const f = d.festivals.filter((x) => x.kind !== 'friday').sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))[0];
  return {
    title: f ? shortName(f) : d.tithi.name,
    line: f ? `${d.tithi.name} · ${d.nakshatra.name}` : `${d.nakshatra.name} nakshatra · ${d.masa} masa`,
    rahu: `Rahu kalam ${d.rahu}`,
    moon: moonPath(d.tithiNo),
  };
}

// The next major festival after the given date, from a list of days (this year, then next).
export function nextFestival(days: { date: string; festivals: Fest[] }[], after: string) {
  for (const d of days) {
    if (d.date <= after) continue;
    const f = d.festivals.find((x) => x.kind === 'major');
    if (f) {
      const n = Math.round((Date.parse(d.date) - Date.parse(after)) / 864e5);
      return { name: f.name.split(' · ')[0], date: d.date, when: n === 1 ? 'tomorrow' : `in ${n} days` };
    }
  }
  return null;
}
