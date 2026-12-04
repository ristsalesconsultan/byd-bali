// SEO prerender (zero-dependency).
// Runs the SAME code that js/app.js uses (data, templates, SEO meta/JSON-LD builders are sliced out of app.js and executed in a
// sandbox with a tiny fake DOM), so there is no second copy of any template or price to maintain.
//
// This module is a library used by scripts/pages.js (one static HTML file per URL), scripts/seo.js (sync/check),
// scripts/build.js, scripts/lint.js and scripts/dev-server.js.
//   render(html, appSrc, {origin})  -> index.html (home) with every <!--pre:...--> region and the <!--seo:...--> head block refreshed
//   generate(appSrc)                -> rendered fragments + sandbox API (M, detail(id), SEO, ...)
//
// CLI (kept for backward compatibility):  node scripts/prerender.js [--check]
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const DEFAULT_ORIGIN = 'https://byd-bali.vercel.app';

function slice(src, from, to, label) {
  const a = src.indexOf(from);
  if (a < 0) throw new Error('prerender: marker not found in app.js: ' + label + ' (start)');
  const b = to ? src.indexOf(to, a + from.length) : src.length;
  if (b < 0) throw new Error('prerender: marker not found in app.js: ' + label + ' (end)');
  return src.slice(a, b);
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---- image size (JPEG/PNG header) so <img>/og:image can carry real width/height
function imgSize(file) {
  const d = fs.readFileSync(file);
  if (d[0] === 0x89 && d[1] === 0x50) return { w: d.readUInt32BE(16), h: d.readUInt32BE(20) };
  let i = 2;
  while (i < d.length) {
    if (d[i] !== 0xFF) { i++; continue; }
    const m = d[i + 1];
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return { h: d.readUInt16BE(i + 5), w: d.readUInt16BE(i + 7) };
    i += 2 + d.readUInt16BE(i + 2);
  }
  throw new Error('imgSize: unsupported image ' + file);
}

function sandbox(appSrc) {
  const data = slice(appSrc, 'const IMG=', 'let cur=0', 'data');
  const helpers = slice(appSrc, 'const dpp=', '\n', 'helpers'); // defines im() used by the card template
  const sub = slice(appSrc, '$("#sub").innerHTML=', '\n', 'sub');
  const seo = slice(appSrc, '// seo meta', '// seo meta end', 'seo');
  const hero = slice(appSrc, '// hero', '// katalog', 'hero');
  const kat = slice(appSrc, '// katalog', '// detail kendaraan', 'katalog');
  const det = slice(appSrc, '// detail kendaraan', '// simulasi kredit', 'detail');
  const els = {};
  const el = sel => els[sel] || (els[sel] = { style: {}, dataset: {}, innerHTML: '', textContent: '', href: '', src: '', alt: '',
    classList: { toggle() {}, add() {}, remove() {}, contains() { return false } }, setAttribute() {}, addEventListener() {} });
  const sb = {
    document: { querySelector: el, querySelectorAll: () => [], getElementById: () => null, addEventListener() {} },
    addEventListener() {}, matchMedia: () => ({ matches: true }), setTimeout: f => { f(); return 0; }, setInterval: () => 0, clearInterval() {}
  };
  const script = data + '\nlet cur=0,flt="Semua",auto,GM="",gi=0,ti=2;\n' + helpers + '\n' + seo + '\n' + sub + '\n' + hero + '\n;hero(0);\n' + kat + '\n' + det +
    '\n;({M,IMG,IMGH,SEO,detail,DV,find,cv,est,rp,bnm})';
  const api = vm.runInNewContext(script, sb, { filename: 'app.js(prerender)', timeout: 5000 });
  return { api, els };
}

function generate(appSrc) {
  const { api, els } = sandbox(appSrc);
  const g = s => { if (!els[s]) throw new Error('prerender: nothing rendered for ' + s); return els[s]; };
  const detailHtml = id => { api.DV.dataset = {}; api.DV.innerHTML = ''; if (!api.detail(id)) throw new Error('prerender: unknown model ' + id); return api.DV.innerHTML; };
  return {
    sub: g('#sub').innerHTML, tabs: g('#tabs').innerHTML, chips: g('#chips').innerHTML, rail: g('#rail').innerHTML,
    hname: g('#hname').innerHTML, hdesc: esc(g('#hdesc').textContent),
    himg: { src: g('#himg').src, alt: g('#himg').alt }, hexp: g('#hexp').href, firstHero: api.IMGH[api.M[0].id],
    models: api.M.map(m => ({ id: m.id, name: m.n, variants: m.v })),
    ktbl: ktbl(api), api, detailHtml
  };
}

// Static estimate table for /simulasi-kredit (values come from the same est()/cv() used by the calculator; DP 20%, 36 months)
function ktbl(api) {
  const rows = api.M.map(m => {
    const c = api.cv(m), e = api.est(c, 2, .2);
    return '<tr><td><a href="/model/' + m.id + '">' + esc(api.bnm(m)) + '</a></td><td>' + api.rp(c[1] * 1000) + '</td><td>' + (e ? api.rp(e.dp) : '–') +
      '</td><td>' + (e ? api.rp(e.ins) + (e.ind ? ' (indikatif)' : '') : '–') + '</td></tr>';
  }).join('');
  return '<table class="tbl"><thead><tr><th>Model</th><th>Harga OTR Bali (mulai)</th><th>Est. DP 20%</th><th>Est. angsuran (36 bln)</th></tr></thead><tbody>' + rows + '</tbody></table>';
}

// ---- <head> SEO block for one page: title, description, canonical, robots, Open Graph, Twitter Card, LCP preload, JSON-LD
function seoBlock(api, kind, id, origin, opt) {
  opt = opt || {};
  const S = api.SEO(origin), m = S.meta(kind, id), url = S.U(m.path), img = S.A(m.img);
  let wh = '';
  if (opt.dims && !/^https?:/.test(m.img)) {
    const d = opt.dims(m.img);
    wh = '<meta property="og:image:width" content="' + d.w + '"><meta property="og:image:height" content="' + d.h + '">';
  }
  const t = esc(m.title), d = esc(m.desc);
  const preload = opt.preload ? '<link rel="preload" as="image" href="' + opt.preload + '" fetchpriority="high">\n' : '';
  return '<title>' + t + '</title>\n' +
    '<meta name="description" content="' + d + '">\n' +
    '<link rel="canonical" href="' + url + '">\n' +
    '<meta name="robots" content="index, follow, max-image-preview:large">\n' +
    '<meta property="og:type" content="website"><meta property="og:site_name" content="BYD Arista Denpasar"><meta property="og:locale" content="id_ID"><meta property="og:url" content="' + url + '">\n' +
    '<meta property="og:title" content="' + t + '"><meta property="og:description" content="' + d + '">\n' +
    '<meta property="og:image" content="' + img + '">' + wh + '<meta property="og:image:alt" content="' + esc(m.alt) + '">\n' +
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + t + '"><meta name="twitter:description" content="' + d + '"><meta name="twitter:image" content="' + img + '">\n' +
    preload +
    '<script type="application/ld+json" id="ldj">' + JSON.stringify(S.ld(kind, id)) + '</script>\n';
}

// ---- markup helpers shared with pages.js
const MAIN_RE = /<main id="(home|kredit|about|detail)-view"[^>]*>/g;
const ATTRS = '((?:[^>"]|"[^"]*")*)';
// exactly one <h1> per page: the heading ([data-h]) of the visible view is an <h1>, headings of hidden views are demoted
function setH(html, active) {
  return html.replace(/<main id="(home|kredit|about|detail)-view"[\s\S]*?<\/main>/g, (block, name) => {
    const on = name === active;
    if (on) return block.replace(new RegExp('<div role="heading" aria-level="2"' + ATTRS + '>([\\s\\S]*?)<\\/div>', 'g'),
      (m, a, c) => /\bdata-h\b/.test(a) ? '<h1' + a + '>' + c + '</h1>' : m);
    return block.replace(new RegExp('<h1' + ATTRS + '>([\\s\\S]*?)<\\/h1>', 'g'),
      (m, a, c) => /\bdata-h\b/.test(a) ? '<div role="heading" aria-level="2"' + a + '>' + c + '</div>' : m);
  });
}
function setView(html, active, detailId, detailInner) {
  html = html.replace(MAIN_RE, (tag, name) => '<main id="' + name + '-view"' + (name === active ? '' : ' class="hidden"') + (name === 'detail' && detailId ? ' data-m="' + detailId + '"' : '') + '>');
  return html.replace(/(<main id="detail-view"[^>]*>)<\/main>/, (m, open) => open + (detailInner || '') + '</main>');
}
const put = (h, key, val) => {
  const a = '<!--pre:' + key + '-->', b = '<!--/pre:' + key + '-->';
  const i = h.indexOf(a), j = h.indexOf(b);
  if (i < 0 || j < i) throw new Error('prerender: marker <!--pre:' + key + '--> missing in index.html');
  return h.slice(0, i + a.length) + val + h.slice(j);
};

function render(html, appSrc, o) {
  o = o || {};
  const origin = o.origin || DEFAULT_ORIGIN, r = generate(appSrc);
  let h = html;
  for (const k of ['sub', 'tabs', 'chips', 'rail', 'hname', 'hdesc', 'ktbl']) h = put(h, k, r[k]);
  const img = /<img id="himg"[^>]*>/;
  if (!img.test(h)) throw new Error('prerender: #himg not found');
  h = h.replace(img, () => '<img id="himg" alt="' + esc(r.himg.alt) + '" src="' + r.himg.src + '" fetchpriority="high" decoding="async" style="opacity:0">');
  const hexp = /(id="hexp" href=")[^"]*(")/;
  if (!hexp.test(h)) throw new Error('prerender: #hexp not found');
  h = h.replace(hexp, (m, a, b) => a + r.hexp + b);
  const a = h.indexOf('<!--seo:start-->'), b = h.indexOf('<!--seo:end-->');
  if (a < 0 || b < a) throw new Error('prerender: <!--seo:start/end--> markers missing in index.html');
  h = h.slice(0, a + 16) + '\n' + seoBlock(r.api, 'home', '', origin, { preload: r.firstHero, dims: p => imgSize(path.join(root, p.replace(/^\//, ''))) }) + h.slice(b);
  return setH(setView(h, 'home'), 'home');
}

module.exports = { render, generate, seoBlock, setH, setView, imgSize, esc, put, DEFAULT_ORIGIN };

if (require.main === module) {
  const idx = path.join(root, 'index.html');
  const cur = fs.readFileSync(idx, 'utf8');
  const next = render(cur, fs.readFileSync(path.join(root, 'js', 'app.js'), 'utf8'));
  if (process.argv.includes('--check')) {
    if (cur !== next) { console.error('index.html prerender is out of date. Run: npm run seo:sync'); process.exit(1); }
    console.log('prerender in sync');
  } else if (cur !== next) { fs.writeFileSync(idx, next); console.log('index.html prerender updated'); }
  else console.log('index.html prerender already up to date');
}
