# Project Discovery and Assessment Report: Jangkar Coffee Industry

| | |
| --- | --- |
| Status | Draf, menunggu review Ferdi |
| Tahap pipeline | 1. Kickoff (proyek yang sudah berjalan) |
| Tanggal | 2026-11-25 |
| Sumber | `input.md` (brief revamp), audit repositori, riset dokumentasi resmi platform |

> **Pembaruan 2026-11-26, setelah jawaban batch 1.** Laporan ini ditulis sebelum jawaban itu, dan tiga hal di bawah sudah berubah. Kanal aktif ada **delapan**, bukan enam: GoFood ditambahkan (Q-007) dan **belum diriset** di laporan ini maupun di `api-feasibility.md`. Outlet tidak memakai aplikasi kasir (Q-008), jadi celah rincian item di bagian 1 bersifat tetap, dan laba per menu hanya dihitung dari kanal yang membawa rincian item (Q-010). Penjualan tunai tidak masuk BI (Q-009), dan armada keliling memakai QRIS yang sama dengan outlet (Q-011), sehingga keduanya tidak bisa dipisah dari data QRIS (lihat Q-004 yang diperbarui).

## Peta dokumen

| Dokumen | Isi |
| --- | --- |
| [`existing-audit.md`](existing-audit.md) | Audit kondisi sekarang: arsitektur, rute, peran, skema, isi data, evaluasi situs dan panel, dependensi, keterbatasan |
| [`api-feasibility.md`](api-feasibility.md) | Kelayakan API enam platform, matriks, status medan finansial, langkah pendaftaran, sumber |
| Laporan ini | Kebutuhan perubahan per scope, rekomendasi arsitektur, risiko, roadmap, klasifikasi keputusan |
| [`../00-brief.md`](../00-brief.md) | Brief tahap 1 versi workbench |
| [`../questions-for-client.md`](../questions-for-client.md) | Pertanyaan untuk pemilik, dibagi tiga batch |

## 1. Ringkasan

Jangkar sudah punya fondasi teknis yang sehat: monorepo Next.js 16 dan Express 5 di Vercel, Supabase dengan RLS ketat, panel admin 13 halaman dengan dua peran, dan isi situs yang dikelola dari basis data. Revamp ini tidak perlu menulis ulang fondasi itu.

Yang belum ada justru inti permintaan: situs masih satu halaman panjang, teks yang tayang terlalu panjang dan masih membawa klaim yang belum terverifikasi, SEO teknis dasar (sitemap, robots, structured data) belum ada, dan tidak ada satu pun data transaksi untuk Business Intelligence.

Temuan paling menentukan untuk BI: **hanya dua dari enam kanal yang tampak bisa dibaca lewat API dengan data keuangan yang memadai** (TikTok Shop | Tokopedia lewat Finance API, dan kemungkinan Shopee yang dokumennya belum terbaca). GrabFood punya API kaya tapi untuk perusahaan POS. TikTok GO punya API resmi untuk Indonesia, tapi API bacanya tidak bisa mendaftar penjualan voucher. Mandiri QRIS dan ShopeeFood praktis bergantung pada laporan ekspor. Karena itu rekomendasi utamanya: **BI dibangun dengan jalur impor laporan resmi lebih dulu**, lalu API ditambahkan per kanal begitu aksesnya terbukti.

Dua celah data yang tidak bisa ditutup oleh platform mana pun: penjualan tunai di outlet dan keliling, dan rincian item untuk penjualan outlet (QRIS hanya mencatat nominal). Tanpa jawaban pemilik soal aplikasi kasir (Q-008), "produk terlaris" dan "profit per cup" untuk penjualan outlet tidak bisa dihitung dari data aktual.

## 2. Scope 01: Website

### 2.1 Positioning: membaca 80 persen Roastery dan 20 persen Coffee Industry

Kondisi tayang sudah setengah jalan: pemilik menulis "Caffein Supply and Micro Roastery" di hero dan judul SEO "Multi-Origin Coffee & Roastery Palembang", dan katalog memuat enam origin. Yang tertinggal adalah struktur dan sisa teks: urutan seksi masih "rantai industri lebih dulu", footer dan marquee masih Semendo, dan armada keliling mendapat porsi sama besar dengan roastery.

Terjemahan arahan ke struktur:

