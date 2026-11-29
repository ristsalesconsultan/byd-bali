// Zero-dependency static build: copies the site into ./dist and injects public Supabase config from env vars.
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dist=path.join(root,'dist');
try{for(const l of fs.readFileSync(path.join(root,'.env'),'utf8').split(/\r?\n/)){const m=l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);if(m&&!(m[1] in process.env))process.env[m[1]]=m[2].replace(/^["']|["']$/g,'')}}catch(e){}
fs.rmSync(dist,{recursive:true,force:true});fs.mkdirSync(dist,{recursive:true});
for(const item of ['index.html','sitemap.xml','robots.txt','css','js','images']){fs.cpSync(path.join(root,item),path.join(dist,item),{recursive:true})}
const e=process.env;
const cfg='window.BYD_CONFIG='+JSON.stringify({supabaseUrl:e.SUPABASE_URL||'',supabaseAnonKey:e.SUPABASE_ANON_KEY||'',imageTransform:e.SUPABASE_IMAGE_TRANSFORM==='true'})+';\n';
fs.writeFileSync(path.join(dist,'js','config.js'),cfg);
let n=0;(function walk(d){for(const f of fs.readdirSync(d,{withFileTypes:true})){f.isDirectory()?walk(path.join(d,f.name)):n++}})(dist);
console.log('Build OK -> dist/ ('+n+' files). Supabase configured: '+!!(e.SUPABASE_URL&&e.SUPABASE_ANON_KEY));
