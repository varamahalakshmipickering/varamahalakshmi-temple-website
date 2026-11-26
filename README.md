# Sri Varamahalakshmi Temple website

Astro static site for Sri Varamahalakshmi Temple (Sri Mahalakshmi Temple - Canada / Sri Varamahalakshmi Peetam), 955 Brock Rd, Unit 1C, Pickering, ON.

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
