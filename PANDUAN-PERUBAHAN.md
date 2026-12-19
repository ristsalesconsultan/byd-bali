# Panduan perubahan: Denza D9 + perbaikan bahasa ID/EN

Semua perubahan sudah saya terapkan di salinan repo, lalu diuji: `npm run lint` lulus, `npm run build` lulus, dan di browser (Chromium) halaman `/model/denza-d9` dan `/model/titan-7-dm` diuji klik EN lalu ID. Hasilnya: 0 teks Indonesia tersisa di mode EN, dan label Inggris di mode ID sudah jadi Indonesia.

Folder ini sudah berisi file hasil jadi. Anda bisa **mengganti file langsung**, atau mengikuti edit manual di bawah.

---

## 0. Denza atau Danza? (baca dulu)

- Di web **semua tulisan sudah "Denza"** (`app.js`, menu, tab, kartu, tabel, JSON-LD).
- Foto mobil di repo (`images/vehicles/hero/denza-d9.jpg`) memuat plat **"DENZA D9"**, dan nama resmi merek premium BYD ini memang **Denza**.
- Jadi saya **tidak mengganti** ke "Danza" di paket utama, karena "Danza" bukan ejaan resmi dan akan tampak salah di Google, di materi pabrik, dan pada foto mobil itu sendiri.
- Kalau Anda tetap ingin "Danza", langkahnya ada di **bagian 5**. Sudah saya uji, tinggal satu perintah.

---

## 1. Daftar file

| Aksi | File | Isi |
|---|---|---|
| **BARU** | `images/hero-arc/denza-d9/01.webp` … `09.webp` | 9 foto fitur dari gambar yang Anda kirim (960×720, urutan sama dengan kiriman) |
| **BARU** | `images/hero-arc/denza-d9/mobil-cutout.webp` | Mobil tanpa latar untuk dinding foto melengkung di hero (dibuat otomatis dari `hero/denza-d9.jpg`) |
| **BARU** | `js/i18n-extra.js` | Terjemahan EN semua teks "Fitur" (8 model lama + D9) dan peta teks Inggris→Indonesia untuk mode ID |
| **GANTI** | `js/hero-arc.js` | Tambah Denza D9 + perbaikan judul dan alt agar bisa diterjemah |
| **GANTI** | `js/i18n.js` | +11 baris (menggabungkan `i18n-extra.js`) |
| **GANTI** | `index.html` | +3 baris: 1 `<link>` css dan 2 `<script>` (lihat bagian 7) |
| GANTI (hasil sync) | `seo-lastmod.json`, `sitemap.xml` | Dibuat otomatis oleh `npm run seo:sync` |
| **BARU** | `css/scroll-fx.css` | Gaya animasi scroll |
| **BARU** | `js/scroll-fx.js` | Logika animasi scroll (berdiri sendiri, `app.js` tidak diubah) |
| Opsional | `css/hero-arc.css` | Hanya komentar |

`semua-perubahan.diff` berisi seluruh perubahan dalam format diff.

---

## 2. Edit manual (kalau tidak mengganti file utuh)

### A. `js/hero-arc.js`

**A1. Daftar model hero** (tambah `denza-d9` di akhir array):
```js
const M = [model('atto-1', 10, window.ARC_CUT), model('atto-3', 6), model('dolphin', 6), model('m6', 9), model('seal', 7), model('sealion-7', 11), model('m6-dm', 8), model('titan-7-dm', 12), model('denza-d9', 9)];
```

**A2. Data fitur D9.** Di objek `DATA`, setelah entri `'titan-7-dm'`, tutup dengan `]],` lalu tambahkan:
```js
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
```
(Baris `};` penutup `DATA` sudah ada, jangan dobel.)

**A3. Regex URL** di fungsi `sync` (bagian fitur):
```js
const id = (location.pathname.match(/^\/model\/(atto-[13]|dolphin|m6|m6-dm|seal|sealion-7|titan-7-dm|denza-d9)\/?$/) || [])[1];
```

