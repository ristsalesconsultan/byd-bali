// SEO sync / check.
//   node scripts/seo.js          (npm run seo:sync)  rewrite index.html prerender, update seo-lastmod.json, rewrite sitemap.xml
//   node scripts/seo.js --check                      exit 1 when any of them is out of date (used by npm run lint)
//
// <lastmod> follows real content changes: seo-lastmod.json stores a fingerprint of every page's final HTML (and the image files it uses).
// When a fingerprint changes, `seo:sync` sets that page's lastmod to today; unchanged pages keep their old date.
// The build only reads this file, so it never invents a date (no dependency on git metadata being present at build time).
const fs = require('fs'), path = require('path');
const { buildPages, fingerprint, sitemapXml, root } = require('./pages.js');
const pre = require('./prerender.js');
const MF = path.join(root, 'seo-lastmod.json'), today = process.env.SEO_TODAY || new Date().toISOString().slice(0, 10);
const rd = f => { try { return fs.readFileSync(path.join(root, f), 'utf8') } catch (e) { return '' } };

function state() {
  const idx = pre.render(rd('index.html'), rd('js/app.js'));
  const pages = buildPages();
  const old = (() => { try { return JSON.parse(rd('seo-lastmod.json')) } catch (e) { return {} } })();
  const next = {}, changed = [];
  for (const p of pages) {
    const fp = fingerprint(p), o = old[p.path];
    if (o && o.hash === fp) next[p.path] = o; else { next[p.path] = { hash: fp, lastmod: today }; changed.push(p.path) }
  }
  const stale = Object.keys(old).filter(k => !next[k]);
  return { idx, pages, old, next, changed, stale, sitemap: sitemapXml(pages, next, pre.DEFAULT_ORIGIN) };
}
function problems(s) {
  const out = [];
  if (rd('index.html') !== s.idx) out.push('index.html prerender is out of date with js/app.js');
  if (s.changed.length || s.stale.length) out.push('seo-lastmod.json is out of date (content changed: ' + s.changed.concat(s.stale).join(', ') + ')');
  if (rd('sitemap.xml') !== s.sitemap) out.push('sitemap.xml is out of date');
  return out;
}
module.exports = { state, problems, MF };

if (require.main === module) {
  const s = state();
  if (process.argv.includes('--check')) {
    const p = problems(s);
    if (p.length) { p.forEach(x => console.error(x)); console.error('Run: npm run seo:sync'); process.exit(1) }
    console.log('SEO files in sync (' + s.pages.length + ' pages)');
  } else {
    // index.html changes the home fingerprint, so write it first and recompute once
    if (rd('index.html') !== s.idx) fs.writeFileSync(path.join(root, 'index.html'), s.idx);
    const t = state();
    fs.writeFileSync(MF, JSON.stringify(t.next, null, 2) + '\n');
    fs.writeFileSync(path.join(root, 'sitemap.xml'), t.sitemap);
    console.log('seo:sync done. Pages: ' + t.pages.length + '. lastmod updated for: ' + (t.changed.length ? t.changed.join(', ') : 'none'));
  }
}
