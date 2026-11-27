// Panchangam (Hindu almanac) for the temple's location, worked out at build time from the true
// positions of the Sun and Moon (Drik Ganita) with the Lahiri ayanamsa.
// Day = sunrise to sunrise. Tithi, nakshatra, yoga and karana are those running at sunrise,
// with the time each one ends. All times are Toronto time.
import * as A from 'astronomy-engine';

const TZ = 'America/Toronto';
export const PLACE = 'Pickering, Toronto (GTA), Canada';
// Years that have a Panchangam page. Add a year here to publish it.
export const PANCHANG_YEARS = [2025, 2026, 2027, 2028, 2029, 2030];
const observer = new A.Observer(43.8384, -79.0868, 100); // Pickering, ON

export const TITHI = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'];
export const NAKSHATRA = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
export const YOGA = ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyan', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'];
export const RASI = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'];
export const MASA = ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwija', 'Kartika', 'Margashira', 'Pushya', 'Magha', 'Phalguna'];
export const VARA = ['Ravivara', 'Somavara', 'Mangalavara', 'Budhavara', 'Guruvara', 'Shukravara', 'Shanivara'];
const KARANA_MOVING = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti'];
// The 60-year cycle; Prabhava began at Ugadi 1987.
const SAMVATSARA = ['Prabhava', 'Vibhava', 'Shukla', 'Pramoda', 'Prajapati', 'Angirasa', 'Shrimukha', 'Bhava', 'Yuva', 'Dhatu', 'Ishvara', 'Bahudhanya', 'Pramathi', 'Vikrama', 'Vrisha', 'Chitrabhanu', 'Svabhanu', 'Tarana', 'Parthiva', 'Vyaya', 'Sarvajit', 'Sarvadhari', 'Virodhi', 'Vikriti', 'Khara', 'Nandana', 'Vijaya', 'Jaya', 'Manmatha', 'Durmukhi', 'Hevilambi', 'Vilambi', 'Vikari', 'Sharvari', 'Plava', 'Shubhakrit', 'Shobhakrit', 'Krodhi', 'Vishvavasu', 'Parabhava', 'Plavanga', 'Kilaka', 'Saumya', 'Sadharana', 'Virodhikrit', 'Paridhavi', 'Pramadi', 'Ananda', 'Rakshasa', 'Nala', 'Pingala', 'Kalayukti', 'Siddharthi', 'Raudri', 'Durmati', 'Dundubhi', 'Rudhirodgari', 'Raktakshi', 'Krodhana', 'Akshaya'];

const DAY = 864e5;
const norm = (x: number) => ((x % 360) + 360) % 360;
const ayanamsa = (t: Date) => 23.85709 + ((t.getTime() - Date.UTC(2000, 0, 1, 12)) / (365.25 * DAY)) * (50.2791 / 3600);
const sunTrop = (t: Date) => A.SunPosition(t).elon;
const moonTrop = (t: Date) => A.EclipticGeoMoon(t).lon;
const sidSun = (t: Date) => norm(sunTrop(t) - ayanamsa(t));
const sidMoon = (t: Date) => norm(moonTrop(t) - ayanamsa(t));

const angle = {
  tithi: (t: Date) => norm(moonTrop(t) - sunTrop(t)), // 12° each
  karana: (t: Date) => norm(moonTrop(t) - sunTrop(t)), // 6° each
  nakshatra: (t: Date) => sidMoon(t), // 13°20′ each
  yoga: (t: Date) => norm(sidSun(t) + sidMoon(t)), // 13°20′ each
};
const SPAN = { tithi: 12, karana: 6, nakshatra: 360 / 27, yoga: 360 / 27 };
type Limb = keyof typeof angle;

const indexAt = (limb: Limb, t: Date) => Math.floor(angle[limb](t) / SPAN[limb] + 1e-9);

// When does the limb running at time t end? (First time after t its angle reaches the next boundary.)
function endOf(limb: Limb, t: Date): Date {
  const boundary = (indexAt(limb, t) + 1) * SPAN[limb];
  const f = (at: A.AstroTime) => ((angle[limb](at.date) - boundary + 540) % 360) - 180;
  const hit = A.Search(f, A.MakeTime(t), A.MakeTime(new Date(t.getTime() + 1.7 * DAY)), { dt_tolerance_seconds: 20 });
  if (!hit) throw new Error(`No end found for ${limb} after ${t.toISOString()}`);
  return hit.date;
}

