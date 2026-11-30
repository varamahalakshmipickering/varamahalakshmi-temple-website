# Sri Varamahalakshmi Temple website

Astro static site for Sri Varamahalakshmi Temple (Sri Mahalakshmi Temple - Canada / Sri Varamahalakshmi Peetam), 955 Brock Rd, Unit 1C, Pickering, ON.

## Ownership

- Code: https://github.com/varamahalakshmipickering/varamahalakshmi-temple-website (account `varamahalakshmi.pickering@gmail.com`).
- Public contact on the website: shridwar.ca@gmail.com (`src/data/site/contact.json`).
- Domain: shridwar.com (GoDaddy, owned by the temple).
- Built by VBION Software Solutions.

## Develop

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs static site to dist/
npm run preview
```

## Updating content

Nearly all content is in `src/data/temple.ts`: contact details, hours, services, festivals (add a `date: 'YYYY-MM-DD'` once confirmed), the announcement banner, donation details, social links and photo list.

## Photos

Drop deity/temple photos into `src/assets/deities/` (any name, .jpg/.png/.webp). They are picked up automatically and optimized at build time.

- Sorted by file name; the **first** photo becomes the main sanctum photo in the homepage hero.
- The 2nd photo is used in the homepage welcome section, the 3rd on the About page.
- All photos appear in the 3D "Divine Darshan" carousel and the About page gallery.
- The file name becomes the caption: `02-sri-mahalakshmi-alankaram.jpg` → "Sri Mahalakshmi Alankaram". Generic names like `IMG_1234.jpg` or `WhatsApp Image…` get the caption "Sri Mahalakshmi".

## Before launch

- Set `site` in `astro.config.mjs` to the real domain.
- Fill in `donation.etransferEmail` and `social` links in `src/data/temple.ts`.
- Add the temple's history to `src/pages/about.astro` (see TODO).

## Deploy

Any static host works (Netlify, Vercel, Cloudflare Pages, GitHub Pages): build command `npm run build`, output directory `dist`.

The contact form at `/contact/` submits directly to Netlify Forms. On Netlify, messages are saved under the `contact` form, and visitors see a confirmation at `/contact/thanks/`. Email notifications are separate from submission storage.

## Features added (Nov 2026)

- **Pooja & seva booking** (`/book/`): a Netlify form. After deploying, in Netlify go to
  **Forms → Enable form detection**, redeploy once, then **Forms → Form notifications → Email**
  to send each request to the temple's inbox. Requests also appear under **Forms → pooja-booking**.
- **Festival countdown**: add `date: 'YYYY-MM-DD'` to a festival in `src/data/temple.ts`;
  the homepage shows "Coming up · in N days" from 60 days before.
- **First-visit guide**: `firstVisit` in `src/data/temple.ts`, shown on `/timings/#first-visit`.
  Set `temple.parking` to add a parking answer.
- **Darshan gallery** (`/gallery/`): built from `src/assets/deities/`. The category comes from a
  word in the file name: pooja, utsavam, alankaram, sannidhi (otherwise "Darshan").
- **Festival updates on WhatsApp**: set `temple.updatesLink` to the temple's WhatsApp channel
  invite link; until then the button opens a WhatsApp message asking to be added.
- **Notice-board poster** (`/poster/`): A4 page with a QR code to the site; open it and press Print.
- **Aarti trail**: the small diya at the right edge on large screens (`src/components/AartiTrail.astro`).

## Website editor for the committee (`/admin/`)

Committee members edit the site at **https://varamahalakshmi.netlify.app/admin/** with no code:
announcement banner, temple hours, festivals (and their dates), poojas and services,
contact details and links, and photos (Media → Upload). Each save is a commit to GitHub and
Netlify rebuilds the live site in about a minute.

Editable content lives in `src/data/site/*.json`; photos in `src/assets/deities/`.
The editor is Decap CMS (`public/admin/`), signing in with GitHub.

One-time setup:
1. Netlify: **Site configuration → Build & deploy → Link repository** to this GitHub repo (branch `main`).
2. GitHub: **Settings → Developer settings → OAuth Apps → New OAuth App**.
   Homepage URL `https://varamahalakshmi.netlify.app`, callback URL `https://api.netlify.com/auth/done`.
   Copy the Client ID and generate a Client secret.
3. Netlify: **Site configuration → Access & security → OAuth → Install provider → GitHub**, paste both.
4. Each committee member needs a free GitHub account, added to this repo as a collaborator
   (repo **Settings → Collaborators**) with write access.

## Festival calendar

- `/calendar/festivals.ics`: every festival with a date, plus weekly ones like the Friday pooja.
  Devotees can subscribe from the Festivals page; new dates reach their phones automatically.
- `/calendar/<festival>.ics`: one festival, for the "Add to calendar" buttons. Google Calendar links too.
