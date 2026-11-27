// The year's Panchangam as JSON, for the "Today's Panchangam" card on the homepage.
import type { APIRoute } from 'astro';
import { panchangYear, PANCHANG_YEARS } from '../../lib/panchang';

export const getStaticPaths = () => PANCHANG_YEARS.map((y) => ({ params: { year: String(y) } }));

export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify(panchangYear(Number(params.year))), { headers: { 'Content-Type': 'application/json' } });