export const tithiName = (i: number) => (i === 14 ? 'Purnima' : i === 29 ? 'Amavasya' : TITHI[i % 15]);
const pakshaOf = (i: number) => (i < 15 ? 'Shukla' : 'Krishna');
const karanaName = (k: number) => (k === 0 ? 'Kimstughna' : k >= 57 ? ['Shakuni', 'Chatushpada', 'Naga'][k - 57] : KARANA_MOVING[(k - 1) % 7]);
const limbName: Record<Limb, (i: number) => string> = {
  tithi: (i) => `${pakshaOf(i)} ${tithiName(i)}`,
  karana: karanaName,
  nakshatra: (i) => NAKSHATRA[i],
  yoga: (i) => YOGA[i],
};

const timeFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit', hour12: true });
const dateFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const wdFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short' });
const hm = (t: Date) => timeFmt.format(t);
const localDate = (t: Date) => dateFmt.format(t);
// "3:42 PM", or "Sat 2:10 AM" when it ends after the calendar day.
const until = (t: Date, day: string) => (localDate(t) === day ? hm(t) : `${wdFmt.format(t)} ${hm(t)}`);

export type Span = { name: string; until: string; next: string };
export type PanchangDay = {
  date: string; // YYYY-MM-DD
  weekday: number;
  vara: string;
  samvatsara: string;
  masa: string; // lunar month (amanta)
  paksha: 'Shukla' | 'Krishna';
  tithiNo: number; // 0-29 at sunrise
  sunrise: string;
  sunset: string;
  moonrise: string | null;
  tithi: Span;
  nakshatra: Span;
  yoga: Span;
  karana: Span;
  moonRasi: string;
  sunRasi: string;
  rahu: string;
  yamagandam: string;
  gulika: string;
  abhijit: string | null;
  festivals: { name: string; kind: 'major' | 'ekadashi' | 'purnima' | 'amavasya' | 'vrat' | 'sankranti' | 'friday' }[];
};

function span(limb: Limb, sunrise: Date, nextSunrise: Date, day: string): Span {
  const end = endOf(limb, sunrise);
  const next = end < nextSunrise ? limbName[limb](indexAt(limb, new Date(end.getTime() + 60e3))) : '';
  return { name: limbName[limb](indexAt(limb, sunrise)), until: end < nextSunrise ? until(end, day) : 'full day', next };
}

// Day segments (sunrise to sunset in 8 parts). Which part, by weekday Sun..Sat.
const RAHU = [8, 2, 7, 5, 6, 4, 3];
const YAMA = [5, 4, 3, 2, 1, 7, 6];
const GULIKA = [7, 6, 5, 4, 3, 2, 1];
const part = (rise: Date, set: Date, n: number) => {
  const p = (set.getTime() - rise.getTime()) / 8;
  return `${hm(new Date(rise.getTime() + (n - 1) * p))} – ${hm(new Date(rise.getTime() + n * p))}`;
};

const sunriseOn = (y: number, m: number, d: number) => A.SearchRiseSet(A.Body.Sun, observer, +1, A.MakeTime(new Date(Date.UTC(y, m, d, 5))), 1)!.date;

// Each year is worked out once per build and shared by the pages that use it.
const cache = new Map<number, PanchangDay[]>();
export function panchangYear(year: number): PanchangDay[] {
  if (!cache.has(year)) cache.set(year, computeYear(year));
  return cache.get(year)!;
}

