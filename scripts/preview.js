// Serve ./dist with Vercel-like semantics (cleanUrls, trailingSlash:false, 404.html) -> http://localhost:4173
const http=require('http'),fs=require('fs'),path=require('path');
const D=path.join(__dirname,'..','dist'),PORT=process.env.PORT||4173;
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.xml':'application/xml','.txt':'text/plain; charset=utf-8','.json':'application/json'};
const isF=f=>{try{return fs.statSync(f).isFile()}catch(e){return false}};
http.createServer((q,r)=>{const u=new URL(q.url,'http://x');let p=decodeURIComponent(u.pathname);const go=(c,l)=>{r.writeHead(c,{Location:l+u.search});r.end()};
 if(p==='/model'||p==='/model/')return go(307,'/#models');
 if(p==='/index.html')return go(308,'/');if(p!=='/'&&p.endsWith('.html')&&!p.startsWith('/404'))return go(308,p.slice(0,-5));
 if(p!=='/'&&p.endsWith('/'))return go(308,p.replace(/\/+$/,''));
 const base=path.normalize(path.join(D,p));if(!base.startsWith(D))return(r.writeHead(400),r.end());
 const f=[base,base+'.html',path.join(base,'index.html')].find(isF);
 if(!f){r.writeHead(404,{'Content-Type':MIME['.html']});return r.end(fs.readFileSync(path.join(D,'404.html')))}
 r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(PORT,()=>console.log('Preview http://localhost:'+PORT));
