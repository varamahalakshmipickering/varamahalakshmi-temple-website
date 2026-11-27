// All festivals in one calendar. Subscribing (webcal://) keeps it up to date as dates are added.
import type { APIRoute } from 'astro';
import { calendarEvents, ics } from '../../lib/calendar';

export const GET: APIRoute = () =>
  new Response(ics(calendarEvents), { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
