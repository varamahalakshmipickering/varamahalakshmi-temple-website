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
  nightMoonrise: string | null; // the moonrise of this day's evening and night, which may be after midnight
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
  let probe = A.MakeTime(new Date(Date.UTC(year - 1, 9, 1)));
  while (moons.length < 18) {
    const nm = A.SearchMoonPhase(0, probe, 40)!;
    moons.push({ t: nm.date, rasi: Math.floor(sidSun(nm.date) / 30) });
    probe = nm.AddDays(5);
  }
  const months: Month[] = moons.map((m, i) => ({
    start: m.t,
    name: MASA[(m.rasi + 1) % 12],
    adhika: i + 1 < moons.length && moons[i + 1].rasi === m.rasi,
  }));
  const monthAt = (t: Date) => [...months].reverse().find((m) => m.start <= t)!;

  // Work with a margin on both sides of the year, so rules that compare neighbouring days hold at its ends.
  const slots: Slot[] = [];
  for (let t = Date.UTC(year - 1, 11, 10); t < Date.UTC(year + 1, 0, 20); t += DAY) {
    const dt = new Date(t);
    const [y, mo, d] = [dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()];
    const date = dt.toISOString().slice(0, 10);
    const rise = sunriseOn(y, mo, d);
    const set = A.SearchRiseSet(A.Body.Sun, observer, -1, A.MakeTime(rise), 1)!.date;
    const nextRise = sunriseOn(y, mo, d + 1);
    // Moonrise between this midday and the next (the moonrise of this day's evening and night).
    const eveMoon = A.SearchRiseSet(A.Body.Moon, observer, +1, A.MakeTime(new Date((rise.getTime() + set.getTime()) / 2)), 1)?.date;
    slots.push({ date, weekday: dt.getUTCDay(), rise, set, nextRise, eveMoon, festivals: [] });
  }

  // Every tithi in that stretch, with its exact start and end.
  const tithis: Tithi[] = [];
  let at = slots[0].rise;
  while (at < slots.at(-1)!.set) {
    const inside = new Date(at.getTime() + 60e3);
    const end = endOf('tithi', inside);
    const m = monthAt(new Date((at.getTime() + end.getTime()) / 2));
    tithis.push({ no: indexAt('tithi', inside) + 1, start: at, end, masa: m.name, adhika: m.adhika });
    at = end;
  }
  tithis.shift(); // the first one's start is cut off by the window

  const ugadi = addFestivals(slots, tithis, year);

  return slots
    .filter((s) => s.date.startsWith(`${year}-`))
    .map((s) => {
      const { rise, set, nextRise, date, weekday } = s;
      const month = monthAt(rise);
      const tithiNo = indexAt('tithi', rise);
      const dayLen = set.getTime() - rise.getTime();
      const mr = A.SearchRiseSet(A.Body.Moon, observer, +1, A.MakeTime(localMidnight(date)), 1)?.date;
      return {
        date,
        weekday,
        vara: VARA[weekday],
        samvatsara: SAMVATSARA[(year - 1987 - (date < ugadi ? 1 : 0) + 60) % 60],
        masa: (month.adhika ? 'Adhika ' : '') + month.name,
        paksha: pakshaOf(tithiNo) as 'Shukla' | 'Krishna',
        tithiNo,
        sunrise: hm(rise),
        sunset: hm(set),
        moonrise: mr && localDate(mr) === date ? hm(mr) : null,
        nightMoonrise: s.eveMoon ? until(s.eveMoon, date) : null,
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
        festivals: s.festivals,
      };
    });
}

type Month = { start: Date; name: string; adhika: boolean };
type Tithi = { no: number; start: Date; end: Date; masa: string; adhika: boolean }; // no: 1-30
type Slot = { date: string; weekday: number; rise: Date; set: Date; nextRise: Date; eveMoon?: Date; festivals: PanchangDay['festivals'] };

// 12:00 AM Toronto time at the start of a date (UTC-4 in summer, UTC-5 in winter).
function localMidnight(date: string): Date {
  const summer = new Date(`${date}T04:00:00Z`);
  return localDate(summer) === date ? summer : new Date(`${date}T05:00:00Z`);
}

// The part of the day in which each observance must find its tithi. The daytime is divided into five
// parts (pratah, sangava, madhyahna, aparahna, sayahna) and the night into fifteen muhurtas.
type Window = 'sunrise' | 'dawn' | 'forenoon' | 'midday' | 'afternoon' | 'sunset' | 'dusk' | 'midnight' | 'moonrise';
function windowOf(s: Slot, w: Window): [number, number] {
  const [r, e, n] = [s.rise.getTime(), s.set.getTime(), s.nextRise.getTime()];
  const day = e - r, night = n - e;
  const moon = s.eveMoon?.getTime() ?? NaN;
  switch (w) {
    case 'sunrise': return [r, r + 1];
    case 'dawn': return [r - (night * 2) / 15, r]; // arunodaya, the last two muhurtas of the night before
    case 'forenoon': return [r, r + day / 2];
    case 'midday': return [r + (day * 2) / 5, r + (day * 3) / 5];
    case 'afternoon': return [r + (day * 3) / 5, r + (day * 4) / 5];
    case 'sunset': return [e, e + 1];
    case 'dusk': return [e, e + night / 5]; // pradosha
    case 'midnight': return [e + (night * 7) / 15, e + (night * 8) / 15]; // nishita
    case 'moonrise': return [moon, moon + 1];
  }
}