- **Roastery sebagai identitas:** biji per origin, proses sangrai, dan produk yang bisa dibawa pulang menjadi cerita utama beranda dan punya halaman sendiri.
- **Coffee Industry sebagai bukti kapabilitas:** outlet HQ Sako, armada Jangkar Keliling, grosir dan reseller (sudah tertulis di situs sekarang), dan penjualan di marketplace. Muncul sebagai satu blok pendukung, tidak sebagai pembuka.
- **Semendo turun dari identitas menjadi satu origin** dan produk heritage "Kopi Bubuk Cap Jangkar 999", bila pemilik setuju (Q-025).

### 2.2 Menu dan Products: dipisah, dengan alasan bisnis

Keduanya memang berbeda cukup kuat untuk dua halaman, dan pemisahan ini sudah ada di data:

| | Menu | Products (Roastery) |
| --- | --- | --- |
| Yang dijual | Minuman dan camilan yang dipesan di gerai dan armada | Biji sangrai per origin dan kopi bubuk kemasan |
| Cara membeli | Datang ke HQ Sako atau armada keliling | Marketplace, Roastery Corner di outlet, grosir lewat WhatsApp |
| Satuan harga | Per gelas (Rp5.000 sampai Rp55.000) | Per 100 gr atau per kemasan |
| Atribut penting | Kategori, kanal, habis, signature | Origin, proses, tingkat sangrai, berat, tautan marketplace |
| Bobot positioning | Pendukung | Inti (80 persen) |

Rekomendasi: dua halaman. Nama dan URL halaman Products diserahkan ke pemilik (Q-026) dengan usulan "Roastery". Menu keliling menjadi bagian halaman Menu, bukan halaman sendiri, dan lokasi HQ pindah ke Kontak (Q-027).

### 2.3 Usulan sitemap

| URL (id dan en memakai slug yang sama) | Isi | Sumber data yang sudah ada |
| --- | --- | --- |
| `/{locale}` | Beranda: pratinjau setiap halaman | `page_content`, produk unggulan, outlet |
| `/{locale}/roastery` | Biji per origin, produk kemasan, heritage, cara beli, grosir | `product` kategori Roastery Corner dan `is_ecommerce`, `product_marketplace_link` |
| `/{locale}/menu` | Menu outlet per kategori, tab menu keliling, catatan dan penanda habis | `product`, `category`, `product_channel` |
| `/{locale}/about` | Identitas, proses dari biji mentah sampai cangkir, perjalanan (timeline), kapabilitas industri | `page_content`, `timeline_entry` |
| `/{locale}/contact` | WhatsApp, form, alamat dan peta HQ, jam buka, sosial, pertanyaan grosir, FAQ faktual | `site_contact`, `outlet`, `site_social_link`, `contact_message` |

Halaman detail per origin (`/{locale}/roastery/{slug}`) layak dipertimbangkan di PRD: setiap origin mendapat satu halaman dengan structured data `Product`, dan itulah jenis halaman yang paling sering dijawab mesin pencari dan mesin jawaban untuk pencarian seperti "kopi gayo Palembang". Tidak dimasukkan ke scope sebelum disetujui.

### 2.4 Usulan alur beranda

Satu cerita, setiap seksi hanya pratinjau dengan tautan ke halamannya:

1. **Hero:** identitas roastery dalam satu headline pendek dan satu lede, aksi utama ke Roastery, aksi kedua ke Menu.
2. **Pratinjau Roastery:** tiga atau empat origin unggulan dengan harga dan tautan.
3. **Proses:** dari pemilihan biji mentah, sangrai di Sako, sampai cangkir, dengan foto mesin dan biji asli (Q-028).
4. **Pratinjau Menu:** item signature dan tautan ke menu lengkap.
5. **Coffee Industry:** outlet HQ, Jangkar Keliling, grosir dan reseller, marketplace dalam satu blok kapabilitas.
6. **Pratinjau About:** satu paragraf dan satu tonggak perjalanan.
7. **Kontak singkat:** WhatsApp, alamat, jam buka.

Animasi sinematik tetap dibatasi di hero dan peralihan pertamanya, seperti aturan pemilik di `page.tsx` sekarang. Arah visual penuh (3D, partikel, tipografi) dipilih di tahap 5 dari dua irisan yang berjalan di localhost, bukan diputuskan di laporan ini.

### 2.5 Strategi konten

