# Input proyek

## 2026-11-25: Revamp dan Business Intelligence (pesan Ferdi lewat `/wb-start`, verbatim)

PROJECT REVAMP & BUSINESS INTELLIGENCE INTEGRATION

JANGKAR COFFEE INDUSTRY

⸻

1. PROJECT OVERVIEW

Saya ingin melakukan pengembangan lanjutan terhadap project existing Jangkar Coffee Industry.

Project ini sudah memiliki aplikasi yang berjalan. Oleh karena itu, tugas utama bukan membangun aplikasi baru dari nol, melainkan melakukan evaluasi, perbaikan, redesign, restrukturisasi apabila diperlukan, dan penambahan kapabilitas baru tanpa menghilangkan fungsi existing yang masih relevan.

Terdapat tiga scope utama yang menjadi fokus pengembangan:

1. Main Website / Landing Page Revamp.
2. Admin Dashboard Revamp.
3. Business Intelligence Dashboard & External API Integration.

Ketiga scope berada dalam satu ekosistem aplikasi Jangkar Coffee Industry, tetapi memiliki karakteristik, kebutuhan, dan kompleksitas masing-masing.

Business Intelligence merupakan pengembangan dashboard internal yang terintegrasi dengan dashboard admin existing, bukan aplikasi terpisah.

2. WORKING PRINCIPLES & PROJECT CONSTRAINTS

Sebelum melakukan perubahan apa pun, lakukan audit menyeluruh terhadap project existing.

Audit harus mencakup:

* Struktur direktori dan arsitektur aplikasi.
* Framework, library, dependency, dan versi teknologi.
* Struktur frontend dan backend.
* Routing dan pembagian halaman.
* Database schema, relasi, serta model data.
* Authentication, authorization, dan role management.
* API existing dan integrasi eksternal.
* Komponen UI, design system, dan konsistensi visual.
* Business logic yang sudah berjalan.
* Fitur existing yang harus dipertahankan.
* Infrastruktur deployment dan konfigurasi environment.
* Potensi keterbatasan performa dan keamanan.

Prinsip pengerjaan

1. Preserve Existing Functionality. Jangan menghilangkan fitur yang masih digunakan tanpa alasan dan persetujuan.
2. Avoid Unnecessary Rewrites. Pertahankan struktur existing selama masih layak.
3. Maintainability. Setiap perubahan harus mempertimbangkan pengembangan jangka panjang.
4. Consistency. Ketiga scope harus memiliki identitas visual dan pengalaman penggunaan yang konsisten.
5. Evidence-Based Decisions. Keputusan teknis dan bisnis harus berdasarkan audit, dokumentasi, atau hasil verifikasi.
6. No Fabricated Data. Jangan membuat endpoint, data API, harga, komisi, pajak, maupun perhitungan bisnis berdasarkan asumsi.
7. Clarification Before Execution. Jika terdapat keputusan yang membutuhkan informasi owner, identifikasi dan ajukan pertanyaan terlebih dahulu.
8. Scope Discipline. Jangan memperluas kebutuhan menjadi sistem operasional baru yang tidak diminta.
9. Read-Only External Integration. Seluruh integrasi platform eksternal berorientasi pada pengambilan data, bukan pengelolaan operasional platform.
10. Historical Data Integrity. Data historis harus tetap merepresentasikan kondisi pada periode transaksi berlangsung.

Jangan langsung masuk ke tahap implementasi.

Susun hasil audit, identifikasi masalah, rekomendasi, kebutuhan informasi, dan proposed implementation plan terlebih dahulu.

⸻

SCOPE 01. MAIN WEBSITE / LANDING PAGE REVAMP

3. BRAND DIRECTION

Jangkar Coffee Industry ingin memperbarui identitas digitalnya menjadi lebih modern, premium, profesional, dan memiliki positioning yang lebih jelas.

Terdapat perubahan penting dalam komunikasi brand.

Sebelumnya, komunikasi website terlalu menekankan Semendo dan biji kopi Semendo sebagai identitas utama.

Saat ini, Jangkar Coffee Industry memiliki lebih banyak variasi biji kopi. Owner tidak ingin brand terlalu terpaku pada satu daerah atau satu jenis biji kopi.

Arah positioning yang diinginkan:

* 80% Roastery.
* 20% Coffee Industry.

Roastery menjadi identitas dan fokus utama komunikasi brand. Coffee Industry menjadi bagian pendukung yang memperlihatkan kapabilitas bisnis secara lebih luas.

Pembagian 80:20 merupakan pedoman prioritas komunikasi brand, bukan persentase yang harus diterapkan secara literal pada desain, konten, atau layout.

Jangan membuat positioning baru yang bertentangan dengan arahan tersebut.

4. WEBSITE STRUCTURE

Website utama perlu dikembangkan menjadi beberapa halaman independen.

Rancangan awal:

1. Home / Index.
2. About.
3. Menu.
4. Products.
5. Contact.

Nama halaman, struktur URL, dan hierarki navigasi masih dapat dievaluasi berdasarkan kebutuhan bisnis dan hasil audit.

Home / Index

Halaman ini menjadi halaman paling penting dan harus dirancang dengan presisi tinggi.

Homepage harus mampu memperkenalkan Jangkar Coffee Industry, positioning roastery, produk, serta informasi penting lainnya melalui storytelling dan visual hierarchy yang jelas.

Homepage boleh menampilkan sebagian informasi dari halaman independen.

Contoh:

* Section About menampilkan pengenalan singkat perusahaan.
* Section Products menampilkan beberapa produk unggulan.
* Section Menu menampilkan sebagian menu pilihan.
* Section Contact menampilkan informasi kontak singkat.

Namun, informasi tersebut hanya menjadi preview.

Pengunjung harus memiliki akses menuju halaman independen untuk mendapatkan informasi lebih lengkap.

Jangan menjadikan homepage sebagai satu halaman panjang yang memuat seluruh informasi bisnis.

Perhatikan alur storytelling, urutan section, transisi visual, dan hubungan antarhalaman.

About

Menjelaskan identitas, perjalanan, visi, kapabilitas, proses, dan informasi perusahaan secara lebih lengkap.

Menu

Menampilkan menu yang tersedia untuk pelanggan, dengan kategorisasi dan informasi produk yang jelas.

Products

Menampilkan produk yang berkaitan dengan roastery dan penjualan produk Jangkar Coffee Industry.

Evaluasi apakah Menu dan Products memiliki perbedaan kebutuhan bisnis yang cukup kuat untuk dipisahkan.

Jangan memisahkan halaman hanya demi menambah jumlah halaman.

Contact

Menampilkan informasi kontak, lokasi, kanal komunikasi, dan informasi relevan lainnya.

5. VISUAL DESIGN DIRECTION

Agent memiliki kebebasan mengeksplorasi pendekatan visual.

Eksplorasi dapat mencakup:

* 3D elements.
* 2.5D visual composition.
* Particle systems.
* Ambient aura.
* Interactive visual elements.
* Advanced typography.
* Layered compositions.
* Scroll-based animation.
* Cinematic transitions.
* Subtle lighting and depth.
* Premium product presentation.