// The day on which a tithi is observed: the one whose window it covers most. A tithi that covers the
// window equally on two days takes the first (or the second, where tradition says so); one that
// covers it on neither day is kept on the day it begins (or the next). So no tithi is ever lost.
type Pick = { tie?: 'first' | 'second'; none?: 'first' | 'second'; any?: boolean }; // any: the first day it covers at all
function dayFor(slots: Slot[], t: Tithi, w: Window, { tie = 'first', none = 'first', any = false }: Pick = {}): Slot | undefined {
  const near = slots.filter((s) => s.nextRise > t.start && s.rise.getTime() - DAY < t.end.getTime());
  let best: Slot | undefined, most = 0;
  for (const s of near) {
    const [a, b] = windowOf(s, w);
    const cover = Math.max(0, Math.min(b, t.end.getTime()) - Math.max(a, t.start.getTime())) / (b - a);
    if (any && cover > 0) return s;
    if (cover > most + 1e-6 || (tie === 'second' && cover > 0 && Math.abs(cover - most) <= 1e-6)) [best, most] = [s, cover];
  }
  if (best) return best;
  const i = slots.findIndex((s) => s.rise <= t.start && t.start < s.nextRise);
  return i < 0 ? undefined : slots[none === 'second' ? i + 1 : i];
}

type Rule = { name: string; masa: string; tithi: number; at: Window; early?: boolean } & Pick;
// Festivals by lunar month (amanta, never the extra month) and tithi (1-30), each with the time of day
// at which tradition looks for the tithi. early: at least three muhurtas (2 h 24 min) must remain after
// sunrise, otherwise the day before is kept.
const RULES: Rule[] = [
  { name: 'Ugadi · Telugu & Kannada New Year', masa: 'Chaitra', tithi: 1, at: 'sunrise' },
  { name: 'Sri Rama Navami', masa: 'Chaitra', tithi: 9, at: 'midday' },
  { name: 'Hanuman Jayanti (Chaitra Purnima)', masa: 'Chaitra', tithi: 15, at: 'sunrise' },
  { name: 'Akshaya Tritiya', masa: 'Vaishakha', tithi: 3, at: 'forenoon' },
  { name: 'Guru Purnima', masa: 'Ashadha', tithi: 15, at: 'sunrise' },
  { name: 'Naga Panchami', masa: 'Shravana', tithi: 5, at: 'sunrise', early: true },
  { name: 'Raksha Bandhan', masa: 'Shravana', tithi: 15, at: 'afternoon', none: 'second' },
  { name: 'Sri Krishna Janmashtami', masa: 'Shravana', tithi: 23, at: 'midnight' },
  { name: 'Vinayaka Chaturthi', masa: 'Bhadrapada', tithi: 4, at: 'midday' },
  { name: 'Navaratri begins', masa: 'Ashwija', tithi: 1, at: 'sunrise' },
  { name: 'Durgashtami', masa: 'Ashwija', tithi: 8, at: 'sunrise' },
  { name: 'Maha Navami', masa: 'Ashwija', tithi: 9, at: 'sunset' },
  { name: 'Vijayadashami · Dasara', masa: 'Ashwija', tithi: 10, at: 'afternoon' },
  { name: 'Dhanteras · Dhana Trayodashi', masa: 'Ashwija', tithi: 28, at: 'dusk' },
  { name: 'Naraka Chaturdashi', masa: 'Ashwija', tithi: 29, at: 'dawn', none: 'second' },
  { name: 'Deepavali · Lakshmi Pooja', masa: 'Ashwija', tithi: 30, at: 'dusk' },
  { name: 'Karthika Purnima', masa: 'Kartika', tithi: 15, at: 'sunrise' },
  { name: 'Vasant Panchami', masa: 'Magha', tithi: 5, at: 'forenoon', any: true },
  { name: 'Ratha Saptami', masa: 'Magha', tithi: 7, at: 'sunrise' },
  { name: 'Maha Shivaratri', masa: 'Magha', tithi: 29, at: 'midnight' },
  { name: 'Holika Dahan', masa: 'Phalguna', tithi: 15, at: 'dusk' },
];

