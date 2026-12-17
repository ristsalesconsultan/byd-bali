// Dinding foto melengkung di belakang mobil Atto 1, Atto 3, Dolphin, M6, Seal, Sealion 7, M6 DM, Titan 7 DM, dan Denza D9 (canvas). app.js tidak diubah.
(() => {
  const hero = document.getElementById('hero'), img = document.getElementById('himg');
  if (!hero || !img) return;
  const model = (id, n, cut) => {
    const dir = `/images/hero-arc/${id}/`;
    return { id, cut: cut || dir + 'mobil-cutout.webp', list: Array.from({ length: n }, (_, i) => dir + String(i + 1).padStart(2, '0') + '.webp') };
  };
  const M = [model('atto-1', 10, window.ARC_CUT), model('atto-3', 6), model('dolphin', 6), model('m6', 9), model('seal', 7), model('sealion-7', 11), model('m6-dm', 8), model('titan-7-dm', 12), model('denza-d9', 9)];
  if (window.ARC_SRC) M[0].list = window.ARC_SRC;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const K = 0.75; // kekuatan lengkung: tinggi di tepi layar = 1 + K kali tinggi di tengah
  let cv, ctx, cur, photos, tiles = [], W = 0, H = 0, pw, ph, yc, raf = 0, on = false;

  const size = () => {
    const stage = img.parentNode, dpr = Math.min(devicePixelRatio || 1, 1.5);
    const vw = document.documentElement.clientWidth, sh = stage.clientHeight;
    pw = vw * (vw > 1000 ? .27 : vw > 600 ? .42 : .66);
    ph = Math.min(pw * .75, sh / 1.65); pw = ph / .75;
    W = vw; H = sh + ph * .1; yc = sh - ph * .8;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tiles = photos.map(p => {
      if (!p.naturalWidth) return null;
      const c = document.createElement('canvas'), x = c.getContext('2d');
      c.width = pw * dpr * 1.6; c.height = ph * dpr * 1.6;
      x.beginPath();
      if (x.roundRect) x.roundRect(0, 0, c.width, c.height, c.width * .025); else x.rect(0, 0, c.width, c.height);
      x.clip();
      const s = Math.max(c.width / p.naturalWidth, c.height / p.naturalHeight);
      x.drawImage(p, (c.width - p.naturalWidth * s) / 2, (c.height - p.naturalHeight * s) / 2, p.naturalWidth * s, p.naturalHeight * s);
      return c;
    });
  };

  const draw = t => {
    ctx.clearRect(0, 0, W, H);
    const pitch = pw * 1.025, loop = pitch * photos.length, half = W / 2, r = Math.sqrt(K), sec = still.matches ? 0 : t / 1000;
    const offset = sec * pw / 8 + pw / 2 + pitch * 4;
    for (let x = 0; x < W; x += 1) {
      const u = (x + .5 - half) / half;
      const pos = ((Math.atan(u * r) / r * half + offset) % loop + loop) % loop;
      const i = Math.floor(pos / pitch), local = pos - i * pitch, tile = tiles[i];
      if (local >= pw || !tile) continue;
      const z = 1.03 + .03 * Math.sin(sec / 2 + i); // zoom ringan
      const sx = tile.width * ((local / pw - .5) / z + .5), h = ph * (1 + K * u * u);
      ctx.drawImage(tile, Math.min(sx, tile.width - 2), tile.height * (1 - 1 / z) / 2, 2, tile.height / z, x, yc - h / 2, 1.3, h);
    }
  };

  const frame = t => { draw(t); raf = on && !still.matches ? requestAnimationFrame(frame) : 0; };
  const start = () => { if (on && photos) { size(); if (!raf) raf = requestAnimationFrame(frame); } };

  const sync = () => {
    const src = img.getAttribute('src') || '';
    if (img.style.opacity === '0') return; // sedang transisi slide
    const m = M.find(m => src === m.cut || src.endsWith(`/images/vehicles/hero/${m.id}.jpg`));
    on = !!m;
    hero.classList.toggle('arc-on', on);
    if (m && src !== m.cut) img.src = m.cut;
    if (!on) { cancelAnimationFrame(raf); raf = 0; return; }
    if (!cv) {
      cv = document.createElement('canvas'); cv.className = 'arc'; cv.setAttribute('aria-hidden', 'true');
      img.parentNode.insertBefore(cv, img); ctx = cv.getContext('2d');
    }
    if (cur !== m) {
      cur = m; tiles = [];
      photos = m.list.map(s => { const p = new Image(); p.onload = start; p.src = s; return p; });
    }
    start();
  };
  new MutationObserver(sync).observe(img, { attributes: true, attributeFilter: ['src', 'style'] });
  addEventListener('resize', () => on && start());
  sync();
})();