| Tindakan | Isi |
| --- | --- |
| Dipertahankan | Nama produk dan harga, alamat dan nomor, tautan WhatsApp, marketplace, dan sosial, nama kategori, aturan dua ember Coffee dan Non-Coffee di menu keliling, teks form kontak |
| Ditulis ulang | Semua headline, lede, dan isi seksi. Usulan batas: headline paling banyak 8 kata, lede paling banyak 160 karakter, isi kartu paling banyak 120 karakter |
| Dipindah | Istilah teknis sangrai (RoR, airflow, development time, metode pascapanen) dari teks umum ke bagian proses di halaman About atau Roastery, dalam kalimat pendek |
| Ditahan sampai dikonfirmasi | Halal, pelopor kopi keliling, small batch, one-way valve, beli langsung dari petani, specialty, zero off-flavors (Q-022) |
| Dihapus dari identitas | Semendo di footer, marquee, tagline, dan headline (menunggu Q-025) |
| Ikut ditulis ulang | Kamus cadangan `i18n/dictionaries/`, supaya situs saat API mati tidak kembali ke positioning lama |

Versi Inggris ditulis sebagai teks sendiri untuk pembaca internasional, bukan terjemahan kalimat per kalimat. Nada yang diusulkan: tenang, faktual, dekat dengan kerja roasting, tanpa kata hiperbola.

### 2.6 SEO dan GEO

| Area | Rencana |
| --- | --- |
| Teknis | `app/sitemap.ts` dan `app/robots.ts` (keduanya 404 sekarang), canonical dan hreflang per halaman, metadata per halaman lewat template judul yang sudah ada |
| Structured data | `Organization` dengan `sameAs` (Instagram, TikTok, toko Shopee dan Tokopedia), `CafeOrCoffeeShop` untuk HQ dengan alamat, telepon, jam buka, koordinat tepat bila sudah ada, `Product` dan `Offer` untuk produk roastery, menu dalam bentuk `Menu` dan `MenuItem`, `BreadcrumbList` |
| Data yang perlu dibenahi agar structured data jujur | Harga biji jadi angka (sekarang teks "37k / 100gr"), jam buka jadi terstruktur (sekarang teks bebas per bahasa), koordinat HQ yang tepat (masih perkiraan) |
| Konten | Deskripsi meta yang menyebut apa, di mana, dan untuk siapa. Alt teks dua bahasa. Satu `h1` per halaman |
| GEO | Satu lembar fakta bisnis yang konsisten di setiap halaman (nama resmi, alamat, jam, kanal beli, origin yang dijual), blok tanya jawab faktual di Kontak, nama entitas dan alias yang seragam (Q-021) |
| Lokal | Kecocokan nama, alamat, dan telepon dengan Google Business Profile (Q-037) |

## 3. Scope 02: Panel admin

### 3.1 Rencana mempertahankan fungsi

Semua 13 halaman dan login tetap ada dengan operasi dan peran yang sama (lihat audit bagian 8). Kontrak API tidak diubah oleh redesign. Aturan bentuk input pemilik (drawer kanan untuk form panjang, modal sampai tiga medan, drawer bawah 85 persen untuk detail, toast kanan atas, tab ID dan EN) tetap berlaku dan justru menjadi spesifikasi komponen baru. Pola perbaikan bug fokus overlay dan penguncian slug tidak disentuh.

Setiap halaman yang diredesign punya daftar periksa: operasi yang sama, peran yang sama, keadaan kosong, memuat, dan galat yang sama atau lebih baik.

### 3.2 Arsitektur sidebar

Masalah: BI menambah delapan halaman. Pemilik pernah menetapkan "hanya satu grup dropdown" di sidebar. Menambah grup lipat kedua melanggar aturan itu, dan menumpuk delapan item tanpa grup lipat membuat sidebar terlalu panjang.

Usulan: **pengalih ruang kerja di atas sidebar**, "Kelola situs" dan "Bisnis". Ruang Kelola situs berisi navigasi yang ada sekarang tanpa perubahan. Ruang Bisnis berisi halaman BI dan hanya muncul untuk peran yang diizinkan (Q-001). Ini menjaga aturan satu dropdown per sidebar, tapi tetap mengubah kebiasaan pemilik, jadi diputuskan pemilik (Q-038).

### 3.3 Cakupan redesign

- **Dashboard, header, sidebar:** hierarki yang lebih jelas, dashboard isi situs tetap di `/dashboard`.
- **Tabel:** keadaan memuat (skeleton sudah ada), kosong dengan ilustrasi, galat dengan aksi ulangi, paginasi di bawah tabel.
- **Form, dialog, drawer:** satu bahasa visual untuk keempat komponen overlay.
- **Grafik:** warna data dari palet merek dalam urutan tetap. Grafik BI selalu menampilkan sumber dan status kualitas datanya.
- **Responsif:** pengecekan 360 px untuk setiap halaman.
- **Login:** halaman dengan identitas merek. Satu-satunya layar panel yang boleh punya gerak latar.