// Adds every observance to its day and returns the date of Ugadi.
function addFestivals(slots: Slot[], tithis: Tithi[], year: number): string {
  const before = (s: Slot) => slots[slots.indexOf(s) - 1];
  const after = (s: Slot) => slots[slots.indexOf(s) + 1];
  const add = (s: Slot | undefined, name: string, kind: PanchangDay['festivals'][number]['kind']) => s?.festivals.push({ name, kind });
  const runsAt = (t: Tithi, when: Date) => t.start <= when && when < t.end;
  let ugadi = '';

  for (const r of RULES) {
    for (const t of tithis) {
      if (t.no !== r.tithi || t.masa !== r.masa || t.adhika) continue;
      let s = dayFor(slots, t, r.at, r);
      if (!s) continue;
      if (r.early && runsAt(t, s.rise) && t.end.getTime() - s.rise.getTime() < 144 * 60e3) s = before(s) ?? s;
      // Vijayadashami moves to the next day when Dashami is still there at sunrise and the star Shravana joins it.
      if (r.name.startsWith('Vijayadashami')) {
        const n = after(s);
        const star = (x: Slot) => windowOf(x, 'afternoon').every((ms) => indexAt('nakshatra', new Date(ms)) === 21);
        if (n && runsAt(t, n.rise) && star(n) && !star(s)) s = n;
      }
      // Janmashtami moves to the next day when Ashtami is still there at sunrise and the star Rohini joins it only then.
      if (r.name.includes('Janmashtami')) {
        const n = after(s);
        const rohini = (a: Date, b: Date) => [0, 0.25, 0.5, 0.75, 1].some((k) => indexAt('nakshatra', new Date(a.getTime() + k * (b.getTime() - a.getTime()))) === 3);
        const [m1, m2] = windowOf(s, 'midnight').map((ms) => new Date(ms));
        if (n && runsAt(t, n.rise) && rohini(n.rise, t.end) && !rohini(m1, m2)) s = n;
      }
      add(s, r.name, 'major');
      if (r.name.startsWith('Holika')) add(after(s), 'Holi · Festival of colours', 'major');
      if (r.name.startsWith('Ugadi') && s.date.startsWith(`${year}-`)) ugadi = s.date;
      // Sri Varalakshmi Vratham: the last Friday on or before Shravana Purnima.
      if (r.name.startsWith('Raksha')) {
        let f: Slot | undefined = dayFor(slots, t, 'sunrise');
        while (f && f.weekday !== 5) f = before(f);
        if (f) f.festivals.unshift({ name: 'Sri Varalakshmi Vratham', kind: 'major' });
      }
    }
  }

  // Observances that come round every fortnight or month, the extra month included.
  for (const t of tithis) {
    if (t.no === 11 || t.no === 26) {
      let s = dayFor(slots, t, 'sunrise', { tie: 'second' });
      // The fast is broken in Dwadashi: when Dwadashi is gone by the next sunrise (or within minutes of it),
      // the fast is a day earlier.
      const next = tithis[tithis.indexOf(t) + 1];
      if (s && next && runsAt(t, s.rise) && next.end.getTime() < s.nextRise.getTime() + 5 * 60e3) s = before(s);
      const vaikuntha = t.no === 11 && s && Math.floor(sidSun(s.rise) / 30) === 8;
      add(s, vaikuntha ? 'Vaikuntha Ekadashi' : 'Ekadashi', vaikuntha ? 'major' : 'ekadashi');
    }
    if (t.no === 15) add(dayFor(slots, t, 'sunrise'), 'Purnima · Full moon', 'purnima');
    if (t.no === 30) add(dayFor(slots, t, 'sunrise'), 'Amavasya · New moon', 'amavasya');
    if (t.no === 19) add(dayFor(slots, t, 'moonrise', { none: 'second' }), 'Sankashti Chaturthi', 'vrat');
    if (t.no === 13 || t.no === 28) add(dayFor(slots, t, 'dusk', { tie: 'second', none: 'second' }), 'Pradosham', 'vrat');
  }

  // Sankranti: the day the Sun enters a new sign. Days are counted from the middle of one night to the middle of the next.
  const mid = (s: Slot) => new Date((s.set.getTime() + s.nextRise.getTime()) / 2);
  slots.forEach((s, i) => {
    if (!i) return;
    const a = Math.floor(sidSun(mid(slots[i - 1])) / 30), b = Math.floor(sidSun(mid(s)) / 30);
    if (a === b) return;
    // After sunset, Pongal and the Tamil New Year are kept on the next day.
    const kept = Math.floor(sidSun(s.set) / 30) === b ? s : slots[i + 1];
    if (b === 9) add(kept, 'Makara Sankranti · Pongal', 'major');
    else add(s, `${RASI[b]} Sankranti`, 'sankranti');
    if (b === 0) add(kept, 'Tamil New Year · Puthandu', 'major');
  });

  for (const s of slots) {
    if (s.weekday === 5) add(s, 'Shukravara Lakshmi Pooja at the temple', 'friday');
    // Drop a recurring label when a major festival already names it on the same day.
    const major = s.festivals.filter((f) => f.kind === 'major').map((f) => f.name).join(' ');
    s.festivals = s.festivals.filter((f) => !(f.kind === 'purnima' && /Purnima/.test(major)) && !(f.kind === 'amavasya' && /Deepavali/.test(major)));
  }
  return ugadi;
}
