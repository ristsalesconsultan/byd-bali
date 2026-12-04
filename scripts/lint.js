// Zero-dependency lint + SEO checks.  Usage: npm run lint
// 1) JavaScript syntax of every file in js/ and scripts/   2) index.html structure, metadata, JSON-LD, assets, alt text
// 3) robots.txt + sitemap.xml   4) prerendered catalog in index.html is in sync with js/app.js data
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const errors = [], warns = [];
const err = m => errors.push(m), warn = m => warns.push(m), ok = (c, m) => { if (!c) err(m) };

// ---- 1. JS syntax
for (const dir of ['js', 'scripts']) for (const f of fs.readdirSync(path.join(root, dir)).filter(x => x.endsWith('.js'))) {
  try { new vm.Script(read(dir + '/' + f), { filename: dir + '/' + f }) } catch (e) { err('Syntax error in ' + dir + '/' + f + ': ' + e.message) }
}

// ---- 2. index.html
const html = read('index.html'), app = read('js/app.js');
const meta = (attr, name) => { const m = html.match(new RegExp('<meta[^>]*' + attr + '="' + name + '"[^>]*content="([^"]*)"', 'i')); return m ? m[1] : null };
const dec = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
ok(title, 'Missing <title>');
if (title) { const t = dec(title); ok(t.length >= 30 && t.length <= 70, 'Title length ' + t.length + ' (want 30-70)') }
const desc = meta('name', 'description');
ok(desc, 'Missing meta description');
if (desc) { const d = dec(desc); ok(d.length >= 70 && d.length <= 160, 'Meta description length ' + d.length + ' (want 70-160)') }
const canon = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
ok(canon && /^https:\/\/[^/]+\/$/.test(canon), 'Canonical must be an absolute https URL ending with "/"');
const origin = canon ? canon.replace(/\/$/, '') : '';
ok(meta('property', 'og:url') === canon, 'og:url must equal canonical');
for (const p of ['og:type', 'og:site_name', 'og:locale', 'og:title', 'og:description', 'og:image']) ok(meta('property', p), 'Missing ' + p);
for (const n of ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']) ok(meta('name', n), 'Missing ' + n);
ok(/<meta name="robots" content="[^"]*index[^"]*"/.test(html) && !/noindex/i.test(html), 'robots meta must allow indexing');
ok(/<html lang="id"/.test(html), '<html lang="id"> expected');
ok(/<meta name="viewport" content="width=device-width, initial-scale=1/.test(html), 'Missing responsive viewport meta');
ok(html.includes('google-site-verification'), 'google-site-verification meta was removed');
const local = u => u && !/^(https?:|\/\/|#|mailto:|tel:|data:|javascript:)/i.test(u);
const toLocal = u => (origin && u.startsWith(origin + '/')) ? u.slice(origin.length + 1) : u;
for (const u of ['og:image', 'twitter:image'].map(n => meta(n.startsWith('og') ? 'property' : 'name', n)).filter(Boolean))
  ok(!u.startsWith('http') || u.startsWith(origin + '/'), 'Social image must be on the canonical origin: ' + u), ok(fs.existsSync(path.join(root, toLocal(u))), 'Social image file missing: ' + u);
const refs = [...html.matchAll(/\s(?:src|href)="([^"]*)"/g)].map(m => m[1]).filter(local).map(u => u.split('#')[0].split('?')[0]).filter(Boolean);
for (const u of new Set(refs)) ok(fs.existsSync(path.join(root, u)) || u === 'js/config.js', 'Referenced file not found: ' + u);
// headings: exactly one H1 in the home view
const home = (html.match(/<main id="home-view"[\s\S]*?<\/main>/) || [''])[0];
ok((home.match(/<h1[\s>]/g) || []).length === 1, 'Home view must contain exactly one <h1>');
// alt text
for (const m of html.matchAll(/<img\b[^>]*>/g)) ok(/\salt="/.test(m[0]), 'index.html <img> without alt: ' + m[0].slice(0, 80));
for (const m of app.matchAll(/<img\b[^>]*?>/g)) ok(/\salt=/.test(m[0]), 'app.js template <img> without alt: ' + m[0].slice(0, 80));
// unique ids
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), seen = new Set();
for (const i of ids) { if (seen.has(i)) err('Duplicate id in index.html: ' + i); seen.add(i) }
// features that must keep existing
for (const id of ['hero', 'models', 'technology', 'test-drive', 'dealer', 'kredit-view', 'about-view', 'detail-view', 'tdf', 'kcf', 'fab', 'lang'])
  ok(seen.has(id), 'Required element #' + id + ' is missing');
for (const s of ['config.js', 'app.js', 'i18n.js']) ok(html.includes('src="js/' + s + '"'), 'Script js/' + s + ' is not loaded');

// ---- JSON-LD
const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => m[1]);
ok(blocks.length >= 1, 'No JSON-LD found');
let nodes = [];
for (const b of blocks) { try { const j = JSON.parse(b); nodes = nodes.concat(j['@graph'] || [j]) } catch (e) { err('Invalid JSON-LD: ' + e.message) } }
const dealer = nodes.find(n => n['@type'] === 'AutoDealer');
ok(dealer, 'JSON-LD AutoDealer node missing');
if (dealer) {
  const allowed = new Set(['@type', '@id', 'name', 'alternateName', 'url', 'description', 'telephone', 'logo', 'image', 'brand', 'hasMap', 'address']);
  for (const k of Object.keys(dealer)) ok(allowed.has(k), 'AutoDealer has field "' + k + '" that is not backed by data on the site (remove it or add the real data first)');
  const wa = (app.match(/const WA="(\d+)"/) || [])[1];
  ok(wa && dealer.telephone === '+' + wa, 'JSON-LD telephone must match WhatsApp/phone number in app.js (' + wa + ')');
  ok(html.includes('tel:' + dealer.telephone), 'JSON-LD telephone must match the tel: link on the page');
  const a = dealer.address || {};
  ok(a['@type'] === 'PostalAddress', 'address must be a PostalAddress');
  const footer = html.slice(html.indexOf('<footer'));
  for (const part of ['Jl. Gatot Subroto Barat No.99A', 'Pemecutan Kaja', 'Denpasar Utara', a.postalCode]) ok(part && footer.includes(part), 'Address part not found in the page footer: ' + part);
  ok(a.postalCode === '80111' && a.addressRegion === 'Bali' && a.addressCountry === 'ID', 'Unexpected address fields');
  ok(dealer.url === canon, 'JSON-LD url must equal canonical');
  for (const k of ['url', 'logo', 'image']) { const v = dealer[k]; ok(typeof v === 'string' && v.startsWith(origin + '/'), 'JSON-LD ' + k + ' must be on the canonical origin'); if (v && v.startsWith(origin + '/') && k !== 'url') ok(fs.existsSync(path.join(root, v.slice(origin.length + 1))), 'JSON-LD ' + k + ' file missing: ' + v) }
}
for (const n of nodes) for (const bad of ['aggregateRating', 'review', 'openingHours', 'openingHoursSpecification', 'geo', 'priceRange', 'sameAs', 'offers'])
  ok(!(bad in n), 'JSON-LD contains unverified field: ' + bad);

// ---- 3. robots + sitemap
const robots = read('robots.txt');
ok(/^User-agent:\s*\*/mi.test(robots), 'robots.txt: missing "User-agent: *"');
ok(!/^Disallow:\s*\/\s*$/mi.test(robots), 'robots.txt blocks the whole site');
ok(new RegExp('^Sitemap:\\s*' + origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/sitemap\\.xml\\s*$', 'mi').test(robots), 'robots.txt Sitemap line must be ' + origin + '/sitemap.xml');
const sm = read('sitemap.xml');
ok(/<urlset[^>]*sitemaps\.org\/schemas\/sitemap\/0\.9/.test(sm), 'sitemap.xml: missing urlset namespace');
const locs = [...sm.matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => m[1]);
ok(locs.length > 0, 'sitemap.xml has no URLs');
for (const l of locs) { ok(!l.includes('#'), 'sitemap URL contains a #fragment (not indexable): ' + l); ok(l === canon, 'sitemap URL is not a real standalone page (only the canonical home URL exists): ' + l) }
ok(new Set(locs).size === locs.length, 'sitemap.xml has duplicate URLs');
for (const m of sm.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)) { const d = new Date(m[1]); ok(/^\d{4}-\d{2}-\d{2}$/.test(m[1]) && !isNaN(d) && d <= new Date(Date.now() + 864e5), 'sitemap lastmod invalid or in the future: ' + m[1]) }

// ---- 4. prerender sync + catalog data sanity
try {
  const pr = require('./prerender.js');
  ok(pr.render(html, app) === html, 'index.html prerender is out of date with js/app.js. Run: npm run seo:sync');
  const g = pr.generate(app);
  ok(g.models.length >= 10, 'Catalog has fewer than 10 models');
  for (const m of g.models) ok(m.variants.some(v => v[1] > 0), 'Model without any OTR price: ' + m.id);
  const cards = (g.rail.match(/<article class="card">/g) || []).length;
  ok(cards === g.models.length, 'Prerendered cards (' + cards + ') != models (' + g.models.length + ')');
} catch (e) { err('prerender check failed: ' + e.message) }

for (const w of warns) console.warn('warn: ' + w);
if (errors.length) { for (const e of errors) console.error('FAIL: ' + e); console.error('\nLint failed: ' + errors.length + ' problem(s)'); process.exit(1) }
console.log('Lint OK  (JS syntax, HTML/SEO metadata, JSON-LD, robots.txt, sitemap.xml, prerender sync)');