**A4. Judul, alt, dan merek.** Ganti baris `const [nama, F] = DATA[id];` dan isi `s.innerHTML = ...` menjadi:
```js
const [nama, F] = DATA[id], br = id.startsWith('denza') ? '' : 'BYD ';
const s = document.createElement('section');
s.className = 'fitur';
s.dataset.id = id;
s.innerHTML = `<div class="fitur-in"><h2 data-en="${br}${nama} features">Fitur ${br}${nama}</h2><div class="fitur-grid">` +
  F.map(([n, t, d, v]) => `<figure><img src="/images/hero-arc/${id}/${n}.webp" alt="${t}" loading="lazy"><figcaption><h3>${t}</h3><p>${d}</p>${v ? `<small>${v}</small>` : ''}</figcaption></figure>`).join('') +
  '</div><p class="fitur-note">Foto untuk ilustrasi. Ketersediaan fitur berbeda per varian, konfirmasikan ke sales kami.</p></div>';
```
Tanpa `br`, judul D9 akan tertulis "Fitur BYD Denza D9", yang salah.

### B. `js/i18n.js`

Cari `var LS="byd-lang",cur="id",obs=null;`. Tepat **di bawahnya** tempel:
```js
if(window.BYD_I18N_EXTRA){for(var xk in window.BYD_I18N_EXTRA){if(Object.prototype.hasOwnProperty.call(window.BYD_I18N_EXTRA,xk))EN[xk.replace(/[\s\u00a0]+/g," ").trim()]=window.BYD_I18N_EXTRA[xk]}}
```
Lalu cari baris `var sel=document.getElementById("lang");` yang diikuti `if(sel)sel.addEventListener` (dekat akhir file). **Sebelum** baris itu tempel:
```js
var SRCMAP={};
if(window.BYD_I18N_SRC){for(var sk in window.BYD_I18N_SRC){if(!Object.prototype.hasOwnProperty.call(window.BYD_I18N_SRC,sk))continue;var sv=window.BYD_I18N_SRC[sk],ek=collapse(sk);SRCMAP[ek]=sv;EN[collapse(sv)]=(window.BYD_I18N_SRC_EN&&window.BYD_I18N_SRC_EN[sk])||sk}}
function fixSource(){
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n,list=[];
  while((n=w.nextNode())){var p=n.parentElement;if(!p||skipEl(p))continue;var k=collapse(n.nodeValue);if(Object.prototype.hasOwnProperty.call(SRCMAP,k))list.push([n,k])}
  list.forEach(function(x){x[0].nodeValue=keepWS(x[0].nodeValue,SRCMAP[x[1]])})
}
fixSource();
```
Lebih aman: salin dari `js/i18n.js` hasil jadi.

### C. `index.html`

Baris paling bawah, tambah satu baris **sebelum** `i18n.js`:
```html
<script src="/js/i18n-extra.js"></script>
<script src="/js/i18n.js"></script></body></html>
```

### D. File baru
Upload `js/i18n-extra.js` dan folder `images/hero-arc/denza-d9/` (10 file).

---

## 3. Setelah edit, wajib

`app.js`, `index.html`, dan `hero-arc.js` ikut dihitung SEO/prerender. Jalankan di lokal:
```
npm run seo:sync
npm run check
```
Kalau tidak bisa menjalankan npm (edit langsung di GitHub), cukup ganti `seo-lastmod.json` dan `sitemap.xml` dengan versi di folder ini. Deploy Vercel tetap jalan tanpa itu, hanya `npm run lint` yang akan memberi peringatan.

---

## 4. Temuan masalah bahasa (kenapa EN/ID tidak konsisten)

**Mode EN, masih Indonesia:**
1. Seluruh bagian "Fitur …" di halaman detail (judul, 154 teks, catatan foto) ditulis di `hero-arc.js` dan **tidak ada** di kamus `i18n.js`. Sekarang sudah ada di `i18n-extra.js`.
2. Empat teks statis: "Catatan tambahan (opsional)", "Stasiun FLASH Charging", "4,5 detik.", "Chat WhatsApp". Sudah ditambahkan.

**Mode ID, masih Inggris:** sumber `index.html` aslinya berbahasa Inggris, jadi di mode ID tetap Inggris: menu (Models, Technology, About BYD, Find a Dealer), tombol hero (Explore Model, Book a Test Drive), seksi Technology/About (Ultra Safety, Vehicle Safety, Market Performance, dll.), popup Titan 7 DM (NEW LAUNCH, DISCOVER MORE + paragrafnya), footer (Dealer Locator, Contact), tombol "Submit Booking". Sekarang tampil Indonesia di mode ID dan kembali Inggris di mode EN (daftar lengkap ada di `BYD_I18N_SRC` dalam `i18n-extra.js`).

Sengaja **tidak** diterjemahkan karena nama produk: Blade Battery, e-Platform 3.0, DM-i, DM-p, FLASH Charging, CTB, Test Drive, tagline "Bigger • Smarter • Greener".

