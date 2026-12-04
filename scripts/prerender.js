// SEO prerender (zero-dependency).
// Writes the *initial* HTML of the hero, model menu, filter chips and catalog cards into index.html so crawlers
// (and users before JS runs) see real content. The markup is produced by running the SAME code that js/app.js uses
// (data + templates are sliced out of app.js and executed in a sandbox with a tiny fake DOM), so there is no second
// copy of the template to maintain. app.js replaces these nodes via innerHTML on load => no duplicated text.
//
//   node scripts/prerender.js           -> rewrite index.html in place   (npm run seo:sync)
//   node scripts/prerender.js --check   -> exit 1 if index.html is out of date (used by npm run lint)
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');

function slice(src, from, to, label) {
  const a = src.indexOf(from);
  if (a < 0) throw new Error('prerender: marker not found in app.js: ' + label + ' (start)');
  const b = to ? src.indexOf(to, a + from.length) : src.length;
  if (b < 0) throw new Error('prerender: marker not found in app.js: ' + label + ' (end)');
  return src.slice(a, b);
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function generate(appSrc) {
  const data = slice(appSrc, 'const IMG=', 'let cur=0', 'data');
  const helpers = slice(appSrc, 'const dpp=', '\n', 'helpers'); // defines im() used by the card template
  const sub = slice(appSrc, '$("#sub").innerHTML=', '\n', 'sub');
  const hero = slice(appSrc, '// hero', '// katalog', 'hero');
  const kat = slice(appSrc, '// katalog', '// detail kendaraan', 'katalog');
  const els = {};
  const el = sel => els[sel] || (els[sel] = { style: {}, dataset: {}, innerHTML: '', textContent: '', href: '', src: '', alt: '',
    classList: { toggle() {}, add() {}, remove() {} }, setAttribute() {}, addEventListener() {} });
  const sandbox = {
    document: { querySelector: el, querySelectorAll: () => [], getElementById: () => null },
    matchMedia: () => ({ matches: true }), setTimeout: f => { f(); return 0; }, setInterval: () => 0, clearInterval() {}
  };
  const script = data + '\nlet cur=0,flt="Semua",auto;\n' + helpers + '\n' + sub + '\n' + hero + '\n' + kat + '\n;({M,IMGH})';
  const out = vm.runInNewContext(script, sandbox, { filename: 'app.js(prerender)', timeout: 5000 });
  const g = s => { if (!els[s]) throw new Error('prerender: nothing rendered for ' + s); return els[s]; };
  return {
    sub: g('#sub').innerHTML, tabs: g('#tabs').innerHTML, chips: g('#chips').innerHTML, rail: g('#rail').innerHTML,
    hname: g('#hname').innerHTML, hdesc: esc(g('#hdesc').textContent),
    himg: { src: g('#himg').src, alt: g('#himg').alt }, hexp: g('#hexp').href, firstHero: out.IMGH[out.M[0].id], models: out.M.map(m => ({ id: m.id, name: m.n, variants: m.v }))
  };
}

function render(html, appSrc) {
  const r = generate(appSrc);
  const put = (h, key, val) => {
    const a = '<!--pre:' + key + '-->', b = '<!--/pre:' + key + '-->';
    const i = h.indexOf(a), j = h.indexOf(b);
    if (i < 0 || j < i) throw new Error('prerender: marker <!--pre:' + key + '--> missing in index.html');
    return h.slice(0, i + a.length) + val + h.slice(j);
  };
  let h = html;
  for (const k of ['sub', 'tabs', 'chips', 'rail', 'hname', 'hdesc']) h = put(h, k, r[k]);
  const img = /<img id="himg"[^>]*>/;
  if (!img.test(h)) throw new Error('prerender: #himg not found');
  h = h.replace(img, () => '<img id="himg" alt="' + esc(r.himg.alt) + '" src="' + r.himg.src + '" fetchpriority="high" decoding="async" style="opacity:0">');
  const pre = /<link rel="preload" as="image" href="[^"]*"/;
  if (!pre.test(h)) throw new Error('prerender: hero preload link not found');
  h = h.replace(pre, () => '<link rel="preload" as="image" href="' + r.firstHero + '"');
  const hexp = /(id="hexp" href=")[^"]*(")/;
  if (!hexp.test(h)) throw new Error('prerender: #hexp not found');
  h = h.replace(hexp, (m, a, b) => a + r.hexp + b);
  return h;
}

module.exports = { render, generate };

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
