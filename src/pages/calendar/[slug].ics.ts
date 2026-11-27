// One .ics file per festival, for the "Add to calendar" buttons.
import type { APIRoute, GetStaticPaths } from 'astro';
import { calendarEvents, ics, type CalEvent } from '../../lib/calendar';

export const getStaticPaths: GetStaticPaths = () => calendarEvents.map((e) => ({ params: { slug: e.slug }, props: { e } }));

export const GET: APIRoute = ({ props }) => {
  const e = props.e as CalEvent;
  return new Response(ics([e], e.title), { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
