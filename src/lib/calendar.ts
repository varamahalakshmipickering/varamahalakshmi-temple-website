// Calendar entries for festivals: .ics files (Apple, Outlook, Android) and Google Calendar links.
// A festival with a date becomes an all-day event; "Every Friday"-style festivals become a weekly
// event at that day's first opening time. Festivals without either are not offered.
import { temple, events, hours, fullAddress } from '../data/temple';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const RRULE_DAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const SITE = 'https://varamahalakshmi.netlify.app';

export const slugify = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export type CalEvent = {
  slug: string;
  title: string;
  text: string;
  kind: 'day' | 'weekly';
  date?: string; // YYYY-MM-DD for 'day'
  weekday?: number; // 0-6 for 'weekly'
  start?: string; // HH:MM for 'weekly'
  end?: string;
};

export const calendarEvents: CalEvent[] = events.flatMap((e): CalEvent[] => {
  const base = { slug: slugify(e.title), title: e.title, text: e.text };
  if (e.date) return [{ ...base, kind: 'day', date: e.date }];
  const m = /^Every (\w+)/i.exec(e.season);
  const weekday = m ? DAYS.findIndex((d) => d.toLowerCase() === m[1].toLowerCase()) : -1;
  const slot = hours.find((h) => h.day === weekday)?.slots[0];
  if (weekday >= 0 && slot) return [{ ...base, kind: 'weekly', weekday, start: slot[0], end: slot[1] }];
  return [];
});

const compact = (d: string) => d.replace(/-/g, '');
const hhmm = (t: string) => t.replace(':', '') + '00';
const nextDay = (iso: string) => {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};
// The next date (from today) that falls on the given weekday.
const nextWeekday = (weekday: number) => {
  const d = new Date();
  d.setUTCHours(12, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + ((weekday - d.getUTCDay() + 7) % 7));
  return d.toISOString().slice(0, 10);
};

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
// Fold long lines to 73 characters, as the iCalendar format asks.
const fold = (line: string) => {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 73) {
    out.push(rest.slice(0, 73));
    rest = ' ' + rest.slice(73);
  }
  out.push(rest);
  return out.join('\r\n');
};

const TZ = [
  'BEGIN:VTIMEZONE', 'TZID:America/Toronto',
  'BEGIN:DAYLIGHT', 'TZOFFSETFROM:-0500', 'TZOFFSETTO:-0400', 'TZNAME:EDT', 'DTSTART:19700308T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU', 'END:DAYLIGHT',
  'BEGIN:STANDARD', 'TZOFFSETFROM:-0400', 'TZOFFSETTO:-0500', 'TZNAME:EST', 'DTSTART:19701101T020000', 'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU', 'END:STANDARD',
  'END:VTIMEZONE',
];

function vevent(e: CalEvent, stamp: string): string[] {
  const lines = ['BEGIN:VEVENT', `UID:${e.slug}${e.date ? '-' + e.date : ''}@varamahalakshmi`, `DTSTAMP:${stamp}`];
  if (e.kind === 'day') {
    lines.push(`DTSTART;VALUE=DATE:${compact(e.date!)}`, `DTEND;VALUE=DATE:${compact(nextDay(e.date!))}`);
  } else {
    const first = compact(nextWeekday(e.weekday!));
    lines.push(`DTSTART;TZID=America/Toronto:${first}T${hhmm(e.start!)}`, `DTEND;TZID=America/Toronto:${first}T${hhmm(e.end!)}`, `RRULE:FREQ=WEEKLY;BYDAY=${RRULE_DAY[e.weekday!]}`);
  }
  lines.push(
    `SUMMARY:${esc(`${e.title} · ${temple.name}`)}`,
    `DESCRIPTION:${esc(`${e.text}\n\nTimings can change on festival days. Please call or WhatsApp ${temple.phone} to confirm.\n${SITE}/events/`)}`,
    `LOCATION:${esc(`${temple.name}, ${fullAddress}`)}`,
    `URL:${SITE}/events/`,
    'END:VEVENT',
  );
  return lines;
}

export function ics(list: CalEvent[], name = `${temple.name} festivals`): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${temple.name}//Festivals//EN`, 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    `X-WR-CALNAME:${esc(name)}`, 'X-WR-TIMEZONE:America/Toronto', 'REFRESH-INTERVAL;VALUE=DURATION:P1D',
    ...TZ,
    ...list.flatMap((e) => vevent(e, stamp)),
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

export function googleLink(e: CalEvent): string {
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${e.title} · ${temple.name}`,
    details: `${e.text}\n\nTimings can change on festival days. Please call or WhatsApp ${temple.phone} to confirm.\n${SITE}/events/`,
    location: `${temple.name}, ${fullAddress}`,
    ctz: temple.timeZone,
  });
  if (e.kind === 'day') {
    p.set('dates', `${compact(e.date!)}/${compact(nextDay(e.date!))}`);
  } else {
    const first = compact(nextWeekday(e.weekday!));
    p.set('dates', `${first}T${hhmm(e.start!)}/${first}T${hhmm(e.end!)}`);
    p.set('recur', `RRULE:FREQ=WEEKLY;BYDAY=${RRULE_DAY[e.weekday!]}`);
  }
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}
