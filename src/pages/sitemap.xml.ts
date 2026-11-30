// sitemap.xml for search engines: every public page (not the editor, poster or thank-you pages, and
// not /panchangam/, which shows the current year's page).
import type { APIRoute } from 'astro';
import { PANCHANG_YEARS } from '../lib/panchang';

const PAGES = ['/', '/about/', '/timings/', '/events/', '/gallery/', '/donate/', '/contact/', '/book/', ...PANCHANG_YEARS.map((y) => `/panchangam/${y}/`)];

export const GET: APIRoute = ({ site }) => {
  const base = (site ?? new URL('https://shridwar.com')).href.replace(/\/$/, '');
  const urls = PAGES.map((p) => `  <url><loc>${base}${p}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