Tampilan visual panel belum dievaluasi lewat tangkapan layar di sesi ini (lihat audit bagian 14). Inventaris produk untuk redesign (warna, font, kontrol shell, interaksi utama) dibuat di tahap design direction sebelum arah apa pun diusulkan.

## 4. Scope 03: Business Intelligence

### 4.1 Rute dan modul

Rute bersarang di bawah `/dashboard` mengikuti contoh di brief, sehingga middleware tidak perlu berubah:

| Rute usulan | Modul brief | Bisa dibangun sebelum API tersedia? |
| --- | --- | --- |
| `/dashboard/analytics` | A. Overview | Ya, dari data impor |
| `/dashboard/analytics/revenue` | B. Revenue Analytics | Ya |
| `/dashboard/analytics/transactions` | C. Platform Transactions | Ya, baca saja, tanpa aksi ke platform |
| `/dashboard/analytics/profitability` | D. Product and Menu Profitability | Ya untuk kanal dengan rincian item. Untuk penjualan outlet bergantung pada Q-008 dan Q-010 |
| `/dashboard/analytics/pricing` | E. Pricing and Cost Configuration | Ya, sepenuhnya internal |
| `/dashboard/analytics/finance-settings` | F. Financial Configuration | Ya, sepenuhnya internal |
| `/dashboard/analytics/integrations` | G. Platform Monitoring | Ya untuk status impor. Status API muncul per kanal saat aksesnya ada |
| `/dashboard/analytics/reports` | H. Reports dan ekspor CSV | Ya |

### 4.2 Alur data

```
Sumber            Penerimaan             Normalisasi            Perhitungan             Penyajian
API resmi ─┐      sync run + catatan     adaptor per kanal      biaya menurut tanggal   halaman BI
Ekspor resmi ├──> mentah yang tidak ──>  ke format kanonik ──>  berlaku, metrik di ──>  laporan, CSV
Input manual ┘    pernah diubah          + label sumber         Postgres (WIB)          status kualitas
                                         + dedup per ID asli    rekonsiliasi
```

Prinsip yang dipegang di setiap lapisan:

- **Mentah, ternormalisasi, dan metrik dipisah.** Catatan mentah disimpan apa adanya (dengan data pribadi pembeli dibuang), tidak pernah ditimpa, dan selalu bisa dipakai menghitung ulang.
- **Setiap nilai uang membawa sumbernya:** API Actual, Imported Actual, Manually Configured, Estimated, Unavailable, Unverified. Nilai aktual tidak pernah ditimpa konfigurasi.
- **Idempoten.** Kunci unik per kanal dan ID asli platform. Sinkronisasi ulang memperbarui, tidak menggandakan.
- **Hanya baca ke luar.** Adaptor kanal hanya punya metode ambil data, dengan daftar endpoint yang diizinkan per platform, dan tes yang gagal bila ada endpoint tulis. `Redeem Voucher` TikTok GO, `RefundOrder` dan seluruh endpoint tulis Grab tidak pernah dipanggil.

### 4.3 Entitas konseptual (bahan tahap system design, bukan skema final)

| Entitas | Fungsi |
| --- | --- |
| Kanal penjualan | Daftar kanal (Outlet HQ, Keliling, GrabFood, ShopeeFood, Shopee, Tokopedia, TikTok GO, tunai) dan sumber datanya |
| Sync run dan batch impor | Siapa, kapan, sumber apa, berapa baris, galat, bisa dibatalkan per batch dengan jejak |
| Catatan mentah | Payload asli per order atau baris laporan, dengan hash untuk deteksi perubahan |
| Order dan baris order | Format kanonik, dengan semua tanggal terpisah (order, bayar, selesai) |
| Komponen uang | Satu baris per komponen (harga, diskon toko, diskon platform, komisi, biaya, pajak, ongkir, refund) dengan label sumber |
| Settlement dan baris settlement | Dana yang benar-benar dibayar, tanggal, dan order yang dicakupnya |
| Voucher | Pembelian dan penebusan sebagai dua peristiwa terpisah pada satu voucher |
| Pemetaan produk | SKU internal ke ID item atau SKU di tiap platform |
| Versi harga dan versi modal | Bertanggal berlaku, tidak pernah ditimpa, dengan sumber dan pengubah |
| Parameter keuangan | Nilai, satuan, kanal atau produk, tanggal berlaku, sumber, riwayat |

### 4.4 Draf istilah dan rumus keuangan

