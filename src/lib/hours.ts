// Views of the temple's hours, used at build time and by the small home-page script.
// Every value comes from `hours` and `events` in src/data/temple.ts; nothing here is a fact of its own.
import { hours, events, fmtTime, type Slot } from '../data/temple';

export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Monday first, the way the week is drawn. */
export const WEEK = [1, 2, 3, 4, 5, 6, 0];

const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const slotText = (s: Slot) => `${fmtTime(s[0])} – ${fmtTime(s[1])}`;
export const slotsOf = (day: number): Slot[] => hours.find((h) => h.day === day)?.slots ?? [];
export const dayText = (day: number) => slotsOf(day).map(slotText).join(' · ');

/** Morning and evening sittings for the arches; a missing sitting is `null` ("Closed"). */
export function sittings(day: number) {
  const s = slotsOf(day);
  return {
    morning: s.find((x) => mins(x[0]) < 12 * 60) ?? null,
    evening: s.find((x) => mins(x[0]) >= 12 * 60) ?? null,
  };
}

/** A weekly event ("Every Friday") gives its day a tag: "Friday Lakshmi Pooja" -> "Lakshmi Pooja". */
export const weekly = events
  .map((e) => {
    const m = e.season.match(/^Every (\w+day)$/);
    const day = m ? DAYS.indexOf(m[1]) : -1;
    return day < 0 ? null : { day, event: e, tag: e.title.replace(new RegExp(`^${DAYS[day]}\\s+`), '') };
  })
  .filter((x): x is NonNullable<typeof x> => !!x);
export const tagFor = (day: number) => weekly.find((w) => w.day === day)?.tag ?? '';

export const openEveryDay = WEEK.every((d) => slotsOf(d).length > 0);

/** Days whose first sitting starts earlier than the usual opening time. */
export function earlyDays() {
  const firsts = WEEK.map((d) => slotsOf(d)[0]?.[0]).filter(Boolean) as string[];
  const count = new Map<string, number>();
  firsts.forEach((t) => count.set(t, (count.get(t) ?? 0) + 1));
  const usual = [...count.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!usual) return null;
  const days = WEEK.filter((d) => slotsOf(d)[0] && mins(slotsOf(d)[0][0]) < mins(usual));
  if (!days.length) return null;
  const times = new Set(days.map((d) => slotsOf(d)[0][0]));
  const names = days.map((d) => `${DAYS[d]}s`);
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
  return times.size === 1 ? `${list} open early, at ${fmtTime(days.map((d) => slotsOf(d)[0][0])[0])}.` : `${list} open early.`;
}

/** Days with the same hours grouped, Monday first, for the footer. */
export function groupedHours() {
  const groups: { days: number[]; text: string }[] = [];
  WEEK.forEach((d) => {
    const text = dayText(d) || 'Closed';
    const g = groups.find((x) => x.text === text);
    g ? g.days.push(d) : groups.push({ days: [d], text });
  });
  return groups.map((g) => ({ label: g.days.length === 1 ? DAYS[g.days[0]] : g.days.map((d) => DAYS[d].slice(0, 3)).join(', '), text: g.text }));
}

/** The temple's own clock, in its timezone, never the visitor's. */
export function templeNow(timeZone: string, at = new Date()) {
  const p: Record<string, string> = {};
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(at)
    .forEach((x) => (p[x.type] = x.value));
  const date = new Date(Date.UTC(+p.year, +p.month - 1, +p.day));
  return { date, dow: date.getUTCDay(), minutes: (+p.hour % 24) * 60 + +p.minute };
}

/** Open or closed now, with "until" or "opens at". */
export function status(dow: number, minutes: number) {
  const today = slotsOf(dow);
  const all = today.map(slotText).join(' · ');
  const cur = today.find((s) => minutes >= mins(s[0]) && minutes < mins(s[1]));
  if (cur) return { open: true, k: 'Open now', v: `Open until ${fmtTime(cur[1])}`, s: `Today: ${all}` };
  const next = today.find((s) => minutes < mins(s[0]));
  if (next) return { open: false, k: 'Closed right now', v: `Opens today at ${fmtTime(next[0])}`, s: `Today: ${all}` };
  for (let i = 1; i <= 7; i++) {
    const d = (dow + i) % 7;
    const s = slotsOf(d);
    if (s.length) {
      const when = i === 1 ? 'tomorrow' : DAYS[d];
      return { open: false, k: 'Closed for today', v: `Opens ${when} at ${fmtTime(s[0][0])}`, s: `${DAYS[d]}: ${dayText(d)}` };
    }
  }
  return { open: false, k: 'Temple hours', v: 'Please call the temple', s: '' };
}
