// Zero-dependency dev server: `npm start` -> http://localhost:3000. Serves the same prerendered pages as the build (/, /model/<id>, /simulasi-kredit).
const http=require('http'),fs=require('fs'),path=require('path');
function loadEnv(){try{for(const l of fs.readFileSync(path.join(__dirname,'..','.env'),'utf8').split(/\r?\n/)){const m=l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);if(m&&!(m[1] in process.env))process.env[m[1]]=m[2].replace(/^["']|["']$/g,'')}}catch(e){}}
loadEnv();
const {buildPages}=require('./pages.js');
const ROOT=path.join(__dirname,'..'),PORT=process.env.PORT||3000;
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon','.woff2':'font/woff2','.woff':'font/woff','.txt':'text/plain; charset=utf-8','.xml':'application/xml'};
const ALLOW=['robots.txt','sitemap.xml','css','js','images','fonts'];
function configJs(){const e=process.env,o=(e.SITE_URL||'').trim()||require('./prerender.js').DEFAULT_ORIGIN;return 'window.BYD_CONFIG='+JSON.stringify(Object.assign({supabaseUrl:e.SUPABASE_URL||'',supabaseAnonKey:e.SUPABASE_ANON_KEY||'',imageTransform:e.SUPABASE_IMAGE_TRANSFORM==='true'},require('./ga-config.js').gaConfig(e,o)))+';\n'}
http.createServer((req,res)=>{
  let p=decodeURIComponent(req.url.split('?')[0]);if(p!=='/')p=p.replace(/\/+$/,'');
  const send=(c,t,b)=>{res.writeHead(c,{'Content-Type':t,'Cache-Control':'no-cache'});res.end(b)};
  try{const pg=buildPages().find(x=>x.path===p);if(pg)return send(200,MIME['.html'],pg.html)}catch(e){return send(500,'text/plain','Page build error: '+e.message)}
  const f=path.normalize(path.join(ROOT,p));
  if(!f.startsWith(ROOT)||!ALLOW.includes(path.relative(ROOT,f).split(path.sep)[0])){return send(404,MIME['.html'],fs.readFileSync(path.join(ROOT,'404.html')))}
  if(p==='/js/config.js'&&(process.env.SUPABASE_URL||process.env.SUPABASE_ANON_KEY||process.env.GA_MEASUREMENT_ID))return send(200,MIME['.js'],configJs());
  fs.readFile(f,(err,data)=>{if(err)return send(404,MIME['.html'],fs.readFileSync(path.join(ROOT,'404.html')));send(200,MIME[path.extname(f).toLowerCase()]||'application/octet-stream',data)});
}).listen(PORT,()=>console.log('BYD Arista website running at http://localhost:'+PORT));
