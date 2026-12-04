// Zero-dependency static build: copies the site into ./dist and injects public Supabase config from env vars.
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dist=path.join(root,'dist');
try{for(const l of fs.readFileSync(path.join(root,'.env'),'utf8').split(/\r?\n/)){const m=l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);if(m&&!(m[1] in process.env))process.env[m[1]]=m[2].replace(/^["']|["']$/g,'')}}catch(e){}
fs.rmSync(dist,{recursive:true,force:true});fs.mkdirSync(dist,{recursive:true});
for(const item of ['index.html','sitemap.xml','robots.txt','css','js','images']){fs.cpSync(path.join(root,item),path.join(dist,item),{recursive:true})}
// --- SEO: keep dist/index.html prerender in sync with js/app.js; optional SITE_URL (custom domain) + sitemap lastmod
try{const idx=path.join(dist,'index.html');fs.writeFileSync(idx,require('./prerender.js').render(fs.readFileSync(idx,'utf8'),fs.readFileSync(path.join(dist,'js','app.js'),'utf8')))}
catch(err){console.warn('SEO prerender skipped (source index.html is used as-is): '+err.message)}
(function seo(){const DEF='https://byd-bali.vercel.app',site=(process.env.SITE_URL||'').trim().replace(/\/+$/,'');
 if(site){if(!/^https:\/\/[^\s"<>]+$/.test(site)){console.warn('SITE_URL ignored (must be https://...): '+site)}
  else for(const f of ['index.html','sitemap.xml','robots.txt']){const p=path.join(dist,f);fs.writeFileSync(p,fs.readFileSync(p,'utf8').split(DEF).join(site))}}
 let d='';try{d=require('child_process').execSync('git log -1 --format=%cs -- index.html js css images',{cwd:root,stdio:['ignore','pipe','ignore']}).toString().trim()}catch(x){}
 if(/^\d{4}-\d{2}-\d{2}$/.test(d)){const p=path.join(dist,'sitemap.xml');fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace(/<lastmod>[^<]*<\/lastmod>/g,'<lastmod>'+d+'</lastmod>'))}})();
const e=process.env;
const cfg='window.BYD_CONFIG='+JSON.stringify({supabaseUrl:e.SUPABASE_URL||'',supabaseAnonKey:e.SUPABASE_ANON_KEY||'',imageTransform:e.SUPABASE_IMAGE_TRANSFORM==='true'})+';\n';
fs.writeFileSync(path.join(dist,'js','config.js'),cfg);
let n=0;(function walk(d){for(const f of fs.readdirSync(d,{withFileTypes:true})){f.isDirectory()?walk(path.join(d,f.name)):n++}})(dist);
console.log('Build OK -> dist/ ('+n+' files). Supabase configured: '+!!(e.SUPABASE_URL&&e.SUPABASE_ANON_KEY));
