// Zero-dependency static dev server: `npm start` -> http://localhost:3000
const http=require('http'),fs=require('fs'),path=require('path');
function loadEnv(){try{for(const l of fs.readFileSync(path.join(__dirname,'..','.env'),'utf8').split(/\r?\n/)){const m=l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);if(m&&!(m[1] in process.env))process.env[m[1]]=m[2].replace(/^["']|["']$/g,'')}}catch(e){}}
loadEnv();
const ROOT=path.join(__dirname,'..'),PORT=process.env.PORT||3000;
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon','.woff2':'font/woff2','.woff':'font/woff','.txt':'text/plain; charset=utf-8'};
const ALLOW=['index.html','robots.txt','sitemap.xml','css','js','images','fonts'];
function configJs(){const e=process.env;return 'window.BYD_CONFIG='+JSON.stringify({supabaseUrl:e.SUPABASE_URL||'',supabaseAnonKey:e.SUPABASE_ANON_KEY||'',imageTransform:e.SUPABASE_IMAGE_TRANSFORM==='true'})+';\n'}
http.createServer((req,res)=>{
  let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/')p='/index.html';
  const f=path.normalize(path.join(ROOT,p));
  if(!f.startsWith(ROOT)||!ALLOW.includes(path.relative(ROOT,f).split(path.sep)[0])){res.writeHead(404);return res.end('Not found')}
  if(p==='/js/config.js'&&(process.env.SUPABASE_URL||process.env.SUPABASE_ANON_KEY)){res.writeHead(200,{'Content-Type':MIME['.js'],'Cache-Control':'no-store'});return res.end(configJs())}
  fs.readFile(f,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found')}res.writeHead(200,{'Content-Type':MIME[path.extname(f).toLowerCase()]||'application/octet-stream','Cache-Control':'no-cache'});res.end(data)});
}).listen(PORT,()=>console.log('BYD Arista website running at http://localhost:'+PORT));