function computeYear(year: number): PanchangDay[] {
  // New moons around the year give the lunar months (named by the Sun's sign at the new moon;
  // a month whose next new moon falls in the same sign is Adhika, the extra month).
  const moons: { t: Date; rasi: number }[] = [];
  let probe = A.MakeTime(new Date(Date.UTC(year - 1, 10, 1)));
  while (moons.length < 16) {
    const nm = A.SearchMoonPhase(0, probe, 40)!;
    moons.push({ t: nm.date, rasi: Math.floor(sidSun(nm.date) / 30) });
    probe = nm.AddDays(5);
  }
  const months = moons.map((m, i) => ({
    start: m.t,
    name: MASA[(m.rasi + 1) % 12],
    adhika: i + 1 < moons.length && moons[i + 1].rasi === m.rasi,
  }));
  // The year begins with Chaitra, or with Adhika Chaitra in a year that has one.
  const chaitra = months.find((m) => m.name === 'Chaitra' && m.start.getUTCFullYear() === year)!;

  const days: PanchangDay[] = [];
  for (let t = Date.UTC(year, 0, 1); t < Date.UTC(year + 1, 0, 1); t += DAY) {
    const dt = new Date(t);
    const [y, mo, d] = [dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()];
    const date = dt.toISOString().slice(0, 10);
    const weekday = dt.getUTCDay();
    const rise = sunriseOn(y, mo, d);
    const set = A.SearchRiseSet(A.Body.Sun, observer, -1, A.MakeTime(rise), 1)!.date;
    const nextRise = sunriseOn(y, mo, d + 1);
    const mr = A.SearchRiseSet(A.Body.Moon, observer, +1, A.MakeTime(new Date(Date.UTC(y, mo, d, 5))), 1)?.date;
    const moonrise = mr && localDate(mr) === date ? mr : null;
    const month = [...months].reverse().find((m) => m.start <= rise)!;
    const tithiNo = indexAt('tithi', rise);
    const dayLen = set.getTime() - rise.getTime();

    days.push({
      date,
      weekday,
      vara: VARA[weekday],
      samvatsara: SAMVATSARA[(year - 1987 - (rise < chaitra.start ? 1 : 0) + 60) % 60],
      masa: (month.adhika ? 'Adhika ' : '') + month.name,
      paksha: pakshaOf(tithiNo) as 'Shukla' | 'Krishna',
      tithiNo,
      sunrise: hm(rise),
      sunset: hm(set),
      moonrise: moonrise ? hm(moonrise) : null,
      tithi: span('tithi', rise, nextRise, date),
      nakshatra: span('nakshatra', rise, nextRise, date),
      yoga: span('yoga', rise, nextRise, date),
      karana: span('karana', rise, nextRise, date),
      moonRasi: RASI[Math.floor(sidMoon(rise) / 30)],
      sunRasi: RASI[Math.floor(sidSun(rise) / 30)],
      rahu: part(rise, set, RAHU[weekday]),
      yamagandam: part(rise, set, YAMA[weekday]),
      gulika: part(rise, set, GULIKA[weekday]),
      // Abhijit muhurta: the eighth of fifteen parts of the day. Traditionally not observed on Wednesdays.
      abhijit: weekday === 3 ? null : `${hm(new Date(rise.getTime() + (dayLen * 7) / 15))} – ${hm(new Date(rise.getTime() + (dayLen * 8) / 15))}`,
      festivals: [],
    });
    // Tithi at sunset and at moonrise, for observances kept in the evening or at moonrise.
    (days.at(-1) as any)._set = indexAt('tithi', set);
    (days.at(-1) as any)._moon = moonrise ? indexAt('tithi', moonrise) : -1;
    (days.at(-1) as any)._sunSid = sidSun(rise);
    (days.at(-1) as any)._month = month;
    const tEnd = endOf('tithi', rise);
    (days.at(-1) as any)._next = tEnd < nextRise ? indexAt('tithi', new Date(tEnd.getTime() + 60e3)) : -1;
  }
  addFestivals(days);
  for (const d of days) for (const k of ['_set', '_moon', '_sunSid', '_month', '_next']) delete (d as any)[k];
  return days;
}

// newYear: kept in the first Chaitra of the year, which is Adhika Chaitra when there is one.
type Rule = { name: string; masa: string; tithi: number; at?: 'sunrise' | 'sunset'; newYear?: boolean };
// Festival rules (amanta lunar month, tithi 1-30). The observance falls on the day of that month on
// which the tithi is running at sunrise (or at sunset, for evening observances). A tithi that begins
// and ends between two sunrises (kshaya) is kept on the day it runs.
const RULES: Rule[] = [
  { name: 'Ugadi · Telugu & Kannada New Year', masa: 'Chaitra', tithi: 1, newYear: true },
  { name: 'Sri Rama Navami', masa: 'Chaitra', tithi: 9 },
  { name: 'Hanuman Jayanti (Chaitra Purnima)', masa: 'Chaitra', tithi: 15 },
  { name: 'Akshaya Tritiya', masa: 'Vaishakha', tithi: 3 },
  { name: 'Guru Purnima', masa: 'Ashadha', tithi: 15 },
  { name: 'Naga Panchami', masa: 'Shravana', tithi: 5 },
  { name: 'Raksha Bandhan · Shravana Purnima', masa: 'Shravana', tithi: 15 },
  { name: 'Sri Krishna Janmashtami', masa: 'Shravana', tithi: 23 },
  { name: 'Vinayaka Chaturthi', masa: 'Bhadrapada', tithi: 4 },
  { name: 'Navaratri begins', masa: 'Ashwija', tithi: 1 },
  { name: 'Durgashtami', masa: 'Ashwija', tithi: 8 },
  { name: 'Maha Navami', masa: 'Ashwija', tithi: 9 },
  { name: 'Vijayadashami · Dasara', masa: 'Ashwija', tithi: 10 },
  { name: 'Dhanteras · Dhana Trayodashi', masa: 'Ashwija', tithi: 28, at: 'sunset' },
  { name: 'Naraka Chaturdashi', masa: 'Ashwija', tithi: 29 },
  { name: 'Deepavali · Lakshmi Pooja', masa: 'Ashwija', tithi: 30, at: 'sunset' },
  { name: 'Karthika Purnima', masa: 'Kartika', tithi: 15 },
  { name: 'Vasant Panchami', masa: 'Magha', tithi: 5 },
  { name: 'Ratha Saptami', masa: 'Magha', tithi: 7 },
  { name: 'Maha Shivaratri', masa: 'Magha', tithi: 29, at: 'sunset' },
  { name: 'Holika Dahan · Phalguna Purnima', masa: 'Phalguna', tithi: 15, at: 'sunset' },
];

