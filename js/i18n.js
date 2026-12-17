/* ID/EN language switch. Indonesian is the source language in the HTML/JS; English is applied on top.
   - exact phrases:  EN dictionary below
   - patterned/dynamic text: RULES
   - composite headings: data-en attribute (innerHTML)
   A MutationObserver translates anything app.js renders later (cards, detail pages, forms, errors). */
(function(){
"use strict";
var EN={
"Bahasa": "Language",
"Berikutnya": "Next",
"Sebelumnya": "Previous",
"Foto sebelumnya": "Previous photo",
"Foto berikutnya": "Next photo",
"Foto kendaraan": "Vehicle photo",
"Perbesar foto": "Enlarge photo",
"Tutup": "Close",
"BYD Titan 7 DM di medan off-road dengan tampilan kamera 360°": "BYD Titan 7 DM off-road with 360° camera view",
"Kantor pusat BYD": "BYD headquarters",
"Peta dunia": "World map",
"Struktur bodi BYD": "BYD body structure",
"BYD Arista Denpasar – Dealer BYD Bali, Harga OTR & Simulasi Kredit": "BYD Arista Denpasar – BYD Dealer in Bali, On-the-Road Prices & Credit Simulation",
"Showroom BYD Arista Denpasar, dealer BYD di Denpasar, Bali: lihat harga OTR Bali, simulasi kredit DP & angsuran, dan booking test drive BYD.": "Showroom BYD Arista Denpasar, BYD dealer in Denpasar, Bali: see Bali on-the-road prices, credit simulation (down payment & installments), and book a BYD test drive.",
"Dealer BYD Denpasar, Bali": "BYD Dealer in Denpasar, Bali",
"Logo BYD": "BYD logo",
"Peta dunia kehadiran BYD di lebih dari 120 negara dan wilayah": "World map – BYD presence in more than 120 countries and regions",
"Struktur bodi BYD dengan teknologi CTB (Cell to Body)": "BYD body structure with CTB (Cell to Body) technology",
"BYD Intelligent Cockpit System": "BYD Intelligent Cockpit System",
"Teknologi DM-i Super Hybrid BYD": "BYD DM-i Super Hybrid technology",
"Teknologi DM-p Super Power BYD": "BYD DM-p Super Power technology",
"0–100 km/jam": "0–100 km/h",
"10% ke 70% hanya 5 menit; 97% dalam 9 menit.": "10% to 70% in just 5 minutes; 97% in 9 minutes.",
"10–80% dalam 33 menit, daya lepas sesaat maksimum 363 kW.": "10–80% in 33 minutes, with peak discharge power up to 363 kW.",
"ATTO 1, SEAL 6, SEALION 7, SHARK 6, DOLPHIN, SEAL, SEALION 6, dan ATTO 3 (versi Australia)": "ATTO 1, SEAL 6, SEALION 7, SHARK 6, DOLPHIN, SEAL, SEALION 6, and ATTO 3 (Australian version)",
"DOLPHIN, ATTO 2, SEAL U, dan ATTO 3": "DOLPHIN, ATTO 2, SEAL U, and ATTO 3",
"SEAL 6, DOLPHIN SURF, SEALION 7, SEAL U, SEAL, TANG, DOLPHIN, dan ATTO 3 (versi Eropa)": "SEAL 6, DOLPHIN SURF, SEALION 7, SEAL U, SEAL, TANG, DOLPHIN, and ATTO 3 (European version)",
"TANG L, SEALION 07, SEAL, dan HAN EV": "TANG L, SEALION 07, SEAL, and HAN EV",
"Ajukan Test Drive": "Request a Test Drive",
"Akselerasi 0–100 km/jam 2–3 detik lebih cepat dari mobil bermesin bensin sekelas.": "0–100 km/h acceleration 2–3 seconds quicker than petrol cars in the same class.",
"Alamat email *": "Email address *",
"Aman.": "Safe.",
"Arsitektur hibrida untuk off-road": "Hybrid architecture for off-road driving",
"Arsitektur kendaraan listrik BYD yang mengintegrasikan komponen penggerak dan baterai ke dalam bodi.": "BYD's electric vehicle architecture that integrates the drive components and battery into the body.",
"Baterai": "Battery",
"Baterai 8 tahun (160.000 km) · Drive unit 8 tahun (150.000 km) · Kendaraan 6 tahun/150.000 km.": "Battery 8 years (160,000 km) · Drive unit 8 years (150,000 km) · Vehicle 6 years/150,000 km.",
"Baterai Blade terintegrasi ke bodi membentuk rangka khusus listrik murni yang lebih kaku.": "The Blade Battery is integrated into the body, forming a stiffer dedicated EV structure.",
"Baterai bentuk bilah rancangan BYD yang menjadi dasar kendaraan listriknya.": "BYD's blade-shaped battery, the foundation of its electric vehicles.",
"Baterai lithium iron phosphate berbentuk bilah, dirancang BYD dengan fokus pada keamanan dan daya tahan.": "A blade-shaped lithium iron phosphate battery designed by BYD with a focus on safety and durability.",
"Belum tersedia": "Not available",
"Berdiri sejak 1994, BYD adalah perusahaan teknologi tinggi di bidang elektronik, otomotif, energi terbarukan, dan transportasi rel. Fokusnya pada perolehan, penyimpanan, dan pemanfaatan energi untuk solusi energi baru tanpa emisi. Saham BYD tercatat di bursa Hong Kong dan Shenzhen.": "Founded in 1994, BYD is a high-tech company spanning electronics, automotive, renewable energy, and rail transit. Its focus is on acquiring, storing, and using energy for new zero-emission energy solutions. BYD is listed on the Hong Kong and Shenzhen stock exchanges.",
"Buka WhatsApp": "Open WhatsApp",
"Cepat": "Fast",
"Cerdas.": "Smart.",
"DP (% dari harga OTR)": "Down payment (% of OTR price)",
"Data Anda hanya digunakan untuk menindaklanjuti simulasi dan pertanyaan kendaraan BYD.": "Your data is only used to follow up on your simulation and BYD vehicle enquiries.",
"Data Diri": "Personal Details",
"Data diri": "Personal details",
"Deskripsi bersifat ringkas. Klaim teknis detail perlu dilengkapi dari materi resmi BYD Indonesia.": "Descriptions are brief. Detailed technical claims should be completed from official BYD Indonesia materials.",
"Detail Kendaraan ›": "Vehicle Details ›",
"Domain controller dan BYD OS; perangkat keras dan lunak terpisah sehingga kendaraan terus berevolusi.": "Domain controller and BYD OS; hardware and software are decoupled so the vehicle keeps evolving.",
"EV hatchback perkotaan.": "Urban electric hatchback.",
"Email (opsional)": "Email (optional)",
"Est. DP 20%": "Est. 20% down payment",
"Est. angsuran (36 bln)": "Est. installment (36 mo)",
"Estimasi angsuran": "Estimated installment",
"Estimasi angsuran per bulan": "Estimated monthly installment",
"Fitur bantuan pengemudi bervariasi per model dan varian; lihat spesifikasi resmi masing-masing.": "Driver-assistance features vary by model and variant; see each official specification.",
"Fungsi-fungsi utama ponsel pintar terintegrasi ke platform kendaraan.": "Core smartphone functions integrated into the vehicle platform.",
"Garansi": "Warranty",
"Garansi delapan tahun atau lebih, hingga sekitar 500.000–1.000.000 km.": "Warranty of eight years or more, up to roughly 500,000–1,000,000 km.",
"Halus": "Smooth",
"Harga OTR Bali": "Bali OTR Price",
"Bantu kami meningkatkan pengalaman Anda saat menjelajahi website ini.": "Help us improve your experience while browsing this website.",
"Bersedia": "I agree",
"Tidak, terima kasih": "No, thanks",
"Pengaturan analitik": "Analytics settings",
"Harga OTR Bali mengacu pada price list dealer dan dapat berubah sewaktu-waktu. DP dan angsuran merupakan estimasi dan perlu dikonfirmasi kembali.": "Bali OTR prices refer to the dealer price list and may change at any time. Down payment and installments are estimates and need to be confirmed again.",
"Harga OTR memakai harga Bali. DP standar 20% dari harga OTR (dapat diubah). Angsuran dihitung ulang sesuai DP dan tenor.": "OTR price uses Bali pricing. The default down payment is 20% of the OTR price (adjustable). Installments are recalculated based on the down payment and tenor.",
"Hatchback listrik; harga termasuk wall charging.": "Electric hatchback; price includes wall charger.",
"Hibrida": "Hybrid",
"Hitung DP & angsuran": "Calculate down payment & installment",
"Hubungi via WhatsApp": "Contact via WhatsApp",
"Informasi Pelanggan": "Customer Information",
"Ini adalah estimasi, bukan persetujuan kredit. Syarat akhir, biaya, dan persetujuan sepenuhnya ditentukan oleh perusahaan pembiayaan.": "This is an estimate, not a credit approval. Final terms, fees, and approval are determined entirely by the financing company.",
"Irit": "Efficient",
"Jadwal": "Schedule",
"Jadwal test drive": "Test drive schedule",
"Jarak tempuh": "Range",
"Kekakuan torsi": "Torsional rigidity",
"Kekuatan tekan hingga 445 kN, setara beban truk 45 ton.": "Compressive strength up to 445 kN, equivalent to the load of a 45-ton truck.",
"Kembali": "Back",
"Kembali ke Informasi Pelanggan": "Back to Customer Information",
"Kembali ke formulir": "Back to form",
"Kendaraan": "Vehicle",
"Keselamatan meningkat.": "Improved safety.",
"Kirim Simulasi": "Submit Simulation",
"Konfirmasi": "Confirmation",
"Konsultasi WhatsApp": "WhatsApp Consultation",
"Konsumsi serendah 3,8 L/100 km.": "Fuel consumption as low as 3.8 L/100 km.",
"Kontrol elektronik membuat tenaga tersalur mulus.": "Electronic control delivers power smoothly.",
"Kunjungi Showroom": "Visit Showroom",
"Lanjut": "Next",
"Lanjutkan ke Simulasi": "Continue to Simulation",
"Lanjutkan ke WhatsApp": "Continue to WhatsApp",
"Lengkapi informasi berikut untuk melanjutkan ke simulasi kredit kendaraan BYD.": "Complete the details below to continue to the BYD vehicle credit simulation.",
"Lewat Blade Battery dan teknologi hibrida mode ganda, BYD mendorong transisi besar dari kendaraan berbahan bakar fosil menuju kendaraan listrik.": "Through the Blade Battery and dual-mode hybrid technology, BYD is driving the big shift from fossil-fuel vehicles to electric vehicles.",
"Lihat Lineup BYD": "View BYD Lineup",
"Lihat di Peta": "View on Map",
"Lokasi": "Location",
"Lolos uji tusuk paku.": "Passes the nail penetration test.",
"MPV listrik keluarga: 7 seater dan captain seat.": "Family electric MPV: 7-seater and captain seat.",
"MPV plug-in hybrid (DM).": "Plug-in hybrid MPV (DM).",
"Masukkan alamat email yang valid.": "Enter a valid email address.",
"Memaksimalkan keunggulan elektrifikasi: kecerdasan, efisiensi, keselamatan, dan estetika.": "Maximizing the advantages of electrification: intelligence, efficiency, safety, and aesthetics.",
"Memungkinkan BYD HAN EV menempuh sekitar 372 mil (± 600 km).": "Enables the BYD HAN EV to travel about 372 miles (± 600 km).",
"Menekan gerakan bodi sehingga risiko terguling berkurang dan kenyamanan terjaga di jalan bersalju, berlumpur, atau berair.": "Suppresses body movement to reduce rollover risk and keep ride comfort on snowy, muddy, or wet roads.",
"Menyatukan penginderaan, komputasi, kontrol, dan komponen kunci dalam arsitektur persepsi–keputusan–eksekusi.": "Unifies sensing, computing, control, and key components in a perception–decision–execution architecture.",
"Metode:": "Method:",
"Mode pratinjau: Supabase belum dikonfigurasi, data belum tersimpan.": "Preview mode: Supabase is not configured, so data has not been saved.",
"Mulai Simulasi Kredit Anda": "Start Your Credit Simulation",
"Nama": "Name",
"Nama lengkap *": "Full name *",
"Nama minimal 3 karakter.": "Name must be at least 3 characters.",
"Nominal DP": "Down payment amount",
"Nomor WhatsApp *": "WhatsApp number *",
"Nomor WhatsApp tidak valid.": "Invalid WhatsApp number.",
"Nomor WhatsApp tidak valid. Contoh: 081234567890.": "Invalid WhatsApp number. Example: 081234567890.",
"OTR Bali mulai": "Bali OTR from",
"Overhang pendek, wheelbase panjang, ruang kabin lega, dan koefisien drag 0,21 Cd.": "Short overhangs, a long wheelbase, a spacious cabin, and a drag coefficient of 0.21 Cd.",
"Pada 2024 BYD menjadi pembuat mobil pertama di dunia yang memproduksi 10 juta kendaraan energi baru, dan pada 2025 unit ke-15 juta keluar dari lini produksi.": "In 2024 BYD became the world's first automaker to produce 10 million new energy vehicles, and in 2025 the 15 millionth unit rolled off the line.",
"Pelanggan": "Customer",
"Pembiayaan": "Financing amount",
"Penggerak empat motor independen.": "Four independent motors drive the wheels.",
"Pengisian 20% ke 97% hanya 3 menit lebih lama dibanding suhu ruang.": "Charging from 20% to 97% takes only 3 minutes longer than at room temperature.",
"Per April 2026, kendaraan energi baru BYD telah hadir di lebih dari 120 negara dan wilayah di seluruh dunia.": "As of April 2026, BYD new energy vehicles are present in more than 120 countries and regions worldwide.",
"Perbarui Simulasi": "Update Simulation",
"Peringkat berlaku untuk varian pasar yang diuji (Tiongkok, Eropa, Australia) dan tidak otomatis berlaku untuk spesifikasi di Indonesia.": "Ratings apply to the market variants tested (China, Europe, Australia) and do not automatically apply to Indonesian specifications.",
"Persentase DP": "Down payment %",
"Persepsi kendaraan terpadu.": "Unified vehicle perception.",
"Pesan booking Anda sudah disiapkan dan akan terbuka di WhatsApp. Periksa isinya, lalu kirim sendiri. Jadwal test drive baru dianggap terkonfirmasi setelah tim dealer membalas pesan Anda.": "Your booking message is ready and will open in WhatsApp. Review it, then send it yourself. Your test drive is only confirmed once the dealer team replies to your message.",
"Pilih": "Select",
"Pilih model BYD": "Choose a BYD model",
"Platform & Teknologi": "Platform & Technology",
"Platform hibrida BYD yang menghimpun lebih dari 20 tahun pengalaman teknologi grup, dirancang untuk berbagai kondisi dan skenario berkendara.": "BYD's hybrid platform draws on more than 20 years of the group's technology experience, designed for a wide range of driving conditions and scenarios.",
"Powertrain 8-in-1 pertama di dunia, jangkauan lebih dari 1.000 km, konsumsi energi 10% lebih rendah dari kelas yang sama.": "The world's first 8-in-1 powertrain, with a range of over 1,000 km and 10% lower energy consumption than the same class.",
"Privacy Policy (resmi)": "Privacy Policy (official)",
"Rancangan sendiri BYD; setiap roda dikendalikan terpisah, untuk platform listrik murni maupun hibrida.": "BYD's in-house design; each wheel is controlled independently, for both pure-electric and hybrid platforms.",
"Rangka hibrida non-load-bearing": "Hybrid non-load-bearing frame",
"Rencana 20.000 stasiun di Tiongkok hingga akhir 2026, lalu ekspansi global.": "A plan for 20,000 stations in China by the end of 2026, followed by global expansion.",
"Reset Simulasi": "Reset Simulation",
"Ringkasan booking": "Booking summary",
"Ruang lebih efisien.": "More efficient space.",
"SUV listrik NIK 2026; termasuk wall charging.": "Electric SUV (2026 VIN year); includes wall charger.",
"SUV listrik varian Advance+.": "Electric SUV, Advance+ variant.",
"Sasis dan paket baterai menyatu sehingga kekuatan bodi bertambah.": "The chassis and battery pack merge, increasing body strength.",
"Sedan listrik NIK 2026; termasuk wall charging.": "Electric sedan (2026 VIN year); includes wall charger.",
"Semua": "All",
"Sensor kendaraan dan sensor berkendara cerdas digabung untuk membaca lingkungan secara menyeluruh.": "Vehicle sensors and smart-driving sensors are combined to read the surroundings comprehensively.",
"Senyap": "Quiet",
"Simulasi": "Simulation",
"Simulasi Anda Siap": "Your Simulation Is Ready",
"Simulasi Anda Telah Dikirim": "Your Simulation Has Been Sent",
"Simulasi Baru": "New Simulation",
"Simulasi Kredit": "Credit Simulation",
"Simulasi Kredit · ESTIMASI": "Credit Simulation · ESTIMATE",
"Sisa pembiayaan": "Remaining financing",
"Sistem kontrol bodi cerdas buatan BYD khusus kendaraan energi baru.": "BYD's own intelligent body control system built for new energy vehicles.",
"Situs resmi BYD": "Official BYD website",
"Standar": "Standard",
"MPV listrik premium dengan FLASH Charging.": "Premium electric MPV with FLASH Charging.",
"Grand tourer listrik performa tinggi dengan FLASH Charging.": "High-performance electric grand tourer with FLASH Charging.",
"SUV listrik; varian Performance sudah termasuk wall charging.": "Electric SUV; the Performance variant includes a wall charger.",
"Sedan listrik; varian Performance sudah termasuk wall charging.": "Electric sedan; the Performance variant includes a wall charger.",
"Daya / Torsi": "Power / Torque",
"Pengisian": "Charging",
"Spesifikasi": "Specifications",
"Struktur penggerak terdistribusi yang menata ulang sistem tenaga kendaraan dari tiga sisi: persepsi, pengambilan keputusan, dan eksekusi.": "A distributed drive structure that reorganizes the vehicle powertrain from three sides: perception, decision-making, and execution.",
"Suhu ruang": "Room temperature",
"Suhu −30°C": "Temperature −30°C",
"Showroom BYD Arista Denpasar · Jl. Gatot Subroto Barat No.99A, Pemecutan Kaja, Kec. Denpasar Utara, Kota Denpasar, Bali 80111 · Konsep desain independen, bukan situs resmi BYD. Merek dan logo milik BYD Company Ltd.": "BYD Arista Denpasar Showroom · Jl. Gatot Subroto Barat No.99A, Pemecutan Kaja, Kec. Denpasar Utara, Kota Denpasar, Bali 80111 · Independent design concept, not the official BYD website. Brand and logo are owned by BYD Company Ltd.",
"Sumber: halaman About BYD di byd.com/en/about-byd (data per 2026). Konten ditulis ulang ringkas dalam bahasa Indonesia. Showroom BYD Arista Denpasar adalah dealer; halaman ini bukan situs resmi BYD.": "Source: the About BYD page at byd.com/en/about-byd (2026 data). Content has been condensed and rewritten. Showroom BYD Arista Denpasar is a dealer; this page is not the official BYD website.",
"Tanggal": "Date",
"Tanggal *": "Date *",
"Teknologi plug-in hybrid BYD untuk konsumsi bahan bakar sangat rendah.": "BYD plug-in hybrid technology for very low fuel consumption.",
"Teknologi plug-in hybrid BYD yang kini hadir di Indonesia lewat M6 DM-i.": "BYD plug-in hybrid technology now available in Indonesia through the M6 DM-i.",
"Teknologi untuk kehidupan yang lebih baik": "Technology for a better life",
"Teknologi yang menyatukan baterai dengan bodi kendaraan sebagai satu struktur.": "Technology that unites the battery and the vehicle body as a single structure.",
"Telepon": "Phone",
"Tenaga": "Power",
"Tenang seperti mobil listrik.": "Calm like an electric car.",
"Test Drive ke Rumah": "Home Test Drive",
"Tim kami menghubungi Anda untuk lokasi": "Our team will contact you to arrange the location",
"Tinggi kendaraan turun 10 mm tanpa mengurangi headroom kabin.": "Vehicle height is lowered by 10 mm without reducing cabin headroom.",
"Total DP + angsuran": "Total down payment + installments",
"Total angsuran": "Total installments",
"Varian": "Variant",
"Varian hibrida berorientasi performa.": "Performance-oriented hybrid variant.",
"Waktu": "Time",
"Waktu *": "Time *",
"angsuran dihitung proporsional dari sisa pembiayaan (OTR Bali − DP) berdasarkan skema pembiayaan acuan pada tenor yang dipilih. Tidak ada bunga atau biaya tambahan yang ditebak; skema acuan mengasumsikan asuransi kombinasi (all risk tahun 1, sisa TLO) dan dapat berubah sewaktu-waktu. Hasil ini merupakan estimasi dan bukan penawaran resmi dari lembaga pembiayaan. Biaya administrasi, asuransi, dan persetujuan kredit mengikuti ketentuan leasing.": "installments are calculated proportionally from the remaining financing (Bali OTR − down payment) based on the reference financing scheme for the selected tenor. No interest or additional fees are guessed; the reference scheme assumes combined insurance (all-risk in year 1, TLO thereafter) and may change at any time. This result is an estimate and not an official offer from a financing company. Administration fees, insurance, and credit approval follow the leasing company's terms.",
"dengan desain berpusat pada tenaga listrik.": "with a design centered on electric power.",
"dengan sasis baterai CTC terintegrasi.": "with an integrated CTC battery chassis.",
"juta unit NEV terjual secara kumulatif hingga akhir Mei 2026": "million NEVs sold cumulatively through the end of May 2026",
"kg CO₂ telah diimbangi (per April 2026)": "kg of CO₂ offset (as of April 2026)",
"mencapai 40.500 Nm/° karena baterai berfungsi sebagai unit energi sekaligus komponen struktural.": "reaching 40,500 Nm/° because the battery serves as both an energy unit and a structural component.",
"miliar": "billion",
"pendapatan tahunan 2025 (lebih dari)": "2025 annual revenue (more than)",
"setara serapan CO₂ oleh pohon (perhitungan EPA)": "equivalent to CO₂ absorbed by trees (EPA calculation)",
"tahun pertumbuhan": "years of growth",
"Harga varian ini mohon dikonfirmasi kembali dengan dealer.": "Please reconfirm this variant's price with the dealer.",
"Skema kredit varian ini mohon dikonfirmasi kembali dengan dealer.": "Please reconfirm this variant's credit scheme with the dealer.",
"Mengirim…": "Sending…",
"Menyimpan…": "Saving…",
"Pilih tanggal yang valid.": "Choose a valid date.",
"Pilih waktu.": "Choose a time.",
"Format email tidak valid.": "Invalid email format.",
"Simulasi angsuran untuk varian ini belum tersedia.": "Installment simulation for this variant is not available yet.",
"Harga OTR Bali varian ini belum tersedia.": "The Bali OTR price for this variant is not available yet.",
"Simulasi belum tersedia untuk varian ini, sehingga belum dapat dikirim.": "Simulation is not available for this variant, so it cannot be sent yet.",
"Simulasi angsuran belum tersedia untuk model ini": "Installment simulation is not yet available for this model",
"Data booking Anda sudah tercatat di sistem dealer.": "Your booking data has been recorded in the dealer system.",
"Data belum berhasil tersimpan di sistem, tetapi Anda tetap dapat mengirim pesan lewat WhatsApp.": "Your data could not be saved to the system, but you can still send a message via WhatsApp.",
"Data belum berhasil tersimpan di sistem. Silakan hubungi kami lewat WhatsApp agar simulasi Anda dapat ditindaklanjuti.": "Your data could not be saved. Please contact us via WhatsApp so your simulation can be followed up.",
"Estimasi indikatif berdasarkan rata-rata skema pembiayaan sebanding; bukan penawaran resmi lembaga pembiayaan.": "Indicative estimate based on the average of comparable financing schemes; not an official offer from a financing company.",
"Unduh Brosur PDF": "Download PDF Brochure",
"Unduh PDF Spesifikasi": "Download Spec Sheet PDF",
"Unduh PDF": "Download PDF",
"Menyiapkan PDF…": "Preparing PDF…",
"PDF belum dapat diunduh. Silakan coba lagi atau hubungi kami lewat WhatsApp.": "The PDF could not be downloaded. Please try again or contact us via WhatsApp.",
"Blade Battery generasi kedua dan FLASH Charging menjawab dua masalah utama mobil listrik: pengisian lambat dan performa buruk di suhu rendah.": "The second-generation Blade Battery and FLASH Charging address the two main problems of electric cars: slow charging and poor performance at low temperatures.",
"Beranda": "Home",
"Hitung DP & angsuran · ESTIMASI": "Calculate down payment & installments · ESTIMATE",
"Hitung Simulasi Kredit": "Calculate Credit Simulation",
"Hitung sesuai DP dan tenor pilihan Anda di simulasi kredit.": "Calculate with your own down payment and tenor in the credit simulation.",
"Hubungi kami lewat WhatsApp untuk informasi pembiayaan.": "Contact us via WhatsApp for financing information.",
"Simulasi angsuran belum tersedia untuk model ini.": "Installment simulation is not yet available for this model.",
"Lihat Lokasi Dealer": "View Dealer Location",
"Mulai Simulasi Kredit Anda": "Start Your Credit Simulation",
"Model BYD lainnya di Bali": "More BYD models in Bali",
"Estimasi cicilan BYD di Bali": "Estimated BYD installments in Bali",
"Model": "Model",
"Simulasi kredit BYD Bali di BYD Arista Denpasar menghitung estimasi DP dan cicilan (angsuran) per bulan untuk tenor 12 sampai 60 bulan, berdasarkan harga OTR Bali. Tabel berikut memakai DP 20% dan tenor 36 bulan sebagai contoh; pilih model, varian, DP, dan tenor Anda sendiri pada formulir simulasi di atas.": "The BYD Bali credit simulation at BYD Arista Denpasar estimates your monthly down payment and installment for tenors of 12 to 60 months, based on the Bali OTR price. The table below uses a 20% down payment and a 36-month tenor as an example; choose your own model, variant, down payment and tenor in the simulation form above.",
"Harga OTR Bali (mulai)": "Bali OTR Price (from)"
};
var LS="byd-lang",cur="id",obs=null;
if(window.BYD_I18N_EXTRA){for(var xk in window.BYD_I18N_EXTRA){if(Object.prototype.hasOwnProperty.call(window.BYD_I18N_EXTRA,xk))EN[xk.replace(/[\s\u00a0]+/g," ").trim()]=window.BYD_I18N_EXTRA[xk]}}
var collapse=function(s){return s.replace(/[\s\u00a0]+/g," ").trim()};
/* Indonesian numbers -> English: 1.000.000 -> 1,000,000 and 20,5 -> 20.5 */
function N(s){return String(s).replace(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+,\d+/g,function(x){return x.replace(/\./g,"~").replace(/,/g,".").replace(/~/g,",")})}
var RULES=[
 [/^Varian (.+) di BYD Arista Denpasar: (.+)\. Harga OTR Bali mulai (Rp [\d.]+)\.$/, m=>m[1]+" variants at BYD Arista Denpasar: "+m[2].replace(/\bStandar\b/g,"Standard")+". Bali OTR price from "+N(m[3])+"."],
 [/^Jarak tempuh hingga (\d+) km, kapasitas baterai hingga ([\d,]+) kWh\.$/, m=>"Range up to "+m[1]+" km, battery capacity up to "+N(m[2])+" kWh."],
 [/^Estimasi cicilan (.+): DP 20% mulai (Rp [\d.]+) dan angsuran ± (Rp [\d.]+) per bulan \(tenor 36 bulan\)\.$/, m=>"Installment estimate for "+m[1]+": 20% down payment from "+N(m[2])+" and installments of about "+N(m[3])+" per month (36-month tenor)."],
 [/^Beli (.+) di dealer BYD Denpasar: BYD Arista Denpasar, (.+)\.$/, m=>"Buy the "+m[1]+" at the BYD dealer in Denpasar: BYD Arista Denpasar, "+m[2]+"."],
 [/^Detail (.+)$/, m=>m[1]+" details"],
 [/^Terima kasih, (.*)\. Berikut ringkasan estimasi Anda\.$/, m=>"Thank you, "+m[1]+". Here is your estimate summary."],
 [/^Terima kasih, (.*)\. Data simulasi Anda sudah tercatat dan tim dealer dapat menindaklanjutinya\.$/, m=>"Thank you, "+m[1]+". Your simulation has been recorded and the dealer team can follow up."],
 [/^(.+)\. OTR Bali mulai (Rp [\d.]+)\.$/, m=>tr(m[1]+".")+" Bali OTR from "+N(m[2])+"."],
 [/^DP \((.+)%\)$/, m=>"Down payment ("+N(m[1])+"%)"],
 [/^DP (\d+(?:,\d+)?%)$/, m=>"Down payment "+N(m[1])],
 [/^ESTIMASI per bulan · (\d+) bulan$/, m=>"ESTIMATE per month · "+m[1]+" months"],
 [/^Est\. angsuran \((\d+) bln\)$/, m=>"Est. installment ("+m[1]+" mo)"]
];
function tr(s){
  var k=collapse(s);if(!k)return s;
  if(Object.prototype.hasOwnProperty.call(EN,k))return EN[k];
  for(var i=0;i<RULES.length;i++){var m=k.match(RULES[i][0]);if(m)return RULES[i][1](m)}
  var o=k.replace(/\(harga (\d)\)/g,"(price $1)").replace(/(\d+) bln\b/g,"$1 mo").replace(/(\d+) bulan\b/g,"$1 months").replace(/\/bln\b/g,"/mo")
    .replace(/\bindikatif\b/g,"indicative").replace(/(\d[\d,]*) detik\b/g,"$1 seconds").replace(/\bBelum tersedia\b/,"Not available")
    .replace(/\bStandar\b/,"Standard");
  return N(o);
}
function keepWS(orig,t){var a=orig.match(/^[\s\u00a0]*/)[0],b=orig.match(/[\s\u00a0]*$/)[0];return a+t+b}
var ATTRS=["placeholder","aria-label","alt","title"];
function skipEl(el){var t=el.tagName;return t==="SCRIPT"||t==="STYLE"||t==="NOSCRIPT"||t==="TEXTAREA"}
function inEnBlock(n){var p=n.parentElement;return !!(p&&p.closest("[data-en]"))}
function doText(n){
  if(n.__id===undefined){if(!/[A-Za-z]/.test(n.nodeValue))return;n.__id=n.nodeValue}
  var v=keepWS(n.__id,tr(n.__id));if(n.nodeValue!==v)n.nodeValue=v;
}
function doAttrs(el){
  for(var i=0;i<ATTRS.length;i++){var a=ATTRS[i];if(!el.hasAttribute(a))continue;var key="__id_"+a;
    if(el[key]===undefined)el[key]=el.getAttribute(a);var v=tr(el[key]);if(el.getAttribute(a)!==v)el.setAttribute(a,v)}
}
function doEn(el){if(el.__idHTML===undefined)el.__idHTML=el.innerHTML;el.innerHTML=el.getAttribute("data-en")}
function apply(root){
  if(!root)return;
  if(root.nodeType===3){if(!skipEl(root.parentElement||document.body)&&!inEnBlock(root))doText(root);return}
  if(root.nodeType!==1||skipEl(root))return;
  if(root.matches("[data-en]")){doEn(root);return}
  var en=root.querySelectorAll?root.querySelectorAll("[data-en]"):[];for(var j=0;j<en.length;j++)doEn(en[j]);
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n;
  while((n=w.nextNode())){if(skipEl(n.parentElement)||inEnBlock(n))continue;doText(n)}
  if(root.matches&&(root.hasAttribute("placeholder")||root.hasAttribute("aria-label")||root.hasAttribute("alt")||root.hasAttribute("title")))doAttrs(root);
  var q=root.querySelectorAll("[placeholder],[aria-label],[alt],[title]");for(var i=0;i<q.length;i++)doAttrs(q[i]);
}
function restore(){
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n;
  while((n=w.nextNode())){if(n.__id!==undefined&&n.nodeValue!==n.__id)n.nodeValue=n.__id}
  document.querySelectorAll("[data-en]").forEach(function(e){if(e.__idHTML!==undefined)e.innerHTML=e.__idHTML});
  document.querySelectorAll("[placeholder],[aria-label],[alt],[title]").forEach(function(e){ATTRS.forEach(function(a){var k="__id_"+a;if(e[k]!==undefined&&e.getAttribute(a)!==e[k])e.setAttribute(a,e[k])})});
}
var meta=document.querySelector('meta[name="description"]'),T0=document.title,M0=meta?meta.getAttribute("content"):"";
function head(){document.title=cur==="en"?tr(T0):T0;if(meta)meta.setAttribute("content",cur==="en"?tr(M0):M0);document.documentElement.setAttribute("lang",cur)}
function watch(){if(!obs){obs=new MutationObserver(function(list){
  if(cur!=="en")return;obs.disconnect();
  list.forEach(function(m){
    if(m.type==="childList")m.addedNodes.forEach(apply);
    else if(m.type==="characterData"){var n=m.target;if(n.__id!==undefined&&n.nodeValue!==keepWS(n.__id,tr(n.__id)))n.__id=n.nodeValue;apply(n)}
    else if(m.type==="attributes"){var e=m.target,k="__id_"+m.attributeName;if(e[k]!==undefined&&e.getAttribute(m.attributeName)!==tr(e[k]))e[k]=e.getAttribute(m.attributeName);apply(e)}
  });
  connect()})}connect()}
function connect(){obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS})}
function set(l,save){
  l=l==="en"?"en":"id";if(l===cur&&save===false)return;
  if(obs)obs.disconnect();
  cur=l;
  if(l==="en"){apply(document.body)}else{restore()}
  head();
  var sel=document.getElementById("lang");if(sel){var want=l.toUpperCase();if(sel.value!==want)sel.value=want}
  if(save!==false){try{localStorage.setItem(LS,l)}catch(e){}}
  watch();
  document.dispatchEvent(new CustomEvent("byd:lang",{detail:l}));
}
window.BYD_I18N={set:set,sync:function(){T0=document.title;M0=meta?meta.getAttribute("content"):"";head()},get:function(){return cur},tr:function(s){return cur==="en"?tr(s):s}};

