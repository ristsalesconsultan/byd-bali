// Zero-dependency static build -> ./dist
//   dist/index.html, dist/simulasi-kredit.html, dist/model/<id>.html (one prerendered file per URL; Vercel cleanUrls serves them without ".html")
//   dist/404.html, dist/sitemap.xml (generated from seo-lastmod.json), dist/robots.txt, css/, js/, images/
// Optional env: SITE_URL (custom domain, https://...), SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_IMAGE_TRANSFORM.
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dist=path.join(root,'dist');
try{for(const l of fs.readFileSync(path.join(root,'.env'),'utf8').split(/\r?\n/)){const m=l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);if(m&&!(m[1] in process.env))process.env[m[1]]=m[2].replace(/^["']|["']$/g,'')}}catch(e){}
// Prices are formatted with Intl (id-ID). A Node without full ICU would print 207,000,000 instead of 207.000.000 in every page, so fail loudly.
if((1234567).toLocaleString('id-ID')!=='1.234.567'){console.error('Build aborted: this Node.js lacks full ICU (id-ID number format). Use an official Node >= 18 build.');process.exit(1)}
const {buildPages,fingerprint,sitemapXml}=require('./pages.js'),pre=require('./prerender.js');
const DEF=pre.DEFAULT_ORIGIN;let site=(process.env.SITE_URL||'').trim().replace(/\/+$/,'');
if(site&&!/^https:\/\/[^\s"<>]+$/.test(site)){console.warn('SITE_URL ignored (must be https://...): '+site);site=''}
const origin=site||DEF;
fs.rmSync(dist,{recursive:true,force:true});fs.mkdirSync(dist,{recursive:true});
for(const item of ['css','js','images']){fs.cpSync(path.join(root,item),path.join(dist,item),{recursive:true})}
const w=(f,c)=>{const p=path.join(dist,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,c)};
// pages (+ fingerprints computed on the default-origin build so they never depend on SITE_URL)
const base=buildPages(),pages=site?buildPages({origin:site}):base;
for(const p of pages)w(p.file,p.html);
w('404.html',fs.readFileSync(path.join(root,'404.html'),'utf8'));
// sitemap: lastmod comes from seo-lastmod.json (updated by `npm run seo:sync` when real content changes)
let mf={};try{mf=JSON.parse(fs.readFileSync(path.join(root,'seo-lastmod.json'),'utf8'))}catch(e){}
const stale=base.filter(p=>!mf[p.path]||mf[p.path].hash!==fingerprint(p));
if(stale.length)console.warn('WARNING: page content changed since the last `npm run seo:sync` (sitemap lastmod may be outdated): '+stale.map(p=>p.path).join(', '));
for(const p of pages)if(!mf[p.path])mf[p.path]={lastmod:new Date().toISOString().slice(0,10)};
w('sitemap.xml',sitemapXml(pages,mf,origin));
let robots=fs.readFileSync(path.join(root,'robots.txt'),'utf8');if(site)robots=robots.split(DEF).join(site);w('robots.txt',robots);
const e=process.env;
const ga=require('./ga-config.js').gaConfig(e,origin);
const cfg='window.BYD_CONFIG='+JSON.stringify(Object.assign({supabaseUrl:e.SUPABASE_URL||'',supabaseAnonKey:e.SUPABASE_ANON_KEY||'',imageTransform:e.SUPABASE_IMAGE_TRANSFORM==='true'},ga))+';\n';
w('js/config.js',cfg);
let n=0;(function walk(d){for(const f of fs.readdirSync(d,{withFileTypes:true})){f.isDirectory()?walk(path.join(d,f.name)):n++}})(dist);
console.log('Build OK -> dist/ ('+n+' files, '+pages.length+' pages + 404). Supabase configured: '+!!(e.SUPABASE_URL&&e.SUPABASE_ANON_KEY)+'. Google Analytics: '+(ga.gaId?'ON ('+ga.gaId+', consent '+ga.gaConsent+', hosts '+ga.gaHosts.join('/')+')':'off (no GA_MEASUREMENT_ID)'));