function addFestivals(days: PanchangDay[]) {
  const tAt = (d: PanchangDay, at: Rule['at']) => (at === 'sunset' ? (d as any)._set : d.tithiNo) + 1;
  // Major festivals.
  for (const r of RULES) {
    const byMonth = new Map<Date, PanchangDay[]>();
    for (const d of days) {
      if (d.masa !== r.masa && !(r.newYear && d.masa === `Adhika ${r.masa}`)) continue;
      const k = (d as any)._month.start;
      if (!byMonth.has(k)) byMonth.set(k, []);
      byMonth.get(k)!.push(d);
    }
    for (const list of r.newYear ? [...byMonth.values()].slice(0, 1) : byMonth.values()) {
      const hit =
        list.find((d) => tAt(d, r.at) === r.tithi) ??
        list.find((d) => (d as any)._next + 1 === r.tithi) ??
        list.find((d) => tAt(d, r.at) > r.tithi && tAt(d, r.at) < r.tithi + 3);
      if (!hit) continue;
      hit.festivals.push({ name: r.name, kind: 'major' });
      if (r.name.startsWith('Holika')) days[days.indexOf(hit) + 1]?.festivals.push({ name: 'Holi · Festival of colours', kind: 'major' });
    }
  }
  // Sri Varalakshmi Vratham: the Friday before Shravana Purnima, in the bright fortnight.
  days.forEach((d, i) => {
    if (d.weekday === 5 && d.masa === 'Shravana' && d.paksha === 'Shukla' && d.tithiNo < 15 && !days.slice(i + 1, i + 8).some((x) => x.weekday === 5 && x.masa === 'Shravana' && x.tithiNo < 15)) {
      d.festivals.unshift({ name: 'Sri Varalakshmi Vratham', kind: 'major' });
    }
  });
  // Vaikuntha Ekadashi: the bright-fortnight Ekadashi while the Sun is in Dhanu.
  for (const d of days) if (d.tithiNo === 10 && Math.floor((d as any)._sunSid / 30) === 8) d.festivals.push({ name: 'Vaikuntha Ekadashi', kind: 'major' });

  // Sankranti: the day the Sun enters a new sign.
  days.forEach((d, i) => {
    const next = days[i + 1];
    if (!next) return;
    const a = Math.floor((d as any)._sunSid / 30), b = Math.floor((next as any)._sunSid / 30);
    if (a !== b) {
      const label = b === 9 ? 'Makara Sankranti · Pongal' : b === 0 ? 'Mesha Sankranti · Tamil New Year · Vishu' : `${RASI[b]} Sankranti`;
      next.festivals.push({ name: label, kind: b === 9 || b === 0 ? 'major' : 'sankranti' });
    }
  });

  // Recurring observances, each once per occurrence (the first day it is running).
  days.forEach((d, i) => {
    const prev = days[i - 1];
    const first = (cond: (x: PanchangDay) => boolean) => cond(d) && !(prev && cond(prev));
    if (first((x) => x.tithiNo === 10 || x.tithiNo === 25)) d.festivals.push({ name: 'Ekadashi', kind: 'ekadashi' });
    if (first((x) => x.tithiNo === 14)) d.festivals.push({ name: 'Purnima · Full moon', kind: 'purnima' });
    if (first((x) => x.tithiNo === 29)) d.festivals.push({ name: 'Amavasya · New moon', kind: 'amavasya' });
    if (first((x) => (x as any)._moon === 18)) d.festivals.push({ name: 'Sankashti Chaturthi', kind: 'vrat' });
    if (first((x) => (x as any)._set === 12 || (x as any)._set === 27)) d.festivals.push({ name: 'Pradosham', kind: 'vrat' });
    if (d.weekday === 5) d.festivals.push({ name: 'Shukravara Lakshmi Pooja at the temple', kind: 'friday' });
  });
  // Drop a recurring label when a major festival already names the same day (e.g. Purnima festivals).
  for (const d of days) {
    const major = d.festivals.filter((f) => f.kind === 'major').map((f) => f.name).join(' ');
    d.festivals = d.festivals.filter((f) => !(f.kind === 'purnima' && /Purnima/.test(major)) && !(f.kind === 'amavasya' && /Deepavali/.test(major)) && !(f.kind === 'ekadashi' && /Ekadashi/.test(major)));
  }
}
