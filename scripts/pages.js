// One static HTML file per URL, derived from the single source of truth (index.html + js/app.js).
//   /                    -> index.html            (home)
//   /simulasi-kredit     -> simulasi-kredit.html  (credit simulation view)
//   /model/<id>          -> model/<id>.html       (one per active model in the catalog)
// Every page is the full app shell (so client-side navigation, forms, lightbox, popup, i18n, Supabase keep working) with:
// its own <head> SEO block, the matching view visible, that view's content already in the HTML, exactly one <h1>.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const pre = require('./prerender.js');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

function buildPages(o) {
  o = o || {};
  const origin = (o.origin || pre.DEFAULT_ORIGIN).replace(/\/+$/, '');
  const app = read('js/app.js'), home = pre.render(read('index.html'), app, { origin });
  const r = pre.generate(app), api = r.api;
  const dims = p => pre.imgSize(path.join(root, p.replace(/^\//, '')));
  const seoRe = /<!--seo:start-->[\s\S]*?(?=<!--seo:end-->)/;
  const himg = /<img id="himg"[^>]*>/;
  const pages = [{ kind: 'home', id: '', path: '/', file: 'index.html', html: home }];

  const derive = (kind, id, active, inner, preload) => {
    let h = home.replace(seoRe, () => '<!--seo:start-->\n' + pre.seoBlock(api, kind, id, origin, { dims, preload }));
    h = pre.setH(pre.setView(h, active, id, inner), active);
    // the hero photo of the (hidden) home view must not be fetched on other pages; app.js sets its src when the home view is shown
    h = h.replace(himg, tag => '<img id="himg" alt="' + (tag.match(/alt="([^"]*)"/) || [, ''])[1] + '" decoding="async" style="opacity:0">');
    return h;
  };

  pages.push({ kind: 'kredit', id: '', path: '/simulasi-kredit', file: 'simulasi-kredit.html', html: derive('kredit', '', 'kredit', '', null) });

  for (const m of api.M) {
    const main = api.IMG[m.id][0], d = dims(main);
    let inner = r.detailHtml(m.id);
    // LCP image: real intrinsic size (no layout shift) and high fetch priority; it is also preloaded in <head>
    inner = inner.replace(/<img id="gmain" src="([^"]*)" alt="([^"]*)">/, (t, src, alt) => '<img id="gmain" src="' + src + '" alt="' + alt + '" width="' + d.w + '" height="' + d.h + '" fetchpriority="high" decoding="async">');
    pages.push({ kind: 'model', id: m.id, path: '/model/' + m.id, file: 'model/' + m.id + '.html', html: derive('model', m.id, 'detail', inner, main) });
  }
  return pages;
}

// content fingerprint: final HTML + bytes of every local image it references
function fingerprint(page) {
  const h = crypto.createHash('sha256').update(page.html);
  const imgs = [...new Set([...page.html.matchAll(/["'(](\/images\/[^"')\s]+)/g)].map(m => m[1]))].sort();
  for (const i of imgs) { try { h.update(i).update(fs.readFileSync(path.join(root, i))) } catch (e) { h.update('missing:' + i) } }
  return h.digest('hex').slice(0, 16);
}

function sitemapXml(pages, manifest, origin) {
  const body = pages.map(p => '  <url>\n    <loc>' + origin + (p.path === '/' ? '/' : p.path) + '</loc>\n    <lastmod>' + manifest[p.path].lastmod + '</lastmod>\n  </url>').join('\n');
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + '\n</urlset>\n';
}

module.exports = { buildPages, fingerprint, sitemapXml, root };