/* Teks sumber HTML yang berbahasa Inggris: tampil Indonesia di mode ID, Inggris di mode EN (lihat js/i18n-extra.js) */
var SRCMAP={};
if(window.BYD_I18N_SRC){for(var sk in window.BYD_I18N_SRC){if(!Object.prototype.hasOwnProperty.call(window.BYD_I18N_SRC,sk))continue;var sv=window.BYD_I18N_SRC[sk],ek=collapse(sk);SRCMAP[ek]=sv;EN[collapse(sv)]=(window.BYD_I18N_SRC_EN&&window.BYD_I18N_SRC_EN[sk])||sk}}
function fixSource(){
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n,list=[];
  while((n=w.nextNode())){var p=n.parentElement;if(!p||skipEl(p))continue;var k=collapse(n.nodeValue);if(Object.prototype.hasOwnProperty.call(SRCMAP,k))list.push([n,k])}
  list.forEach(function(x){x[0].nodeValue=keepWS(x[0].nodeValue,SRCMAP[x[1]])})
}
fixSource();
var sel=document.getElementById("lang");
if(sel)sel.addEventListener("change",function(){set(sel.value.toLowerCase())});
var saved="id";try{saved=localStorage.getItem(LS)||"id"}catch(e){}
if(saved==="en")set("en",false);else{watch()}
})();