Draf ini bahan tahap domain discovery. Setiap rumus baru final setelah dicocokkan dengan contoh laporan nyata dari setiap kanal (Q-018) dan dikonfirmasi pemilik.

| Lapisan | Istilah | Definisi dan rumus | Catatan anti hitung ganda |
| --- | --- | --- | --- |
| Pendapatan | Gross Sales (Penjualan kotor) | Jumlah harga item dikali jumlah, sebelum diskon apa pun, dengan harga yang berlaku di kanal itu saat transaksi | Pajak yang sudah termasuk harga dipisah sesuai Q-030 |
| Pendapatan | Seller-funded Discount | Diskon dan bagian voucher yang ditanggung Jangkar | |
| Pendapatan | Platform-funded Discount | Diskon yang ditanggung platform | Tidak mengurangi pendapatan Jangkar, tapi dicatat untuk analisis |
| Pendapatan | Net Sales (Penjualan bersih) | Gross Sales dikurangi Seller-funded Discount dikurangi refund yang ditanggung Jangkar | Bukan uang yang diterima |
| Potongan | Platform Deductions | Komisi platform + biaya layanan + biaya pembayaran (termasuk MDR) + komisi affiliate yang ditanggung Jangkar + biaya lain | Pajak atas biaya platform hanya masuk bila dokumen platform menyebutnya dibebankan ke Jangkar |
| Settlement | Expected Settlement | Net Sales dikurangi Platform Deductions, ditambah komponen yang diteruskan platform (misalnya ongkir yang dibayar pembeli untuk pengiriman oleh restoran), menurut aturan per kanal | Rumus per kanal ditulis dari contoh laporan, bukan ditebak |
| Settlement | Actual Settlement | Dana yang benar-benar masuk menurut laporan pencairan atau API settlement | Satu-satunya angka "uang diterima" |
| Settlement | Settlement Difference | Actual Settlement dikurangi Expected Settlement untuk order yang sama | Selisih bukan nol wajib punya alasan atau tanda "belum dijelaskan" |
| Settlement | Outstanding Settlement | Expected Settlement untuk order selesai yang belum masuk settlement mana pun | Ditampilkan dengan umur hari |
| Biaya | Product Cost (HPP) | Modal bahan baku + kemasan per unit, dari versi modal yang berlaku pada tanggal transaksi | Tidak pernah memakai modal terbaru untuk masa lalu |
| Biaya | Operational Cost | Biaya tetap bulanan bila pemilik memilih menghitungnya (Q-033) | Tidak dibebankan per cup kecuali aturan alokasinya disetujui |
| Laba | Gross Profit | Net Sales dikurangi Product Cost | |
| Laba | Contribution Margin | Net Sales dikurangi Platform Deductions dikurangi Product Cost dikurangi biaya variabel lain | Inilah angka yang menjawab contoh Rp35.000 dikurangi Rp12.000 di brief |
| Laba | Net Operating Profit | Jumlah Contribution Margin sebulan dikurangi Operational Cost sebulan | Hanya bulanan, hanya bila Q-033 setuju |
| Laba | Profit Margin | Laba yang dipilih dibagi Net Sales | Selalu menyebut laba yang mana |

Aturan voucher TikTok GO yang diusulkan (menunggu Q-032): penjualan dicatat **sekali** pada peristiwa pembelian, penebusan hanya mengubah status pemenuhan, refund dan kedaluwarsa dicatat sebagai peristiwa terpisah, dan "voucher beredar" = terjual dikurangi ditebus dikurangi direfund dikurangi kedaluwarsa. Pembayaran tambahan pelanggan saat menebus (misalnya lewat QRIS) adalah penjualan lain dan tercatat di kanal pembayarannya.

Hitung ganda lintas sumber yang harus dicegah sejak desain: order GrabFood atau ShopeeFood yang juga diketik ulang di aplikasi kasir, dan QRIS yang dipakai sebagai pembayaran pesanan yang sudah tercatat di sumber lain.

### 4.5 Tanggal dan zona waktu

Setiap transaksi menyimpan tanggal-tanggal terpisah (order, bayar, selesai, settlement, beli voucher, tebus voucher) sebagai `timestamptz`. Tanggal lapor diturunkan eksplisit dengan zona `Asia/Jakarta`, tidak pernah dari `current_date` server (pola yang membuat `site_visit` mencatat hari UTC). Usulan default yang dibawa ke domain discovery: laporan penjualan memakai tanggal order selesai, laporan kas memakai tanggal settlement.

### 4.6 Kualitas data dan rekonsiliasi

