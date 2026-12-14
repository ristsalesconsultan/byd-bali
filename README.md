# BYD Arista Denpasar – Website

Dealership website for **Showroom BYD Arista Denpasar** (Jl. Gatot Subroto Barat No.99A, Pemecutan Kaja, Denpasar Utara, Bali 80111).

> **Important:** this is a **static, zero-dependency site** (plain HTML + CSS + JavaScript), not a React/Next.js app. It is exactly the website that was built and approved in the design process; the export only split the single HTML file into proper files and extracted the embedded images to real image files. The rendered output is pixel-identical to the original (see `VALIDATION_REPORT.md`). There are no animation libraries (no GSAP/Framer Motion): all motion is native CSS + JavaScript.

## Quick start (GitHub Codespaces / VS Code)
```bash
npm start            # http://localhost:3000  (no npm install needed)
npm run build        # production build -> dist/
npm run preview      # build + serve dist/ at http://localhost:4173
```
Requires Node.js 18+. `package-lock.json` is intentionally absent because there are no dependencies. In Codespaces the included `.devcontainer` starts the server automatically on port 3000.

## Configuration (Supabase – optional until you set it up)
Copy `.env.example` to `.env` and fill the **public** values only:

| Variable | Used by | Purpose |
|---|---|---|
| `SUPABASE_URL` | `npm start`, `npm run build` | Project URL (injected into `js/config.js`) |
| `SUPABASE_ANON_KEY` | same | Public anon/publishable key |
| `SUPABASE_IMAGE_TRANSFORM` | same | `true` only if your plan supports Storage image transforms |
| `ALLOWED_ORIGINS` | Edge Function secret | CORS allow-list (`supabase secrets set ...`) |

**Never** put the service-role key in `.env` for the website, `js/config.js` or any frontend file. Without Supabase config the site runs in *preview mode*: forms work, WhatsApp opens, but nothing is saved and the UI says so. Full backend setup: `supabase/SETUP.md` (migration, Edge Function `submit-lead`, Storage buckets, admin user). The SQL and the Edge Function have **not** been executed against a real Supabase project.

For Vercel: import the repo; `vercel.json` already sets `buildCommand` and `outputDirectory: dist`. Add the three `SUPABASE_*` env vars in the Vercel dashboard.

## Google Analytics 4 (free, optional – OFF until you set an ID)
Set in Vercel → Settings → Environment Variables, then **Redeploy** (values are baked in at build time, like Supabase):

| Variable | Value |
|---|---|
| `GA_MEASUREMENT_ID` | `G-XXXXXXXXXX` (GA4 → Admin → Data streams → your web stream). Empty/invalid = analytics fully off |
| `GA_REQUIRE_CONSENT` | optional; default consent banner ON (nothing is loaded or sent before "Izinkan"). `false` = no banner |
| `GA_HOSTS` | optional extra hostnames allowed to report. The production host comes from `SITE_URL` (or the default origin); Vercel previews and localhost never report |

Code: `js/analytics.js` (loader, consent, `window.bydTrack`), hooks in `js/app.js` (search for `gaEv` / `bydTrack`). Events: `page_view`, `view_vehicle`, `click_catalog`, `click_whatsapp`, `click_test_drive`, `credit_simulation`, `calculate_credit`, `submit_lead` (params: `vehicle_name`, `vehicle_variant`, `page_location`, `campaign_source`, plus `interaction_type`, `lead_type`, `link_location`, `tenor_months`, `dp_percent`). Names, phone numbers, e-mails and WhatsApp text are never sent.
Owner switches: `?ga_debug=1` (GA4 DebugView), `?ga_internal=1` (mark this device as staff traffic; `=0` to undo).
**GA4 setting required:** in the web stream turn OFF *Enhanced measurement → Page changes based on browser history events* (the site sends `page_view` itself; leaving it on double counts).

## Structure
```
index.html                  all markup: header, hero, catalog, About, credit simulation, test drive, popups, footer
css/styles.css              all styles, animations, responsive rules
js/config.js                public runtime config (generated from env at start/build)
js/app.js                   all behaviour (routing, catalog data, credit logic, forms, Supabase hooks, animations)
images/brand/               BYD logo (byd-logo.png as used, byd-logo-original.png = original upload), favicon
images/vehicles/hero/       Big Hero photos, one per model (<model>.jpg)
images/vehicles/gallery/    catalog/detail photos (<model>/01.jpg … up to 08.jpg)
images/about/               About BYD page photos
images/promo/               Titan 7 DM launch popup image
supabase/migrations/        SQL schema, RLS, storage buckets
supabase/functions/submit-lead/  Edge Function for secure public submissions
supabase/SETUP.md           backend setup steps
server.js, scripts/build.js zero-dependency dev server and build
.devcontainer/, .github/copilot-instructions.md   Codespaces + Copilot guidance
```