Penggunaan teknologi visual harus memiliki tujuan dan mendukung identitas brand.

Prioritaskan:

* Premium brand perception.
* Strong visual hierarchy.
* Editorial-quality layout.
* High-quality typography.
* Clear content structure.
* Consistent spacing.
* Responsive behavior.
* Performance optimization.
* Accessibility.

Hindari:

* Tampilan generik hasil AI.
* Layout monoton dan kaku.
* Terlalu banyak ruang kosong tanpa tujuan.
* Dekorasi yang mengganggu konten.
* Animasi berlebihan.
* Efek 3D yang mengorbankan performa.
* Visual yang tidak memiliki hubungan dengan identitas brand.

Visual produk kopi, proses roasting, mesin, biji kopi, dan aktivitas industri harus menjadi bagian penting dari storytelling visual.

Agent harus mengeksplorasi desain secara kreatif, bukan sekadar mengganti warna dan memperbarui komponen existing.

6. CONTENT & COPYWRITING REVAMP

Seluruh konten website perlu dievaluasi dan diperbaiki dalam Bahasa Indonesia dan Bahasa Inggris.

Masalah existing:

* Headline terlalu panjang.
* Description terlalu panjang.
* Pemilihan kata kurang tepat.
* Komunikasi brand terlalu berorientasi pada Semendo.
* Beberapa kalimat kurang efektif dalam menyampaikan positioning bisnis.

Tugas agent:

1. Audit seluruh teks existing.
2. Identifikasi konten yang perlu dihapus, dipertahankan, atau ditulis ulang.
3. Susun headline yang singkat, kuat, dan relevan.
4. Perbaiki description agar informatif tanpa bertele-tele.
5. Pastikan konsistensi tone of voice.
6. Buat versi Bahasa Indonesia dan Inggris yang natural, bukan terjemahan literal.
7. Pastikan konten sesuai dengan positioning 80% Roastery dan 20% Coffee Industry.

Jangan membuat klaim bisnis yang belum dikonfirmasi, seperti kapasitas produksi, sertifikasi, kualitas tertentu, jumlah mitra, atau pencapaian perusahaan.

Pertahankan informasi faktual dari website existing selama masih relevan.

7. SEO & GEO

Perbaikan konten harus mencakup SEO dan GEO.

SEO (Search Engine Optimization)

* Semantic HTML.
* Page-specific metadata.
* Title dan meta description.
* Heading hierarchy.
* Internal linking.
* Image optimization dan alt text.
* Canonical URL.
* Sitemap.
* Robots directives.
* Structured data / Schema.org.
* Open Graph.
* Technical SEO.
* Core Web Vitals.

GEO (Generative Engine Optimization)

* Konten yang mudah dipahami mesin pencari berbasis AI.
* Informasi bisnis yang faktual dan konsisten.
* Struktur informasi yang jelas.
* Entity consistency.
* Contextual relevance.
* Structured data yang sesuai.
* Konten yang mampu menjawab pertanyaan relevan mengenai Jangkar Coffee Industry.

Jangan menganggap GEO sebagai pengganti SEO. Keduanya harus berjalan beriringan.

⸻

SCOPE 02. ADMIN DASHBOARD REVAMP

8. DASHBOARD REDESIGN

Dashboard admin existing perlu mendapatkan evaluasi dan redesign menyeluruh.

Fokus utama adalah meningkatkan kualitas visual, usability, konsistensi, dan pengalaman penggunaan.

Cakupan perubahan:

* Dashboard utama.
* Sidebar navigation.
* Header dan navigation elements.
* Data tables.
* Forms.
* Cards.
* Charts.
* Dialog dan drawer.
* Empty states.
* Loading states.
* Error states.
* Responsive layout.
* Halaman login.

Halaman login juga harus mendapatkan perhatian khusus agar memiliki identitas visual yang selaras dengan brand Jangkar Coffee Industry.

9. DESIGN DIRECTION

Gunakan pendekatan modern, premium, clean, dan professional.

Agent memiliki kebebasan menentukan:

* Visual style.
* Color system.
* Typography.
* Component hierarchy.
* Navigation structure.
* Dashboard layout.
* Data visualization style.

Namun, redesign harus mempertimbangkan karakter dashboard sebagai aplikasi operasional.

Prioritaskan keterbacaan data, efisiensi navigasi, konsistensi komponen, dan kemudahan penggunaan.

Jangan mengorbankan usability demi estetika.

Pastikan desain dashboard memiliki identitas visual yang konsisten dengan website utama, tetapi tetap memiliki karakteristik interface aplikasi internal.

10. EXISTING FUNCTIONALITY

Sebelum redesign, identifikasi seluruh fitur dashboard existing.

Petakan:

* Halaman.
* Menu sidebar.
* User roles.
* Permissions.
* CRUD operations.
* Business workflows.
* Data dependencies.
* Existing API connections.

Pertahankan business logic yang masih relevan.

Jangan mengubah authorization, authentication, atau alur bisnis existing tanpa alasan teknis yang jelas.

Redesign tidak boleh menyebabkan hilangnya akses terhadap fitur existing.

⸻

SCOPE 03. BUSINESS INTELLIGENCE & REVENUE INTEGRATION

11. BUSINESS CONTEXT

Owner ingin memiliki dashboard internal yang mampu mengonsolidasikan data pendapatan dari berbagai platform penjualan Jangkar Coffee Industry.

Saat ini, bisnis tersedia melalui beberapa kanal transaksi.

Target integrasi:

1. QRIS Mandiri

Pembayaran pelanggan secara langsung di toko melalui QRIS.

Tujuan integrasi adalah mengambil informasi transaksi pembayaran dan data finansial yang tersedia melalui layanan resmi bank Mandiri.

2. GrabFood

Penjualan melalui platform GrabFood.

Tujuan integrasi adalah memperoleh data order, penjualan, biaya, dan settlement yang tersedia.

3. ShopeeFood

Penjualan melalui platform ShopeeFood.

Tujuan integrasi adalah memperoleh data transaksi, penjualan, biaya, dan settlement yang tersedia.

4. Shopee

Penjualan produk melalui marketplace Shopee.

Tujuan integrasi adalah memperoleh data order, penjualan, diskon, biaya, dan settlement.

5. Tokopedia

Penjualan produk melalui marketplace Tokopedia.

Tujuan integrasi adalah memperoleh data order, penjualan, diskon, biaya, dan settlement.

6. TikTok Dining Voucher / TikTok dengan Ekosistem Tokopedia

Terdapat mekanisme khusus yang sudah dikonfirmasi owner melalui referensi screenshot.

Layanan yang terlihat memiliki hubungan dengan PT Tokopedia dan menampilkan halaman bisnis Jangkar Coffee dengan fitur Dining Vouchers.

Mekanisme yang diketahui:

1. Kreator mempromosikan Jangkar Coffee Industry melalui video TikTok.
2. Video menampilkan kartu penawaran atau promosi Kopi Jangkar.
3. Pengguna membuka halaman bisnis Jangkar Coffee.
4. Pengguna melihat daftar Dining Vouchers.
5. Pengguna membeli voucher melalui platform.
6. Pelanggan datang ke outlet Jangkar Coffee Industry.
7. Pelanggan menunjukkan QR Code voucher kepada kasir.
8. Kasir melakukan scanning QR Code melalui sistem merchant yang digunakan.
9. Voucher divalidasi dan ditandai sebagai redeemed.
10. Pelanggan menerima produk yang dibeli.

Owner telah mengonfirmasi bahwa pelanggan menunjukkan QR Code untuk dipindai kasir.

Batasan integrasi TikTok

Aplikasi Jangkar hanya membutuhkan data untuk monitoring dan analisis.

Jangan membangun:

* QR Code scanner.
* Voucher creation system.
* Voucher management system.
* Voucher redemption system.
* Sistem pembayaran TikTok.
* Sistem operasional kasir.

Seluruh mekanisme pembelian dan redemption tetap menjadi tanggung jawab platform dan sistem merchant yang digunakan.

Tugas integrasi adalah mengambil data pembelian voucher dan redemption melalui API atau sumber data resmi yang tersedia.

Investigasi harus mencakup:

* Nama resmi layanan dan produknya.
* Hubungan layanan dengan TikTok dan Tokopedia.
* Ketersediaan Merchant API atau Partner API.
* Data voucher yang terjual.
* Data voucher yang telah diredeem.
* Waktu pembelian.
* Waktu redemption.
* Nilai voucher.
* Harga produk.
* Diskon.
* Subsidi platform.
* Komisi affiliate.
* Biaya platform.
* Refund.
* Cancellation.
* Settlement.
* Expired voucher.
* Outstanding voucher.

Jangan mengasumsikan semua data tersebut tersedia melalui API.

Voucher Purchase dan Redemption

Pisahkan dua aktivitas berikut:

A. Voucher Purchase:

* Voucher purchased.
* Payment confirmed.
* Settlement pending.
* Settlement completed.
* Refunded.
* Cancelled.

B. Voucher Redemption:

* Voucher unused.
* Voucher redeemed.
* Redemption date.
* Redeemed product.
* Redemption outlet.
* Redemption quantity.

Data tersebut hanya untuk kebutuhan monitoring.

Jangan menghitung voucher yang sama sebagai dua transaksi pendapatan.

Voucher yang sudah terjual dan kemudian diredeem tidak boleh kembali dicatat sebagai penjualan baru.

Identifikasi pula apakah API menyediakan data redemption secara langsung atau membutuhkan sumber data tambahan.

⸻

12. CORE ARCHITECTURE: READ-ONLY BUSINESS INTELLIGENCE

Bagian ini merupakan prinsip arsitektur paling penting untuk seluruh integrasi eksternal.

Business Intelligence Dashboard bukan sistem untuk mengelola atau mengoperasikan platform eksternal.

Tujuan utamanya adalah mengambil data dari masing-masing platform, mengonsolidasikan data tersebut, melakukan perhitungan finansial, dan menyajikannya dalam satu dashboard internal.

Jangkar berperan sebagai centralized monitoring dan financial analytics system.

12.1 External API Integration Principles

Seluruh integrasi eksternal harus berorientasi pada READ-ONLY DATA ACCESS.

Prioritaskan endpoint GET atau mekanisme resmi lain yang hanya membaca atau mengambil data.

Catatan teknis: beberapa API menggunakan HTTP POST untuk permintaan laporan atau pencarian data. Penggunaan metode tersebut tetap diperbolehkan apabila operasi bersifat read-only dan tidak mengubah data eksternal.

Fungsi integrasi yang diperbolehkan:

* Mengambil data transaksi.
* Mengambil data order.
* Mengambil data penjualan.
* Mengambil data produk.
* Mengambil data voucher.
* Mengambil data redemption.
* Mengambil data diskon.
* Mengambil data komisi.
* Mengambil data biaya.
* Mengambil data pajak.
* Mengambil data pembayaran.
* Mengambil data settlement.
* Mengambil data refund.
* Mengambil data historis.

Jangan membangun fungsi untuk:

* Membuat pesanan melalui API.
* Mengubah harga produk pada platform.
* Mengubah stok produk.
* Membuat atau mengubah voucher.
* Mengubah transaksi.
* Melakukan refund.
* Memproses pembayaran.
* Melakukan redemption voucher.
* Mengoperasikan QR Code scanning.
* Mengubah pengaturan merchant eksternal.

Seluruh aktivitas operasional tetap berlangsung melalui aplikasi dan layanan resmi masing-masing platform.

12.2 Internal Data Processing

Setelah data diterima, aplikasi bertanggung jawab melakukan:

1. Data fetching.
2. Data validation.
3. Data normalization.
4. Data deduplication.
5. Data persistence.
6. Financial calculations.
7. Data reconciliation.
8. Reporting.
9. Data visualization.

Buat struktur data internal yang konsisten agar data dari berbagai platform dapat dibandingkan dan dianalisis dalam satu format.

Simpan informasi sumber asli, external transaction ID, timestamp, dan metadata relevan untuk kebutuhan audit serta pencegahan duplikasi.

Pisahkan raw data dari normalized data dan calculated metrics.

12.3 Internal Configuration Only

Pengaturan harga, modal, biaya, dan parameter finansial merupakan fasilitas pendukung untuk perhitungan internal.

Fasilitas ini bukan untuk mengubah harga atau konfigurasi pada platform eksternal.

Gunakan konfigurasi internal ketika API tidak menyediakan informasi spesifik yang dibutuhkan.

Contoh:

* API memberikan harga jual, gunakan harga dari API.
* API memberikan komisi, gunakan komisi dari API.
* API tidak memberikan modal bahan baku, gunakan konfigurasi internal.
* API tidak memberikan biaya kemasan, gunakan konfigurasi internal.
* API tidak memberikan rincian diskon, investigasi laporan tambahan atau gunakan input manual dengan status yang jelas.

Jika API sudah memberikan data aktual, prioritaskan data tersebut.

Jangan menimpa data aktual dari API dengan konfigurasi manual.

Setiap field finansial harus memiliki informasi sumber data.

Klasifikasi sumber data:

* API Actual.
* Imported Actual.
* Manually Configured.
* Estimated.
* Unavailable.
* Unverified.

12.4 Data Source Priority

Gunakan urutan prioritas:

1. Data aktual dari API resmi.
2. Data aktual dari laporan resmi yang diimpor.
3. Konfigurasi internal yang telah dikonfirmasi.
4. Estimasi berdasarkan formula yang terdokumentasi.

Jika data tidak tersedia, jangan mengarang nilai.

Tampilkan status data dan jelaskan keterbatasannya.

⸻

13. DASHBOARD ARCHITECTURE

Dashboard Business Intelligence merupakan bagian dari aplikasi admin existing.

Bukan aplikasi baru dan bukan dashboard terpisah secara infrastruktur.

Rancangan awal:

* Dashboard utama existing tetap berada di /dashboard.
* Business Intelligence memiliki route independen, misalnya /dashboard/analytics atau /dashboard/business-intelligence.

Struktur navigasi dapat menggunakan:

* Sidebar grouping.
* Navigation section.
* Menu switcher.
* Sub-navigation.

Agent bebas mengevaluasi pendekatan terbaik.

Namun, seluruh halaman tetap menggunakan authentication, authorization, dan design system dashboard existing.

Proposed Business Intelligence Modules

Berikut rancangan awal halaman yang perlu dievaluasi.

A. Overview

Halaman ringkasan bisnis.

Informasi yang diharapkan:

* Total gross sales.
* Total net sales.
* Total deductions.
* Total platform fees.
* Total discounts.
* Total estimated profit.
* Total settled funds.
* Total outstanding settlement.
* Transaction volume.
* Average order value.
* Revenue by platform.
* Revenue trend.
* Profit trend.
* Best-selling products.
* Platform contribution.

Jangan menampilkan angka yang belum memiliki definisi dan sumber data yang jelas.

Pisahkan actual profit dan estimated profit.

B. Revenue Analytics

Analisis pendapatan berdasarkan:

* Platform.
* Periode.
* Produk.
* Kategori.
* Metode pembayaran.
* Order channel.
* Attribution channel.
* Transaction status.

C. Platform Transactions

Halaman transaksi terperinci dari seluruh platform.

Informasi yang perlu dievaluasi:

* Transaction history.
* Order details.
* Gross amount.
* Discount.
* Tax.
* Platform fees.
* Commission.
* Net amount.
* Refund.
* Settlement status.
* Transaction status.
* Source platform.
* Data source status.

Halaman ini bersifat monitoring dan inspection.

Jangan menyediakan aksi untuk mengubah transaksi eksternal.

D. Product & Menu Profitability

Halaman analisis keuntungan per produk atau per cup.

Informasi:

* Product name.
* Selling price.
* Ingredient cost.
* Packaging cost.
* Additional operational cost.
* Platform-specific selling price.
* Platform-specific deductions.
* Estimated cost per unit.
* Gross profit.
* Contribution profit.
* Profit margin.

Owner membutuhkan kemampuan mengatur parameter harga dan modal secara internal untuk mendukung perhitungan.

Contoh:

Sebuah menu kopi memiliki harga jual Rp35.000.

Modal bahan baku dan kemasan Rp12.000.

Perhitungan keuntungan tidak boleh berhenti pada Rp35.000 dikurangi Rp12.000.

Jika transaksi terjadi melalui marketplace, perhitungkan juga komisi platform, biaya layanan, diskon yang ditanggung toko, subsidi platform, pajak, dan komponen biaya lainnya sesuai data aktual.

Jika data tidak lengkap, tandai hasil perhitungan sebagai estimasi.

E. Pricing & Cost Configuration

Halaman konfigurasi internal untuk mengatur:

* Product catalog.
* Selling price.
* Ingredient cost.
* Packaging cost.
* Operational cost.
* Platform-specific pricing.
* Cost history.
* Price history.
* Profit margin target.

Penting:

Seluruh perubahan di halaman ini hanya berlaku untuk database internal Jangkar.

Jangan mengirim perubahan tersebut ke API eksternal.

Data harga dari platform tetap menjadi sumber aktual apabila tersedia.

Konfigurasi manual berfungsi sebagai fallback dan parameter perhitungan.

Perubahan harga dan modal harus memiliki histori agar laporan periode sebelumnya tidak berubah secara retroaktif.

F. Financial Configuration

Halaman konfigurasi parameter finansial internal.

Dapat mencakup:

* Default cost assumptions.
* Missing fee configuration.
* Estimated tax parameters.
* Cost allocation.
* Profit calculation settings.
* Platform-specific calculation rules.

Gunakan hanya untuk komponen yang tidak disediakan sumber data aktual.

Setiap konfigurasi harus memiliki:

* Nilai.
* Satuan.
* Platform atau produk terkait.
* Effective date.
* Source.
* Last updated.
* Change history.

Jangan menganggap seluruh pajak atau potongan sebagai biaya tambahan tanpa memeriksa dasar perhitungannya.

G. Platform Monitoring & Integration

Halaman untuk memonitor koneksi API dan proses pengambilan data.

Mencakup:

* Platform connection status.
* API credentials status.
* Last synchronization.
* Synchronization history.
* API error logs.
* Data availability.
* Data completeness.
* Last successful fetch.
* Failed synchronization.
* Rate limit status jika tersedia.

Manual synchronization hanya diperbolehkan untuk menjalankan proses pengambilan data apabila API mendukungnya.

Jangan menampilkan API secret atau credential sensitif secara terbuka.

Jangan menyediakan fungsi untuk mengubah konfigurasi merchant eksternal.

H. Reports

Laporan berdasarkan periode:

* Daily.
* Monthly.
* Six months.
* Yearly.

Sediakan kemungkinan export apabila relevan, seperti CSV atau Excel.

Laporan harus mempertahankan status aktual, estimasi, dan keterbatasan data.

⸻

14. REPORTING PERIOD & HISTORICAL DATA

Default dashboard menggunakan data harian.

Selain itu, owner membutuhkan pilihan periode:

1. Per hari.
2. Satu bulan terakhir.
3. Enam bulan terakhir.
4. Satu tahun terakhir.

Tentukan definisi tanggal secara konsisten.

Pisahkan:

* Transaction date.
* Order date.
* Payment date.
* Settlement date.
* Voucher purchase date.
* Voucher redemption date.

Perhatikan timezone Asia/Jakarta.

Untuk laporan historis, gunakan data transaksi dan snapshot biaya yang relevan dengan periode tersebut.

Jangan menghitung ulang histori menggunakan harga atau modal terbaru.

Data historis harus mempertahankan kondisi saat transaksi berlangsung.

⸻

API RESEARCH & FINANCIAL FEASIBILITY

15. CRITICAL API PREREQUISITES

Bagian ini merupakan tahap paling krusial sebelum implementasi Business Intelligence.

Saat ini, owner dan developer belum mengetahui secara pasti ketersediaan API dari seluruh platform yang diminta.

Terdapat tiga masalah utama.

Problem 1. API Registration

Owner membutuhkan panduan dan link resmi untuk mendaftar sebagai developer atau merchant partner agar memperoleh akses integrasi.

Agent harus mencari:

* Official developer portal.
* Merchant API registration.
* API documentation.
* Authentication documentation.
* API access requirements.
* Approval requirements.
* Required business documents.
* Pricing atau biaya akses jika ada.

Sertakan link resmi dan prosedur pendaftaran.

Jangan memberikan link tidak resmi atau menganggap pendaftaran developer otomatis memberikan akses ke data merchant.

Problem 2. API Availability

Belum diketahui apakah seluruh platform menyediakan API yang relevan untuk kebutuhan ini.

Lakukan investigasi satu per satu:

1. Mandiri QRIS.
2. GrabFood.
3. ShopeeFood.
4. Shopee.
5. Tokopedia.
6. TikTok Dining Voucher / TikTok Shop.

Jangan menyimpulkan bahwa sebuah platform menyediakan API hanya karena memiliki developer portal.

Verifikasi apakah API tersebut benar-benar memberikan akses terhadap data transaksi merchant yang dibutuhkan.