- Status per order: **Complete** (semua komponen aktual dan settlement cocok), **Partial** (ada komponen tidak tersedia), **Estimated** (ada komponen dari konfigurasi atau estimasi), **Unverified** (sumber belum divalidasi, misalnya impor yang belum dicocokkan).
- Angka ringkasan menampilkan porsi nilai yang aktual dan yang estimasi. Laba estimasi tidak pernah dijumlahkan diam-diam dengan laba aktual.
- Rekonsiliasi berjalan tiga arah: order ke pembayaran, pembayaran ke settlement, settlement ke dana masuk.
- Yang ditangani sejak awal: order ganda, settlement terlambat, refund sebagian, order batal, data hilang, sinkronisasi gagal, dan perubahan data historis dari platform (disimpan sebagai versi baru catatan mentah, metrik dihitung ulang dengan jejak).

### 4.7 Data contoh

Sesuai brief, data contoh dan fixture diperbolehkan dengan label eksplisit. Karena hanya ada satu basis data dan itu produksi, aturannya: data contoh **tidak pernah masuk basis data produksi**. Ia hidup di fixture tes dan di basis data pengembangan terpisah, dengan tanda asal data dan spanduk "Data contoh" di setiap layar yang menampilkannya.

## 5. Risiko

| Risiko | Dampak | Mitigasi awal |
| --- | --- | --- |
| Akses API Grab, TikTok GO, dan Mandiri bergantung persetujuan pihak ketiga | BI tidak lengkap bila hanya menunggu API | Jalur impor laporan resmi lebih dulu, API menyusul per kanal |
| Data keuangan tiap kanal tidak lengkap | Laba yang menyesatkan | Label sumber per komponen, status kualitas per order, estimasi selalu ditandai |
| Penjualan tunai dan rincian item outlet tidak tercatat di platform mana pun | Total pendapatan dan produk terlaris outlet salah | Q-008 sampai Q-010: aplikasi kasir atau rekap harian manual |
| Tarif MDR dan jadwal pencairan Mandiri saling bertentangan di halaman resmi | Expected settlement QRIS salah | Konfirmasi tarif untuk akun Jangkar sebelum dipakai, sampai itu MDR ditandai Estimated |
| Perlakuan pajak (PBJT, PPN) belum diketahui | Pajak dihitung sebagai biaya padahal bukan, atau sebaliknya | Q-030, Q-031, dan bila perlu konfirmasi akuntan |
| Satu basis data produksi tanpa staging | Data contoh atau migrasi uji menyentuh produksi | Basis data pengembangan sebelum migrasi BI pertama |
| Tanpa tes otomatis | Bug di mesin perhitungan tidak terdeteksi | Kerangka tes di tahap foundation, mesin perhitungan sebagai fungsi murni dengan fixture dari laporan nyata |
| Keterbatasan serverless (tanpa proses latar, durasi fungsi, body 4,5 MB) | Sinkronisasi dan impor besar gagal | Pemicu terjadwal dari luar, pemrosesan per halaman, unggah langsung ke Storage privat |
| Batas laju login per instance | Panel yang kini memuat data keuangan lebih menarik untuk ditebak kata sandinya | Store bersama untuk batas laju, perlindungan kata sandi bocor dinyalakan |
| Kredensial platform | Bocornya token membuka data toko | Enkripsi di sisi server, tidak pernah dikirim ke peramban, hanya status yang tampil |
| Data pribadi pembeli marketplace | Kewajiban privasi baru | Simpan seminimal mungkin, buang nama, alamat, dan telepon pembeli dari catatan mentah |
| Klaim situs yang belum terverifikasi | Risiko hukum dan reputasi | Ditahan sampai Q-022 dijawab |
| Perubahan posisi merek membuat pelanggan lama kehilangan Semendo | Kehilangan pelanggan produk heritage | Semendo tetap sebagai origin dan produk heritage (Q-025) |
| Regresi fitur saat redesign panel | Pemilik kehilangan operasi yang dipakai harian | Daftar periksa per halaman dan tes alur utama |
| Efek 3D menurunkan performa di Android kelas menengah | LCP dan baterai | Pagar WebGL yang sudah disetujui di `PROJECT-SPEC.md`, anggaran LCP di bawah 2,5 detik pada 4G |
| Platform mengubah API (preseden: migrasi Tokopedia ke TikTok Shop) | Integrasi putus | Adaptor terisolasi per kanal, versi API dicatat, jalur impor tetap hidup sebagai cadangan |
| Scope melebar ke operasional (menebus voucher, sistem kasir) | Melanggar batas brief | Adaptor hanya baca, daftar endpoint yang diizinkan, review per fitur |