// Penjelasan fitur berfoto di halaman detail (/model/atto-1, atto-3, dolphin, m6, seal, sealion-7, m6-dm, titan-7-dm, denza-d9)
(() => {
  const dv = document.getElementById('detail-view');
  if (!dv) return;
  const DATA = {
  'atto-1': ['Atto 1', [
    ['06', 'Layar sentuh pintar 12,8 inci', 'Pusat kendali hiburan dan pengaturan mobil di tengah dashboard.', 'Varian Premium'],
    ['09', 'Panel instrumen digital 7 inci', 'Menampilkan kecepatan, sisa jarak tempuh, level baterai, dan posisi gigi di depan pengemudi.'],
    ['10', 'Tuas transmisi elektrik di kolom setir', 'Pilih R, N, D, atau P dari balik setir, sehingga konsol tengah lebih lapang.'],
    ['02', 'Setir tilt dan telescopic', 'Tinggi dan jarak setir bisa disesuaikan dengan posisi duduk.', 'Varian Premium'],
    ['04', 'Kursi elektrik', 'Atur posisi duduk lewat tombol di sisi kursi.', 'Varian Dynamic dan Premium'],
    ['08', 'Wireless charging', 'Isi daya ponsel yang mendukung cukup dengan meletakkannya di konsol.', 'Varian Premium'],
    ['03', 'Spion lipat', 'Spion dapat dilipat untuk memudahkan parkir di ruang sempit.'],
    ['01', 'Kamera bantu parkir', 'Tampilan kamera membantu melihat area sekitar saat bermanuver.'],
    ['07', 'Blade Battery', 'Baterai BYD dengan sel berbentuk bilah yang disusun rapat.'],
    ['05', 'Struktur penggerak dan sasis', 'Baterai berada di lantai mobil, dengan motor listrik di bagian depan.']
  ]],
  'atto-3': ['Atto 3', [
    ['01', 'Interior hitam yang modern', 'Dashboard berlekuk dengan layar sentuh di tengah, panel instrumen digital, setir multifungsi, dan ventilasi AC bergaya khas Atto 3. Tombol di setir memudahkan pengaturan tanpa melepas genggaman.'],
    ['02', 'Electric tailgate', 'Pintu bagasi buka dan tutup secara elektrik dengan satu sentuhan. Praktis saat tangan penuh membawa koper atau belanjaan.'],
    ['03', 'BYD Blade Battery', 'Baterai LFP (lithium iron phosphate) dengan sel berbentuk bilah yang disusun rapat, dirancang untuk stabilitas panas yang baik. Kapasitas 49,92 kWh dengan jarak tempuh hingga 410 km; jarak nyata bergantung pada kondisi berkendara.'],
    ['04', 'e-Platform 3.0', 'Platform khusus mobil listrik. Baterai berada di lantai sehingga titik berat rendah dan kabin lebih lapang, dengan motor listrik dan komponen penggerak terintegrasi di bagian depan.'],
    ['05', 'Velg alloy 18 inci', 'Desain dua warna yang sporty, dipadukan dengan ban berukuran 235/50 R18.'],
    ['06', 'Lampu LED', 'Lampu depan LED yang menyatu dengan garis gril, memberi pencahayaan terang dan tampilan depan yang mudah dikenali.']
  ]],
  'dolphin': ['Dolphin', [
    ['01', 'Lampu depan kombinasi Crystal LED', 'Lampu depan LED dengan garis cahaya yang membingkai wajah Dolphin, menyatu dengan panel depan berlogo BYD.'],
    ['02', 'Detail Crystal LED', 'Proyektor LED dan garis lampu berlapis memberi pencahayaan terang sekaligus tampilan seperti kristal.'],
    ['03', 'Lampu belakang LED', 'Bilah lampu LED membentang selebar bagian belakang, sehingga mobil mudah terlihat dan punya identitas yang kuat.'],
    ['04', 'Detail lampu belakang', 'Motif garis menyilang pada lampu belakang, dipadukan dengan tulisan Build Your Dreams.'],
    ['05', 'e-Platform 3.0', 'Platform khusus mobil listrik. Baterai berada di lantai sehingga titik berat rendah dan kabin lebih lapang, dengan motor listrik terintegrasi di bagian depan.'],
    ['06', 'BYD Blade Battery', 'Baterai LFP (lithium iron phosphate) dengan sel berbentuk bilah, dirancang untuk stabilitas panas yang baik. Varian Premium berkapasitas 60,48 kWh dengan jarak tempuh hingga 490 km; jarak nyata bergantung pada kondisi berkendara.']
  ]],
  'm6': ['M6', [
    ['01', 'Kabin keluarga 3 baris', 'Tiga baris kursi dirancang untuk perjalanan keluarga, dengan ventilasi AC hingga ke belakang.'],
    ['02', 'Pilihan 7 kursi', 'Susunan 2+3+2 untuk keluarga yang membutuhkan kapasitas penumpang lebih banyak.', 'Varian Standar dan Superior 7 Seater'],
    ['03', 'Pilihan 6 kursi captain seat', 'Dua kursi terpisah di baris kedua dengan sandaran tangan, memberi akses lebih mudah ke baris ketiga.', 'Varian Superior Captain Seat'],
    ['04', 'Atap kaca panorama', 'Membuat kabin terasa lebih terang dan lapang.', 'Varian Superior Captain Seat'],
    ['05', 'Layar sentuh infotainment 12,8 inci', 'Pusat kendali hiburan, navigasi, dan pengaturan mobil.'],
    ['06', 'Panel instrumen LCD 10,25 inci', 'Kecepatan, level baterai, sisa jarak tempuh, dan informasi berkendara tampil jelas di depan pengemudi.'],
    ['07', 'Bagasi luas dan fleksibel', 'Konfigurasi kursi bisa disesuaikan untuk membawa koper dan barang lebih banyak.'],
    ['08', 'Pengisian daya DC cepat', 'Daya pengisian DC hingga 143 kW (Standar) dan 178 kW (Superior). Waktu pengisian bergantung pada charger dan kondisi baterai.'],
    ['09', 'Akselerasi responsif', 'Torsi motor listrik tersedia seketika. Varian Superior melaju 0–100 km/jam dalam 6,7 detik.', 'Varian Superior']
  ]],
  'seal': ['Seal', [
    ['01', 'Lampu depan kombinasi Crystal LED', 'Lampu depan LED yang ramping dengan lampu siang berpola garis di bumper, mempertegas karakter sporty Seal.'],
    ['02', 'Velg 19 inci dan kaliper rem merah', 'Velg alloy dua warna dipadukan dengan kaliper rem bercat merah.', 'Kombinasi pada foto khusus varian Performance'],
    ['03', 'Desain kabin elegan', 'Kursi berpola jahitan wajik, lampu ambient, dan dashboard yang berorientasi ke pengemudi.'],
    ['04', 'Layar sentuh putar 15,6 inci', 'Layar dapat diputar ke posisi vertikal atau horizontal untuk navigasi, hiburan, dan pengaturan mobil.'],
    ['05', 'Atap kaca panorama', 'Atap kaca luas dengan tirai elektrik untuk mengatur cahaya yang masuk ke kabin.'],
    ['06', 'Cell to Body (CTB)', 'Baterai Blade menjadi bagian dari struktur bodi, sehingga bodi lebih kaku dan ruang kabin lebih efisien.'],
    ['07', 'Suspensi DiSus-C', 'Sistem peredam adaptif yang menyesuaikan redaman mengikuti kondisi jalan dan cara berkendara, untuk kenyamanan dan kestabilan.', 'Varian Performance']
  ]],
  'sealion-7': ['Sealion 7', [
    ['01', 'Kecepatan maksimum 215 km/jam', 'Tenaga motor listrik tersedia seketika, sehingga mobil melaju kencang tanpa terasa dipaksa.'],
    ['02', 'Suspensi canggih', 'Double-wishbone di depan dan multi-link di belakang, dilengkapi peredam FSD untuk kenyamanan dan kestabilan.'],
    ['03', 'e-Platform 3.0', 'Platform khusus mobil listrik. Baterai berada di lantai dengan motor listrik di sumbu depan dan belakang, untuk berkendara yang andal dan nyaman.'],
    ['04', 'Sistem iTAC', 'Intelligent Torque Adaption Control mengatur distribusi torsi ke roda untuk mengurangi selip saat menikung dan di jalan licin.', 'Khusus varian Performance'],
    ['05', 'Powertrain elektrik 8-in-1', 'Delapan komponen penggerak utama diintegrasikan dalam satu unit, sehingga ruang terpakai lebih efisien dan energi lebih hemat.'],
    ['06', 'Cell to Body (CTB)', 'Blade Battery menjadi bagian dari struktur bodi bersama e-Platform 3.0, sehingga bodi lebih kokoh dan keselamatan meningkat.'],
    ['07', 'Blade Battery', 'Baterai LFP (lithium iron phosphate) dengan sel berbentuk bilah yang disusun rapat, dirancang untuk keamanan dan stabilitas panas yang baik.'],
    ['08', 'Peringatan tabrakan depan', 'Mendeteksi kendaraan di depan dan memberi peringatan saat jarak mulai berbahaya.'],
    ['09', 'Peringatan pintu terbuka (DOW)', 'Memperingatkan penumpang bila ada kendaraan atau pesepeda mendekat dari belakang saat pintu akan dibuka.'],
    ['10', 'Adaptive Cruise Control', 'Menjaga kecepatan dan jarak aman dengan kendaraan di depan secara otomatis.'],
    ['11', 'High Beam Assist (HBA)', 'Lampu jauh menyala dan meredup otomatis saat ada kendaraan lain di depan, sehingga pengemudi lawan tidak silau.']
  ]],
  'm6-dm': ['M6 DM', [
    ['01', 'Kabin lapang dan rapi', 'Ruang untuk semua penumpang, dengan dashboard yang bersih dan tidak berantakan.'],
    ['02', 'Tuas transmisi elektrik di kolom setir', 'Pilih R, N, D, atau P dari balik setir, sehingga konsol tengah lebih lapang.'],
    ['03', 'Panel instrumen LCD 10,25 inci', 'Semua informasi berkendara tampil tajam dan langsung di depan mata pengemudi.', 'Tersedia pada varian tertentu'],
    ['04', 'Layar sentuh 12,8 inci', 'Pusat kendali hiburan, navigasi, dan pengaturan mobil dalam satu layar.', 'Tersedia pada varian tertentu'],
    ['05', 'Teknologi DM (Dual Mode)', 'Platform plug-in hybrid yang berpindah mulus antara tenaga listrik dan mesin bensin. Senyap saat bisa, bertenaga saat dibutuhkan, dan tetap irit.'],
    ['06', 'Torsi instan dan akselerasi halus', 'Tenaga langsung terasa saat pedal gas diinjak, dengan akselerasi 0–100 km/jam dalam 9,1 detik.', 'Tersedia pada varian tertentu'],
    ['07', 'Cross Over Fender', 'Fender hitam di keempat roda memberi tampilan lebih lebar dan gagah, sekaligus melindungi bodi.', 'Varian Cross'],
    ['08', 'Atap kaca panorama', 'Kabin lebih terang dan terasa lebih lega, dengan pemandangan langit di atas kepala.', 'Tersedia pada varian tertentu']
  ]],
  'titan-7-dm': ['Titan 7 DM', [
    ['01', 'Kursi depan nyaman untuk perjalanan jauh', 'Kursi pengemudi elektrik 12 arah, kursi penumpang depan dengan sandaran kaki, serta kursi baris pertama dengan ventilasi dan pijat.'],
    ['02', 'Kulkas mini di konsol tengah', 'Menjaga minuman tetap dingin atau hangat di rentang suhu -6°C sampai 50°C.'],
    ['03', 'Ruang penyimpanan di banyak sudut', 'Laci dashboard, tempat tisu, gantungan, dan wadah ponsel di konsol memudahkan menata barang kecil.'],
    ['04', 'Kabin lapang yang bisa diatur', 'Sandaran kursi belakang dapat dilipat untuk membuat area bagasi lebih luas dan rata.'],
    ['05', 'Atap kaca panorama', 'Ruang kepala lega dan kabin lebih terang, termasuk untuk penumpang baris belakang.'],
    ['06', 'Layar 15,6 inci, W-HUD, dan panel LCD 10,25 inci', 'Layar sentuh pintar di tengah, tampilan informasi di kaca depan (W-HUD), dan panel instrumen digital di depan pengemudi.'],
    ['07', 'Asisten berkendara cerdas (ADAS)', '20 fitur bantuan keselamatan berkendara, dengan bantuan pengereman saat ban pecah hingga kecepatan 140 km/jam.'],
    ['08', 'VtoL (Vehicle to Load)', 'Mobil bisa menjadi sumber listrik untuk peralatan di luar, misalnya saat berkemah.'],
    ['09', 'U-turn pivot dan putar 360 derajat', 'Putar balik di ruang yang sangat sempit atau berputar penuh di tempat.'],
    ['10', 'Mode multi-medan dan crawl', 'Pilihan mode untuk salju, gunung, lumpur, dan pasir, ditambah mode crawl (creep) untuk melintasi medan berat dengan pelan.'],
    ['11', 'Suspensi DiSus-C', 'Peredam yang bisa diatur ke karakter nyaman atau sporty sesuai gaya berkendara.'],
    ['12', 'Performa tinggi dengan DM-p', 'Mesin 1.5 turbo khusus hybrid 110 kW, tenaga total motor 360 kW, torsi maksimum 630 Nm, dan 0–100 km/jam dalam 4,8 detik.']
  ]],
  'denza-d9': ['Denza D9', [
    ['01', "Kabin mewah dengan lampu ambient", "Kursi berpola jahitan wajik, dashboard dua warna, layar sentuh besar di tengah, dan lampu ambient biru menciptakan suasana kabin yang elegan."],
    ['02', "Devialet Premium Sound System", "Sistem audio premium Devialet dengan grille speaker bermotif yang menyatu dengan panel pintu."],
    ['03', "Konsol tengah baru", "Deretan tombol fisik dan kenop bertekstur memudahkan akses fungsi utama seperti start/stop, lampu hazard, dan pengaturan kipas AC."],
    ['04', "Detail suspensi depan", "Peredam, pegas, dan sistem rem di roda depan, bagian dari suspensi yang menjaga kenyamanan berkendara."],
    ['05', "Sasis dengan baterai di lantai", "Ilustrasi tembus pandang memperlihatkan baterai di bawah lantai kabin, dengan suspensi dan sistem kemudi di bagian depan."],
    ['06', "Pengaturan suspensi, kemudi, dan rem", "Layar sentuh menyediakan mode DiSus Comfort atau Sport, Comfort Control (Soft, Medium, Strong), serta mode bantuan kemudi dan rem."],
    ['07', "9 airbag untuk tiga baris kursi", "Sistem 9 airbag SRS dirancang melindungi penumpang di ketiga baris kursi."],
    ['08', "Rangka baja berkekuatan tinggi", "Struktur bodi dari rangka baja berkekuatan tinggi dengan perlindungan tabrakan lanjutan."],
    ['09', "Bantuan berkendara cerdas (ADAS)", "Sistem bantuan pengemudi canggih meningkatkan keselamatan dan rasa percaya diri di setiap perjalanan."]
  ]]
  };
  const sync = () => {
    const ada = dv.querySelector('.fitur');
    const id = (location.pathname.match(/^\/model\/(atto-[13]|dolphin|m6|m6-dm|seal|sealion-7|titan-7-dm|denza-d9)\/?$/) || [])[1];
    if (ada && ada.dataset.id !== id) ada.remove();
    if (!id || (ada && ada.dataset.id === id) || !dv.children.length) return;
    const [nama, F] = DATA[id], br = id.startsWith('denza') ? '' : 'BYD ';
    const s = document.createElement('section');
    s.className = 'fitur';
    s.dataset.id = id;
    s.innerHTML = `<div class="fitur-in"><h2 data-en="${br}${nama} features">Fitur ${br}${nama}</h2><div class="fitur-grid">` +
      F.map(([n, t, d, v]) => `<figure><img src="/images/hero-arc/${id}/${n}.webp" alt="${t}" loading="lazy"><figcaption><h3>${t}</h3><p>${d}</p>${v ? `<small>${v}</small>` : ''}</figcaption></figure>`).join('') +
      '</div><p class="fitur-note">Foto untuk ilustrasi. Ketersediaan fitur berbeda per varian, konfirmasikan ke sales kami.</p></div>';
    dv.appendChild(s);
  };
  new MutationObserver(sync).observe(dv, { childList: true });
  addEventListener('popstate', sync);
  sync();
})();
