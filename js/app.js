const IMG={
 "atto-1": [
  "/images/vehicles/gallery/atto-1/01.jpg"
 ],
 "atto-3": [
  "/images/vehicles/gallery/atto-3/01.jpg"
 ],
 "dolphin": [
  "/images/vehicles/gallery/dolphin/01.jpg"
 ],
 "sealion-7": [
  "/images/vehicles/gallery/sealion-7/01.jpg"
 ],
 "seal": [
  "/images/vehicles/gallery/seal/01.jpg"
 ],
 "m6": [
  "/images/vehicles/gallery/m6/01.jpg"
 ],
 "m6-dm": [
  "/images/vehicles/gallery/m6-dm/01.jpg"
 ],
 "titan-7-dm": [
  "/images/vehicles/gallery/titan-7-dm/01.jpg"
 ],
 "denza-d9": [
  "/images/vehicles/gallery/denza-d9/01.jpg"
 ],
 "denza-z9-gt": [
  "/images/vehicles/gallery/denza-z9-gt/01.jpg"
 ]
};
const IMGH={
 "atto-1": "/images/vehicles/hero/atto-1.jpg",
 "atto-3": "/images/vehicles/hero/atto-3.jpg",
 "dolphin": "/images/vehicles/hero/dolphin.jpg",
 "sealion-7": "/images/vehicles/hero/sealion-7.jpg",
 "seal": "/images/vehicles/hero/seal.jpg",
 "m6": "/images/vehicles/hero/m6.jpg",
 "m6-dm": "/images/vehicles/hero/m6-dm.jpg",
 "titan-7-dm": "/images/vehicles/hero/titan-7-dm.jpg",
 "denza-d9": "/images/vehicles/hero/denza-d9.jpg",
 "denza-z9-gt": "/images/vehicles/hero/denza-z9-gt.jpg"
};
const WA="6287713750093",PHOTOS_ENABLED=false,SLOTS=["hero","front","side","rear","interior","detail"],T=[12,24,36,48,60];
const BR=m=>/^Denza/.test(m.n)?"":"BYD ",bnm=m=>BR(m)+m.n;
const $=s=>document.querySelector(s),rp=n=>"Rp "+Math.round(n).toLocaleString("id-ID"),RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
const wa=t=>"https://wa.me/"+WA+"?text="+encodeURIComponent(t);
// Skema acuan: [OTR acuan (ribu Rp), DP acuan per tenor 12..60, angsuran acuan per tenor]
const P={a1s:[207000,[38025,38025,38025,38025,38275],[16090,8584,6210,4979,4253]],
a1d:[218000,[39569,39569,39569,39819,39819],[16948,9042,6542,5245,4480]],
a1p:[253000,[45040,45290,45290,45290,45290],[19631,10461,7568,6067,5183]],
a3:[433000,[68130,68130,68130,68130,68530],[33650,17930,12958,10378,8856]],
m6s:[413000,[65030,65030,65030,65030,65430],[32126,17118,12371,9908,8455]],
m6c:[463000,[72780,72780,72780,73180,73180],[35935,19148,13838,11083,9458]],
m67:[453000,[71230,71230,71230,71630,71630],[35173,18742,13545,10848,9257]],
dmc:[310800,[52297,52297,52297,52297,52297],[24241,12917,9335,7476,6380]],
dmd:[330800,[55597,55597,55597,55597,55597],[25758,13725,9919,7944,6779]],
dmx:[372800,[62527,62527,62527,62527,62527],[28945,15424,11146,8927,7618]],
dmx6:[402800,[63449,63449,63449,63449,63449],[31349,16704,12072,9668,8251]],
dmx7:[392800,[65827,65827,65827,65827,65827],[30462,16232,11731,9395,8018]],
seal:[887000,[125595,125595,125595,126345,126345],[69350,36924,26666,21342,18203]],
sl7:[897000,[126995,126995,126995,127745,127745],[70125,37337,26964,21581,18406]]};
// Skema indikatif (Titan 7 DM): rata-rata rasio (angsuran x tenor / pembiayaan) dari skema acuan yang tersedia
P.avg=(()=>{const ks=Object.keys(P);return[100000,[0,0,0,0,0],T.map((t,i)=>{const f=ks.reduce((q,k)=>{const r=P[k];return q+r[2][i]*t/(r[0]-r[1][i])},0)/ks.length;return 100000*f/t})]})();
// Varian: [nama, OTR Bali (ribu Rp; 0 = belum tersedia), kunci skema, km, kWh, flag 1/2]. Sumber OTR Bali: price list dealer.
const M=[
{id:"atto-1",n:"Atto 1",t:"Hatchback",d:"EV hatchback perkotaan.",v:[["Standar",207000,"a1s",300,30.08],["Dynamic",218000,"a1d",300,30.08],["Premium",253000,"a1p",380,38.88]]},
{id:"atto-3",n:"Atto 3",t:"SUV",d:"SUV listrik varian Advance+.",v:[["Advance+",433000,"a3",410,49.92]]},
{id:"dolphin",n:"Dolphin",t:"Hatchback",d:"Hatchback listrik; harga termasuk wall charging.",v:[["Premium",447000,"avg",490,60.48]]},
{id:"sealion-7",n:"Sealion 7",t:"SUV",d:"SUV listrik; varian Performance sudah termasuk wall charging.",v:[["Performance",737000,"avg",542,82.56],["Lavender",897000,"sl7",567,82.56]]},
{id:"seal",n:"Seal",t:"Sedan",d:"Sedan listrik; varian Performance sudah termasuk wall charging.",v:[["Performance",768000,"avg",650,82.56],["Lavender",887000,"seal",580,82.56]]},
{id:"m6",n:"M6",t:"MPV",d:"MPV listrik keluarga: 7 seater dan captain seat.",v:[["Standar",413000,"m6s",450,58],["Superior 7 Seater",453000,"m67",600,75.6],["Superior Captain Seat",463000,"m6c",600,75.6]]},
{id:"m6-dm",n:"M6 DM",t:"MPV",d:"MPV plug-in hybrid (DM).",v:[["Classic Standard",310800,"dmc",">1.300",7.4],["Classic Dynamic",330800,"dmd",">1.300",7.4],["Cross Advance",372800,"dmx",">1.300",18.3],["Cross Superior 7 Seat",392800,"dmx7",">1.300",18.3],["Cross Superior Captain Seat",402800,"dmx6",">1.300",18.3]]},
{id:"titan-7-dm",n:"Titan 7 DM",t:"SUV",d:"Urban Adventure Redefined.",v:[["Premium",670000,"avg",110,26.6],["Performance",770000,"avg",155,35.6]]},
{id:"denza-d9",n:"Denza D9",t:"MPV",d:"MPV listrik premium dengan FLASH Charging.",v:[["D9",1099000,"none",600,103]],sp:[["Daya / Torsi","230 kW / 360 Nm"],["Baterai","103,0 kWh"],["Jarak tempuh","600 km"],["Pengisian","FLASH Charging"]]},
{id:"denza-z9-gt",n:"Denza Z9 GT",t:"Grand Tourer",d:"Grand tourer listrik performa tinggi dengan FLASH Charging.",v:[["Z9 GT",2269000,"none",701,122.49]],sp:[["Daya / Torsi","850 kW / 1.210 Nm"],["Baterai","122,49 kWh"],["Jarak tempuh","701 km"],["Pengisian","FLASH Charging"]]}];
const find=id=>M.find(m=>m.id==id),cv=m=>m.v.filter(v=>v[1]).sort((a,b)=>a[1]-b[1])[0];
// Estimasi: DP = OTR Bali × persen DP; angsuran diskalakan proporsional terhadap sisa pembiayaan
function est(v,i,pct){const r=P[v[2]];if(!r||!v[1])return null;const B=v[1]*1000,dp=Math.round(B*pct/1000)*1000,fin=B-dp,ins=Math.round(r[2][i]*fin/((r[0]-r[1][i])*1000))*1000;return{B,pct,dp,fin,ins,tot:ins*T[i],all:dp+ins*T[i],r,ind:v[2]=="avg"}}
let cur=0,flt="Semua",ti=2,auto,GM="",gi=0;const CUST={name:"",wa:"",email:""},LAST={};const CK="byd-cust";function saveCust(){try{sessionStorage.setItem(CK,JSON.stringify({name:CUST.name,wa:CUST.wa,email:CUST.email,id:CUST.id||null}))}catch(e){}}
try{const o=JSON.parse(sessionStorage.getItem(CK)||"null");if(o&&o.name){Object.assign(CUST,o);const f=(i,v)=>{const el=document.getElementById(i);if(el&&!el.value)el.value=v||""};f("cn",o.name);f("cw",o.wa);f("cm",o.email)}}catch(e){}
// Supabase (Edge Function + REST). Not configured => preview mode, nothing is saved.
const SB={url:(BYD_CONFIG.supabaseUrl||"").replace(/\/$/,""),key:BYD_CONFIG.supabaseAnonKey||""};SB.on=!!(SB.url&&SB.key);
const AID=(()=>{try{let a=localStorage.getItem("byd-aid");if(!a){a=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():"a"+Date.now().toString(36)+Math.random().toString(36).slice(2,10);localStorage.setItem("byd-aid",a)}return a}catch(e){return "a"+Math.random().toString(36).slice(2,12)}})();/* anonymous visitor id only; customer data is never kept in the browser as a database */
async function sbFn(p,ka,ms){if(!SB.on)return{ok:false,reason:"not_configured"};const c=p.customer||{};let fn,args;
switch(p.type){
case"credit_lead":fn="submit_credit_lead";args={p_name:c.name,p_phone:c.whatsapp,p_email:c.email,p_source:p.page,p_hp:p.hp||""};break;
case"credit_simulation":fn="submit_credit_simulation";args={p_name:c.name,p_phone:c.whatsapp,p_email:c.email,p_vehicle_model:p.vehicle_model,p_vehicle_variant:p.vehicle_variant,p_otr_price:p.otr_price,p_dp_percent:p.dp_percent,p_dp_amount:p.dp_amount,p_financing_amount:p.financing_amount,p_tenor_months:p.tenor_months,p_estimated_installment:p.estimated_installment,p_interest_assumption:p.interest_assumption||{},p_is_indicative:!!p.is_indicative,p_source:p.page,p_hp:p.hp||""};break;
case"test_drive":fn="submit_test_drive";args={p_name:c.name,p_phone:c.whatsapp,p_email:c.email||null,p_vehicle_model:p.vehicle_model,p_vehicle_variant:p.vehicle_variant,p_location_type:p.location_type,p_preferred_date:p.preferred_date,p_preferred_time:p.preferred_time,p_notes:p.notes||null,p_source:p.page,p_hp:p.hp||""};break;
case"whatsapp_click":fn="track_whatsapp_click";args={p_anonymous_id:AID,p_phone:c.whatsapp||null,p_page:p.page,p_interaction_type:p.interaction_type,p_vehicle_model:p.vehicle_model||null,p_simulation_id:p.simulation_id||null,p_booking_id:p.booking_id||null,p_message:p.message||null};break;
default:return{ok:false,reason:"unknown_type"}}
const ac=new AbortController(),to=setTimeout(()=>ac.abort(),ms||9000),h={"Content-Type":"application/json",apikey:SB.key};if(/^eyJ/.test(SB.key))h.Authorization="Bearer "+SB.key;
try{const r=await fetch(SB.url+"/rest/v1/rpc/"+fn,{method:"POST",keepalive:!!ka,signal:ac.signal,headers:h,body:JSON.stringify(args)});const j=await r.json().catch(()=>({}));return r.ok&&j&&j.ok?{ok:true,id:j.id,customer_id:j.customer_id}:{ok:false,reason:(j&&(j.error||j.message))||"http_"+r.status}}catch(e){return{ok:false,reason:"network"}}finally{clearTimeout(to)}}
const dpp=()=>Math.min(90,Math.max(0,parseFloat(String($("#kdp").value).replace(",","."))||0))/100,im=(m,i=0)=>`<img src="${IMG[m.id][i]}" alt="${bnm(m)} ${m.t}" loading="lazy" decoding="async">`;
$("#sub").innerHTML=M.map(m=>`<a href="/model/${m.id}">${m.n}</a>`).join("");
/* Mobile nav: one state function keeps panel, scroll lock (html.nav-open), aria-expanded and the ☰/✕ icon in sync. */
const NV=$("#mn"),BG=$("#bg"),navOpen=()=>NV.classList.contains("open"),modalOpen=()=>["#lp","#lb","#tdc"].some(q=>{const x=$(q);return x&&!x.hidden});
function navSet(o){NV.classList.toggle("open",o);document.documentElement.classList.toggle("nav-open",o);BG.setAttribute("aria-expanded",o?"true":"false");BG.textContent=o?"✕":"☰"}
BG.onclick=()=>navSet(!navOpen());
NV.addEventListener("click",e=>{if(e.target.closest("a"))navSet(false)});/* any link closes the menu */
document.addEventListener("click",e=>{if(navOpen()&&!e.target.closest("#mn,#bg"))navSet(false)});/* tap outside the panel (logo / header strip) closes it */
addEventListener("keydown",e=>{if(e.key=="Escape"&&navOpen()&&!modalOpen()){navSet(false);BG.focus()}});
addEventListener("resize",()=>{if(navOpen()&&getComputedStyle(BG).display=="none")navSet(false)});/* left the mobile layout (e.g. rotated/resized past the breakpoint): reset state + release scroll lock */
$("#fab").href=wa("Halo BYD Arista Denpasar, saya ingin bertanya tentang BYD.");$("#dwa").href=$("#fab").href;
let tk=0;addEventListener("scroll",()=>{if(tk)return;tk=requestAnimationFrame(()=>{tk=0;document.querySelector("header").classList.toggle("sc",scrollY>40);if(!RM)$("#bigname").style.transform=`translate3d(0,${scrollY*.12}px,0)`})},{passive:true});
// seo meta (sumber tunggal judul, deskripsi, JSON-LD; dipakai juga oleh scripts/prerender.js dan scripts/pages.js)
const DEALER={name:"Showroom BYD Arista Denpasar",alt:"BYD Arista Denpasar",street:"Jl. Gatot Subroto Barat No.99A, Pemecutan Kaja, Denpasar Utara",city:"Denpasar",region:"Bali",zip:"80111"};
const jt=n=>{const b=n>=1e9,x=n/(b?1e9:1e6);return"Rp "+String(+x.toFixed(3)).replace(".",",")+(b?" Miliar":" Juta")};/* konversi eksak dari harga katalog */
const pw=m=>/-dm$/.test(m.id)?"plug-in hybrid":"listrik";
function SEO(o){const U=p=>o+p,A=p=>/^https?:/.test(p)?p:o+p,id={site:o+"/#website",dealer:o+"/#dealer"};
function meta(k,i){
if(k=="home")return{path:"/",title:"BYD Arista Denpasar – Dealer BYD Bali, Harga OTR & Simulasi Kredit",desc:"Showroom BYD Arista Denpasar, dealer BYD di Denpasar, Bali: lihat harga OTR Bali, simulasi kredit DP & angsuran, dan booking test drive BYD.",img:"/images/brand/og-image.jpg",alt:"Showroom BYD Arista Denpasar – harga OTR Bali, simulasi kredit, dan test drive BYD"};
if(k=="kredit")return{path:"/simulasi-kredit",title:"Simulasi Kredit BYD Bali – Cicilan & DP | BYD Arista Denpasar",desc:"Hitung estimasi DP dan cicilan BYD di Bali untuk tenor 12–60 bulan dari harga OTR Bali. Simulasi kredit BYD Bali di BYD Arista Denpasar.",img:"/images/brand/og-image.jpg",alt:"Simulasi kredit BYD Bali di BYD Arista Denpasar"};
const m=find(i),c=cv(m),e=est(c,2,.2),n=m.v.length;
return{path:"/model/"+m.id,title:"Harga "+bnm(m)+" Bali mulai "+jt(c[1]*1000)+" | BYD Arista Denpasar",
desc:"Harga "+bnm(m)+" di Bali (OTR) mulai "+rp(c[1]*1000)+(n>1?" ("+n+" varian)":"")+". "+(e?"Cek estimasi DP & cicilan, simulasi kredit, dan test drive":"Tanyakan pembiayaan dan booking test drive")+" di BYD Arista Denpasar.",
img:IMG[m.id][0],alt:bnm(m)+" "+m.t+" – harga OTR Bali di BYD Arista Denpasar"}}
const dealer=()=>({"@type":"AutoDealer","@id":id.dealer,name:DEALER.name,alternateName:DEALER.alt,url:U("/"),description:"Showroom BYD Arista Denpasar, dealer BYD di Denpasar, Bali: harga OTR Bali, simulasi kredit, dan test drive BYD.",telephone:"+"+WA,logo:U("/images/brand/byd-logo.png"),image:U("/images/brand/og-image.jpg"),brand:{"@type":"Brand",name:"BYD"},hasMap:"https://www.google.com/maps/search/?api=1&query=Jl.+Gatot+Subroto+Barat+No.99A+Pemecutan+Kaja+Denpasar+Utara+Bali+80111",address:{"@type":"PostalAddress",streetAddress:DEALER.street,addressLocality:DEALER.city,addressRegion:DEALER.region,postalCode:DEALER.zip,addressCountry:"ID"}});
const site=()=>({"@type":"WebSite","@id":id.site,url:U("/"),name:"BYD Arista Denpasar",inLanguage:"id-ID",publisher:{"@id":id.dealer}});
function ld(k,i){const g=[site(),dealer()],mt=meta(k,i),url=U(mt.path);
if(k=="home"){g.push({"@type":"ItemList","@id":U("/#model-list"),name:"Model BYD di BYD Arista Denpasar",itemListElement:M.map((m,j)=>({"@type":"ListItem",position:j+1,name:bnm(m),url:U("/model/"+m.id)}))});return{"@context":"https://schema.org","@graph":g}}
const m=k=="model"?find(i):null,page={"@type":"WebPage","@id":url+"#webpage",url,name:mt.title,description:mt.desc,inLanguage:"id-ID",isPartOf:{"@id":id.site},primaryImageOfPage:{"@type":"ImageObject",url:A(mt.img)},breadcrumb:{"@id":url+"#breadcrumb"}};
if(m)page.mainEntity={"@id":url+"#vehicle"};g.push(page);
g.push({"@type":"BreadcrumbList","@id":url+"#breadcrumb",itemListElement:[{"@type":"ListItem",position:1,name:"Beranda",item:U("/")},{"@type":"ListItem",position:2,name:m?bnm(m):"Simulasi Kredit",item:url}]});
if(m){const vs=m.v.filter(v=>v[1]).sort((a,b)=>a[1]-b[1]),of=v=>({"@type":"Offer",name:bnm(m)+" "+v[0],price:v[1]*1000,priceCurrency:"IDR",url,seller:{"@id":id.dealer}});
g.push({"@type":["Car","Product"],"@id":url+"#vehicle",name:bnm(m),url,description:bnm(m)+" "+m.t+" "+pw(m)+" di BYD Arista Denpasar, dealer BYD Denpasar Bali. Harga OTR Bali mulai "+rp(vs[0][1]*1000)+".",brand:{"@type":"Brand",name:/^Denza/.test(m.n)?"Denza":"BYD"},model:m.n,bodyType:m.t,fuelType:pw(m)=="listrik"?"Electric":"Plug-in hybrid",image:IMG[m.id].map(A),
offers:vs.length>1?{"@type":"AggregateOffer",priceCurrency:"IDR",lowPrice:vs[0][1]*1000,highPrice:vs[vs.length-1][1]*1000,offerCount:vs.length,offers:vs.map(of)}:of(vs[0])})}
return{"@context":"https://schema.org","@graph":g}}
return{meta,ld,A,U}}
// seo meta end
// hero
$("#tabs").innerHTML=M.map((m,i)=>`<button role="tab" data-i="${i}">${m.n}</button>`).join("");
function hero(i){cur=i;const m=M[i],h=$("#hname");$("#himg").style.opacity=0;$("#bigname").style.opacity=0;h.style.opacity=0;h.style.transform="translateY(10px)";
setTimeout(()=>{h.innerHTML=`${BR(m)}<b>${m.n}</b>`;$("#hdesc").textContent=m.d+" OTR Bali mulai "+rp(cv(m)[1]*1000)+".";$("#bigname").textContent=m.n;{const hi=$("#himg");hi.src=IMGH[m.id];hi.alt=bnm(m)+" "+m.t;hi.style.opacity=1;const bn=$("#bigname");bn.style.opacity=1;bn.style.fontSize="min(270px,"+(90/(m.n.length*.62)).toFixed(1)+"vw)"}$("#hexp").href="/model/"+m.id;h.style.opacity=1;h.style.transform="none"},RM?0:180);
document.querySelectorAll("#tabs button").forEach((b,j)=>b.classList.toggle("on",j==i))}
let HS=0,HU=0;/* HS: hero sudah dimulai; HU: pengunjung memilih tab sendiri (rotasi otomatis berhenti) */
$("#tabs").onclick=e=>{const b=e.target.closest("button");if(b){hero(+b.dataset.i);HU=1;clearInterval(auto);auto=0}};
/* Hero (foto besar + rotasi 6 dtk) hanya berjalan saat beranda tampil, agar halaman model/simulasi tidak memuat foto hero tersembunyi */
function heroRun(on){if(on){if(!HS){HS=1;hero(cur)}if(!RM&&!auto&&!HU)auto=setInterval(()=>hero((cur+1)%M.length),6000)}else{clearInterval(auto);auto=0}}
// katalog
const types=["Semua",...new Set(M.map(m=>m.t))];
$("#chips").innerHTML=types.map(t=>`<button data-t="${t}">${t}</button>`).join("");
function rail(){document.querySelectorAll("#chips button").forEach(b=>b.classList.toggle("on",b.dataset.t==flt));
$("#rail").innerHTML=M.filter(m=>flt=="Semua"||m.t==flt).map(m=>{const c=cv(m),e=est(c,2,.2);return `<article class="card"><a class="stage" href="/model/${m.id}" aria-label="Detail ${bnm(m)}">${im(m)}</a><div class="in"><span class="pill">${m.t}</span><h3>${bnm(m)}</h3><p class="dsc">${m.d}</p><div class="otr"><small>OTR Bali mulai</small><b>${rp(c[1]*1000)}</b></div>${e?`<div class="cr"><span>DP 20% <b>${rp(e.dp)}</b></span><span>Estimasi angsuran <b>${rp(e.ins)}</b>/bln <i>(36 bln${e.ind?", indikatif":""})</i></span></div>`:`<div class="cr"><span>Simulasi angsuran belum tersedia untuk model ini</span></div>`}<a class="btn p full" href="/model/${m.id}">Detail Kendaraan ›</a><div class="two2"><a class="btn" href="/simulasi-kredit" data-k="${m.id}">Simulasi</a><a class="btn" href="/#test-drive" data-td="${m.id}">Test Drive</a></div><a class="pdfl" href="#" data-pdf="${m.id}" hidden>Unduh PDF</a></div></article>`}).join("")}
$("#chips").onclick=e=>{const b=e.target.closest("button");if(b){flt=b.dataset.t;rail()}};rail();
// detail kendaraan
const slot=(m,s)=>`<figure class="ph"><span>${bnm(m)}</span><small>${s}.webp · foto belum diunggah</small>${PHOTOS_ENABLED?`<img src="/images/byd/${m.id}/${s}.webp" alt="${bnm(m)} – ${s}" loading="lazy" onerror="this.remove()">`:""}</figure>`;
function gallery(m){const a=IMG[m.id],n=a.length;return `<div class="gl"><div class="gm"><img id="gmain" src="${a[0]}" alt="${bnm(m)} ${m.t}">${n>1?'<button class="gn pv" aria-label="Foto sebelumnya">‹</button><button class="gn nx" aria-label="Foto berikutnya">›</button>':""}<button class="gz" aria-label="Perbesar foto">⤢</button></div>${n>1?`<div class="gt">${a.map((x,i)=>`<img src="${x}" data-i="${i}" alt="${bnm(m)} foto ${i+1}" class="${i?"":"on"}">`).join("")}</div>`:""}</div>`}
function gset(i){const a=IMG[GM];gi=(i+a.length)%a.length;$("#gmain").src=a[gi];document.querySelectorAll(".gt img").forEach((t,j)=>t.classList.toggle("on",j==gi));if(!$("#lb").hidden)$("#lbi").src=a[gi]}
function lb(o){const L=$("#lb"),a=IMG[GM]||[];L.hidden=!o;if(o){$("#lbi").src=a[gi];$("#lbp").style.display=$("#lbn").style.display=a.length>1?"":"none"}document.body.style.overflow=o?"hidden":""}
document.addEventListener("click",e=>{const t=e.target;if(t.closest(".gt img"))gset(+t.dataset.i);else if(t.closest(".pv")||t.id=="lbp")gset(gi-1);else if(t.closest(".nx")||t.id=="lbn")gset(gi+1);else if(t.closest(".gz")||t.id=="gmain")lb(1);else if(t.id=="lb"||t.id=="lbx")lb(0)});
addEventListener("keydown",e=>{if($("#lb").hidden)return;if(e.key=="Escape")lb(0);if(e.key=="ArrowLeft")gset(gi-1);if(e.key=="ArrowRight")gset(gi+1)});
const DV=$("#detail-view");
function detail(id){const m=find(id);if(!m)return false;GM=id;gi=0;if(DV.dataset.m==id&&DV.firstElementChild)return true;/* sudah diprerender di HTML */const c=cv(m),e0=est(c,2,.2),B=bnm(m);
const rows=m.v.map(v=>{const e=est(v,2,.2);return `<tr><td><b>${v[0]}</b>${v[5]?`<br><span class="note">${v[5]==1?"Harga varian ini mohon dikonfirmasi kembali dengan dealer.":"Skema kredit varian ini mohon dikonfirmasi kembali dengan dealer."}</span>`:""}</td><td>${v[1]?rp(v[1]*1000):"Belum tersedia"}</td><td>${v[3]?v[3]+" km":"–"}</td><td>${v[4]?String(v[4]).replace(".",",")+" kWh":"–"}</td><td>${e?rp(e.dp):"–"}</td><td>${e?rp(e.ins):"–"}</td></tr>`}).join("");
const num=m.v.every(v=>typeof v[3]=="number"&&v[4]),spec=!/-dm$/.test(m.id)&&num?`<span>Jarak tempuh hingga ${Math.max(...m.v.map(v=>v[3]))} km, kapasitas baterai hingga ${String(Math.max(...m.v.map(v=>v[4]))).replace(".",",")} kWh.</span>`:"";
const kr=e0?`<span>Estimasi cicilan ${B}: DP 20% mulai ${rp(e0.dp)} dan angsuran ± ${rp(e0.ins)} per bulan (tenor 36 bulan).</span>${e0.ind?` <span>Estimasi indikatif berdasarkan rata-rata skema pembiayaan sebanding; bukan penawaran resmi lembaga pembiayaan.</span>`:""} <span>Hitung sesuai DP dan tenor pilihan Anda di simulasi kredit.</span>`:`<span>Simulasi angsuran belum tersedia untuk model ini.</span> <span>Hubungi kami lewat WhatsApp untuk informasi pembiayaan.</span>`;
const rel=M.filter(x=>x.id!=m.id).map(x=>`<a href="/model/${x.id}">${bnm(x)}<span> · ${rp(cv(x)[1]*1000)}</span></a>`).join("");
DV.dataset.m=id;DV.innerHTML=`<div class="kv"><div class="wrap two"><div><div class="eyebrow">${m.t}</div><h1 class="dh">${BR(m)}<b>${m.n}</b></h1><p style="color:#c9cacd;max-width:480px">${m.d}</p><p style="margin:18px 0;font-size:22px">OTR Bali mulai <b>${rp(c[1]*1000)}</b></p><a class="btn p" href="/simulasi-kredit" data-k="${m.id}">Simulasi Kredit</a><a class="btn" href="/#test-drive" data-td="${m.id}">Test Drive</a><a class="btn" href="#" data-pdf="${m.id}" hidden>Unduh PDF Spesifikasi</a><a class="btn" target="_blank" rel="noopener" href="${wa(`Halo BYD Arista Denpasar, saya tertarik ${B}. Mohon info harga OTR Bali dan promo kredit.`)}">WhatsApp</a></div>${gallery(m)}</div></div>
<section><div class="wrap"><nav class="bc" aria-label="Breadcrumb"><a href="/">Beranda</a><span aria-hidden="true">›</span><span aria-current="page">${B}</span></nav>${m.sp?`<h2 data-en="<b>Specifications</b>">Spesifikasi</h2><div class="spg">${m.sp.map(x=>`<div><small>${x[0]}</small><b>${x[1]}</b></div>`).join("")}</div>`:""}<h2 data-en="${B} <b>prices &amp; variants in Bali</b>">Harga & varian <b>${B} di Bali</b></h2><p class="mi"><span>Varian ${B} di BYD Arista Denpasar: ${m.v.map(v=>v[0]).join(", ")}. Harga OTR Bali mulai ${rp(c[1]*1000)}.</span>${spec?" "+spec:""}</p><div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Varian</th><th>Harga OTR Bali</th><th>Jarak tempuh</th><th>Baterai</th><th>Est. DP 20%</th><th>Est. angsuran (36 bln)</th></tr></thead><tbody>${rows}</tbody></table></div><p class="note">Harga OTR Bali mengacu pada price list dealer dan dapat berubah sewaktu-waktu. DP dan angsuran merupakan estimasi dan perlu dikonfirmasi kembali.</p>

<h2 style="margin-top:56px" data-en="${B} <b>installments</b>">Cicilan <b>${B}</b></h2><p class="mi">${kr}</p>${e0?`<a class="btn ln" href="/simulasi-kredit" data-k="${m.id}">Hitung Simulasi Kredit</a>`:""}

<h2 style="margin-top:56px" data-en="More <b>BYD models</b> in Bali">Model <b>BYD lainnya</b> di Bali</h2><div class="chips rl">${rel}</div>

<h2 style="margin-top:56px" data-en="BYD <b>dealer in Denpasar</b>">Dealer <b>BYD Denpasar</b></h2><p class="mi">Beli ${B} di dealer BYD Denpasar: BYD Arista Denpasar, Jl. Gatot Subroto Barat No.99A, Pemecutan Kaja, Kec. Denpasar Utara, Kota Denpasar, Bali 80111.</p><a class="btn ln" href="/#dealer">Lihat Lokasi Dealer</a>

<h2 style="margin-top:56px" data-en="BYD <b>Warranty</b>">Garansi <b>BYD</b></h2><p>Baterai 8 tahun (160.000 km) · Drive unit 8 tahun (150.000 km) · Kendaraan 6 tahun/150.000 km.</p></div></section>`;return true}
// simulasi kredit
$("#km").innerHTML=M.map(m=>`<option value="${m.id}">${bnm(m)}</option>`).join("");
$("#kt").innerHTML=T.map((t,i)=>`<button data-i="${i}">${t} bln</button>`).join("");
function loadV(){const m=find($("#km").value);$("#kv").innerHTML=m.v.map((v,i)=>`<option value="${i}">${v[0]}</option>`).join("");$("#kstage").innerHTML=im(m);calc()}
function calc(){const m=find($("#km").value),v=m.v[+$("#kv").value||0],e=est(v,ti,dpp());document.querySelectorAll("#kt button").forEach((b,i)=>b.classList.toggle("on",i==ti));
$("#kn").innerHTML=[v[2]=="avg"?"Estimasi indikatif berdasarkan rata-rata skema pembiayaan sebanding; bukan penawaran resmi lembaga pembiayaan.":"",v[5]?"Harga varian ini mohon dikonfirmasi kembali dengan dealer.":""].filter(Boolean).join("<br>");$("#ktd").dataset.td=m.id;
if(!e){$("#rm").innerHTML="–<small>"+(v[1]?"Simulasi angsuran untuk varian ini belum tersedia.":"Harga OTR Bali varian ini belum tersedia.")+"</small>";$("#rd").innerHTML="";$("#kwa").href=wa(`Halo BYD Arista Denpasar, saya tertarik ${bnm(m)} ${v[0]}. Mohon info harga OTR Bali dan simulasi kredit.`);return}
const R=e.r,rows=[["Nama",CUST.name||"–"],["Kendaraan",bnm(m)],["Varian",v[0].replace(/\s*\(harga \d+\)/,"")],["Harga OTR Bali",rp(e.B)],["Persentase DP",(e.pct*100).toFixed(1).replace(".",",")+"%"],["Nominal DP",rp(e.dp)],["Sisa pembiayaan",rp(e.fin)],["Tenor",T[ti]+" bulan"],["Total angsuran",rp(e.tot)],["Total DP + angsuran",rp(e.all)]];
$("#rm").innerHTML=rp(e.ins)+"<small>ESTIMASI per bulan · "+T[ti]+" bulan</small>";
$("#rd").innerHTML=rows.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join("");
$("#kwa").href=wa(`Halo BYD Arista Denpasar, saya ${CUST.name||"calon pelanggan"} tertarik ${bnm(m)} ${v[0]}.\nSimulasi (ESTIMASI): OTR Bali ${rp(e.B)}, DP ${rp(e.dp)} (${(e.pct*100).toFixed(1)}%), tenor ${T[ti]} bln, angsuran ± ${rp(e.ins)}/bln.\nMohon info lebih lanjut.`)}
$("#km").onchange=loadV;$("#kv").onchange=calc;
$("#kcalc").onclick=()=>calc();
$("#kt").onclick=e=>{const b=e.target.closest("button");if(b){ti=+b.dataset.i;calc()}};
$("#kr").onclick=e=>{e.preventDefault();ti=2;$("#kdp").value=20;loadV()};$("#kdp").oninput=calc;loadV();
document.addEventListener("click",e=>{const a=e.target.closest("[data-k],[data-td]");if(!a)return;
if(a.dataset.k){$("#km").value=a.dataset.k;loadV()}if(a.dataset.td){tdPick(a.dataset.td)}});
// credit simulation flow
function setKS(n){document.querySelectorAll(".kp").forEach(p=>p.classList.toggle("on",+p.dataset.s==n));document.querySelectorAll("#ksteps li").forEach((l,i)=>{l.classList.toggle("on",i+1==n);l.classList.toggle("done",i+1<n)});const el=$(".ksec");if(el)scrollTo({top:el.offsetTop-70,behavior:RM?"auto":"smooth"})}
$("#kcf").onsubmit=async e=>{e.preventDefault();const n=$("#cn").value.trim(),w=$("#cw").value.replace(/[\s-]/g,""),m=$("#cm").value.trim();let ok=true;const set=(id,t)=>{$("#"+id).textContent=t;if(t)ok=false};
set("ce1",n.length<3?"Nama minimal 3 karakter.":"");set("ce2",/^(\+62|62|0)8\d{8,11}$/.test(w)?"":"Nomor WhatsApp tidak valid. Contoh: 081234567890.");set("ce3",/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)?"":"Masukkan alamat email yang valid.");
if(!ok)return;gaEv("submit_lead",{lead_type:"credit"});const kb=$("#kcf .kbtn"),kt=kb.textContent;kb.disabled=true;kb.textContent="Menyimpan…";CUST.name=n;CUST.wa=$("#cw").value.trim();CUST.email=m;
const rl=await sbFn({type:"credit_lead",hp:$("#chp").value,page:"/simulasi-kredit",customer:{name:n,whatsapp:CUST.wa,email:m}});
kb.disabled=false;kb.textContent=kt;CUST.id=rl.ok?rl.customer_id:null;saveCust();/* if saving failed the customer still continues; the simulation step re-sends the customer data */
$("#kcust").textContent=n+" · "+CUST.wa;calc();setKS(2)};
$("#kback").onclick=()=>setKS(1);$("#knew").onclick=()=>{LAST.sim=null;ti=2;$("#kdp").value=20;loadV();setKS(2)};
$("#ksub").onclick=async()=>{const m=find($("#km").value),v=m.v[+$("#kv").value||0],e=est(v,ti,dpp()),b=$("#ksub"),nt=$("#ksnote");
if(!e){nt.textContent="Simulasi belum tersedia untuk varian ini, sehingga belum dapat dikirim.";return}
nt.textContent="";b.disabled=true;b.textContent="Mengirim…";
const r=await sbFn({type:"credit_simulation",hp:$("#chp").value,page:location.pathname+location.hash,customer:{name:CUST.name,whatsapp:CUST.wa,email:CUST.email},vehicle_model:bnm(m),vehicle_variant:v[0].replace(/\s*\(harga \d+\)/,""),otr_price:e.B,dp_percent:Math.round(e.pct*10000)/100,dp_amount:e.dp,financing_amount:e.fin,tenor_months:T[ti],estimated_installment:e.ins,is_indicative:e.ind,interest_assumption:{method:"dealer_rate_table",table:v[2],price_base_k:e.r[0],base_k:e.r[1][ti],factor:e.r[2][ti],formula:"installment = factor x financing / ((price_k - base_k) x 1000)",note:"Estimasi berbasis tabel skema dealer; bukan penawaran resmi lembaga pembiayaan."}});
b.disabled=false;b.textContent="Kirim Simulasi";if(r.ok)LAST.sim=r.id;
$("#kdt").textContent=r.ok?"Simulasi Anda Telah Dikirim":"Simulasi Anda Siap";
$("#kdm").textContent=r.ok?"Terima kasih, "+CUST.name+". Data simulasi Anda sudah tercatat dan tim dealer dapat menindaklanjutinya.":"Terima kasih, "+CUST.name+". Berikut ringkasan estimasi Anda.";
$("#kdn").textContent=r.ok?"":r.reason=="not_configured"?"Mode pratinjau: Supabase belum dikonfigurasi, data belum tersimpan.":"Data belum berhasil tersimpan di sistem. Silakan hubungi kami lewat WhatsApp agar simulasi Anda dapat ditindaklanjuti.";
$("#kds").innerHTML=[["Kendaraan",bnm(m)],["Varian",v[0].replace(/\s*\(harga \d+\)/,"")],["Harga OTR Bali",rp(e.B)],["DP ("+(e.pct*100).toFixed(1).replace(".",",")+"%)",rp(e.dp)],["Pembiayaan",rp(e.fin)],["Tenor",T[ti]+" bulan"],["Estimasi angsuran",rp(e.ins)+"/bln"+(e.ind?" (indikatif)":"")]].map(x=>`<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join("");
$("#kwa2").href=wa(`Halo BYD Arista Denpasar, saya ${CUST.name}. Saya baru mengirim simulasi kredit ${bnm(m)} ${v[0]}: OTR ${rp(e.B)}, DP ${rp(e.dp)}, tenor ${T[ti]} bln, estimasi angsuran ± ${rp(e.ins)}/bln. Mohon info lebih lanjut.`);setKS(3)};
// WhatsApp click tracking (click only, not delivery)
let WB=false;
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="https://wa.me/"]');if(!a)return;e.preventDefault();if(WB)return;WB=true;setTimeout(()=>{WB=false},1500);
const inD=!$("#detail-view").classList.contains("hidden"),inK=!$("#kredit-view").classList.contains("hidden"),td=a.id=="tdgo",hs=location.hash||"#home";
const t=td?"test_drive":inK?"credit_simulation":inD?"vehicle_inquiry":"general_inquiry";
const mm=td?find(TD.m):inK?find($("#km").value):inD?find(GM):null;
gaEv("click_whatsapp",Object.assign({interaction_type:t},td?{vehicle_name:mm?bnm(mm):"",vehicle_variant:$("#tvs").value}:inK?gaKred():mm?{vehicle_name:bnm(mm)}:{}));
let url=a.href;
if(a.id=="fab"||a.id=="dwa"){/* generic buttons: build a message that matches the vehicle or page */
const G={"#test-drive":"saya ingin menjadwalkan test drive BYD.","#technology":"saya ingin tahu lebih lanjut tentang teknologi BYD.","#dealer":"saya ingin informasi showroom dan jam kunjungan."};
const tx=mm?(inK?`saya tertarik ${bnm(mm)} dan ingin bertanya soal simulasi kredit.`:`saya tertarik dengan ${bnm(mm)}. Mohon info harga OTR Bali, promo, dan jadwal test drive.`):(G[hs]||"saya ingin bertanya tentang BYD.");
url=wa("Halo BYD Arista Denpasar, "+tx)}
let msg="";try{msg=decodeURIComponent((url.split("text=")[1]||""))}catch(x){}
const c=td?{name:$("#tn").value.trim(),whatsapp:$("#tw").value.trim(),email:$("#te").value.trim()}:{name:CUST.name,whatsapp:CUST.wa,email:CUST.email};
const w=window.open("","_blank");/* opened synchronously so mobile browsers do not block it */
if(w){try{w.opener=null;w.document.title="WhatsApp";w.document.body.style.cssText="font:16px sans-serif;padding:24px";w.document.body.textContent="Membuka WhatsApp…"}catch(x){}}
let done=false;const go=()=>{if(done)return;done=true;if(w&&!w.closed){try{w.location.href=url;return}catch(x){}}location.href=url};
setTimeout(go,2500);/* hard limit: the customer is always redirected, even if Supabase is slow or offline */
sbFn({type:"whatsapp_click",page:location.pathname+location.hash,interaction_type:t,customer:c,vehicle_model:mm?bnm(mm):"",simulation_id:LAST.sim||null,booking_id:LAST.td||null,message:msg},true,2400).then(go,go)},true);
// Google Analytics 4 events (js/analytics.js does nothing unless GA is configured). Never send names, phone numbers, e-mails or message text.
const gaEv=(n,p)=>{try{window.bydTrack&&bydTrack.event(n,p)}catch(x){}};
/* vehicle + variant in the credit simulator, only once the visitor is past the customer form (so defaults are not counted as interest) */
function gaKred(){const on=document.querySelector(".kp.on");if(!on||+on.dataset.s<2)return{};const m=find($("#km").value),v=m&&m.v[+$("#kv").value||0];return m?{vehicle_name:bnm(m),vehicle_variant:v?v[0].replace(/\s*\(harga \d+\)/,""):""}:{}}
function gaCalc(){try{const m=find($("#km").value),v=m&&m.v[+$("#kv").value||0],e=v&&est(v,ti,dpp());if(!e||!window.bydTrack)return;bydTrack.calc({vehicle_name:bnm(m),vehicle_variant:v[0].replace(/\s*\(harga \d+\)/,""),tenor_months:T[ti],dp_percent:Math.round(e.pct*1000)/10})}catch(x){}}
document.addEventListener("click",e=>{if(e.button)return;if(e.target.closest("#kt button,#kcalc,#ksub")){gaCalc();return}
const a=e.target.closest("a[href]");if(!a)return;const h=a.getAttribute("href")||"",
loc=a.closest("header")?"menu":a.closest("#models")?"catalog":a.closest("#hero")?"hero":a.closest("#detail-view")?"detail":a.closest("#kredit-view")?"credit":"other";
if(a.dataset.k){const k=find(a.dataset.k);if(k&&window.bydTrack)bydTrack.hint(bnm(k))}/* so credit_simulation knows which vehicle the visitor came from */
const mid=(h.match(/^\/model\/([a-z0-9-]+)$/)||[])[1],mv=mid&&find(mid);
if(mv)gaEv("click_catalog",{vehicle_name:bnm(mv),link_location:loc});
if(a.dataset.td||a.classList.contains("td")||/^\/?#test-drive$/.test(h)){const t=a.dataset.td&&find(a.dataset.td);gaEv("click_test_drive",{vehicle_name:t?bnm(t):"",link_location:loc})}
},true);
document.addEventListener("change",e=>{if(e.target.matches&&e.target.matches("#km,#kv"))gaCalc()});
document.addEventListener("input",e=>{if(e.target.id=="kdp")gaCalc()});
// routing: History API dengan URL asli (/, /model/<id>, /simulasi-kredit). Hash lama (#model-x, #simulasi-kredit, #home) dialihkan ke URL asli;
// #about dan anchor beranda (#models, #technology, #test-drive, #dealer) tetap berupa hash di "/".
const SX=SEO((()=>{try{return new URL(document.querySelector('link[rel="canonical"]').href).origin}catch(e){return location.origin}})());let RH="";
const legacy=h=>h=="#simulasi-kredit"?"/simulasi-kredit":h=="#home"?"/":h.startsWith("#model-")&&find(h.slice(7))?"/model/"+h.slice(7):null;
const known=p=>{p=p.replace(/\/+$/,"")||"/";const q=p.match(/^\/model\/([a-z0-9-]+)$/);return p=="/"||p=="/simulasi-kredit"||!!(q&&find(q[1]))};
function where(){const p=location.pathname.replace(/\/+$/,"")||"/",q=p.match(/^\/model\/([a-z0-9-]+)$/);if(q&&find(q[1]))return{v:"detail",id:q[1]};if(p=="/simulasi-kredit")return{v:"kredit"};return{v:p=="/"&&location.hash=="#about"?"about":"home"}}
/* tepat satu <h1> per tampilan: judul tampilan aktif jadi h1, judul tampilan tersembunyi diturunkan (anak node dipindah, bukan disalin, agar i18n tetap utuh) */
function retag(el,tag){if(el.localName==tag)return;const n=document.createElement(tag);for(const a of el.attributes)n.setAttribute(a.name,a.value);while(el.firstChild)n.appendChild(el.firstChild);if(el.__idHTML!==undefined)n.__idHTML=el.__idHTML;el.replaceWith(n)}
function h1sync(main){document.querySelectorAll("[data-h]").forEach(el=>{if(main.contains(el)){el.removeAttribute("role");el.removeAttribute("aria-level");retag(el,"h1")}else{el.setAttribute("role","heading");el.setAttribute("aria-level","2");retag(el,"div")}})}
function setHead(k,i){const m=SX.meta(k,i),u=SX.U(m.path),im=SX.A(m.img),q=(s,a,v)=>{const e=document.querySelector(s);if(e&&e.getAttribute(a)!==v)e.setAttribute(a,v)},oi=document.querySelector('meta[property="og:image"]');
if(oi&&oi.getAttribute("content")!==im)document.querySelectorAll('meta[property="og:image:width"],meta[property="og:image:height"]').forEach(e=>e.remove());
if(document.title!==m.title)document.title=m.title;
q('meta[name="description"]',"content",m.desc);q('link[rel="canonical"]',"href",u);q('meta[property="og:url"]',"content",u);q('meta[property="og:title"]',"content",m.title);q('meta[property="og:description"]',"content",m.desc);q('meta[property="og:image"]',"content",im);q('meta[property="og:image:alt"]',"content",m.alt);
q('meta[name="twitter:title"]',"content",m.title);q('meta[name="twitter:description"]',"content",m.desc);q('meta[name="twitter:image"]',"content",im);
const j=document.getElementById("ldj");if(j){const t=JSON.stringify(SX.ld(k,i));if(j.textContent!==t)j.textContent=t}
if(window.BYD_I18N&&BYD_I18N.sync)BYD_I18N.sync()}
function route(){RH=location.href;const L=legacy(location.hash);if(L&&(location.pathname!=L||location.hash))history.replaceState(null,"",L);
const w=where(),k=w.v=="kredit",d=w.v=="detail"&&detail(w.id),a=w.v=="about",h=location.hash;lb(0);
$("#home-view").classList.toggle("hidden",k||d||a);$("#about-view").classList.toggle("hidden",!a);$("#kredit-view").classList.toggle("hidden",!k);DV.classList.toggle("hidden",!d);
if(!d&&DV.firstChild){DV.textContent="";delete DV.dataset.m}
const v=k?$("#kredit-view"):d?DV:a?$("#about-view"):$("#home-view");h1sync(v);heroRun(!k&&!d&&!a);v.classList.remove("fade");void v.offsetWidth;v.classList.add("fade");
setHead(k?"kredit":d?"model":"home",d?w.id:"");try{window.bydTrack&&bydTrack.route(k?"kredit":d?"detail":a?"about":"home",d?bnm(find(w.id)):"")}catch(x){}
if(k||d||a)scrollTo(0,0);else{const el=h.length>1&&document.getElementById(h.slice(1));el?el.scrollIntoView({behavior:RM?"auto":"smooth"}):scrollTo(0,0)}}
function go(u){if(u==location.pathname+location.search+location.hash){route();return}history.pushState(null,"",u);route()}
/* tautan internal (href asli atau #hash lama) dinavigasi tanpa reload; Ctrl/Cmd/Shift-klik, target=_blank, dan tautan luar dibiarkan */
document.addEventListener("click",e=>{if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest("a[href]");if(!a||a.target=="_blank"||a.hasAttribute("download"))return;
const r=a.getAttribute("href");let u;if(r=="#")return;if(r[0]=="#")u=new URL(legacy(r)||"/"+r,location.origin);else{try{u=new URL(a.href)}catch(x){return}}
if(u.origin!=location.origin||!known(u.pathname))return;e.preventDefault();go(u.pathname+u.search+u.hash)});
if("scrollRestoration" in history)history.scrollRestoration="manual";
addEventListener("popstate",route);addEventListener("hashchange",()=>{if(RH!=location.href)route()});route();sbImages();
// remote images from Supabase Storage (falls back to embedded images)
function sbUrl(x,w){return BYD_CONFIG.imageTransform?`${SB.url}/storage/v1/render/image/public/${x.bucket}/${x.path}?width=${w}&quality=82`:`${SB.url}/storage/v1/object/public/${x.bucket}/${x.path}`}
async function sbImages(){if(!SB.on)return;try{const r=await fetch(SB.url+"/rest/v1/site_images?is_active=eq.true&select=bucket,path,kind,model_id,sort_order,alt&order=sort_order.asc",{headers:{apikey:SB.key,Authorization:"Bearer "+SB.key}});if(!r.ok)return;const rows=await r.json();let ch=false;
M.forEach(m=>{const g=rows.filter(x=>x.model_id==m.id&&(x.kind=="vehicle_gallery"||x.kind=="vehicle_catalog"));if(g.length){IMG[m.id]=g.map(x=>sbUrl(x,1400));ch=true}const h=rows.find(x=>x.model_id==m.id&&x.kind=="hero");if(h){IMGH[m.id]=sbUrl(h,1600);ch=true}});
const po=rows.find(x=>x.kind=="popup");if(po)document.querySelector("#lp .lpi img").src=sbUrl(po,1100);
if(ch){rail();if(HS)hero(cur);tdCards();tdPick(TD.m);loadV()}}catch(e){}}
// test drive booking (WhatsApp only)
const TD={m:"",s:1},vn=n=>n.replace(/\s*\(harga \d+\)/,""),tdv=m=>[...new Set(m.v.map(v=>vn(v[0])))],fdate=d=>new Date(d+"T00:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}),tdLoc=()=>document.querySelector('input[name="tloc"]:checked').value;
const tdCards=()=>{$("#tmc").innerHTML=M.map(m=>`<button type="button" class="mc" data-id="${m.id}" aria-pressed="false"><img src="${IMG[m.id][0]}" alt="" loading="lazy"><span>${m.n}</span><small>${m.t}</small></button>`).join("")};tdCards();
function tdPick(id){const m=find(id)||M[0];TD.m=m.id;document.querySelectorAll("#tmc .mc").forEach(b=>{const o=b.dataset.id==m.id;b.classList.toggle("on",o);b.setAttribute("aria-pressed",o)});const i=$("#tpi");i.src=IMG[m.id][0];i.alt=bnm(m);$("#tpn").textContent=bnm(m);$("#tvs").innerHTML=tdv(m).map(n=>`<option>${n}</option>`).join("");tdSum()}
function tdSum(){const m=find(TD.m);if(!m)return;const d=$("#tdd").value;$("#tsum").innerHTML=[["Model",bnm(m)],["Varian",$("#tvs").value],["Nama",$("#tn").value.trim()||"–"],["WhatsApp",$("#tw").value.trim()||"–"],["Lokasi",tdLoc()=="home"?"Test Drive ke Rumah":"Kunjungi Showroom"],["Tanggal",d?fdate(d):"–"],["Waktu",$("#tdt").value||"–"]].map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join("")}
function tdGo(n){TD.s=n;if(n==2){if(!$("#tn").value)$("#tn").value=CUST.name||"";if(!$("#tw").value)$("#tw").value=CUST.wa||"";if(!$("#te").value)$("#te").value=CUST.email||""}document.querySelectorAll(".tdp").forEach(p=>p.classList.toggle("on",+p.dataset.s==n));document.querySelectorAll("#tsteps li").forEach((l,i)=>{l.classList.toggle("on",i+1==n);l.classList.toggle("done",i+1<n)});if(n==3)tdSum()}
function tdOk(n){let ok=true;const set=(id,t)=>{$("#"+id).textContent=t;if(t)ok=false};
if(n==2){const w=$("#tw").value.replace(/[\s-]/g,""),e=$("#te").value.trim();set("e1",$("#tn").value.trim().length<3?"Nama minimal 3 karakter.":"");set("e2",/^(\+62|62|0)8\d{8,11}$/.test(w)?"":"Nomor WhatsApp tidak valid.");set("e5",!e||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)?"":"Format email tidak valid.")}
if(n==3){const d=$("#tdd").value;set("e3",d&&d>=$("#tdd").min?"":"Pilih tanggal yang valid.");set("e4",$("#tdt").value?"":"Pilih waktu.")}return ok}
function tdMsg(){const m=find(TD.m);return ["Hello BYD Sales Team,","","I would like to schedule a test drive.","","CUSTOMER INFORMATION","","Name: "+$("#tn").value.trim(),"WhatsApp: "+$("#tw").value.trim(),"Email: "+($("#te").value.trim()||"-"),"","VEHICLE INFORMATION","","Model: BYD "+m.n,"Variant: "+$("#tvs").value,"","TEST DRIVE SCHEDULE","","Location: "+(tdLoc()=="home"?"Home Visit":"Showroom"),"Preferred Date: "+fdate($("#tdd").value),"Preferred Time: "+$("#tdt").value,"","Additional Notes: "+($("#tno").value.trim()||"-"),"","Please contact me to confirm the test drive schedule.","","Thank you."].join("\n")}
$("#tmc").onclick=e=>{const b=e.target.closest(".mc");if(b)tdPick(b.dataset.id)};
$("#tdf").addEventListener("click",e=>{if(e.target.closest(".tnext")){if(TD.s==1||tdOk(TD.s))tdGo(TD.s+1)}else if(e.target.closest(".tback"))tdGo(TD.s-1)});
$("#tdf").addEventListener("input",tdSum);$("#tdf").addEventListener("change",tdSum);
$("#tdd").min=new Date().toISOString().slice(0,10);
$("#tdf").onsubmit=async e=>{e.preventDefault();if(TD.s<3){if(TD.s==1||tdOk(TD.s))tdGo(TD.s+1);return}
if(!tdOk(2)){tdGo(2);return}if(!tdOk(3))return;gaEv("submit_lead",{lead_type:"test_drive",vehicle_name:bnm(find(TD.m)),vehicle_variant:$("#tvs").value});
const b=$("#tsub");b.disabled=true;b.textContent="Menyimpan…";const m=find(TD.m);
const r=await sbFn({type:"test_drive",hp:$("#thp").value,page:location.pathname+location.hash,customer:{name:$("#tn").value.trim(),whatsapp:$("#tw").value.trim(),email:$("#te").value.trim()},vehicle_model:bnm(m),vehicle_variant:$("#tvs").value,location_type:tdLoc(),preferred_date:$("#tdd").value,preferred_time:$("#tdt").value,notes:$("#tno").value.trim()});
b.disabled=false;b.textContent="Submit Booking";if(r.ok)LAST.td=r.id;
$("#tdnote").textContent=r.ok?"Data booking Anda sudah tercatat di sistem dealer.":r.reason=="not_configured"?"Mode pratinjau: Supabase belum dikonfigurasi, data belum tersimpan.":"Data belum berhasil tersimpan di sistem, tetapi Anda tetap dapat mengirim pesan lewat WhatsApp.";
$("#tdgo").href=wa(tdMsg());$("#tdc").hidden=false;document.body.style.overflow="hidden";$("#tdgo").focus()};
const tdClose=()=>{$("#tdc").hidden=true;document.body.style.overflow="";$("#tsub").focus()};
$("#tdcb").onclick=tdClose;$("#tdc").addEventListener("click",e=>{if(e.target.id=="tdc")tdClose()});$("#tdgo").addEventListener("click",()=>setTimeout(tdClose,300));
tdPick(M[0].id);
// launch popup (once per session)
const PK="byd-launch-seen";let pseen=false,lpf=null;try{pseen=sessionStorage.getItem(PK)=="1"}catch(e){}
function pop(o){const P=$("#lp");if(o){lpf=document.activeElement;P.hidden=false;requestAnimationFrame(()=>P.classList.add("show"));document.body.style.overflow="hidden";$("#lpx").focus()}else{P.classList.remove("show");setTimeout(()=>{P.hidden=true},RM?0:350);document.body.style.overflow="";pseen=true;try{sessionStorage.setItem(PK,"1")}catch(e){}if(lpf&&lpf.focus)lpf.focus()}}
$("#lpx").onclick=()=>pop(0);$("#lpa").addEventListener("click",()=>pop(0));$("#lp").addEventListener("click",e=>{if(e.target.id=="lp")pop(0)});
addEventListener("keydown",e=>{if(!$("#lp").hidden){if(e.key=="Escape")pop(0);if(e.key=="Tab"){const f=[$("#lpx"),$("#lpa")],i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}}else if(!$("#tdc").hidden&&e.key=="Escape")tdClose()});
if(!pseen)setTimeout(()=>{if(!pseen)pop(1)},RM?500:2200);
// about page: tabs & counters
document.querySelectorAll(".atabs button").forEach((b,i)=>b.onclick=()=>{document.querySelectorAll(".atabs button").forEach((x,j)=>x.classList.toggle("on",j==i));document.querySelectorAll(".apan").forEach((x,j)=>x.classList.toggle("on",j==i))});
const co=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;co.unobserve(x.target);const el=x.target,t=parseFloat(el.dataset.count),dec=+(el.dataset.dec||0),du=RM?0:1600,s0=performance.now();(function f(n){const p=du?Math.min(1,(n-s0)/du):1,v=t*(1-Math.pow(1-p,3));el.textContent=v.toLocaleString("id-ID",{minimumFractionDigits:dec,maximumFractionDigits:dec});if(p<1)requestAnimationFrame(f)})(s0)}),{threshold:.4});
document.querySelectorAll("[data-count]").forEach(e=>co.observe(e));
// reveal
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}}),{threshold:.15});
document.querySelectorAll(".rev").forEach(el=>io.observe(el));

// Vehicle PDFs (stored in Supabase): list on load, download on click. A document is either a file in the
// "vehicle-brochures" Storage bucket (storage_path) or PDF bytes kept in the database (fetched via RPC).
const DOCS={};
async function sbRaw(fn,args,ms){if(!SB.on)return null;const ac=new AbortController(),to=setTimeout(()=>ac.abort(),ms||9000),h={"Content-Type":"application/json",apikey:SB.key};if(/^eyJ/.test(SB.key))h.Authorization="Bearer "+SB.key;
try{const r=await fetch(SB.url+"/rest/v1/rpc/"+fn,{method:"POST",signal:ac.signal,headers:h,body:JSON.stringify(args||{})});return r.ok?await r.json():null}catch(e){return null}finally{clearTimeout(to)}}
function showPdf(){document.querySelectorAll("[data-pdf]").forEach(a=>{const h=!DOCS[a.dataset.pdf];if(a.hidden!==h)a.hidden=h})}
new MutationObserver(showPdf).observe(document.body,{childList:true,subtree:true});
(async()=>{const l=await sbRaw("list_vehicle_documents");if(Array.isArray(l)){l.forEach(d=>{DOCS[d.model_id]=d});showPdf()}})();
document.addEventListener("click",async e=>{const a=e.target.closest("[data-pdf]");if(!a)return;e.preventDefault();const d=DOCS[a.dataset.pdf];if(!d||a.getAttribute("aria-busy"))return;
const msg="PDF belum dapat diunduh. Silakan coba lagi atau hubungi kami lewat WhatsApp.",tr=s=>window.BYD_I18N?BYD_I18N.tr(s):s;
if(d.storage_path){window.open(SB.url+"/storage/v1/object/public/vehicle-brochures/"+d.storage_path.split("/").map(encodeURIComponent).join("/"),"_blank","noopener");return}
a.setAttribute("aria-busy","true");a.style.opacity=".6";
try{const j=await sbRaw("get_vehicle_document",{p_model_id:a.dataset.pdf},15000);if(!j||!j.ok||!j.base64)throw 0;
const bin=atob(j.base64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
const url=URL.createObjectURL(new Blob([u],{type:"application/pdf"})),l=document.createElement("a");l.href=url;l.download=j.filename||"BYD.pdf";l.rel="noopener";document.body.appendChild(l);l.click();setTimeout(()=>{URL.revokeObjectURL(url);l.remove()},8000)}
catch(x){alert(tr(msg))}finally{a.removeAttribute("aria-busy");a.style.opacity=""}});