## 6. Rekomendasi arsitektur

1. **Pertahankan stack dan struktur.** Satu app Next.js (publik dan panel), satu API Express, satu Supabase. BI masuk sebagai modul baru di `apps/api/src/modules/` dengan pola lapisan yang sama, dan halaman baru di `app/(admin)/dashboard/analytics/`.
2. **Pecah BI jadi beberapa modul API:** kanal, penerimaan data (sync dan impor), transaksi ternormalisasi, biaya dan harga bertanggal, parameter keuangan, laporan, dan satu adaptor per platform di balik antarmuka baca yang sama.
3. **Uang tetap integer rupiah,** tarif dalam basis poin (integer), seperti konvensi yang sudah ada.
4. **Semua waktu `timestamptz`,** tanggal lapor selalu diturunkan dengan `Asia/Jakarta`. Perbaiki `site_visit.day` dengan aturan yang sama (perubahan basis data, butuh persetujuan).
5. **Versi harga dan modal tidak pernah ditimpa.** Laporan bulanan yang sudah ditutup disimpan sebagai snapshot, supaya modal yang dimasukkan mundur tanggal tidak mengubah laporan lama tanpa jejak.
6. **Agregasi di Postgres,** mengikuti pola `visits_by_day`, dengan fungsi `security definer` yang hanya bisa dipanggil `service_role`.
7. **Impor lewat Storage privat:** berkas diunggah langsung ke bucket privat dengan URL bertanda tangan (melewati batas 4,5 MB), diurai server per potongan, ditampilkan pratinjau, baru dikomit. Pengurai per format laporan diberi versi.
8. **Sinkronisasi terjadwal lewat endpoint terlindung** dengan header rahasia, pola yang sama dengan `TRACK_SECRET` (gagal tertutup bila rahasia kosong). Pemicunya Vercel Cron atau pg_cron, diputuskan setelah Q-005.
9. **Keamanan sebelum data keuangan masuk:** BI owner saja secara default di router Express, kredensial platform terenkripsi, perlindungan kata sandi bocor dinyalakan, store bersama untuk batas laju, dan `audit_log` diperluas untuk perubahan konfigurasi keuangan.
10. **Tes:** kerangka tes untuk `apps/api` di tahap foundation, mesin perhitungan sebagai fungsi murni yang diuji dengan fixture dari laporan nyata yang sudah dianonimkan.
11. **Basis data pengembangan terpisah** sebelum migrasi BI pertama.
12. **Website:** rute baru di `app/(site)/[locale]/{about,menu,roastery,contact}`, `sitemap.ts`, `robots.ts`, komponen JSON-LD, SEO per halaman di basis data, seksi konten per halaman di `page_section`, dan kamus cadangan untuk setiap halaman baru.
13. **Benahi data untuk structured data:** harga biji menjadi angka per satuan, jam buka terstruktur, koordinat HQ tepat. Ketiganya perubahan skema, diajukan di system design.
14. **Gerbang lint hijau:** folder vendor dikeluarkan dari ESLint seperti dari `tsconfig`, komponen dan dependensi yang tidak terpakai dicabut di akhir proyek.

## 7. Roadmap

Roadmap mengikuti tahap pipeline workbench dan memetakan fase 1 sampai 10 dari brief. Satu tahap per sesi, setiap tahap berhenti di gate.

| Tahap | Isi | Fase brief | Butuh lebih dulu |
| --- | --- | --- | --- |
| 1. Kickoff dan discovery (sesi ini) | Audit, kelayakan API, brief, pertanyaan | 1, 5 (awal) | |
| Jalur paralel R | Pemilik mengumpulkan contoh laporan dan menghubungi platform | 5 | Dimulai sekarang, tidak menghalangi tahap lain |
| 2. Domain discovery | Glosarium keuangan, aturan per kanal, siklus order, settlement, dan voucher | 4 | Jawaban batch 1 dan contoh laporan |
| 3. PRD | Kebutuhan tiga scope, kriteria selesai | 2, 3, 4 | Jawaban batch 2 |
| 4. System design | Skema BI, arsitektur integrasi, rute situs, ADR (staging, penjadwalan, enkripsi) | 4 | Jawaban batch 3 |
| 5. Design direction | Dua arah visual situs dan panel berjalan di localhost, peta navigasi | 2, 3 | PRD disetujui |
| 6. Foundation | Token bersama situs dan panel, lint hijau, kerangka tes, basis data pengembangan, kerangka rute | 6, 7, 8 | Arah visual dipilih |
| 7. Feature loop | Halaman situs dan SEO/GEO, redesign panel per kelompok halaman, inti BI (kanal, harga dan modal, impor, mesin hitung, laporan), lalu integrasi API per kanal saat akses ada | 6, 7, 8, 9 | Foundation hijau |
| 8. Verifikasi dan rilis | Rekonsiliasi dengan pencairan nyata bersama pemilik, audit produksi | 10 | Semua fitur memenuhi Definition of Done |