Kalau nanti menambah teks baru di HTML, pola kerjanya: tulis teks Indonesia di HTML, lalu tambahkan pasangan Indonesia→Inggris ke `BYD_I18N_EXTRA`.

---

## 5. Opsional: ganti Denza → Danza

Hanya nama tampilan yang diganti. **Slug URL (`/model/denza-d9`), nama folder gambar, dan sitemap dibiarkan**, supaya link dan indeks Google tidak rusak.

Di `js/app.js` jalankan (atau ganti manual 5 tempat):
```bash
sed -i 's/Denza D9/Danza D9/g; s/Denza Z9 GT/Danza Z9 GT/g; s#/\^Denza/#/^Danza/#g; s/?"Denza":"BYD"/?"Danza":"BYD"/g' js/app.js
npm run seo:sync && npm run check
```
Titik rawan: regex `BR=m=>/^Denza/...` **harus** ikut diganti. Kalau terlewat, nama tampil "BYD Danza D9". Di `hero-arc.js` ganti juga `'Denza D9'` pada `DATA` menjadi `'Danza D9'`; pengecekan `startsWith('denza')` memakai slug, jadi tidak perlu diubah.

Konsekuensi: teks di foto mobil dan nama resmi di materi BYD tetap "Denza".

---

## 6. Yang perlu Anda cek sendiri

- **Cutout mobil** dibuat otomatis dari foto hero berlatar putih. Hasilnya bersih, tetapi lihat sekali di hero. Kalau ada pinggiran putih, ganti `mobil-cutout.webp` dengan cutout dari desainer.
- **Teks fitur D9** hanya memuat hal yang tampak atau tertulis di foto (Devialet, 9 airbag, DiSus Comfort/Sport, rangka baja, ADAS). Angka spesifik (jumlah speaker, level ADAS, ukuran layar) tidak saya tulis karena tidak ada di foto. Tambahkan dari brosur resmi bila ada.
- **Denza Z9 GT** belum punya galeri hero-arc dan fitur; kirim fotonya bila ingin diperlakukan sama.
- Data D9 di `app.js` (harga Rp 1.099.000.000, 230 kW / 360 Nm, 103 kWh, 600 km) tidak saya ubah.

---

## 7. Animasi scroll (Explore, detail, seluruh halaman)

**Edit `index.html` (3 baris):**
```html
<!-- di <head>, tepat di bawah link hero-arc.css -->
<link rel="stylesheet" href="/css/scroll-fx.css">

<!-- di bagian bawah, sebelum i18n-extra.js -->
<script src="/js/scroll-fx.js"></script>
<script src="/js/i18n-extra.js"></script>
<script src="/js/i18n.js"></script>
```
Lalu upload `css/scroll-fx.css` dan `js/scroll-fx.js`, dan jalankan `npm run seo:sync` (atau ganti `seo-lastmod.json` dan `sitemap.xml`).

**Efek yang ditambahkan:**
- **Explore (Pilih BYD Anda):** judul dan chip muncul bertahap. Kartu mobil naik dan membesar halus satu per satu (jeda 85 ms), foto di dalam kartu mengecil pelan dari 112% ke 100%. Saat chip filter diklik (SUV, MPV, dll.) kartu hasil filter muncul lagi dengan animasi yang sama. Hover kartu: foto zoom 4,5%.
- **Halaman detail:** judul fitur dan foto fitur Denza D9 (juga model lain) muncul bertahap dengan efek zoom-out halus.
- **Seluruh halaman:** setiap blok di section (eyebrow, judul, paragraf, form, dealer, kredit) muncul naik halus saat discroll.
- **Parallax** pada foto lebar di halaman About (bergeser maks. 5%).
- **Progress bar** merah tipis di paling atas layar yang mengikuti posisi scroll.

**Sifat teknis:**
- Konten yang sudah terlihat saat halaman pertama dibuka tidak dianimasikan (tidak ada kedip). Elemen `.rev` lama dan hero tidak disentuh.
- Setelah animasi selesai, class animasi dilepas otomatis, jadi hover dan CSS lama kembali normal.
- Perangkat dengan setelan "Reduce motion" tidak mendapat animasi sama sekali (semua tampil langsung).
- Elemen baru (hasil filter, halaman detail) dipantau otomatis oleh `MutationObserver`.

**Mengubah gaya:** durasi dan jarak ada di `css/scroll-fx.css` (`.sx`, `.sx-up`, `.sx-card`); jeda antar kartu (`85`) dan target elemen (`RULES`) ada di `js/scroll-fx.js`.