Bedakan:

* Public API.
* Partner API.
* Merchant API.
* Internal merchant portal.
* API yang membutuhkan approval.
* API yang tidak tersedia untuk merchant secara langsung.

Problem 3. Financial Data Completeness

Ini merupakan risiko terbesar.

Owner membutuhkan laporan keuangan yang akurat, bukan sekadar total nominal transaksi.

Agent harus menyelidiki apakah masing-masing API menyediakan:

* Order amount.
* Gross sales.
* Item price.
* Quantity.
* Shipping cost.
* Shipping subsidy.
* Seller discount.
* Platform discount.
* Voucher allocation.
* Platform commission.
* Service fee.
* Payment processing fee.
* Tax / VAT.
* Affiliate commission.
* Refund.
* Cancellation.
* Settlement amount.
* Settlement date.
* Actual payout.

Tidak semua platform harus menyediakan seluruh informasi tersebut.

Setiap field harus memiliki status:

1. Available through API.
2. Available through dashboard export.
3. Available through manual input.
4. Not available.
5. Unverified.

Sertakan dokumentasi resmi dan bukti pendukung untuk setiap kesimpulan.

Jika dokumentasi tidak tersedia secara publik, tandai sebagai belum terverifikasi.

Jelaskan informasi yang perlu diminta langsung kepada pihak platform.

API Feasibility Matrix

Susun matriks berikut berdasarkan hasil investigasi:

Platform	Official API	Registration	Order Data	Fee Data	Settlement	Redemption
Mandiri QRIS	Investigate	Investigate	Investigate	Investigate	Investigate	N/A
GrabFood	Investigate	Investigate	Investigate	Investigate	Investigate	N/A
ShopeeFood	Investigate	Investigate	Investigate	Investigate	Investigate	N/A
Shopee	Investigate	Investigate	Investigate	Investigate	Investigate	N/A
Tokopedia	Investigate	Investigate	Investigate	Investigate	Investigate	N/A
TikTok Dining Voucher	Investigate	Investigate	Investigate	Investigate	Investigate	Investigate

Jangan mengisi matriks dengan jawaban asumsi.

⸻

16. FINANCIAL TERMINOLOGY & CALCULATION MODEL

Sebelum membuat sistem perhitungan, susun terlebih dahulu financial terminology dan accounting model yang sesuai dengan kebutuhan operasional Jangkar Coffee Industry.

Jangan mencampurkan istilah omzet, pendapatan bersih, settlement, dan keuntungan.

Gunakan pemisahan konsep berikut sebagai rancangan awal untuk dievaluasi.

Revenue Layer

* Gross Sales.
* Seller-funded Discount.
* Platform-funded Discount.
* Net Sales.

Deduction Layer

* Platform Commission.
* Service Fee.
* Payment Fee.
* Affiliate Commission.
* Tax.
* Other Fees.
* Refund.

Settlement Layer

* Expected Settlement.
* Actual Settlement.
* Settlement Difference.
* Outstanding Settlement.

Cost Layer

* Ingredient Cost.
* Packaging Cost.
* Operational Cost.
* Other Product Costs.

Profitability Layer

* Gross Profit.
* Contribution Margin.
* Net Operating Profit.
* Profit Margin.

Agent harus menyusun formula setiap metrik secara eksplisit.

Contoh konseptual:

Gross Sales = Total nilai penjualan item sebelum diskon.

Net Sales = Gross Sales dikurangi diskon yang ditanggung seller dan refund yang relevan.

Actual Settlement = Dana yang benar-benar dibayarkan platform kepada merchant.

Contribution Profit = Net Sales dikurangi Product Cost, Variable Platform Fees, dan biaya variabel lainnya.

Rumus tersebut merupakan baseline konseptual, bukan formula final.

Agent harus mengevaluasi perlakuan pajak, subsidi platform, diskon, refund, biaya pengiriman, dan komponen lainnya agar tidak terjadi double counting.

Jangan menyamakan settlement dengan profit.

Jangan menyamakan gross sales dengan uang yang diterima owner.

Jangan menganggap seluruh pajak sebagai biaya tambahan tanpa memeriksa siapa yang menanggung dan bagaimana perlakuannya.

Data Source Priority

Dalam perhitungan finansial, prioritaskan:

1. Nilai aktual dari API.
2. Nilai aktual dari laporan resmi yang diimpor.
3. Konfigurasi internal yang telah dikonfirmasi.
4. Estimasi berdasarkan formula yang terdokumentasi.

Jika API memberikan nilai spesifik, jangan menggantinya dengan nilai konfigurasi internal.

Jika API tidak memberikan nilai tertentu, gunakan fallback yang relevan dan tampilkan bahwa nilai tersebut berasal dari konfigurasi atau estimasi.

⸻

17. DATA RECONCILIATION & DATA QUALITY

Sistem harus memiliki konsep rekonsiliasi antara:

1. Data pesanan.
2. Data pembayaran.
3. Data settlement.
4. Data biaya.
5. Data keuntungan.

Identifikasi perbedaan antara nilai order dan nilai payout.

Jika API hanya memberikan sebagian data, sistem harus mencatat keterbatasan tersebut.

Gunakan status kualitas data:

* Complete.
* Partial.
* Estimated.
* Unverified.

Tambahkan informasi sumber data pada setiap komponen finansial.

Laporan harus menunjukkan apakah nilai keuntungan berasal dari data aktual atau estimasi.

Jangan menyajikan estimasi sebagai keuntungan aktual.

Sistem juga harus menangani:

* Duplicate transactions.
* Delayed settlement.
* Partial refunds.
* Cancelled orders.
* Missing transaction data.
* API synchronization failures.
* Historical data changes.

Pastikan satu transaksi tidak dihitung berulang kali ketika proses sinkronisasi berjalan kembali.

⸻

IMPLEMENTATION PLANNING

18. EXPECTED DELIVERABLES BEFORE CODING

Sebelum implementasi, agent harus menghasilkan beberapa dokumen dan keputusan.

A. Existing Project Audit

Berisi:

* Existing architecture.
* Technology stack.
* Existing features.
* Existing database structure.
* Technical limitations.
* Current UI/UX evaluation.
* Routing map.
* Authentication and authorization map.
* Dependency analysis.

B. Website Revamp Plan

Berisi:

* Brand positioning.
* Website sitemap.
* Page hierarchy.
* Homepage structure.
* Visual direction.
* Design system proposal.
* Content strategy.
* SEO/GEO strategy.

C. Admin Dashboard Revamp Plan

Berisi:

* Existing dashboard evaluation.
* Proposed layout.
* Sidebar architecture.
* Page hierarchy.
* Component redesign.
* Login redesign.
* Existing functionality preservation plan.

D. Business Intelligence Architecture

Berisi:

* Proposed route structure.
* Dashboard modules.
* Sidebar navigation.
* Database design proposal.
* Data flow architecture.
* Read-only API integration architecture.
* Data normalization strategy.
* Financial terminology.
* Calculation formulas.
* Data quality strategy.
* Reconciliation strategy.

E. API Feasibility Report

Berisi:

* Official API availability.
* Official registration links.
* API documentation.
* Authentication methods.
* Access requirements.
* Available endpoints.
* Available financial fields.
* Missing financial fields.
* Data export alternatives.
* API limitations.
* Integration feasibility.

Setiap kesimpulan harus memiliki sumber pendukung.

F. Owner Requirements

Buat daftar pertanyaan yang benar-benar membutuhkan keputusan owner.

Contoh:

* Struktur biaya setiap produk.
* Modal bahan baku.
* Modal kemasan.
* Harga jual setiap kanal jika diperlukan sebagai fallback.
* Biaya operasional yang ingin dihitung.
* Ketersediaan akses merchant.
* Akun dan legalitas bisnis untuk pendaftaran API.
* Akses terhadap laporan transaksi dan settlement.

Jangan menanyakan informasi yang sudah tersedia di repository.

Pisahkan pertanyaan berdasarkan prioritas dan dampaknya terhadap implementasi.

⸻

19. PROPOSED EXECUTION PHASES

Setelah audit dan feasibility study selesai, susun tahapan implementasi.

Urutan awal yang disarankan:

Phase 1. Existing Project Audit & Discovery.

Phase 2. Brand, Content & Website Revamp Planning.

Phase 3. Admin Dashboard Redesign Planning.

Phase 4. Business Intelligence Architecture & Financial Modeling.

Phase 5. External API Research & Registration.

Phase 6. Website Implementation.

Phase 7. Admin Dashboard Implementation.

Phase 8. Business Intelligence Core Implementation.

Phase 9. External API Integration.

Phase 10. Data Reconciliation, Validation & Testing.

Urutan tersebut merupakan rancangan awal.

Evaluasi dependensi dan kemungkinan pengerjaan paralel berdasarkan hasil audit.

Important Implementation Constraints

API integration tidak boleh menjadi blocker untuk seluruh pengembangan website dan dashboard.

Jika akses API belum tersedia:

* Sistem Business Intelligence tetap dapat dikembangkan.
* Gunakan mock data yang diberi label secara eksplisit.
* Gunakan test fixtures.
* Siapkan normalized data structure.
* Siapkan financial calculation engine.
* Siapkan internal configuration sebagai fallback.

Jangan mengklaim integrasi berhasil sebelum koneksi dan data aktual terverifikasi.

Jangan membuat integrasi fiktif atau menyajikan mock data sebagai transaksi nyata.

⸻

FINAL INSTRUCTIONS

20. EXPECTED AGENT ROLE

Saya ingin agent bertindak sebagai kombinasi dari:

* Senior Software Architect.
* Senior Fullstack Engineer.
* UI/UX Designer.
* Brand & Digital Experience Strategist.
* SEO/GEO Specialist.
* Business Intelligence Architect.
* Financial Data Analyst.
* API Integration Researcher.

Agent harus mampu mengevaluasi kebutuhan secara menyeluruh, memahami keterkaitan antarkomponen, dan menentukan pendekatan implementasi yang tepat berdasarkan kondisi project existing.

21. DECISION CLASSIFICATION

Pisahkan keputusan yang:

1. Bisa diputuskan secara teknis oleh agent.
2. Membutuhkan validasi developer.
3. Membutuhkan keputusan owner.
4. Membutuhkan konfirmasi pihak ketiga atau platform.

Jangan membuat keputusan bisnis atas nama owner.

Jangan mengarang informasi yang belum diketahui.

Jika terdapat ketidakpastian, dokumentasikan dan jelaskan dampaknya terhadap implementasi.

22. EXECUTION BOUNDARY

Jangan langsung mengimplementasikan seluruh scope sekaligus.

Mulai dengan memahami project existing.

Kemudian susun audit dan pemetaan kebutuhan berdasarkan ketiga scope utama.

Jangan mengubah file sebelum tahap discovery selesai dan rencana perubahan disetujui.

Jangan melakukan perubahan database, menghapus fitur, mengubah business logic, atau melakukan deployment tanpa persetujuan pada tahap yang relevan.

23. DEFINITION OF SUCCESS

Saya menginginkan hasil akhir berupa aplikasi yang memiliki:

* Website dengan kualitas visual premium dan positioning brand yang jelas.
* Admin dashboard yang modern, konsisten, dan mudah digunakan.
* Business Intelligence dashboard yang mengonsolidasikan data berbagai platform.
* Integrasi eksternal yang berorientasi read-only.
* Financial calculation engine yang dapat dipertanggungjawabkan.
* Pemisahan data aktual, konfigurasi, dan estimasi.
* Historical reporting yang konsisten.
* Arsitektur yang maintainable.
* Data yang dapat ditelusuri sumbernya.

Fokus Business Intelligence adalah memberikan owner satu tempat untuk melihat kondisi pendapatan, biaya, settlement, dan keuntungan dari seluruh kanal bisnis Jangkar Coffee Industry.

Aplikasi ini tidak dimaksudkan untuk menggantikan sistem operasional masing-masing platform.

⸻

FIRST TASK: PROJECT DISCOVERY & ASSESSMENT

Tugas pertama adalah melakukan audit terhadap repository existing dan menghasilkan Project Discovery & Assessment Report.

Pada tahap pertama ini:

1. Periksa seluruh struktur project.
2. Identifikasi teknologi dan arsitektur existing.
3. Petakan fitur dan halaman yang sudah tersedia.
4. Evaluasi kondisi website dan dashboard.
5. Identifikasi kebutuhan perubahan berdasarkan ketiga scope.
6. Investigasi awal ketersediaan API dan dokumentasi resmi.
7. Identifikasi risiko teknis dan bisnis.
8. Susun rekomendasi arsitektur.
9. Susun proposed implementation roadmap.
10. Buat daftar keputusan dan pertanyaan yang membutuhkan konfirmasi.

Jangan mulai melakukan coding sebelum tahap discovery selesai.

Hasilkan laporan yang konkret, berdasarkan kondisi repository dan sumber yang dapat diverifikasi.

Jangan memberikan rekomendasi generik yang tidak berkaitan dengan kondisi project.

Mulai dari memahami sistem yang sudah ada, kemudian tentukan bagaimana sistem tersebut sebaiknya dikembangkan.

## 2026-11-26: Jawaban batch 1 dan kebutuhan tambahan (pesan Ferdi, verbatim)

Perintah sesi: `/wb-start lanjut - tanyakan lagsung pertanyaan blocking dan lanjutkan pekerjaan`

Jawaban yang menambah atau mengubah isi, ditulis persis seperti di dialog pertanyaan:

- Q-007 (kanal aktif): "ya, tambahkan gofood"
- Q-039 (rekening Mandiri): "terkait pertanyaan ini saya menyimpan foto qris yang ada di toko, mungkin anda bisa cek di root folder ini sudah saya tambahkan"
- Q-030 (pajak restoran): "belum tau, saya lupa mention satu hal yaitu mengatur potongan potongan jika ada potongan lain termasuk modal percup, potongan pajak diluar apps atauppun dari masing masing API itu tidak memberikan data potongan lengkap, makanya ini untuk jaga jaga"
- Q-032 (kapan voucher dihitung): "nah yang ini saya ikut yang mana saja termasuk ke API API lainnya - karena salah satu tantangan yang belum saya sebutkan adalah misalnya ada refund atau cancel dan lain lain di berbagai kondisi"
- Foto QRIS setelah dibaca: "hapus itu"