Yang bisa berjalan paralel: website dan redesign panel tidak bergantung pada API sama sekali; inti BI tidak bergantung pada API karena memakai impor; integrasi API per kanal hanya menunggu akses kanal itu sendiri. Urutan integrasi yang disarankan mengikuti kelayakan: TikTok Shop | Tokopedia, lalu Shopee, lalu kanal lain bila platformnya membuka akses.

## 8. Klasifikasi keputusan

### 8.1 Bisa diputuskan teknis oleh agent

- Struktur rute situs dan BI, slug yang sama untuk kedua bahasa.
- Lapisan data mentah, ternormalisasi, metrik, dan kunci dedup.
- Uang integer dan tarif basis poin, penanganan zona waktu.
- Pola adaptor baca-saja dan daftar endpoint yang diizinkan.
- SEO teknis: sitemap, robots, JSON-LD, metadata per halaman.
- Isolasi data contoh dari produksi.
- Pengecualian folder vendor dari ESLint.

### 8.2 Butuh validasi developer (Ferdi)

- **Sinkronisasi workbench ke proyek ini.** Sudah diputuskan Ferdi dan dijalankan pada 2026-11-25: 305 berkas di `.workbench/`, blok terkelola di `AGENTS.md` dan `CLAUDE.md`, subagent di `.claude/agents/`, dan server MCP `shadcn`, `magicui`, `playwright` ditambahkan ke `.mcp.json` tanpa menghapus `supabase`.
- Basis data pengembangan: Supabase branch atau proyek kedua.
- Pemicu sinkronisasi: Vercel Cron atau pg_cron, tergantung paket (Q-005).
- Cara enkripsi kredensial platform (Supabase Vault atau kunci aplikasi di environment).
- Store bersama untuk batas laju (menambah layanan seperti Upstash).
- Kerangka tes yang dipakai.
- Anggaran WebGL untuk arah visual baru, mulai dari pagar di `PROJECT-SPEC.md`.
- Pembaruan `CLAUDE.md` yang usang (audit bagian 13) setelah rencana disetujui.

### 8.3 Butuh keputusan pemilik

Semua ada di [`questions-for-client.md`](../questions-for-client.md): siapa melihat data keuangan, kanal dan sumber datanya, aplikasi kasir, tunai, pajak, pengakuan pendapatan voucher, cakupan biaya operasional, modal per menu, riwayat yang ditarik, legalitas dan akun untuk pendaftaran, anggaran agregator, tagline, klaim, peran Semendo, nama halaman, foto, logo dan palet, pengalih ruang kerja sidebar, serta dua data tertunda dari fase sebelumnya (Americano ganda dan tahun timeline).

### 8.4 Butuh konfirmasi pihak ketiga

| Pihak | Yang dikonfirmasi |
| --- | --- |
| Bank Mandiri | Ekspor transaksi QRIS per transaksi, API baca untuk QRIS statis, tarif MDR dan jadwal pencairan akun Jangkar |
| Grab | Akses baca untuk merchant tanpa POS, laporan unduhan GrabMerchant Indonesia |
| Shopee (ShopeeFood) | API merchant Indonesia, isi laporan transaksi dan settlement |
| Shopee (marketplace) | Jenis aplikasi untuk sistem internal penjual, medan escrow dan payout (bisa dibaca developer langsung di peramban) |
| TikTok Shop, Tokopedia | Jenis aplikasi untuk penjual, medan komisi affiliate dan diskon |
| TikTok GO | Laporan Merchant Portal, API baca daftar order dan settlement tanpa scope penebusan, waktu pencairan dana voucher |
| Akuntan Jangkar (bila ada) | Perlakuan PBJT dan PPN |

## 9. Gate

Tahap 1 selesai saat pemilik menjawab pertanyaan batch 1, atau Ferdi menyatakan memakai usulan jawaban untuk pertanyaan tertentu. Rinciannya di [`../00-brief.md`](../00-brief.md), bagian Langkah berikutnya.
