// Zero-dependency lint + SEO checks.  Usage: npm run lint
// 1) JS syntax  2) index.html shell (features, ids, alt text)  3) every generated page: title/description/canonical/OG/Twitter/H1/JSON-LD/links/images
// 4) robots.txt + sitemap.xml vs. the page list  5) prerender + seo-lastmod.json sync
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const errors = [], warns = [];
const err = m => errors.push(m), ok = (c, m) => { if (!c) err(m) };
const dec = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

ok((1234567).toLocaleString('id-ID') === '1.234.567', 'Node lacks full ICU: id-ID number formatting is wrong, prices would be generated incorrectly')
// ---- 1. JS syntax
for (const dir of ['js', 'scripts']) for (const f of fs.readdirSync(path.join(root, dir)).filter(x => x.endsWith('.js'))) {
  try { new vm.Script(read(dir + '/' + f), { filename: dir + '/' + f }) } catch (e) { err('Syntax error in ' + dir + '/' + f + ': ' + e.message) }
}

// ---- 2. shell (index.html source) + app.js
const src = read('index.html'), app = read('js/app.js');
ok(src.includes('google-site-verification'), 'google-site-verification meta was removed');
ok(/<html lang="id"/.test(src), '<html lang="id"> expected');
ok(/<meta name="viewport" content="width=device-width, initial-scale=1/.test(src), 'Missing responsive viewport meta');
for (const m of src.matchAll(/<img\b[^>]*>/g)) ok(/\salt="/.test(m[0]), 'index.html <img> without alt: ' + m[0].slice(0, 80));
for (const m of app.matchAll(/<img\b[^>]*?>/g)) ok(/\salt=/.test(m[0]), 'app.js template <img> without alt: ' + m[0].slice(0, 80));
const ids = [...src.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), seen = new Set();
for (const i of ids) { if (seen.has(i)) err('Duplicate id in index.html: ' + i); seen.add(i) }
for (const id of ['hero', 'models', 'technology', 'test-drive', 'dealer', 'kredit-view', 'about-view', 'detail-view', 'tdf', 'kcf', 'fab', 'lang', 'ldj'])
  ok(seen.has(id), 'Required element #' + id + ' is missing');
for (const s of ['config.js', 'analytics.js', 'app.js', 'i18n.js']) ok(src.includes('src="/js/' + s + '"'), 'Script /js/' + s + ' is not loaded');
ok(!/(?:src|href)="(?:images|css|js)\//.test(src), 'index.html has a relative asset path; use root-absolute paths (/images/...) so /model/<id> works');
ok(!/href="#(?:model-|simulasi-kredit|home)/.test(src + app), 'Hash links (#model-*, #simulasi-kredit, #home) must be real URLs');
ok(!/"images\//.test(app.slice(0, 3000)), 'app.js image paths must be root-absolute');

// ---- 3. pages
let pages = [], api;
try {
  const { buildPages } = require('./pages.js'), pre = require('./prerender.js');
  pages = buildPages(); api = pre.generate(app).api;
  ok(api.M.length >= 10, 'Catalog has fewer than 10 models');
  ok(pages.length === api.M.length + 2, 'Expected one page per model + home + simulasi-kredit, got ' + pages.length);
} catch (e) { err('page generation failed: ' + e.message) }
const ORIGIN = 'https://byd-bali.vercel.app', byPath = new Map(pages.map(p => [p.path, p]));
const seenT = new Map(), seenD = new Map(), seenH = new Map();
const assetOk = u => fs.existsSync(path.join(root, u.split('#')[0].split('?')[0].replace(/^\//, '')));
for (const p of pages) {
  const h = p.html, at = (a, n) => { const m = h.match(new RegExp('<meta[^>]*' + a + '="' + n + '"[^>]*content="([^"]*)"', 'i')); return m ? dec(m[1]) : null }, W = m => p.path + ': ' + m;
  const title = dec((h.match(/<title>([^<]*)<\/title>/) || [, ''])[1]), desc = at('name', 'description');
  ok(title.length >= 30 && title.length <= 70, W('title length ' + title.length + ' (want 30-70)'));
  ok(desc && desc.length >= 70 && desc.length <= 160, W('description length ' + (desc || '').length + ' (want 70-160)'));
  ok(!seenT.has(title), W('duplicate title (also ' + seenT.get(title) + ')')); seenT.set(title, p.path);
  ok(!seenD.has(desc), W('duplicate description (also ' + seenD.get(desc) + ')')); seenD.set(desc, p.path);
  const url = ORIGIN + (p.path === '/' ? '/' : p.path);
  const canon = [...h.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map(m => m[1]);
  ok(canon.length === 1 && canon[0] === url, W('canonical must be exactly ' + url + ' (got ' + canon.join(',') + ')'));
  ok(at('property', 'og:url') === url, W('og:url must equal canonical'));
  for (const k of ['og:type', 'og:site_name', 'og:locale', 'og:title', 'og:description', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt']) ok(at('property', k), W('missing ' + k));
  for (const k of ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']) ok(at('name', k), W('missing ' + k));
  ok(at('property', 'og:title') === title && at('name', 'twitter:title') === title, W('og/twitter title must match <title>'));
  ok(at('property', 'og:description') === desc && at('name', 'twitter:description') === desc, W('og/twitter description must match'));
  ok(/<meta name="robots" content="[^"]*index[^"]*"/.test(h) && !/noindex/i.test(h), W('robots meta must allow indexing'));
  for (const i of [at('property', 'og:image'), at('name', 'twitter:image')]) ok(i && i.startsWith(ORIGIN + '/') && assetOk(i.slice(ORIGIN.length)), W('social image missing: ' + i));
  // H1: exactly one, non-empty, unique, inside the visible view
  const h1s = [...h.matchAll(/<h1((?:[^>"]|"[^"]*")*)>([\s\S]*?)<\/h1>/g)];
  ok(h1s.length === 1, W('expected exactly 1 <h1>, found ' + h1s.length));
  if (h1s.length) {
    const t = h1s[0][2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    ok(t.length > 3, W('empty h1')); ok(!seenH.has(t), W('duplicate h1 "' + t + '"')); seenH.set(t, p.path);
    const view = { home: 'home', kredit: 'kredit', model: 'detail' }[p.kind];
    const blk = (h.match(new RegExp('<main id="' + view + '-view"[^>]*>[\\s\\S]*?<\\/main>')) || [''])[0];
    ok(blk.includes(h1s[0][0]), W('h1 must be inside the visible view (' + view + ')'));
    ok(!/class="hidden"/.test((blk.match(/^<main[^>]*>/) || [''])[0]), W('active view is hidden'));
  }
  // views: only the page's own view is visible
  const hid = [...h.matchAll(/<main id="(\w+)-view"( class="hidden")?/g)].map(m => [m[1], !!m[2]]);
  const want = { home: 'home', kredit: 'kredit', model: 'detail' }[p.kind];
  ok(hid.length === 4 && hid.every(([n, x]) => x === (n !== want)), W('wrong visible view: ' + JSON.stringify(hid)));
  // images: alt, absolute src, files exist
  for (const m of h.matchAll(/<img\b[^>]*>/g)) { ok(/\salt="/.test(m[0]), W('<img> without alt: ' + m[0].slice(0, 80))); const s = (m[0].match(/\ssrc="([^"]*)"/) || [])[1]; if (s && !/^(https?:|data:)/.test(s)) ok(s[0] === '/' && assetOk(s), W('bad image src ' + s)) }
  // internal links resolve
  for (const m of h.matchAll(/\shref="([^"]*)"/g)) { const u = m[1]; if (/^(https?:|mailto:|tel:|#$)/.test(u)) continue;
    ok(u[0] === '/', W('relative link ' + u)); if (u[0] !== '/') continue;
    const pth = u.split('#')[0].split('?')[0] || '/'; ok(byPath.has(pth) || assetOk(pth), W('broken internal link ' + u)) }
  ok(!/href="#[a-z]/.test(h), W('contains a #hash navigation link'));
  // JSON-LD
  const blocks = [...h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  ok(blocks.length === 1, W('expected 1 JSON-LD block'));
  let nodes = []; try { nodes = JSON.parse(blocks[0])['@graph'] } catch (e) { err(W('invalid JSON-LD: ' + e.message)) }
  const T = n => [].concat(n['@type']), has = t => nodes.find(n => T(n).includes(t));
  const dealer = has('AutoDealer'); ok(dealer && has('WebSite'), W('JSON-LD needs WebSite + AutoDealer'));
  if (dealer) {
    const wa = (app.match(/const WA="(\d+)"/) || [])[1];
    ok(dealer.telephone === '+' + wa && src.includes('tel:' + dealer.telephone), W('JSON-LD telephone must match site phone'));
    const a = dealer.address || {}, foot = src.slice(src.indexOf('<footer'));
    for (const part of ['Jl. Gatot Subroto Barat No.99A', 'Pemecutan Kaja', 'Denpasar Utara', a.postalCode]) ok(part && foot.includes(part), W('address part not in footer: ' + part));
    for (const k of Object.keys(dealer)) ok(['@type', '@id', 'name', 'alternateName', 'url', 'description', 'telephone', 'logo', 'image', 'brand', 'hasMap', 'address'].includes(k), W('AutoDealer field not backed by site data: ' + k));
  }
  for (const n of nodes) for (const bad of ['aggregateRating', 'review', 'openingHours', 'openingHoursSpecification', 'geo', 'priceRange', 'sameAs']) ok(!(bad in n), W('unverified JSON-LD field: ' + bad));
  if (p.kind !== 'home') { const wp = has('WebPage'); ok(wp && wp.url === url, W('WebPage.url must equal canonical')); const bc = has('BreadcrumbList'); ok(bc && bc.itemListElement.length === 2 && bc.itemListElement[1].item === url, W('BreadcrumbList missing/wrong')) }
  else ok(has('ItemList') && has('ItemList').itemListElement.length === api.M.length, W('home ItemList must list every model'));
  if (p.kind === 'model') {
    const m = api.M.find(x => x.id === p.id), car = has('Car');
    ok(car && T(car).includes('Product'), W('model page needs a Car/Product node'));
    if (car) {
      const prices = m.v.filter(v => v[1]).map(v => v[1] * 1000), lo = Math.min(...prices), hi = Math.max(...prices);
      const offs = car.offers['@type'] === 'AggregateOffer' ? car.offers.offers : [car.offers];
      ok(offs.length === prices.length && offs.every(o => prices.includes(o.price) && o.priceCurrency === 'IDR'), W('Offer prices must equal catalog OTR prices'));
      if (car.offers.lowPrice !== undefined) ok(car.offers.lowPrice === lo && car.offers.highPrice === hi, W('AggregateOffer low/high must equal catalog'));
      ok(car.image.length >= 1 && car.image.every(i => i.startsWith(ORIGIN + '/') && assetOk(i.slice(ORIGIN.length))), W('Car image missing'));
    }
    // visible content really in the HTML
    const inner = (h.match(/<main id="detail-view"[^>]*>([\s\S]*?)<\/main>/) || [, ''])[1];
    const cheapest = Math.min(...m.v.filter(v => v[1]).map(v => v[1] * 1000)).toLocaleString('id-ID');
    ok(inner.includes('Rp ' + cheapest), W('detail HTML lacks the OTR price'));
    ok(m.v.every(v => inner.includes('<b>' + v[0] + '</b>')), W('detail HTML lacks a variant row'));
    ok(/alt="[^"]*"/.test(inner.match(/<img id="gmain"[^>]*>/)[0]) && /width="\d+" height="\d+"/.test(inner), W('main image needs alt + intrinsic size'));
    ok(api.M.filter(x => x.id !== m.id).every(x => inner.includes('href="/model/' + x.id + '"')), W('related-model links missing'));
  }
  if (p.kind === 'kredit') ok(api.M.every(m => h.includes('<a href="/model/' + m.id + '">')), W('credit page table must link to every model'));
}

// ---- 4. robots + sitemap
const robots = read('robots.txt');
ok(/^User-agent:\s*\*/mi.test(robots) && /^Allow:\s*\/\s*$/mi.test(robots), 'robots.txt: needs "User-agent: *" and "Allow: /"');
ok(!/^Disallow:\s*\/\s*$/mi.test(robots), 'robots.txt blocks the whole site');
ok(new RegExp('^Sitemap:\\s*' + ORIGIN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/sitemap\\.xml\\s*$', 'mi').test(robots), 'robots.txt Sitemap line must be ' + ORIGIN + '/sitemap.xml');
const sm = read('sitemap.xml');
ok(/<urlset[^>]*sitemaps\.org\/schemas\/sitemap\/0\.9/.test(sm), 'sitemap.xml: missing urlset namespace');
const locs = [...sm.matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => m[1]);
const expect = pages.map(p => ORIGIN + (p.path === '/' ? '/' : p.path));
ok(JSON.stringify(locs) === JSON.stringify(expect), 'sitemap.xml URLs must equal the page list (canonicals)');
for (const l of locs) ok(!l.includes('#'), 'sitemap URL contains #fragment: ' + l);
ok(new Set(locs).size === locs.length, 'sitemap.xml has duplicate URLs');
for (const m of sm.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)) { const d = new Date(m[1]); ok(/^\d{4}-\d{2}-\d{2}$/.test(m[1]) && !isNaN(d) && d <= new Date(Date.now() + 864e5), 'sitemap lastmod invalid or in the future: ' + m[1]) }
const vj = JSON.parse(read('vercel.json')); ok(vj.cleanUrls === true && vj.trailingSlash === false, 'vercel.json: cleanUrls=true and trailingSlash=false required for /model/<id> URLs');

// ---- 5. sync
try { const s = require('./seo.js'); for (const p of s.problems(s.state())) err(p) } catch (e) { err('seo check failed: ' + e.message) }

for (const w of warns) console.warn('warn: ' + w);
if (errors.length) { for (const e of errors) console.error('FAIL: ' + e); console.error('\nLint failed: ' + errors.length + ' problem(s)'); process.exit(1) }
console.log('Lint OK  (' + pages.length + ' pages: JS syntax, head/OG/Twitter/canonical, H1, JSON-LD vs catalog, links, images, robots, sitemap, prerender + lastmod sync)');