Jawaban pilihan lainnya tercatat per pertanyaan di `docs/questions-for-client.md`.

## Lampiran

Folder ini bukan folder kosong: ia repositori yang sudah berjalan. Berkas dan folder yang relevan sebagai bahan:

- `CLAUDE.md`, `DEPLOY.md`, `MILESTONE.md`, `docs/PROJECT-SPEC.md`, `docs/design/*` (dokumen fase sebelumnya)
- `apps/web`, `apps/api`, `supabase/migrations/*` (kode dan skema yang berjalan)
- `jangkar-coffee-reference/` (aset brand mentah, di luar git): logo, foto produk ecommerce, menu outlet, menu keliling
- `prototypes/` (repositori terpisah, di luar git): enam konsep desain fase sebelumnya
- `secrets/ACCESS.md` (kredensial, di luar git, tidak dibaca isinya di sesi ini)

## 2026-11-26: Jawaban tahap 2 (domain discovery) dan permintaan PDF (pesan Ferdi, verbatim)

Perintah sesi: `/wb-start lanjut`

Jawaban bebas di dialog pertanyaan, ditulis persis:

- Tindak lanjut Q-043 dan Q-033 (laba operasional bulanan): "hmmm, kalau ini diteruskan ini masuknya makin kompleks, kita buat lebih sederhana saja untuk modal percup di qris mandiri tidak usah dihhitung, cup dan menu yang di tampilkan dan dihitung hanya untuk API platform yang memang menyediakan dan ada menu masing masing selain qris mandiri, maka dari itu keuntungan hanya dihitung dari selain qris, untuk potongan juga selain diluar operasional platform seperti listrik, sewa dan lain lain tidak usah dihitung dan buang, jadi apps ini secara garis besar mencatatu uang masuk dan menjumlahkan pendapatan setelah di potong dari modal percup, pajak platform dan potongan platform lain, untuk qris sebenarnya benar katamu kita bisa mengambil rata rata modal percup"
- Klarifikasi QRIS setelah jawaban di atas: memilih "QRIS pakai persen modal" (owner mengisi persentase modal rata-rata untuk QRIS, laba QRIS berlabel estimasi).
- Potongan owner yang tetap dipertahankan: "Pajak di luar aplikasi, Kemasan pesan antar, Pengganti potongan platform". Biaya di luar platform seperti listrik dan sewa dibuang.
- Q-015, Q-039, Q-018: "belum ada, lalu sedikit tambahan buatlah pdf terkhusus untuk saya dan owner membaca bagian perhitungan dan pertanyaan yang ini, dan tuliskan cara apps ini menghitung nantinya jika beberapa itu tidak dijawab owner termasuk bagaimana apps menghitung hanya berdasarkan keputusan dan yang terjawab saat ini"

Jawaban pilihan lainnya tercatat per pertanyaan di `docs/questions-for-client.md`.

## 2026-11-26: Jawaban tahap 3 (PRD) (pesan Ferdi, verbatim)

Perintah sesi: `/wb-start lanjut`

Jawaban bebas di dialog pertanyaan, ditulis persis:

- Q-022 (klaim yang benar): "itu semua benae karena itu yang owner tulis dan ia sempat ganti dan itulah yang sekarang kita lihat"

Klarifikasi Q-022 di dialog berikutnya: halal ditahan sampai nomor sertifikat ada, "zero off-flavors" diganti kalimat tanpa janji mutlak, tahun berdiri tidak tampil dulu. Jawaban pilihan lainnya (Q-001, Q-002, Q-020 sampai Q-027, Q-057 sampai Q-062) tercatat per pertanyaan di `docs/questions-for-client.md`.

## 2026-11-26: Keputusan gate tahap 3 (pesan Ferdi, verbatim)

oke begini, terkait yang menghalangi terkait perhitungan, disemua platform itukan ada documentasi untuk masing masing API, ya kita ikuti saja data api itu, jika data yang masuk lengkap kita bisa mengelolanya, dan kenapa kamu tidak berfikir kalau misalkan menambahkan input potongan yang bisa ditambahkan owner perpesentase atau dalam bentuk rupiah, apakah ini cukup untuk menutupi semua block? lanjut

Akibatnya dicatat di `docs/domain/rules.md` (R-069 sampai R-075, R-011, R-076), `docs/questions-for-client.md` (Q-018, Q-050), dan `docs/01-prd.md`.

## 2026-11-26: Tanggapan setelah gate tahap 3 (pesan Ferdi, verbatim)

nomor 3 saya konfimasi itu tidak pernah terjadi, maksud anda uang diterima ini apa? apa pembayaran cash? system ini tidak menghitung bagian cash, dan nomor 1 mengapa kamu butuh data penjualan? sedangkan system kita hanya butuh angka dan menu yang terjual (kecuali qris)

Jawaban Q-047 dicatat di `docs/questions-for-client.md` dan R-023. Dua pertanyaan lain dijawab sebagai penjelasan istilah di `docs/01-prd.md` bagian "Yang ditutup potongan owner dan yang tidak".

## 2026-11-26: Sesi bersama owner setelah gate tahap 3 (pesan Ferdi dan jawaban bebas, verbatim)

Pesan Ferdi sebelum sesi: "terkait uang itu tidak perlu, karena dari yang saya tangkap system hanya ingin mengetahui uang masuk, tetapi uang keluar itu tak perlu, dan terakhir jadi intinya semua api yang disebut dan yang dibutuhkan untuk system jangkar ini semuanya ga lengkap ya apinya? dan ga semuanya ttersedia lengkap? akan saya konfirmasi ke owner terkait ini"

Saat ditanya apa yang dibuang: "oke ulang pass semua kesini yang blocking, owner ada disini". Owner lalu memilih "Tetap dicatat" untuk uang diterima, jadi pesan sebelumnya tidak berlaku.

Jawaban bebas owner:

- Q-015: "PT Perseorangan"
- Q-004: "konfikrmasi owner 1 akun induk rekening dibagi/dipecah menjadi beberapa qris rupanya (termasuk di toko) qris statisnya"

Jawaban pilihan lainnya tercatat per pertanyaan di `docs/questions-for-client.md`.

## 2026-11-26: Perubahan sumber foto (pesan Ferdi, verbatim)

saya hanya akan memberikan mesin sangrai, grinder yang mungkin kamu bisa buat 3d atau 2.5d dan 10 jenis kopi (ini ttext aja karena hanya nama dan asal daerah)

Mengubah jawaban Q-028. Daftar periksanya di `docs/tugas-sebelum-tahap-5.md`.

## 2026-11-26: Tahap 4 (system design) dan permintaan PDF pendaftaran API (pesan Ferdi, verbatim)

Saat memulai tahap: `/wb-start lanjut`.

