# Validation report – BYD Arista website export

Date: 2026-11-29. Environment: Node 22, headless Chromium (Playwright) in a sandbox without internet.

## What was done
Split the approved single-file site (`byd-indonesia.html`, 4.7 MB with embedded base64 images) into `index.html`, `css/styles.css`, `js/app.js`, `js/config.js` and 36 real image files. No markup, style rule or logic was rewritten; only image `src` values changed from data URIs to file paths.

## Results (served over HTTP via `npm start`)
- **Pixel parity vs. original file:** 0.000 % differing pixels on 6 states (home hero desktop, catalog, About hero, credit step 1, Seal detail page, home mobile).
- **Routes checked (15):** #home, #models, #technology, #dealer, #test-drive, #about, #simulasi-kredit and all 8 `#model-*` pages. 0 HTTP errors (no 404), 0 JS/console errors, 0 broken images.
- **Overflow:** no horizontal overflow at 1440, 1280, 820 and 390 px on home, About, credit, test drive and a detail page.
- **Animations:** hero auto-rotation works; parallax transform updates on scroll; count-up reaches its target (120); scroll-reveal adds `.in` (17 elements checked); reduced-motion disables auto-rotation and shows the popup quickly.
- **Functions:** credit flow (step 1 first → step 2 → submit → success, Atto 1 36 mo = Rp 6.086.000); test-drive wizard opens WhatsApp dialog; WhatsApp links use 6287713750093; launch popup shows once per session and Discover More → `#model-titan-7-dm`; gallery lightbox opens.
- **Production build:** `npm run build` OK (36 files in `dist/`); env values injected into `dist/js/config.js`; built site loads with 0 404s and 0 JS errors.
- **Fresh install:** no dependencies, so nothing to install; `npm start` works with Node ≥ 18.

## Not verified / limitations
1. **Supabase is untested against a real project.** `supabase/migrations/*.sql` and `supabase/functions/submit-lead/index.ts` could not be executed here (no Postgres/Deno). Frontend ↔ Edge Function calls were only verified against a mocked endpoint. Review RLS and storage policies before production.
2. **Not a React/Next.js codebase** and no GSAP/Framer Motion exists; there was no such source to export.
3. No `package-lock.json` (no dependencies).
4. Gallery: 1 of 8 photos per model so far. Atto 3, M6 and Titan 7 DM source photos are low resolution.
5. Dolphin has four unconfirmed prices (⚠); M6 DM "Cross Premium" mapping unconfirmed; Titan 7 DM credit result is an indicative average, not an official scheme. WhatsApp number and OTR Bali prices came from the previous dealer flyer – confirm for Arista.
6. Tested only in headless Chromium; not on real iOS/Android devices or Safari/Firefox.
7. Fonts are system fonts (no webfont files).


## Update 1 Dec 2026
All OTR Bali prices, range and battery values re-checked against the new dealer price list; Denza D9 and Z9 GT added. The earlier Dolphin ⚠ prices and M6 DM "Cross Premium" mapping are resolved (now Cross Superior Captain Seat, Rp 402.800.000). Not yet checked in a browser by this update; run `npm start` and open #model-denza-d9 and #model-denza-z9-gt.
