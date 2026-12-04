# Fase 2 – Laporan pengujian (4 Des 2026)

Lingkungan: Node 22, Chromium headless (Playwright), server `scripts/preview.js` yang meniru `cleanUrls`/404 Vercel. Semua angka di bawah benar-benar dijalankan.

## Lulus
- `npm run lint`: OK (12 halaman: title 30–70, description 70–160 & unik, canonical = URL sendiri, OG + Twitter lengkap, tepat 1 H1 unik di view aktif, JSON-LD vs katalog (harga Offer = harga OTR katalog), link internal, gambar beserta alt, robots, sitemap = daftar halaman, sinkron prerender + lastmod). Uji negatif: sitemap berisi URL hash → lint gagal.
- `npm run build`: OK (12 halaman + 404). Sitemap 12 URL, XML valid (di-parse), tanpa URL hash.
- Browser (desktop 1440 & mobile 390): 12 URL dibuka langsung + refresh; 0 error console; 0 respons HTTP ≥400; tanpa overflow horizontal; canonical/H1 benar.
- Navigasi: kartu → model, link model lain, Back/Forward, logo, menu mobile, `/model/x` → `/#dealer`, hash lama (`#model-m6`, `#simulasi-kredit`, `#home`) dialihkan, `#about`, URL tak dikenal = 404.
- Fitur: filter katalog, lightbox, EN/ID (termasuk konten baru dan setelah navigasi), simulasi kredit (Atto 1, 36 bln = Rp 6.086.000), tombol Test Drive → form, popup Titan 7 DM (+CTA ke `/model/titan-7-dm`), nomor WhatsApp.
- Perbandingan visual sebelum/sesudah (1440×900 & 390×844): beranda 0,000% piksel berbeda. Hero halaman model identik; perbedaan hanya teks heading/konten baru di bawah hero dan judul H1 simulasi kredit (disengaja).
- Metrik lokal (mobile 390, tanpa throttling): CLS 0 di semua halaman; hero beranda tidak lagi diunduh di halaman model.

## Belum diuji
- **PageSpeed/Lighthouse (Performance, Accessibility, Best Practices, SEO) tidak dijalankan** – tidak ada Lighthouse/jaringan di sandbox. Jalankan di URL produksi setelah deploy. Potensi catatan aksesibilitas: kontras teks `.disc` (#888) sudah ada sejak sebelumnya.
- Konfigurasi Vercel (`cleanUrls`, `trailingSlash:false`, redirect `/model`) tidak dijalankan di Vercel sungguhan; hanya ditiru oleh preview lokal.
- Rich Results Test Google, Search Console, Safari/Firefox, perangkat iOS/Android asli.
- Supabase tidak dikonfigurasi di uji ini (mode pratinjau).

## Catatan perubahan perilaku
- Nilai `source_page` yang dikirim ke Supabase kini path (mis. `/model/atto-1`) bukan hash.
- Rotasi hero hanya berjalan saat beranda terlihat.
- `#about` tetap view berbasis hash (tidak diindeks).

## Final audit sebelum deploy (4 Des 2026, dari ZIP yang diekstrak ulang)
- 12 halaman dirender dengan JavaScript DIMATIKAN: konten, harga semua varian, H1 tunggal, gambar, dan 9–11 link model terbaca dari HTML mentah.
- Katalog (`M`), tabel skema kredit (`P`), `est()`, nomor WA: identik byte-per-byte dengan versi asli. Hanya path gambar yang diberi awalan `/`.
- JSON-LD tiap halaman dicek ulang langsung dari `dist/`: URL, nama model, harga Offer = harga katalog; tanpa rating/review/availability karangan. Setelah JS berjalan, title/canonical/JSON-LD/H1 tidak berubah.
- Supabase, klik WhatsApp, simulasi kredit, test drive, daftar PDF: lolos terhadap endpoint TIRUAN (bukan project Supabase sungguhan).
- Build dengan `SITE_URL` kustom: tidak ada sisa domain lama di `dist/`.
- Ditambahkan: build/lint berhenti jika Node tanpa ICU penuh (format harga id-ID).
- Vercel produksi BELUM diuji; perilaku redirect hanya ditiru oleh `scripts/preview.js`.