Jawaban dialog tahap 4, pilihan Ferdi: paket Vercel "Muat di Hobby", Supabase "Free, tetap gratis", cadangan "Ekspor manual mingguan", Q-019 "Tidak ada di rilis pertama", dan usulan Q-049 sampai Q-055 disetujui semuanya. Tercatat per pertanyaan di `docs/questions-for-client.md`.

Permintaan di tengah tahap:

queue: berikan daftar link khusus owner untuk mendapatkan api, tulis pdf rapih dan link pendaftarannya

Dikerjakan sebagai dokumen untuk owner di `docs/domain/pendaftaran-api-kanal.pdf`, bukan bagian dari gate tahap 4.

## 2026-11-26: Keputusan gate tahap 4 dan bahan tahap 5 (pesan Ferdi, verbatim)

Bahan tahap 5:

oke saya sudah melakukan tahap 5 untuk foto mesin roaster dan grinder, tak hanya foto bluprint yang saya buat, tetapi di masing masing path sudah saya kasih foto langsung, karena blueprint yang saya buat itu "agak" kurang sempurna, dan mungkin dari foto saya bisa menyempurnakan sisi yang akan dibuat, lalu terkait biji kopi: Robusta: Pagar Alam (sumatera selatan), Kerinci (jambi), Gayo (Aceh), Temanggung (Jawa Tengah), Sidikalang (Sumatera Utara), Bengkulu. Arabika: Gayo (Aceh - Takengon), Papua Wamena (Lembah Baliem), Toraja Sapan (Sulawesi Selatan), Semendo (Sumatera Selatan). berikan saya juga untuk melakukan sesi selanjutnya

teruntuk foto ada di C:\Users\User\Desktop\jangkar-coffee-industry\jangkar-roaster-grinder

Keputusan gate tahap 4 (dialog), pilihan "Setujui dengan catatan", catatan Ferdi:

saat ini owner sudah tidak ada lagi, saya bilang ke owner bahwa bagian qris dan shopefood tidak dapat direalisasi secara otomatis dari API, tetapi tetap bisa manual, saya bilang cukup kasih contoh laporan perhari ke saya dari qris dulu, dan disini dia sempat bingung "berarti saya harus kasih laporan tiap hari ke kamu?" saya bilang tidak, hasil screenshot itu hanya untuk pencocokan, nah terkait bagaimana ia memasukkan laporan dan untuk apa sebenarnya laporan itu dan bagaimana ia mengelola untuk dimasukan atau by metode apa saya belum bilang

Usulan kecil di gate: refund QRIS "Boleh dihapus (Recommended)", pengingat cadangan "Tambahkan (Recommended)".

## 2026-11-30: Batas rilis (pesan Ferdi, verbatim)

lanjutkan pekerjaan, janga mengulang pekerjaan yang sudah, dan juga sedikit tambahan dari saya, jangkar bisa di anggap rilis ketika tahap revamp telah selesai, diluar selesainya BI, jika sampai revamp telah selesai tetapi saya belum memberi API key ataupun saya belum menyuruh untuk melanjutkan ke dashboard BI dan revamp telah selesao, kita boleh tetap merilisnya

Dibaca sebagai: rilis pertama berisi situs publik (F-01 sampai F-09) dan redesign panel (F-10 sampai F-24). BI (F-30 sampai F-52) tidak menahan rilis. Tahap 8 boleh berjalan untuk revamp saja selama Ferdi belum memberi API key atau belum meminta BI dilanjutkan.

## 2026-12-01: Koreksi perbaikan tahap 6 (pesan Ferdi, verbatim)

lanjut - di perbaikan sebelumnya saya meminta 10 point perbaikan, tetapi token tak terasa sudah habis 200k lebih disini, saya disini memulai sesi baru saat pekerjaan masih berjalan dan terpaksa saya hentikan karna ini sangat melenceng jauh dari apa yang saya maksud, entah sampai mana pekerjaan ini sudah dibuat sesi sebelumnya tapi saya hentikan karna kalau dibiarkan akan melenceng jauh dan akan sia sia, pertama disini ruang animasi cinematic yang dibangun agent malah seperti ruang beneran, padahal saya hanya meminta ruang yang lebih sederhana, yaitu seperti pertama akan tetapi lihat gambar mesin yang saya kirim, itu gelap akan terapi ruangnya seperti itu, ruang tersebut bermain di cahaya dan bayangan kedalaman, tidak ada dinding dan lain lain dan warnanya menyesuaikan dengan warna utama web ini, lalu kedua pov kamera pada 3d roaster harus di perbesar lagi karna diukuran desktop menurut saya itu terlalu jauh, pov kamera pertama bawah serong sisi kanan roaster, jangan membuat cinematic yang memisahkan komponent mesin roaster, cukup memainkan dikamera dan gerak saja, selanjutnya diukuran handphone saat saya check dan saat animasi berjalan, diarea bawah terdapat seperti batas warna yang bergetar saat di scroll, hilangkan batas itu (batas itu tempat munculnya text dan sepertinya sebagai penyambung ke section berikutnya) jangan sampai batas itu muncul, lalu kunci kecepatannya agar seberapa cepat orang scroll, jalannya animasi tetap sama, lalu dibagian mesin grinder entah ini sudah dikerjakan atau belum, saya meminta pov dan logo ditampilkan tapi ini ga ada, kerjakan juga sisa pekerjaan yang belum selesai jika memang belum di kerjakan

Ferdi juga menempelkan instruksi tambahan "Professional 3D modeling & rendering" untuk mesin sangrai di Blender. Intinya: lanjutkan model yang ada (jangan mulai ulang atau mendesain ulang mesin), hard-surface dengan bevel, weighted normals, dan detail mekanis yang wajar; material PBR terpisah (stainless sikat dan poles, logam hitam doff, logam cat, aluminium, karet, kaca, logam tahan panas); cahaya studio kunci, isi, dan tepi; kamera tiga perempat; Cycles di RTX 4050 lewat OptiX yang diverifikasi, denoise; satu pratinjau resolusi rendah lalu render final; simpan checkpoint .blend; laporkan render final, .blend, skrip, mesin dan perangkat render, resolusi dan sampel, serta keterbatasan.

Dibaca sebagai: "sisi kanan" mengikuti penamaan foto Ferdi sendiri (`right-*.jpeg` memperlihatkan sisi -X model: pengukur gas, kisi udara, panel kendali). "Gambar mesin yang gelap" adalah acuan suasana ruang (ruang kosong yang hanya cahaya dan bayangan), diterjemahkan ke warna situs arah A, bukan latar gelap.

## 2026-12-01: Pembuka beranda diganti cangkir kaca 2.5D (pesan Ferdi, verbatim)

Pesan 1:

ubahlah main objectnya menjadi 2.5d cangkir kopi transparant HD berlogo jangkar dan seolah kopi itu tertuang keluar ... tambahkan polish lainnya agar detail plus hd dan juga pastikan kamera dan 2.5D di hero interaktif dengan mouse

Pesan 2:

kurang lebih seperti ini, lalu animasi idle loop pada cairan kopinya

Pesan 3:

itu hanya contoh juga, susunannya hampir sama seperti "pure zero" yang cangkir kopi ditengah, tidak ada mesin