## Where things live (js/app.js)
- `M` – models, variants and **OTR Bali prices**; `P` – financing scheme table; `est()` – installment estimate (default DP 20%); Titan 7 DM uses the indicative averaged scheme `P.avg`.
- `IMG` / `IMGH` – gallery and hero image paths (add up to 8 gallery photos per model; replace paths here or load them from Supabase `site_images`).
- `route()` – History API routing: `/`, `/model/<id>`, `/simulasi-kredit` (real URLs). Old `#model-<id>`, `#simulasi-kredit`, `#home` are redirected to real URLs; `#about`, `#models`, `#technology`, `#test-drive`, `#dealer` remain anchors on `/`.
- `WA` – the dealership WhatsApp number (6287713750093). All `wa.me` clicks are tracked via a single delegated listener.
- Launch popup, lightbox, test-drive wizard, credit wizard, About tabs/counters.

## Motion & animation inventory (all preserved)
`@keyframes fd` (view/step/tab entrance); 29 CSS transition declarations (header, dropdowns, buttons, cards, hero image/title fades, popup, lightbox, tabs); scroll-reveal via `IntersectionObserver` (`.rev` → `.in`, staggered delays on feature grids); count-up animation (`data-count`) via `requestAnimationFrame`; hero auto-rotation (6 s) with fade; hero outline-text **parallax** (rAF scroll handler on `#bigname`); smooth scrolling (`scroll-behavior`); popup entrance/exit. `prefers-reduced-motion` is honoured in CSS (3 media rules) and JS (`RM`: no auto-rotation, instant counters, instant scroll, faster popup).

## Known limitations
See `VALIDATION_REPORT.md` (e.g. Supabase not tested against a live project; only 1 of 8 gallery photos per model; some low-resolution source photos; a plain text note (no warning symbol) is shown for any variant flagged as needing dealer confirmation).

## Price list update (1 Dec 2026)
Prices, range and battery figures in `M` were aligned with the BYD Arista Denpasar price list. Denza D9 and Denza Z9 GT were added (no credit scheme yet, so installment simulation shows "belum tersedia"). Variants not in the price list (Dolphin Dynamic, second Dolphin price) were removed.

## SEO (Fase 1)
- `index.html` head: title, meta description, canonical, Open Graph/Twitter Card, robots meta, JSON-LD (`WebSite` + `AutoDealer`, only data already on the site: name, address, phone, URL, logo, map link). Do **not** add opening hours, geo, rating, price range or social links to the JSON-LD until the real data exists (`npm run lint` rejects unverified fields).
- Catalog/hero/menu HTML is pre-rendered into `index.html` between `<!--pre:...-->` markers by `scripts/prerender.js`, using the same code as `js/app.js` (no second template). `app.js` replaces those nodes on load, so nothing is duplicated. After editing models/prices/card template in `js/app.js` run `npm run seo:sync` (the production build also re-syncs `dist/index.html` automatically; `npm run lint` fails if the source is stale).
- `npm run lint` = JS syntax + HTML/SEO metadata + JSON-LD + robots.txt + sitemap + prerender sync. `npm run check` = lint + build.
- Custom domain: set `SITE_URL=https://your-domain` in Vercel; the build rewrites canonical, og:url, JSON-LD, sitemap and robots. Also update the default in `index.html`, `sitemap.xml`, `robots.txt` if you want the source to match.
- `sitemap.xml` lists only real, standalone URLs (`/`). Hash views (`#about`, `#simulasi-kredit`, `#model-*`) are not separate pages for Google and must never be added to the sitemap. Giving them real URLs is Fase 2 (not done).
- Sitemap `lastmod` comes from `git log` at build time when git metadata is available, otherwise the value in `sitemap.xml`.

## SEO (Fase 2) – URL asli per model
- Real URLs: `/`, `/simulasi-kredit`, `/model/<id>` for every model in `M` (js/app.js). `npm run build` writes one prerendered HTML file per URL (`dist/model/<id>.html`, `dist/simulasi-kredit.html`, `dist/index.html`) plus `dist/404.html`; Vercel `cleanUrls` + `trailingSlash:false` serve them without `.html`.
- Every page: unique title/description, own canonical, Open Graph, Twitter Card, one `<h1>`, content in the HTML (no JS needed), JSON-LD (`Car`/`Product` + `Offer` prices taken from the catalog, `BreadcrumbList`, `WebPage`, `AutoDealer`, `WebSite`). Titles/descriptions/JSON-LD are built by one shared block in `js/app.js` (`// seo meta`), executed by `scripts/prerender.js` at build time and by the browser on client-side navigation.
- Adding/removing a model in `M` automatically adds/removes its page and sitemap entry. After changing models, prices, templates or `index.html`, run `npm run seo:sync` (updates index.html prerender, `seo-lastmod.json`, `sitemap.xml`); `npm run lint` fails if they are stale.
- `<lastmod>`: `seo-lastmod.json` keeps a fingerprint of each page (final HTML + image bytes). Only pages whose fingerprint changed get today's date.
- Asset paths are root-absolute (`/images/...`, `/css/...`, `/js/...`) so nested URLs work.
- `npm start` serves the same pages as the build; `npm run preview` serves `dist/` with Vercel-like clean URLs and 404.
- `#about` is still a hash view (not indexed, not in the sitemap).
