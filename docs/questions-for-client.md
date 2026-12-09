# Pertanyaan untuk klien: Jangkar Coffee Industry, revamp dan Business Intelligence

**Cara menjawab:** setiap pertanyaan sudah punya **usulan jawaban**. Kalau setuju, centang "Setuju". Kalau tidak, centang "Diubah" dan tulis jawaban Anda. Pertanyaan **blocking** perlu dijawab sebelum tahap yang disebut; yang lain boleh menyusul.

Pertanyaan dikirim dalam tiga batch supaya tidak sekaligus. **Batch 1 dijawab Ferdi pada 2026-11-26** lewat dialog. Empat pertanyaannya hanya bisa dijawab owner dan masih terbuka setelah ditanyakan ulang di tahap 2 (Q-015, Q-039, Q-018, Q-030); Q-031 dijawab di tahap 2. Pertanyaan blocking domain discovery (Q-041 sampai Q-047) dijawab Ferdi di dialog pada hari yang sama, kecuali Q-047 yang menunggu owner. **Batch 2 dijawab Ferdi di tahap 3 (PRD, 2026-11-26)** lewat dialog, bersama enam pertanyaan baru dari checklist PRD (Q-057 sampai Q-062) dan dua pertanyaan batch 3 yang menentukan peran di PRD (Q-001, Q-002). Q-028 dan Q-029 ditanyakan di awal tahap 5, dan Q-035 sebelum fitur laba per produk. **Sesi bersama owner (2026-11-26, setelah gate tahap 3):** semua pertanyaan blocking yang masih terbuka ditanyakan lagi dengan owner hadir, ditambah Q-045 dan Q-048. Yang masih terbuka hanya Q-018: owner belum bisa mengirim contoh laporan. **Tahap 4 (system design, 2026-11-26):** Ferdi menjawab Q-019 dan Q-049 sampai Q-055 dengan usulan di dialog, dan tiga pertanyaan hosting baru (Q-065 sampai Q-067). Dua pertanyaan baru terbuka: Q-068 sebelum fitur laba per produk dan Q-069 sebelum rilis BI.

Hal yang sudah diketahui dari sistem yang berjalan tidak ditanyakan lagi (misalnya alamat, nomor WhatsApp, isi menu, tautan marketplace, dan peran owner dan staff).

## Ringkasan

| ID | Batch | Topik | Pertanyaan singkat | Blocking | Status |
| --- | --- | --- | --- | --- | --- |
| Q-007 | 1 | Kanal penjualan | Kanal mana yang aktif sekarang | ya, sebelum domain discovery | dijawab: delapan kanal, ditambah GoFood |
| Q-008 | 1 | Kanal penjualan | Aplikasi kasir di outlet | ya, sebelum domain discovery | dijawab: tidak ada |
| Q-009 | 1 | Kanal penjualan | Penjualan tunai masuk dashboard | ya, sebelum domain discovery | dijawab: tidak perlu |
| Q-010 | 1 | Kanal penjualan | Jumlah terjual per menu untuk outlet | ya, sebelum domain discovery | dijawab: usulan |
| Q-011 | 1 | Kanal penjualan | QRIS armada keliling terpisah | ya, sebelum domain discovery | dijawab, dikoreksi owner: beberapa QRIS di satu rekening |
| Q-015 | 1 | Akun dan legalitas | Bentuk usaha terdaftar | ya, sebelum pendaftaran API | dijawab: PT Perorangan |
| Q-039 | 1 | Akun dan legalitas | Rekening Giro Mandiri atas nama usaha | ya, sebelum pendaftaran API | dijawab: tabungan perorangan |
| Q-016 | 1 | Akun dan legalitas | Aplikasi untuk melihat transaksi QRIS | ya, sebelum pendaftaran API | dijawab: usulan |
| Q-017 | 1 | Akun dan legalitas | Aplikasi kasir untuk memindai voucher TikTok | ya, sebelum pendaftaran API | dijawab: usulan |
| Q-018 | 1 | Akun dan legalitas | Contoh laporan dari setiap kanal | ya, sebelum importer tiap kanal (tahap 7) | terbuka: owner belum bisa (2026-11-26) |
| Q-030 | 1 | Aturan perhitungan | Harga menu termasuk pajak restoran | ya, dibawa terbuka ke domain discovery | dijawab: belum memungut PBJT |
| Q-031 | 1 | Aturan perhitungan | Status Pengusaha Kena Pajak | ya, dibawa terbuka ke domain discovery | dijawab: tidak PKP (2026-11-26) |
| Q-032 | 1 | Aturan perhitungan | Kapan penjualan voucher dihitung | ya, sebelum domain discovery | assumed: usulan, berlaku semua kanal |
| Q-033 | 1 | Aturan perhitungan | Sampai laba yang mana | ya, sebelum domain discovery | dijawab, diubah 2026-11-26: berhenti di laba kontribusi, tanpa biaya tetap |
| Q-034 | 1 | Aturan perhitungan | Cara memasukkan modal per menu | ya, sebelum domain discovery | dijawab: usulan |
| Q-020 | 2 | Isi dan merek | Tagline "Caffein Supply and Micro Roastery" | ya, sebelum PRD | dijawab: usulan |
| Q-021 | 2 | Isi dan merek | Nama resmi dan alias | ya, sebelum PRD | dijawab: usulan |
| Q-022 | 2 | Isi dan merek | Klaim yang benar | ya, sebelum PRD | dijawab: diubah, halal ditahan |
| Q-023 | 2 | Isi dan merek | Jasa sangrai untuk pihak lain | ya, sebelum PRD | dijawab: usulan |
| Q-024 | 2 | Isi dan merek | Daftar origin dan produk kemasan | ya, sebelum PRD | dijawab: usulan |
| Q-025 | 2 | Isi dan merek | Peran Semendo | ya, sebelum PRD | dijawab: usulan |
| Q-026 | 2 | Isi dan merek | Nama dan alamat halaman Products | ya, sebelum PRD | dijawab: diubah, Produk |
| Q-027 | 2 | Isi dan merek | Tempat menu keliling dan lokasi outlet | ya, sebelum PRD | dijawab: usulan |
| Q-028 | 2 | Isi dan merek | Sumber foto mesin, biji, dan tempat | ya, sebelum design direction | dijawab, diubah: foto mesin sangrai dan grinder, daftar kopi berupa teks |
| Q-029 | 2 | Isi dan merek | Logo dan palet tetap | ya, sebelum design direction | dijawab: tetap |
| Q-035 | 2 | Data tertunda | Americano dan Americano / Long Black | ya, sebelum fitur profitabilitas | dijawab: satu produk |
| Q-001 | 3 | Pengguna dan akses | Siapa melihat angka keuangan | ya, sebelum system design | dijawab: usulan, hanya owner |
| Q-002 | 3 | Pengguna dan akses | Peran tambahan | ya, sebelum system design | dijawab: usulan |
| Q-003 | 3 | Identitas dan data | Penghapusan data keuangan | ya, sebelum system design | dijawab: isian owner dan batch boleh dihapus |
| Q-004 | 3 | Identitas dan data | Laporan per lokasi atau per kanal | ya, sebelum system design | dijawab: pisah outlet dan keliling bila datanya ada |
| Q-005 | 3 | Operasional dan hosting | Seberapa sering data diperbarui | ya, sebelum system design | dijawab: sekali sehari 04.00 WIB |
| Q-006 | 3 | Operasional dan hosting | Biaya cadangan basis data | ya, sebelum system design | dijawab: tanpa biaya tambahan |
| Q-013 | 3 | Operasional dan hosting | Jumlah transaksi per bulan | ya, sebelum system design | dijawab: 1.000 sampai 5.000 per bulan |
| Q-014 | 3 | Operasional dan hosting | Riwayat data yang dimasukkan | ya, sebelum system design | dijawab: mulai dari sekarang |
| Q-038 | 3 | Tampilan | Letak halaman Bisnis di panel | ya, sebelum system design | dijawab: pengalih Kelola situs / Bisnis |
| Q-019 | 3 | Akun dan legalitas | Anggaran layanan penarik data | tidak | dijawab: tidak ada di rilis pertama |
| Q-012 | 1 | Kanal penjualan | Harga per kanal berbeda | tidak | dijawab: usulan |
| Q-036 | 2 | Data tertunda | Tahun di timeline | tidak | dijawab: usulan |
| Q-037 | 2 | Isi dan merek | Profil Google Business | tidak | terbuka |
| Q-040 | 2 | Akun dan legalitas | Kategori usaha (MCC) di QRIS | tidak | terbuka |
| Q-041 | 2 | Aturan BI | Kapan penjualan dicatat di setiap kanal | ya, sebelum PRD | dijawab: usulan |
| Q-042 | 2 | Aturan BI | Rumus dari penjualan kotor sampai laba | ya, sebelum PRD | dijawab: usulan |
| Q-043 | 2 | Aturan BI | Modal untuk penjualan QRIS yang tanpa rincian menu | ya, sebelum PRD | dijawab: usulan, angka diisi owner di panel |
| Q-044 | 2 | Aturan BI | Bentuk potongan yang diatur owner | ya, sebelum PRD | dijawab: usulan, tiga jenis potongan |
| Q-045 | 2 | Aturan BI | Pajak yang dibayar Jangkar di luar aplikasi | tidak | dijawab: tidak ada atau belum tahu |
| Q-046 | 3 | Aturan BI | Penutupan bulan dan perubahan periode lalu | ya, sebelum system design | dijawab: usulan |
| Q-047 | 3 | Aturan BI | Pengemudi membayar pesanan dengan QRIS Jangkar | ya, sebelum system design | dijawab: tidak pernah |
| Q-048 | 3 | Aturan BI | Refund pembayaran QRIS | tidak | dijawab: usulan |
| Q-049 | 3 | Aturan BI | Iklan dan potongan yang bukan per pesanan | tidak | dijawab: usulan |
| Q-050 | 3 | Aturan BI | Arti status kualitas data | tidak | dijawab: usulan |
| Q-051 | 3 | Aturan BI | Pembulatan, selisih kecil, dan peringatan salah ketik | tidak | dijawab: usulan |
| Q-052 | 3 | Aturan BI | Kapan dana dianggap terlambat cair | tidak | dijawab: usulan |
| Q-053 | 3 | Aturan BI | Batas "satu bulan terakhir" dan periode lain | tidak | dijawab: usulan |
| Q-054 | 3 | Aturan BI | Modal varian, tambahan, dan kemasan pesan antar | tidak | dijawab: usulan |
| Q-055 | 3 | Aturan BI | Perubahan keuangan yang dicatat di jejak audit | tidak | dijawab: usulan |
| Q-056 | 3 | Aturan BI | Mengisi biaya tetap setiap bulan | tidak | gugur: biaya tetap dikeluarkan (Q-033 diubah) |
| Q-057 | 2 | Fitur pendukung | Lupa kata sandi | ya, sebelum PRD | dijawab: usulan |
| Q-058 | 2 | Fitur pendukung | Bentuk ekspor laporan | ya, sebelum PRD | dijawab: usulan, CSV |
| Q-059 | 2 | Fitur pendukung | Pemberitahuan untuk owner | ya, sebelum PRD | dijawab: usulan, di panel saja |
| Q-060 | 2 | Fitur BI | Pemilahan analisis pendapatan | ya, sebelum PRD | dijawab: usulan |
| Q-061 | 2 | Fitur BI | Target margin | ya, sebelum PRD | dijawab: usulan |
| Q-062 | 2 | Isi dan merek | Halaman sendiri per produk roastery | ya, sebelum PRD | dijawab: usulan |
| Q-063 | 2 | Fitur pendukung | Perangkat utama owner | tidak | terbuka |
| Q-064 | 2 | Isi dan merek | Tanya jawab faktual di halaman Kontak | tidak | dijawab: usulan, lima pasangan |
| Q-065 | 4 | Operasional dan hosting | Paket Vercel yang menjadi batas rancangan | ya, sebelum system design | dijawab: muat di Hobby |
| Q-066 | 4 | Operasional dan hosting | Paket Supabase | ya, sebelum system design | dijawab: Free |
| Q-067 | 4 | Operasional dan hosting | Cara cadangan tanpa biaya | ya, sebelum system design | dijawab: ekspor manual mingguan |
| Q-068 | 4 | Aturan BI | Pembagian potongan pesanan ke produk | ya, sebelum fitur laba per produk (F-36) | terbuka |
| Q-069 | 4 | Operasional dan hosting | Syarat non-komersial paket Hobby Vercel | ya, sebelum rilis BI (tahap 8) | dijawab: tetap Hobby, risiko diterima (ADR-0011) |
| Q-070 | 7 | Rilis situs | Kapan beranda baru boleh tayang | ya, sebelum build F-01 | dijawab: usulan |
| Q-071 | 7 | Data | Migrasi isi beranda ke basis data produksi | ya, sebelum T1 F-01 | dijawab: usulan |
| Q-072 | 7 | Data | Seksi isi lama `hero` dan `chain` | ya, sebelum rilis situs | selesai: dihapus 2026-12-09 |
| Q-073 | 7 | Isi dan merek | Fakta mesin dan grinder yang dibaca dari foto | tidak | terbuka |
| Q-074 | 7 | Isi dan merek | Empat asal biji yang belum ada di katalog | tidak untuk build F-02; ya, sebelum rilis situs | dijawab: usulan, owner mengisi |
| Q-075 | 7 | Data | Harga kopi kemasan yang kosong di katalog | tidak untuk build F-02; ya, sebelum rilis situs | dijawab: usulan, owner mengisi |
| Q-076 | 7 | Data | Seksi isi lama `roastery` dan `origin` | ya, sebelum rilis situs | selesai: dihapus 2026-12-09 |
| Q-077 | 7 | Data | Seksi isi lama `menu` dan `keliling` | ya, sebelum rilis situs | selesai: dihapus 2026-12-09 |
| Q-078 | 7 | Isi dan merek | Tahun tonggak yang sudah diisi owner di panel | ya, sebelum build T7 F-05 | dijawab: usulan, urut tahun |
| Q-079 | 7 | Isi dan merek | Klaim "pelopor" di teks tonggak armada | ya, sebelum rilis situs | dijawab: usulan, tampil apa adanya |
| Q-080 | 7 | Data | Seksi isi lama `about` | ya, sebelum rilis situs | selesai: dihapus 2026-12-09 |
| Q-081 | 7 | Data | Jam buka HQ berbeda di bahasa Indonesia dan Inggris | ya, sebelum rilis situs | dijawab: tayang apa adanya, owner membetulkan sebelum rilis |
| Q-082 | 7 | Data | Seksi isi lama `contact` dan `outlet` | ya, sebelum rilis situs | selesai: dihapus 2026-12-09 |
| Q-083 | 7 | Data | Cara menguji tampilan dan tindakan staff di panel | ya, sebelum build gelombang e panel (T24) | dijawab: usulan, respons tiruan |
| Q-084 | 7 | Data | Tabel `page_seo` dari desain sistem | ya, sebelum T2 F-07/F-08 | dijawab: usulan, tidak dibangun |
| Q-085 | 7 | Isi dan merek | Host kanonik situs (`www` atau tanpa) | ya, sebelum rilis situs | dijawab: usulan, www |

Jumlah blocking per batch: batch 1 berisi 15 (14 dijawab; Q-018 terbuka karena owner belum bisa mengirim contoh laporan), batch 2 berisi 21 (semua dijawab), batch 3 berisi 11 (semua dijawab). Q-041 sampai Q-056 ditambahkan di tahap 2 (2026-11-26) dan aturan yang menautnya ada di `docs/domain/rules.md`. Jawaban tahap 2 diberikan Ferdi di dialog pada hari yang sama. Q-057 sampai Q-064 ditambahkan di tahap 3 (2026-11-26).

## Topik: Kanal penjualan dan sumber data

### Q-007: Kanal yang aktif

- **Tahap:** Kickoff
- **Kelas:** scope
- **Blocking:** ya, sebelum domain discovery (batch 1)
- **Pertanyaan:** Kanal penjualan mana yang aktif sekarang?
- **Kenapa ditanyakan:** Setiap kanal punya sumber data dan aturan biaya sendiri. Kanal yang tidak aktif keluar dari rilis pertama dashboard.
- **Usulan jawaban:** Tujuh kanal aktif: outlet HQ Sako (bayar QRIS Mandiri dan tunai), armada Jangkar Keliling, GrabFood, ShopeeFood, Shopee, Tokopedia (TikTok Shop), dan voucher TikTok GO. Tidak ada GoFood dan tidak ada mesin EDC kartu. Ini gabungan daftar di brief dan isi situs sekarang.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [x] Diubah: "ya, tambahkan gofood" (Ferdi, 2026-11-26). Delapan kanal aktif: outlet HQ Sako, armada Jangkar Keliling, GrabFood, GoFood, ShopeeFood, Shopee, Tokopedia (TikTok Shop), dan voucher TikTok GO. Tidak ada mesin EDC kartu.
- **Status:** dijawab. GoFood belum diriset di `docs/discovery/api-feasibility.md` dan masuk tahap 2.

### Q-008: Aplikasi kasir di outlet

- **Tahap:** Kickoff
- **Kelas:** scope
- **Blocking:** ya, sebelum domain discovery (batch 1)
- **Pertanyaan:** Apakah kasir outlet memakai aplikasi kasir (misalnya Moka, Majoo, Pawoon, ESB, Olsera, atau buatan sendiri)? Kalau ya, apa namanya?
- **Kenapa ditanyakan:** QRIS hanya mencatat nominal bayar, tidak mencatat menu apa yang dibeli. Rincian menu terjual di outlet hanya ada di aplikasi kasir. Kalau pesanan GrabFood juga diketik ulang di aplikasi kasir, dashboard harus mencegah pesanan itu terhitung dua kali.
- **Usulan jawaban:** Tidak ada usulan: ini fakta operasional yang hanya diketahui pemilik.
- **Jawaban klien:**
  - [x] Tidak memakai aplikasi kasir (Ferdi, 2026-11-26)
  - [ ] Memakai: _(tulis nama aplikasinya)_
- **Status:** dijawab. Tidak ada risiko pesanan GrabFood atau GoFood terhitung dua kali lewat aplikasi kasir.

### Q-009: Penjualan tunai

- **Tahap:** Kickoff
- **Kelas:** scope
- **Blocking:** ya, sebelum domain discovery (batch 1)
- **Pertanyaan:** Apakah penjualan tunai di outlet dan armada keliling perlu masuk dashboard?
- **Bergantung pada:** Q-007, Q-008
- **Kenapa ditanyakan:** Tunai tidak tercatat di platform mana pun. Tanpa itu, total pendapatan di dashboard selalu lebih kecil dari kenyataan.
- **Pilihan lain:** Tidak perlu, dashboard hanya kanal digital.
- **Usulan jawaban:** Perlu, lewat satu rekap per hari per kanal (outlet dan keliling) yang diisi owner di panel: total uang tunai hari itu. Angka ini ditandai "input manual". Kalau ada aplikasi kasir, rekapnya diambil dari laporan aplikasi itu.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [x] Diubah: tidak perlu, dashboard hanya kanal digital (Ferdi, 2026-11-26)
- **Status:** dijawab
- **Akibat:** pendapatan outlet dan keliling di dashboard hanya pembayaran QRIS. Setiap total yang memuat kedua kanal itu harus menyatakan "tanpa tunai", supaya angka yang lebih kecil dari kenyataan tidak terbaca sebagai pendapatan penuh.

### Q-010: Jumlah terjual per menu untuk penjualan outlet

- **Tahap:** Kickoff
- **Kelas:** scope
- **Blocking:** ya, sebelum domain discovery (batch 1)
- **Pertanyaan:** Untuk penjualan di outlet dan armada, bisakah Anda menyediakan jumlah terjual per menu setiap hari?
- **Bergantung pada:** Q-008
- **Kenapa ditanyakan:** Laba per gelas dan menu terlaris butuh jumlah terjual per menu. Kanal online sudah membawa rincian ini; outlet tidak.
- **Pilihan lain:** Staff mengisi jumlah terjual per menu di akhir hari (menambah pekerjaan harian). Diambil dari laporan aplikasi kasir bila ada.
- **Usulan jawaban:** ⚠ Mengurangi scope: laba per menu dan menu terlaris dihitung hanya untuk kanal yang membawa rincian item (GrabFood, ShopeeFood, Shopee, Tokopedia, voucher TikTok GO, dan aplikasi kasir bila ada). Penjualan outlet tanpa aplikasi kasir tampil sebagai total nominal per hari saja.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26). GoFood ikut daftar kanal berincian. Outlet dan keliling tampil sebagai total nominal QRIS per hari.
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-011: QRIS armada keliling

- **Tahap:** Kickoff
- **Kelas:** scope
- **Blocking:** ya, sebelum domain discovery (batch 1)
- **Pertanyaan:** Apakah armada keliling memakai QRIS yang berbeda dari QRIS di outlet?
- **Kenapa ditanyakan:** Kalau satu QRIS dipakai bersama, pendapatan keliling tidak bisa dipisah dari pendapatan outlet tanpa catatan tambahan.
- **Usulan jawaban:** Tidak ada usulan: ini fakta operasional.
- **Jawaban klien:**
  - [ ] Ya, setiap armada punya QRIS sendiri
  - [x] Tidak, memakai QRIS yang sama dengan outlet (Ferdi, 2026-11-26)
  - [ ] Lainnya: _(tulis jawaban)_
- **Status:** dijawab, lalu dikoreksi owner di Q-004 (2026-11-26)
- **Koreksi owner:** "konfikrmasi owner 1 akun induk rekening dibagi/dipecah menjadi beberapa qris rupanya (termasuk di toko) qris statisnya". Armada tidak memakai QRIS yang sama dengan toko; semua QRIS masuk ke satu rekening induk. Akibatnya di R-002.
- **Bukti:** stiker QRIS kasir (dibaca 2026-11-26): satu QRIS statis Mandiri atas nama merchant "Kopi Jangkar Keliling", label terminal A01. Akibatnya pada pemisahan laporan dicatat di Q-004.

### Q-012: Harga menu per kanal

- **Tahap:** Kickoff
- **Kelas:** domain
- **Blocking:** tidak
- **Pertanyaan:** Apakah harga menu di GrabFood dan ShopeeFood berbeda dari harga di outlet?
- **Kenapa ditanyakan:** Bila data pesanan platform tidak memuat harga, dashboard butuh harga cadangan per kanal.
- **Usulan jawaban:** Berbeda, dan harga per kanal dibaca dari data pesanan platform. Owner tidak perlu mengisinya manual kecuali ada kanal yang datanya tidak memuat harga.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26), berlaku juga untuk GoFood
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

## Topik: Akun platform dan legalitas

### Q-015: Bentuk usaha

- **Tahap:** Kickoff
- **Kelas:** scope
- **Blocking:** ya, sebelum pendaftaran API (batch 1)
- **Pertanyaan:** Jangkar Coffee Industry terdaftar sebagai apa?
- **Kenapa ditanyakan:** Mandiri API hanya untuk nasabah berbadan hukum. Grab dan TikTok memeriksa data bisnis sebelum memberi akses.
- **Usulan jawaban:** Tidak ada usulan: ini fakta legal.
- **Jawaban klien:**
  - [ ] PT
  - [ ] CV
  - [ ] Usaha perorangan
  - [x] Lainnya: "PT Perseorangan" (owner, 2026-11-26, di dialog bersama Ferdi), yaitu PT Perorangan, badan hukum untuk usaha mikro dan kecil
- **Status:** dijawab. Sebelumnya Ferdi belum tahu (2026-11-26), ditanyakan ke owner. Ditanyakan ulang di tahap 2 (2026-11-26): "belum ada".
- **Catatan:** QRIS kasir mencatat kriteria merchant UKE (usaha kecil). Itu klasifikasi ukuran usaha di QRIS, bukan bentuk badan hukum, jadi tidak menjawab pertanyaan ini.

### Q-039: Rekening Giro Mandiri

- **Tahap:** Kickoff
- **Kelas:** scope
- **Blocking:** ya, sebelum pendaftaran API (batch 1)
- **Pertanyaan:** Apakah dana QRIS masuk ke rekening Giro Mandiri atas nama usaha?
- **Bergantung pada:** Q-015
- **Kenapa ditanyakan:** Halaman resmi Mandiri API mensyaratkan Giro aktif di segmen usaha. Tanpa itu, data QRIS hanya bisa diambil dari laporan Livin' Merchant.
- **Usulan jawaban:** Tidak ada usulan: ini fakta rekening.
- **Jawaban klien:**
  - [ ] Ya, Giro atas nama usaha
  - [x] Tidak, tabungan perorangan (owner, 2026-11-26, di dialog bersama Ferdi)
  - [ ] Lainnya: _(tulis jawaban)_
- **Status:** dijawab. Mandiri API tidak bisa dipakai karena mensyaratkan Giro atas nama usaha, jadi data QRIS lewat laporan Livin' Merchant. Karena bentuk usahanya PT Perorangan (Q-015), Giro atas nama PT bisa dibuka kelak bila jalur API ingin dicoba. Ditanyakan ulang di tahap 2 (2026-11-26): "belum ada".
- **Yang sudah terbukti (stiker QRIS kasir, dibaca 2026-11-26):** penerbit Bank Mandiri, QRIS statis, nama merchant "Kopi Jangkar Keliling", kriteria UKE, MCC 2741, label terminal A01. Jenis rekening penampung tidak tercantum di payload QRIS, jadi pertanyaan ini tetap untuk owner. Foto dihapus dari repo atas permintaan Ferdi setelah dibaca.

### Q-016: Aplikasi untuk melihat transaksi QRIS

- **Tahap:** Kickoff
- **Kelas:** scope
- **Blocking:** ya, sebelum pendaftaran API (batch 1)
- **Pertanyaan:** Lewat aplikasi apa Anda melihat transaksi QRIS Mandiri sekarang?
- **Kenapa ditanyakan:** Menentukan dari mana laporan QRIS diambil dan pertanyaan apa yang diajukan ke Mandiri.
- **Usulan jawaban:** Livin' Merchant, dengan QRIS statis yang dicetak di meja kasir.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26). QRIS statis terkonfirmasi dari stiker kasir.
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-017: Aplikasi untuk memindai voucher TikTok

- **Tahap:** Kickoff
- **Kelas:** scope
- **Blocking:** ya, sebelum pendaftaran API (batch 1)
- **Pertanyaan:** Saat pelanggan menunjukkan QR voucher TikTok, kasir memindainya dengan aplikasi apa?
- **Kenapa ditanyakan:** Dokumen resmi TikTok GO untuk merchant Indonesia menyebut kasir memakai aplikasi Tokopedia dengan akun kasir. Aplikasi itu yang menentukan dari mana laporan voucher bisa diambil.
- **Usulan jawaban:** Aplikasi Tokopedia dengan akun kasir, dan owner punya akses ke Merchant Portal TikTok GO.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-018: Contoh laporan dari setiap kanal

- **Tahap:** Kickoff
- **Kelas:** domain
- **Blocking:** ya, sebelum domain discovery (batch 1)
- **Pertanyaan:** Bisakah Anda mengunduh satu laporan transaksi atau pencairan bulan lalu dari setiap kanal dan mengirimkannya ke developer?
- **Kenapa ditanyakan:** Lebih dari separuh data keuangan di laporan kelayakan masih "belum terverifikasi". Isi laporan asli menentukan rumus, pengurai impor, dan apa yang bisa ditampilkan dashboard.
- **Usulan jawaban:** Ya. Satu berkas per kanal untuk Oktober 2026: Livin' Merchant (riwayat transaksi dan laporan pencairan), GrabMerchant, GoBiz (GoFood, ditambahkan 2026-11-26), Shopee Partner (ShopeeFood), Seller Centre Shopee (laporan penghasilan), Seller Center Tokopedia (laporan keuangan), dan Merchant Portal TikTok GO. Dikirim lewat kanal pribadi, tidak lewat grup. Untuk kanal yang tidak punya tombol unduh, cukup tangkapan layar halaman laporannya.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** terbuka, ditanyakan ke owner. Dibawa ke tahap 2 (keputusan gate 2026-11-26): aturan yang bergantung pada isi laporan ditulis sebagai draf sampai laporannya tiba. Ditanyakan ulang di tahap 2 (2026-11-26): "belum ada". **Diubah di gate tahap 3 (2026-11-26):** Ferdi menetapkan dokumentasi resmi API sebagai acuan, jadi aturan per kanal R-069 sampai R-075 tidak lagi menunggu laporan ini. Contoh berkas tetap dibutuhkan untuk importer: satu contoh per kanal yang datanya masuk lewat impor (QRIS, ShopeeFood, voucher TikTok GO, pencairan GrabFood dan GoFood, dan kanal lain yang belum mendapat akses API), sebelum importer kanal itu dibangun di tahap 7. **Ditanyakan lagi bersama owner (2026-11-26):** "Belum bisa". Akibatnya, kanal tanpa akses API, termasuk QRIS (Q-039), belum punya jalur data sampai contoh berkasnya tiba. **Setelah gate tahap 4 (2026-11-26):** Ferdi menyampaikan ke owner bahwa QRIS dan ShopeeFood tidak bisa otomatis lewat API tapi tetap bisa lewat laporan, dan meminta contoh laporan harian QRIS lebih dulu. Owner sempat mengira harus mengirim laporan setiap hari; Ferdi menjelaskan bahwa contoh itu hanya untuk pencocokan. Yang paling berguna untuk importer adalah **berkas unduhan aslinya** (Excel, CSV, atau PDF dari Livin' Merchant, atau laporan pencairan yang dikirim lewat surel), bukan hanya tangkapan layar.

### Q-019: Anggaran layanan penarik data

- **Tahap:** System design
- **Kelas:** scope
- **Blocking:** tidak (batch 3)
- **Pertanyaan:** Apakah ada anggaran bulanan untuk layanan pihak ketiga yang menarik data otomatis, misalnya agregator pesanan makanan atau paket API bank?
- **Kenapa ditanyakan:** ShopeeFood dan GrabFood belum punya jalur API langsung untuk merchant tanpa aplikasi kasir. Agregator bisa menutupnya, dengan biaya per outlet dan satu pihak lagi yang memegang data penjualan.
- **Usulan jawaban:** Tidak ada di rilis pertama. Kanal tanpa API resmi masuk lewat impor laporan, dan anggaran dibahas lagi setelah tiga bulan dashboard dipakai.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26, dialog tahap 4)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab. Kanal tanpa API resmi masuk lewat impor laporan; tidak ada agregator di rilis pertama

### Q-040: Kategori usaha (MCC) di QRIS

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** tidak (batch 2)
- **Pertanyaan:** QRIS di kasir mencatat kategori usaha (MCC) 2741, yaitu kategori penerbitan dan percetakan, bukan makanan dan minuman. Apakah owner bersedia meminta Mandiri memperbaikinya?
- **Kenapa ditanyakan:** Ditemukan saat membaca stiker QRIS pada 2026-11-26. Kategori yang tidak sesuai membuat klasifikasi merchant di bank keliru. Apakah kategori ini memengaruhi tarif potongan QRIS (MDR) belum terverifikasi dan dicek di tahap 2.
- **Usulan jawaban:** Ya. Owner meminta koreksi ke kategori restoran atau kedai minuman saat menghubungi Mandiri untuk Q-039. Dashboard tidak menunggu koreksi ini.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** terbuka

## Topik: Aturan perhitungan

### Q-030: Pajak restoran dalam harga menu

- **Tahap:** Kickoff
- **Kelas:** domain
- **Blocking:** ya, sebelum domain discovery (batch 1)
- **Pertanyaan:** Apakah harga menu di outlet sudah termasuk pajak restoran (PBJT, dulu disebut PB1)?
- **Kenapa ditanyakan:** Menentukan apakah pajak dipisah dari penjualan atau tidak ada sama sekali. Pajak yang dipungut dari pembeli bukan biaya Jangkar dan tidak boleh mengurangi laba.
- **Usulan jawaban:** Tidak ada usulan: ini fakta pajak. Kalau ragu, tanyakan ke konsultan pajak Jangkar.
- **Jawaban klien:**
  - [ ] Sudah termasuk dalam harga
  - [ ] Belum termasuk, ditambahkan saat bayar
  - [x] Jangkar belum memungut pajak restoran (owner, 2026-11-26, di dialog bersama Ferdi)
  - [ ] Lainnya: _(tulis jawaban)_
- **Status:** dijawab. Cabang C dari R-035: tidak ada komponen PBJT. Bila kelak mulai memungut, owner menyimpan versi baru bertanggal berlaku (R-077). Riwayat: Dibawa ke tahap 2: aturan pajak restoran ditulis dengan cabang untuk setiap pilihan sampai owner menjawab (R-035). Ditanyakan ulang di tahap 2 (2026-11-26): "Belum tahu, tanya owner".
- **Yang sudah diketahui:** Perda Kota Palembang 4/2023 Pasal 24 ayat (1) menetapkan tarif PBJT makanan dan minuman 10 persen, berlaku 1 Januari 2024. Batas omzet bebas pajak di Perda itu belum terbaca.
- **Kebutuhan baru yang muncul bersama jawaban ini (Ferdi, 2026-11-26):** owner bisa mengatur potongan sendiri, termasuk modal per cup, pajak di luar aplikasi, dan potongan yang tidak dikirim lengkap oleh data platform, sebagai cadangan. Kata-kata aslinya ada di `input.md` bagian 2026-11-26. Aturannya dirumuskan di tahap 2.

### Q-031: Pengusaha Kena Pajak

- **Tahap:** Kickoff
- **Kelas:** domain
- **Blocking:** ya, sebelum domain discovery (batch 1)
- **Pertanyaan:** Apakah Jangkar terdaftar sebagai Pengusaha Kena Pajak yang memungut PPN?
- **Kenapa ditanyakan:** Penjualan produk kemasan di marketplace dan PPN atas biaya platform diperlakukan berbeda tergantung status ini.
- **Usulan jawaban:** Tidak ada usulan: ini fakta pajak.
- **Jawaban klien:**
  - [ ] Ya
  - [x] Tidak (Ferdi, 2026-11-26, tahap 2)
  - [ ] Tidak tahu, akan ditanyakan ke konsultan pajak
- **Status:** dijawab. Cabang bukan PKP dipakai (R-036): tidak ada PPN atas penjualan, dan PPN yang ditagih platform atas biayanya ikut menjadi potongan platform. Bila status ini berubah, ia dicatat dengan tanggal berlaku.

### Q-032: Kapan penjualan voucher dihitung

- **Tahap:** Kickoff
- **Kelas:** domain
- **Blocking:** ya, sebelum domain discovery (batch 1)
- **Pertanyaan:** Untuk voucher TikTok GO, kapan penjualan dihitung: saat voucher dibeli pelanggan, atau saat voucher dipakai di outlet?
- **Kenapa ditanyakan:** Brief melarang satu voucher terhitung dua kali. Satu peristiwa harus dipilih sebagai penjualan, yang lain hanya status.
- **Pilihan lain:** Saat dipakai di outlet (voucher yang belum dipakai belum dianggap penjualan).
- **Usulan jawaban:** Saat dibeli. Pemakaian di outlet hanya mengubah status voucher. Voucher yang belum dipakai tampil sebagai "voucher beredar", dan voucher yang direfund atau kedaluwarsa mengurangi penjualan pada tanggal kejadiannya. Aturan ini dicocokkan lagi dengan kapan TikTok mencairkan dananya.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** assumed. Ferdi ikut usulan dan memintanya berlaku untuk semua kanal: "saya ikut yang mana saja termasuk ke API API lainnya" (2026-11-26). Dicatat sebagai ADR di tahap system design.
- **Diperluas oleh Ferdi:** refund, cancel, dan kondisi sejenis di berbagai kanal adalah tantangan yang belum disebut di brief. Prinsip yang dibawa ke tahap 2 untuk semua kanal: penjualan dicatat sekali pada satu peristiwa, dan setiap pembatalan, refund, atau kedaluwarsa dicatat sebagai baris pembalik pada tanggal kejadiannya, tidak pernah dengan mengubah baris penjualan aslinya. Peristiwa mana yang dipakai per kanal ditetapkan di domain discovery.

### Q-033: Sampai laba yang mana

- **Tahap:** Kickoff
- **Kelas:** domain
- **Blocking:** ya, sebelum domain discovery (batch 1)
- **Pertanyaan:** Sampai laba yang mana dashboard perlu menghitung?
- **Kenapa ditanyakan:** Laba per gelas cukup dengan modal bahan dan potongan platform. Laba usaha sebenarnya butuh biaya tetap seperti sewa dan gaji, yang tidak dicatat sistem mana pun.
- **Pilihan lain:** Berhenti di laba kontribusi (penjualan bersih dikurangi potongan platform dan modal bahan), tanpa biaya tetap.
- **Usulan jawaban:** Sampai laba operasional bulanan. Owner mengisi biaya tetap bulanan (sewa, gaji, listrik, gas, air, internet) sebagai satu daftar per bulan. Laporan harian berhenti di laba kontribusi, karena biaya tetap tidak dibagi per gelas.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan (Ferdi, 2026-11-26). Dicabut di tahap 2, lihat baris berikut.
  - [x] Diubah: "untuk potongan juga selain diluar operasional platform seperti listrik, sewa dan lain lain tidak usah dihitung dan buang, jadi apps ini secara garis besar mencatatu uang masuk dan menjumlahkan pendapatan setelah di potong dari modal percup, pajak platform dan potongan platform lain" (Ferdi, 2026-11-26, tahap 2). Kata-kata lengkapnya di `input.md`.
- **Status:** dijawab, diubah. BI berhenti di laba kontribusi. Tidak ada biaya tetap bulanan dan tidak ada laba operasional, sama dengan "Pilihan lain" di atas. ⚠ Mengurangi scope, atas keputusan Ferdi sendiri.

### Q-034: Modal per menu

- **Tahap:** Kickoff
- **Kelas:** domain
- **Blocking:** ya, sebelum domain discovery (batch 1)
- **Pertanyaan:** Bagaimana modal bahan baku dan kemasan per menu akan dimasukkan?
- **Kenapa ditanyakan:** Tidak ada platform yang tahu modal Jangkar. Tanpa modal, laba menu tidak bisa dihitung.
- **Pilihan lain:** Developer membantu menyusun resep dan modal per bahan, lalu modal per menu dihitung dari resep (lebih teliti, butuh daftar harga bahan).
- **Usulan jawaban:** Owner mengisi modal per menu (bahan baku dan kemasan, dalam rupiah) di halaman Harga dan modal. Kalau sudah ada di spreadsheet, berkas itu dikirim untuk diimpor sekali. Sebelum terisi, laba menu itu tampil "belum tersedia", bukan nol.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26). Modal per menu berlaku mulai tanggal tertentu, supaya laporan periode lalu tetap memakai modal saat itu.
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

## Topik: Aturan BI dari domain discovery

Ditambahkan di tahap 2 (2026-11-26). Setiap pertanyaan menaut aturan di `docs/domain/rules.md`. Pertanyaan blocking ada di depan.

### Q-041: Kapan penjualan dicatat di setiap kanal

- **Tahap:** Domain discovery
- **Kelas:** domain
- **Blocking:** ya, sebelum PRD (batch 2)
- **Bergantung pada:** Q-032
- **Pertanyaan:** Penjualan dicatat pada peristiwa apa di setiap kanal?
- **Kenapa ditanyakan:** Q-032 memilih "saat dibeli" untuk voucher dan Anda memintanya berlaku di semua kanal. Untuk pesan antar dan marketplace ada dua peristiwa yang sama-sama masuk akal, dan pilihannya menentukan di hari dan bulan mana sebuah penjualan muncul. Aturan: R-016, R-027.
- **Pilihan lain:** Pesan antar (GrabFood, GoFood, ShopeeFood) dan marketplace (Shopee, Tokopedia) dicatat saat pesanan selesai; QRIS dan voucher tetap saat dibayar. Lebih sedikit pasangan jual lalu batal, tapi penjualan marketplace baru muncul beberapa hari setelah dibayar.
- **Usulan jawaban:** Saat pembeli membayar, di semua kanal. Pembatalan dan refund sesudahnya menjadi baris pembalik pada tanggal kejadiannya. Laporan uang diterima memakai tanggal pencairan, jadi penjualan Oktober yang baru cair di November tetap terbaca dua-duanya.
- **Contoh:** pesanan GoFood dibuat 31 Oktober 23.50 dan selesai 1 November 00.20. Usulan: penjualan Oktober. Pilihan lain: penjualan November.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-042: Rumus dari penjualan kotor sampai laba

- **Tahap:** Domain discovery
- **Kelas:** domain
- **Blocking:** ya, sebelum PRD (batch 2)
- **Bergantung pada:** Q-033
- **Pertanyaan:** Apakah susunan rumus di bawah ini benar untuk Jangkar?
- **Kenapa ditanyakan:** Brief meminta rumus setiap angka ditulis eksplisit dan tidak mencampur omzet, uang diterima, dan laba. Aturan: R-033 sampai R-039, R-053, R-054, R-058.
- **Usulan jawaban:**
  1. Penjualan kotor = harga item menurut kanal × jumlah, sebelum diskon. Untuk QRIS: nominal bayar.
  2. Penjualan bersih = penjualan kotor − diskon yang ditanggung Jangkar − pajak yang dipungut dari pembeli (PBJT, dan PPN bila PKP). Diskon yang ditanggung platform tidak mengurangi.
  3. Potongan platform = komisi + biaya layanan + biaya pembayaran + komisi affiliate + ongkir yang ditanggung Jangkar + biaya lain per pesanan.
  4. Settlement perkiraan = penjualan kotor − diskon Jangkar − potongan platform − pajak yang dipotong platform. PBJT tidak dikurangkan karena platform membayarkannya ke Jangkar untuk disetor.
  5. Laba kotor = penjualan bersih − modal.
  6. Laba kontribusi = penjualan bersih − potongan platform − potongan owner − modal. Laporan harian berhenti di sini (Q-033).
  7. Laba operasional = laba kontribusi sebulan − biaya tetap sebulan (Q-033).
  8. Margin = laba yang disebut namanya ÷ penjualan bersih. Nilai rata-rata pesanan = penjualan bersih ÷ pesanan yang tidak batal penuh.
- **Contoh:** GrabFood 2 Kopi Susu Rp25.000, promo toko Rp5.000, promo Grab Rp3.000, komisi Rp9.000, PBJT termasuk harga, modal Rp9.000 per gelas, kemasan antar Rp1.000. Penjualan kotor Rp50.000, PBJT Rp4.091, penjualan bersih Rp40.909, settlement perkiraan Rp36.000, laba kotor Rp22.909, laba kontribusi Rp12.909, margin kontribusi 31,6 persen.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26), termasuk pajak pembeli dikeluarkan dari penjualan bersih, bukan diperlakukan sebagai potongan
  - [ ] Diubah: _(tulis nomor yang diubah dan jawabannya)_
- **Status:** dijawab. Nomor 7 (laba operasional) gugur karena Q-033 diubah.

### Q-043: Modal untuk penjualan QRIS

- **Tahap:** Domain discovery
- **Kelas:** domain
- **Blocking:** ya, sebelum PRD (batch 2)
- **Bergantung pada:** Q-010, Q-033
- **Pertanyaan:** Bagaimana modal penjualan QRIS (outlet dan keliling) dihitung, padahal QRIS tidak mencatat menu apa yang dibeli?
- **Kenapa ditanyakan:** Dua jawaban batch 1 bertemu di sini. Q-033 meminta laba operasional bulanan seluruh usaha, sedangkan Q-010 menetapkan QRIS tampil sebagai total nominal tanpa menu. Tanpa menu, modal per menu tidak bisa dipakai untuk QRIS. Aturan: R-051.
- **Pilihan lain:** Laba kontribusi QRIS tidak dihitung sama sekali, dan laba operasional bulanan hanya memuat kanal berincian. ⚠ Mengurangi scope: laba operasional tidak lagi mencakup seluruh usaha.
- **Usulan jawaban:** Owner mengisi persentase modal rata-rata untuk penjualan QRIS (misalnya 35 persen), dengan tanggal berlaku. Laba QRIS dan laba operasional bulanan yang memuatnya selalu berlabel "estimasi". Sampai persentase diisi, laba QRIS tampil "belum tersedia".
- **Contoh:** pembayaran QRIS Rp60.000, penjualan bersih Rp54.545, persentase 35: modal QRIS Rp19.091 (estimasi).
- **Jawaban klien:**
  - [x] Setuju dengan usulan. Persentase modal QRIS: ____ persen (Ferdi, 2026-11-26: "QRIS pakai persen modal"; angkanya diisi owner)
  - [ ] Diubah: _(tulis jawaban)_
- **Angka persen:** owner memilih mengisinya sendiri di panel nanti (owner, 2026-11-26, di dialog bersama Ferdi). Sampai diisi, laba QRIS tampil "belum tersedia".
- **Status:** dijawab. Jawaban pertama di dialog adalah "QRIS tanpa laba". Di jawaban tindak lanjut Ferdi menulis "untuk qris sebenarnya benar katamu kita bisa mengambil rata rata modal percup", lalu memilih "QRIS pakai persen modal" saat ditanya mana yang berlaku. Sampai owner mengisi angkanya, laba QRIS tampil "belum tersedia".

### Q-044: Bentuk potongan yang diatur owner

- **Tahap:** Domain discovery
- **Kelas:** domain
- **Blocking:** ya, sebelum PRD (batch 2)
- **Pertanyaan:** Apakah bentuk potongan owner di bawah ini cukup untuk semua potongan yang ingin Anda atur?
- **Kenapa ditanyakan:** Anda meminta owner bisa mengatur potongan sendiri untuk modal per cup, pajak di luar aplikasi, dan potongan yang tidak dikirim lengkap oleh data platform (input 2026-11-26). Aturan: R-059, R-060, R-061.
- **Usulan jawaban:**
  1. Setiap potongan punya nama, nilai, kanal (satu, beberapa, atau semua), produk bila perlu, tanggal berlaku, dan keterangan sumber.
  2. Dasar hitungnya salah satu dari lima: persen dari penjualan kotor, persen dari penjualan bersih, nominal per pesanan, nominal per item, nominal per bulan.
  3. Potongan bisa ditandai sebagai **pengganti** satu komponen platform (misalnya komisi ShopeeFood). Pengganti hanya dipakai pada pesanan yang datanya tidak membawa komponen itu, dan otomatis berhenti begitu data aktual ada, termasuk bila data menyebut nol. Pengganti berlabel "estimasi".
  4. Potongan milik owner sendiri (pajak yang ia bayar, kemasan antar) berlabel "dari owner", bukan estimasi.
  5. Modal per cup tidak diatur di sini, tapi lewat modal per menu (Q-034) dan persentase modal QRIS (Q-043), supaya laba kotor tetap terpisah dari potongan.
- **Contoh:** pengganti "komisi ShopeeFood 20 persen dari penjualan kotor". Pesanan Rp30.000 tanpa komisi di laporan: Rp6.000 estimasi. Pesanan yang laporannya memuat komisi Rp7.500: Rp7.500, penggantinya tidak dipakai.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26)
  - [ ] Diubah: _(tulis nomor yang diubah dan jawabannya)_
- **Status:** dijawab. Jenis potongan owner yang dipertahankan (Ferdi, 2026-11-26): "Pajak di luar aplikasi, Kemasan pesan antar, Pengganti potongan platform". Biaya di luar platform seperti listrik dan sewa dibuang (Q-033).

### Q-045: Pajak yang dibayar Jangkar di luar aplikasi

- **Tahap:** Domain discovery
- **Kelas:** domain
- **Blocking:** tidak (batch 2). Mekanisme potongan owner bisa dibangun tanpa jawaban ini
- **Bergantung pada:** Q-015, Q-030, Q-031
- **Pertanyaan:** Pajak apa saja yang Jangkar bayar sendiri dari hasil penjualan? Centang yang berlaku.
  - [ ] PBJT (dulu PB1) 10 persen ke Pemkot Palembang, untuk kanal: QRIS / GrabFood / GoFood / ShopeeFood / TikTok GO (coret yang tidak)
  - [ ] PPh final UMKM 0,5 persen dari omzet
  - [ ] PPh Pasal 22 0,5 persen yang dipotong Shopee atau Tokopedia
  - PPN tidak ada di daftar karena Jangkar bukan PKP (Q-031)
  - [ ] Lainnya: _____
  - [ ] Belum tahu, akan ditanyakan ke konsultan pajak
- **Kenapa ditanyakan:** Anda menyebut "potongan pajak di luar apps". Dasar hukum yang terbaca: Perda Kota Palembang 4/2023 Pasal 24 ayat (1) menetapkan PBJT makanan dan minuman 10 persen, dan PMK 37/2025 membuat marketplace memotong PPh Pasal 22 0,5 persen dari penjual beromzet di atas Rp500 juta setahun. Mana yang berlaku untuk Jangkar bergantung pada fakta yang hanya owner ketahui. Aturan: R-035, R-062.
- **Usulan jawaban:** Tidak ada pajak yang diisi sebelum owner menyebutnya. Yang dicentang dibuat sebagai potongan owner bertanggal berlaku. Untuk PBJT, karena QRIS tidak memisahkan outlet, keliling, dan biji kemasan yang dijual di kasir, PBJT berlaku pada seluruh nominal QRIS kecuali owner menyebut persentase lain.
- **Jawaban klien:** "Tidak ada atau belum tahu" (owner, 2026-11-26, di dialog bersama Ferdi). Tidak ada pajak yang diisi sebagai potongan owner
- **Status:** dijawab. Bila owner kelak menyebut pajak yang ia bayar sendiri, pajak itu ditambahkan sebagai potongan owner bertanggal berlaku (R-062).

### Q-046: Penutupan bulan dan perubahan periode lalu

- **Tahap:** Domain discovery
- **Kelas:** domain
- **Blocking:** ya, sebelum system design (batch 3)
- **Bergantung pada:** Q-034
- **Pertanyaan:** Apa yang terjadi pada laporan bulan lalu bila data atau isian baru menyentuhnya?
- **Kenapa ditanyakan:** Tiga hal bisa mengubah bulan lalu: laporan platform yang tiba terlambat (komisi aktual menggantikan estimasi), penyesuaian dari platform, dan modal atau potongan yang owner isi dengan tanggal berlaku mundur. Brief melarang laporan lama berubah diam-diam. Aturan: R-022, R-064.
- **Pilihan lain:** Tanpa penutupan bulan. Bulan lalu ikut berubah setiap ada data baru, setiap perubahan tercatat dan laporan menampilkan "diperbarui setelah tanggal X". Lebih sederhana, tapi angka yang sudah pernah dilihat bisa berubah.
- **Usulan jawaban:** Owner menutup bulan setelah mencocokkannya dengan pencairan. Sebelum ditutup, bulan itu boleh berubah: data terlambat menggantikan estimasi, dan modal bertanggal mundur boleh jatuh di bulan itu. Setelah ditutup, angkanya disimpan sebagai potret, dan perubahan apa pun menjadi baris "penyesuaian periode lalu" di bulan yang terbuka. Owner bisa membuka kembali bulan dengan alasan tertulis.
- **Contoh:** Oktober ditutup 10 November. Komisi ShopeeFood aktual untuk 8 Oktober tiba 15 November, Rp1.500 lebih kecil dari estimasi: November mendapat penyesuaian periode lalu +Rp1.500 bertanda "dari Oktober", dan laporan Oktober tetap seperti saat ditutup.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-047: Pengemudi membayar pesanan dengan QRIS Jangkar

- **Tahap:** Domain discovery
- **Kelas:** domain
- **Blocking:** ya, sebelum system design (batch 3)
- **Bergantung pada:** Q-008, Q-011
- **Pertanyaan:** Pernahkah pengemudi GrabFood, GoFood, atau ShopeeFood, atau pembeli dari aplikasi itu, membayar pesanannya di kasir dengan QRIS Jangkar?
- **Kenapa ditanyakan:** Kalau pernah, satu pesanan tercatat dua kali, sekali di aplikasi pesan antar dan sekali di QRIS, dan QRIS tidak membawa penanda untuk membedakannya. Aturan: R-023.
- **Usulan jawaban:** Tidak pernah. Semua pesanan aplikasi pesan antar dibayar lewat aplikasinya, sehingga setiap pembayaran QRIS adalah penjualan langsung.
- **Jawaban klien:**
  - [x] Setuju: tidak pernah. "nomor 3 saya konfimasi itu tidak pernah terjadi" (Ferdi, 2026-11-26, setelah gate tahap 3)
  - [ ] Pernah: _(tulis kapan dan seberapa sering)_
- **Status:** dijawab. R-023 menjadi `terkonfirmasi`.

### Q-048: Refund pembayaran QRIS

- **Tahap:** Domain discovery
- **Kelas:** domain
- **Blocking:** tidak (batch 3)
- **Bergantung pada:** Q-009
- **Pertanyaan:** Bila pembeli yang membayar dengan QRIS minta uangnya kembali, bagaimana dikembalikan, dan perlukah dicatat?
- **Kenapa ditanyakan:** QRIS statis tidak punya tombol refund, jadi uang biasanya dikembalikan tunai atau transfer, dan itu tidak terlihat di data mana pun. Anda meminta refund ditangani di semua kanal. Aturan: R-024.
- **Pilihan lain:** Tidak dicatat, karena jarang. Penjualan QRIS dibaca sebagai uang masuk sebelum refund tunai.
- **Usulan jawaban:** Owner mencatat refund QRIS di panel (tanggal, nominal, alasan), dan ia menjadi baris pembalik berlabel "dari owner". Chargeback dari bank yang muncul di laporan pencairan tidak perlu dicatat karena sudah aktual.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (owner, 2026-11-26, di dialog bersama Ferdi)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-049: Iklan dan potongan yang bukan per pesanan

- **Tahap:** Domain discovery
- **Kelas:** domain
- **Blocking:** tidak (batch 3)
- **Pertanyaan:** Apakah Jangkar memasang iklan atau berlangganan fitur berbayar di platform (iklan Shopee atau Tokopedia, GrabAds, promosi TikTok), dan apakah biayanya dipotong dari pencairan?
- **Kenapa ditanyakan:** Potongan seperti ini muncul di laporan pencairan tanpa melekat pada satu pesanan. Kalau diabaikan, selisih pencairan tidak pernah terjelaskan dan laba terlihat lebih besar. Aturan: R-043.
- **Usulan jawaban:** Semua potongan non-pesanan dicatat dari laporan pencairan, masuk laba kontribusi pada tanggal pencairannya sebagai baris tersendiri, dan tidak dibagi ke pesanan.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26, dialog tahap 4). Iklan yang dipakai sekarang: _____
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab. Aturan R-043 menjadi terkonfirmasi

### Q-050: Arti status kualitas data

- **Tahap:** Domain discovery
- **Kelas:** domain
- **Blocking:** tidak (batch 3)
- **Pertanyaan:** Apakah arti keempat status kualitas di bawah ini sesuai?
- **Kenapa ditanyakan:** Brief menetapkan empat status (lengkap, sebagian, estimasi, belum terverifikasi) tapi tidak artinya, dan satu pesanan bisa memenuhi lebih dari satu. Modal per menu selalu dari owner, jadi tanpa aturan ini tidak ada laba yang pernah "lengkap". Aturan: R-011.
- **Usulan jawaban:** Lengkap: semua komponen platform aktual, dan isian owner berupa nilai yang ia tetapkan (modal per menu, potongan miliknya). Estimasi: ada komponen berlabel estimasi (pengganti, persentase modal QRIS, tarif MDR perkiraan). Sebagian: ada komponen yang tidak tersedia, sehingga angka yang membutuhkannya tampil "tidak tersedia". Belum terverifikasi: medan yang arti atau keberadaannya tidak dijelaskan dokumentasi resmi sumbernya, atau kolom laporan impor yang belum pernah dipetakan dari contoh berkas (usulan diubah di gate tahap 3 mengikuti acuan dokumentasi API). Bila beberapa berlaku, yang tampil yang paling lemah: belum terverifikasi, sebagian, estimasi, lengkap. Pesanan yang statusnya di platform berubah dengan cara yang tidak dikenal masuk daftar periksa owner, tidak diterapkan diam-diam.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26, dialog tahap 4)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab. Aturan R-011 menjadi terkonfirmasi

### Q-051: Pembulatan, selisih kecil, dan peringatan salah ketik

- **Tahap:** Domain discovery
- **Kelas:** domain
- **Blocking:** tidak (batch 3)
- **Pertanyaan:** Apakah tiga aturan angka di bawah ini sesuai?
- **Kenapa ditanyakan:** Pajak dan potongan persen menghasilkan pecahan rupiah, pencairan sering berbeda beberapa rupiah dari hitungan, dan salah ketik modal mengubah laba tanpa terlihat. Aturan: R-031, R-032, R-041.
- **Usulan jawaban:** (1) Nilai hitungan dibulatkan ke rupiah terdekat per komponen per pesanan, lalu dijumlah. (2) Selisih pencairan paling banyak Rp1 per pesanan dalam pencairan itu ditandai "pembulatan"; selisih lain "belum dijelaskan" sampai owner memberi alasan. (3) Panel memberi peringatan, tanpa menolak, bila modal sama atau lebih besar dari harga jual, potongan persen di atas 50 persen, atau nilai baru lebih dari 3 kali atau kurang dari sepertiga nilai sebelumnya.
- **Contoh:** PBJT Rp4.090,91 menjadi Rp4.091. Pencairan 10 pesanan selisih Rp8: pembulatan. Selisih Rp2.000: belum dijelaskan.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26, dialog tahap 4)
  - [ ] Diubah: _(tulis nomor yang diubah dan jawabannya)_
- **Status:** dijawab. Ketiganya disetujui. Aturan R-031, R-032, dan R-041 menjadi terkonfirmasi

### Q-052: Kapan dana dianggap terlambat cair

- **Tahap:** Domain discovery
- **Kelas:** domain
- **Blocking:** tidak (batch 3)
- **Bergantung pada:** Q-018
- **Pertanyaan:** Setelah berapa hari dana yang belum cair perlu ditandai terlambat, per kanal?
- **Kenapa ditanyakan:** Dashboard menampilkan dana yang belum cair beserta umurnya. Tanda "terlambat" baru berguna bila batasnya sesuai jadwal pencairan masing-masing platform, dan jadwal itu belum terverifikasi kecuali QRIS. Aturan: R-042.
- **Usulan jawaban:** QRIS 2 hari (Livin' Merchant mencairkan tiga kali sehari). Kanal lain belum diberi batas sampai contoh laporannya menunjukkan jadwal pencairan; sampai itu umurnya tetap tampil tanpa tanda terlambat. Owner bisa mengubah batas per kanal.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26, dialog tahap 4)
  - [ ] Diubah: _(tulis batas per kanal)_
- **Status:** dijawab. QRIS 2 hari (Outlet HQ Sako dan Jangkar Keliling), kanal lain tanpa batas dulu. Aturan R-042 menjadi terkonfirmasi; batasnya diisi migrasi sebagai versi awal

### Q-053: Batas "satu bulan terakhir" dan periode lain

- **Tahap:** PRD
- **Kelas:** domain
- **Blocking:** tidak (batch 3)
- **Pertanyaan:** "Satu bulan terakhir", "enam bulan terakhir", dan "satu tahun terakhir" dihitung bagaimana?
- **Kenapa ditanyakan:** Brief menyebut empat pilihan periode tanpa batasnya, dan penutupan bulan (Q-046) butuh bulan kalender. Aturan: R-029.
- **Pilihan lain:** Bulan kalender: bulan ini, enam bulan kalender terakhir, dua belas bulan kalender terakhir.
- **Usulan jawaban:** 30, 182, dan 365 hari terakhir termasuk hari ini, untuk grafik dan ringkasan. Laporan bulanan dan penutupan bulan selalu memakai bulan kalender.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26, dialog tahap 4)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab. Aturan R-029 menjadi terkonfirmasi

### Q-054: Modal varian, tambahan, dan kemasan pesan antar

- **Tahap:** Domain discovery
- **Kelas:** domain
- **Blocking:** tidak (batch 3)
- **Bergantung pada:** Q-034
- **Pertanyaan:** Apakah modal berbeda untuk ukuran atau varian minuman, untuk tambahan berbayar (misalnya extra shot), dan untuk kemasan pesan antar?
- **Kenapa ditanyakan:** Katalog sudah punya varian produk, data GrabFood memuat harga tambahan dalam harga item, dan pesanan antar memakai kantong dan segel yang tidak dipakai di meja. Aturan: R-052.
- **Usulan jawaban:** Modal diisi per varian bila modalnya berbeda. Tambahan berbayar diabaikan sampai owner memetakannya ke produk bermodal. Kemasan pesan antar diisi sebagai potongan owner nominal per item untuk GrabFood, GoFood, dan ShopeeFood.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26, dialog tahap 4)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab. Aturan R-052 menjadi terkonfirmasi; modal per varian boleh dikosongkan

### Q-055: Perubahan keuangan yang dicatat di jejak audit

- **Tahap:** System design
- **Kelas:** domain
- **Blocking:** tidak (batch 3)
- **Bergantung pada:** Q-001, Q-003
- **Pertanyaan:** Apakah daftar aksi di bawah ini cukup untuk dicatat siapa, kapan, dan apa yang berubah?
- **Kenapa ditanyakan:** Data keuangan tidak boleh berubah tanpa jejak. Jejak audit panel sekarang hanya mencatat buat, ubah, hapus, dan masuk. Aturan: R-067.
- **Usulan jawaban:** Dicatat: setiap versi modal, harga cadangan, persentase modal QRIS, dan potongan owner (dibuat, dihapus); komit dan penghapusan batch impor; penutupan dan pembukaan bulan; pemetaan produk; alasan selisih; perubahan status kredensial platform (tanpa isinya); setiap ekspor laporan. Dibaca owner, disimpan selama data keuangannya ada.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26, dialog tahap 4)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab. Daftar aksi ditambah refund QRIS dan penanda QRIS per lokasi, yang disebut di pertanyaan dialog. Aturan R-067 menjadi terkonfirmasi

### Q-056: Mengisi biaya tetap setiap bulan

- **Tahap:** PRD
- **Kelas:** domain
- **Blocking:** tidak (batch 3)
- **Bergantung pada:** Q-033
- **Pertanyaan:** Bagaimana daftar biaya tetap bulanan diisi?
- **Kenapa ditanyakan:** Laba operasional butuh biaya tetap setiap bulan. Kalau sistem menyalin bulan lalu secara otomatis, laba bulan baru tampak pasti padahal biayanya belum dicek. Aturan: R-056, R-057.
- **Usulan jawaban:** Owner mengisi setiap bulan, dengan tombol "salin dari bulan lalu" sebagai titik awal. Bulan dianggap terisi saat owner menyimpannya. Sampai itu, laba operasional bulan itu tampil "belum tersedia".
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** gugur. Biaya tetap dikeluarkan dari scope oleh Q-033 yang diubah (2026-11-26), jadi pertanyaan ini tidak perlu dijawab.

## Topik: Isi dan merek

### Q-020: Tagline di hero

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** ya, sebelum PRD (batch 2)
- **Pertanyaan:** Apakah "Caffein Supply and Micro Roastery" yang sekarang tampil di hero adalah tagline resmi yang harus dipertahankan?
- **Kenapa ditanyakan:** Frasa ini berbahasa Inggris di versi Indonesia, memakai ejaan "Caffein", dan menentukan arah seluruh headline baru.
- **Usulan jawaban:** Bukan tagline tetap. "Micro Roastery" dipertahankan sebagai identitas, dan headline baru dua bahasa diusulkan di copy deck untuk disetujui owner.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26). Headline baru dua bahasa ditulis di copy deck
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-021: Nama resmi dan alias

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** ya, sebelum PRD (batch 2)
- **Pertanyaan:** Nama apa yang dipakai sebagai nama resmi di seluruh situs?
- **Kenapa ditanyakan:** Mesin pencari dan mesin jawaban AI membutuhkan satu nama yang konsisten. Sekarang tampil "Jangkar Coffee Industry", "Kopi Jangkar", "Jangkar Keliling", dan handle TikTok "kupijangkar".
- **Usulan jawaban:** Nama resmi "Jangkar Coffee Industry" di semua halaman dan data terstruktur. "Jangkar Keliling" nama armada. "Kopi Jangkar" dan "kupijangkar" hanya alias dan handle, tidak dipakai sebagai nama di teks.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-022: Klaim yang benar

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** ya, sebelum PRD (batch 2)
- **Pertanyaan:** Klaim mana yang benar dan boleh tampil di situs? Centang yang benar.
  - [ ] Bersertifikat halal. Nomor sertifikat: _____
  - [ ] Disangrai dalam batch kecil (small batch)
  - [ ] Kemasan memakai katup satu arah (one-way valve)
  - [ ] Biji dibeli langsung dari petani. Untuk origin: _____
  - [ ] Metode pascapanen yang dipakai: Natural / Washed / Honey / Anaerobic (coret yang tidak)
  - [ ] Biji berkelas specialty
  - [ ] Pelopor kopi keliling di Palembang
  - [ ] Tahun berdiri: _____
- **Kenapa ditanyakan:** Klaim-klaim ini tampil di situs sekarang atau di kode, tapi tidak ada buktinya di dokumen proyek. Brief melarang klaim yang belum dikonfirmasi.
- **Usulan jawaban:** Hanya klaim yang dicentang yang dipakai, sisanya dihapus sampai ada bukti. Frasa "zero off-flavors" dihapus apa pun jawabannya karena tidak bisa dibuktikan.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [x] Diubah: "itu semua benae karena itu yang owner tulis dan ia sempat ganti dan itulah yang sekarang kita lihat" (Ferdi, 2026-11-26)
- **Status:** dijawab, dengan klarifikasi di dialog yang sama hari itu:
  - **Dipakai:** disangrai dalam batch kecil, kemasan katup satu arah, biji dibeli langsung dari petani, metode pascapanen Natural, Washed, Honey, Anaerobic, biji berkelas specialty, pelopor kopi keliling di Palembang. Klaim dipakai persis sejauh owner menulisnya di teks yang tayang dan tidak diperluas, misalnya "dibeli langsung dari petani" tidak ditempelkan ke origin yang tidak owner sebut.
  - **Halal:** ditahan sampai owner memberi nomor sertifikat halal. Kata "Halal Indonesia" di pita kata berjalan ditulis di kode, bukan oleh owner, dan label itu hanya untuk produk bersertifikat.
  - **"Zero off-flavors":** diganti kalimat tanpa janji mutlak.
  - **Tahun berdiri:** tidak tampil sampai owner memberikannya (Q-036).

### Q-023: Jasa sangrai untuk pihak lain

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** ya, sebelum PRD (batch 2)
- **Pertanyaan:** Selain grosir dan reseller, apakah Jangkar menawarkan jasa sangrai untuk pihak lain (roast to order, maklon) atau produk merek pihak lain (private label)?
- **Kenapa ditanyakan:** Ini isi utama porsi "Coffee Industry" di situs, dan menentukan perlu tidaknya blok khusus pelanggan bisnis.
- **Usulan jawaban:** Tidak. Situs menyebut grosir dan reseller seperti sekarang, dengan tombol WhatsApp.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-024: Daftar origin dan produk kemasan

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** ya, sebelum PRD (batch 2)
- **Pertanyaan:** Apakah daftar biji dan produk kemasan di panel sekarang sudah lengkap dan dijual rutin?
- **Kenapa ditanyakan:** Halaman Roastery dan data terstruktur produk dibangun dari daftar ini. Origin musiman perlu penanda sendiri.
- **Usulan jawaban:** Lengkap dan rutin: Arabika Toraja Sapan, Arabika Papua Wamena, Arabika Gayo, Robusta Kerinci, Robusta Sidikalang, Robusta Bengkulu, ditambah Single Origin Arabika - Robusta, Robusta Gold Series 250 gr, Kopi Bubuk 200 gr, dan Kopi Bubuk 80 gr.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab. **Diperbarui owner lewat Ferdi (2026-11-26, sebelum tahap 5):** sepuluh origin biji, yaitu Robusta Pagar Alam, Kerinci, Gayo, Temanggung, Sidikalang, dan Bengkulu, serta Arabika Gayo (Takengon), Papua Wamena (Lembah Baliem), Toraja Sapan, dan Semendo. Empat origin belum ada di katalog panel: Robusta Pagar Alam, Robusta Gayo, Robusta Temanggung, dan Arabika Semendo. Daftar di `docs/tugas-sebelum-tahap-5.md`

### Q-025: Peran Semendo

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** ya, sebelum PRD (batch 2)
- **Pertanyaan:** Di mana Semendo masih disebut setelah revamp?
- **Kenapa ditanyakan:** Arahan brief adalah tidak terpaku pada Semendo, tapi kopi bubuk Cap Jangkar 999 dengan nama Semendo masih dijual di Shopee.
- **Usulan jawaban:** Semendo tetap disebut sebagai salah satu origin dan sebagai produk heritage Kopi Bubuk Cap Jangkar 999. Ia keluar dari headline, footer, kata berjalan (marquee), dan foto pembuka.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-026: Nama dan alamat halaman Products

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** ya, sebelum PRD (batch 2)
- **Pertanyaan:** Halaman produk roastery diberi nama apa di menu navigasi?
- **Kenapa ditanyakan:** Brief menyebutnya "Products". Nama di navigasi ikut membawa positioning roastery.
- **Pilihan lain:** "Produk" dan "Products", alamat /id/produk dan /en/products.
- **Usulan jawaban:** "Roastery" di kedua bahasa, alamat /id/roastery dan /en/roastery. Isinya biji per origin, kopi kemasan, dan cara membeli.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [x] Diubah: memilih "Produk / Products" (Ferdi, 2026-11-26). Alamat /id/produk dan /en/products. Isinya tetap biji per origin, kopi kemasan, dan cara membeli
- **Status:** dijawab

### Q-027: Tempat menu keliling dan lokasi outlet

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** ya, sebelum PRD (batch 2)
- **Pertanyaan:** Di halaman mana menu armada keliling dan lokasi HQ Sako ditaruh?
- **Kenapa ditanyakan:** Rancangan lima halaman di brief tidak menyebut Keliling dan Outlet, padahal keduanya seksi sendiri di beranda sekarang.
- **Usulan jawaban:** Menu keliling menjadi tab di halaman Menu (tab Outlet dan tab Keliling). Alamat, peta, dan jam buka HQ Sako pindah ke halaman Kontak. Beranda menampilkan keduanya sebagai pratinjau singkat.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26). Menu punya tab Outlet dan tab Keliling; alamat, peta, dan jam buka HQ di Kontak
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-028: Sumber foto

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** ya, sebelum design direction (batch 2)
- **Pertanyaan:** Dari mana foto mesin sangrai, proses sangrai, biji, outlet, dan armada diambil?
- **Kenapa ditanyakan:** Brief meminta proses roasting, mesin, dan biji jadi bagian penting cerita visual. Menggambarkan mesin atau tempat Jangkar dengan gambar buatan AI menyesatkan pengunjung.
- **Usulan jawaban:** Foto asli dari satu sesi foto di roastery Sako dan outlet, dijadwalkan sebelum tahap desain. Gambar buatan AI hanya dipakai untuk latar abstrak, tidak untuk menggambarkan mesin, tempat, produk, atau orang Jangkar.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan. Dipilih owner di dialog (2026-11-26), lalu diubah Ferdi di hari yang sama
  - [x] Diubah: "saya hanya akan memberikan mesin sangrai, grinder yang mungkin kamu bisa buat 3d atau 2.5d dan 10 jenis kopi (ini ttext aja karena hanya nama dan asal daerah)" (Ferdi, 2026-11-26)
- **Status:** dijawab, diubah. Yang difoto hanya mesin sangrai dan grinder, sebagai bahan model 3D atau 2.5D yang mengikuti bentuk aslinya. Sepuluh jenis kopi diberikan sebagai teks (nama dan asal daerah). Outlet, armada, proses, biji, dan kemasan memakai aset yang sudah ada dan ilustrasi. Gambar AI tetap tidak dipakai untuk menggambarkan tempat, produk, atau orang Jangkar. Daftar periksanya di `docs/tugas-sebelum-tahap-5.md`, selesai 2026-11-26: foto dan blueprint di `jangkar-roaster-grinder/`

### Q-029: Logo dan palet

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** ya, sebelum design direction (batch 2)
- **Pertanyaan:** Apakah logo dan palet warna Cap Jangkar 999 (gold dan maroon) tetap dipakai?
- **Kenapa ditanyakan:** Brief meminta eksplorasi visual yang tidak sekadar mengganti warna. Yang tetap dan yang boleh berubah perlu jelas sebelum dua arah desain dibuat.
- **Usulan jawaban:** Logo Jangkar, logo Jangkar Keliling, dan palet Cap Jangkar 999 tetap. Yang diperbarui adalah tata letak, tipografi, foto, dan gerak.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (owner, 2026-11-26, di dialog bersama Ferdi)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-037: Profil Google Business

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** tidak (batch 2)
- **Pertanyaan:** Apakah Jangkar sudah punya profil Google Business (yang muncul di Google Maps) yang dikelola owner?
- **Kenapa ditanyakan:** Pencarian lokal dan mesin jawaban AI mencocokkan nama, alamat, telepon, dan jam buka di situs dengan profil itu.
- **Usulan jawaban:** Dibuat atau diklaim owner bila belum ada, dan isinya disamakan persis dengan situs.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** terbuka

## Topik: Data tertunda dari fase sebelumnya

### Q-035: Americano dan Americano / Long Black

- **Tahap:** Fitur
- **Kelas:** fitur
- **Blocking:** ya, sebelum fitur profitabilitas produk (batch 2)
- **Pertanyaan:** Apakah "Americano" (menu keliling) dan "Americano / Long Black" (menu outlet) minuman yang sama?
- **Kenapa ditanyakan:** Keduanya tercatat sebagai dua produk karena menu cetaknya menulis berbeda. Untuk laba per menu, satu minuman harus satu produk.
- **Usulan jawaban:** Satu minuman. "Americano / Long Black" dipertahankan dengan kanal outlet dan keliling menyala, dan "Americano" (KEL-034) dihapus.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (owner, 2026-11-26, di dialog bersama Ferdi). Penggabungannya bisa dilakukan owner sendiri di halaman Menu utama, atau saat fitur laba per produk dibangun
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-036: Tahun di timeline

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** tidak (batch 2)
- **Pertanyaan:** Tahun berapa untuk kelima tonggak perjalanan (sangrai pertama, gerai pertama, armada keliling, kopi kemasan, dan tonggak terakhir)?
- **Kenapa ditanyakan:** Kelima tahun di halaman Timeline adalah perkiraan sesi sebelumnya, bukan data dari pemilik.
- **Usulan jawaban:** Owner memberi tahun yang benar di halaman Timeline. Sampai itu ada, tonggak tampil tanpa tahun.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26). Ditetapkan saat klarifikasi Q-022: tahun berdiri dan tahun tonggak tidak tampil sampai owner memberikannya
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

## Topik: Pengguna dan akses

### Q-001: Siapa melihat angka keuangan

- **Tahap:** System design
- **Kelas:** B
- **Blocking:** ya, sebelum system design (batch 3)
- **Pertanyaan:** Siapa yang boleh melihat angka pendapatan, biaya, settlement, dan laba?
- **Kenapa ditanyakan:** Panel sekarang punya dua peran, owner dan staff. Halaman Bisnis perlu dikunci untuk peran tertentu di server, bukan hanya disembunyikan dari menu.
- **Pilihan lain:** Owner dan staff sama-sama melihat, hanya owner yang mengubah harga dan modal.
- **Usulan jawaban:** Hanya owner. Staff tidak melihat halaman Bisnis sama sekali.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-002: Peran tambahan

- **Tahap:** System design
- **Kelas:** B
- **Blocking:** ya, sebelum system design (batch 3)
- **Pertanyaan:** Apakah perlu peran baru, misalnya akuntan yang hanya boleh melihat laporan keuangan tanpa bisa mengubah isi situs?
- **Bergantung pada:** Q-001
- **Kenapa ditanyakan:** Peran tetap sekarang disimpan sebagai daftar tetap. Menambah peran mengubah aturan akses di semua halaman.
- **Usulan jawaban:** Tidak. Tetap dua peran, owner dan staff.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

## Topik: Identitas dan data

### Q-003: Penghapusan data keuangan

- **Tahap:** System design
- **Kelas:** B
- **Blocking:** ya, sebelum system design (batch 3)
- **Pertanyaan:** Bolehkah data transaksi, settlement, dan riwayat harga atau modal dihapus?
- **Kenapa ditanyakan:** Laporan lama harus tetap sama. Data yang dihapus mengubah laporan tanpa jejak.
- **Usulan jawaban:** Tidak pernah dihapus. Kesalahan dikoreksi dengan baris penyesuaian. Satu batch impor yang salah bisa dibatalkan, dan pembatalannya tercatat (siapa, kapan, alasan). Katalog dan pesan kontak tetap bisa dihapus seperti sekarang.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [x] Diubah: "Boleh dihapus owner" (owner, 2026-11-26, di dialog bersama Ferdi), lalu diperjelas di dialog yang sama: owner boleh menghapus isian owner (versi modal, harga cadangan, persentase modal QRIS, potongan, parameter) dan batch impor yang salah. Pesanan dari platform tidak dihapus satu per satu. Setiap penghapusan tercatat di jejak audit, dan data di bulan yang sudah ditutup harus dibuka dulu
- **Status:** dijawab

### Q-004: Laporan per lokasi atau per kanal

- **Tahap:** System design
- **Kelas:** B
- **Blocking:** ya, sebelum system design (batch 3)
- **Pertanyaan:** Apakah laporan perlu dipisah per lokasi (HQ Sako dan setiap armada keliling), atau cukup per kanal penjualan?
- **Bergantung pada:** Q-011
- **Kenapa ditanyakan:** Pemisahan per armada butuh penanda di setiap transaksi, dan itu hanya mungkin bila sumber datanya membedakan armada.
- **Usulan jawaban (diperbarui 2026-11-26 setelah Q-009 dan Q-011):** Cukup per kanal, dengan outlet HQ Sako dan Jangkar Keliling digabung sebagai satu kanal "QRIS outlet dan keliling", karena keduanya memakai satu QRIS dan tunai tidak dicatat, sehingga tidak ada data yang bisa memisahkan keduanya. Kanal lainnya: GrabFood, GoFood, ShopeeFood, Shopee, Tokopedia, dan TikTok GO. Semua pengguna yang berhak melihat semua kanal.
- **Pilihan lain:** Owner meminta QRIS kedua untuk armada ke Mandiri. Stiker sekarang berlabel terminal A01, jadi satu merchant tampaknya bisa punya lebih dari satu terminal, tapi ini belum terverifikasi, begitu pula apakah Livin' Merchant menampilkan terminal per transaksi. Kalau bisa, pemisahan outlet dan keliling berlaku sejak tanggal QRIS kedua dipakai, dan data sebelumnya tetap gabungan.
- **Usulan awal (sebelum Q-011 dijawab):** Cukup per kanal: Outlet HQ Sako, Jangkar Keliling (satu untuk semua armada), GrabFood, ShopeeFood, Shopee, Tokopedia, dan TikTok GO.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [x] Diubah: owner menjelaskan "1 akun induk rekening dibagi/dipecah menjadi beberapa qris rupanya (termasuk di toko) qris statisnya", lalu memilih "Pisah outlet dan keliling" (owner, 2026-11-26, di dialog bersama Ferdi). QRIS toko menjadi Outlet HQ Sako dan semua QRIS armada menjadi Jangkar Keliling, bila data Livin' Merchant menunjukkan QRIS mana yang dipakai. Sampai contoh laporan membuktikannya, keduanya tetap satu baris
- **Status:** dijawab

## Topik: Operasional dan hosting

### Q-005: Seberapa sering data diperbarui

- **Tahap:** System design
- **Kelas:** B
- **Blocking:** ya, sebelum system design (batch 3)
- **Pertanyaan:** Seberapa sering data penjualan perlu diperbarui di dashboard?
- **Kenapa ditanyakan:** Server sekarang tidak punya proses yang berjalan terus. Pembaruan terjadwal butuh pemicu dari luar, dan seberapa sering ia boleh berjalan bergantung pada paket hosting yang akan dicek developer.
- **Usulan jawaban:** Sekali sehari pukul 04.00 WIB untuk data hari sebelumnya, ditambah tombol "ambil ulang" untuk kanal yang mendukungnya. Laporan dari impor diperbarui saat berkas diunggah.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (owner, 2026-11-26, di dialog bersama Ferdi)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-006: Biaya cadangan basis data

- **Tahap:** System design
- **Kelas:** B
- **Blocking:** ya, sebelum system design (batch 3)
- **Pertanyaan:** Apakah boleh ada biaya bulanan agar basis data punya cadangan harian setelah data keuangan masuk?
- **Kenapa ditanyakan:** Data keuangan tidak boleh hilang. Paket dan fitur cadangan proyek Supabase sekarang akan dicek developer, dan biayanya disampaikan sebelum diaktifkan.
- **Usulan jawaban:** Boleh. Cadangan harian diaktifkan sebelum data keuangan pertama masuk, setelah owner melihat biayanya.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [x] Diubah: tidak, tanpa biaya tambahan (owner, 2026-11-26, di dialog bersama Ferdi)
- **Status:** dijawab. Cadangan data keuangan harus memakai cara tanpa biaya bulanan, dipilih di system design

### Q-013: Jumlah transaksi per bulan

- **Tahap:** System design
- **Kelas:** scope
- **Blocking:** ya, sebelum system design (batch 3)
- **Pertanyaan:** Kira-kira berapa transaksi per bulan di setiap kanal?
- **Kenapa ditanyakan:** Menentukan ukuran penyimpanan, cara laporan dihitung, dan apakah sinkronisasi harus dipecah per halaman data.
- **Usulan jawaban:** Tidak ada usulan: ini angka bisnis. Perkiraan kasar per kanal sudah cukup, misalnya "GrabFood sekitar 300 pesanan".
- **Jawaban klien:**
  - [x] Sekitar 1.000 sampai 5.000 transaksi per bulan, semua kanal digabung (owner, 2026-11-26, di dialog bersama Ferdi)
- **Status:** dijawab

### Q-014: Riwayat data yang dimasukkan

- **Tahap:** System design
- **Kelas:** scope
- **Blocking:** ya, sebelum system design (batch 3)
- **Pertanyaan:** Sejauh berapa bulan ke belakang data penjualan perlu dimasukkan saat dashboard pertama dipakai?
- **Kenapa ditanyakan:** API GrabFood hanya menyediakan 30 hari ke belakang, dan Finance API TikTok Shop hanya data setelah Juli 2023. Riwayat lebih lama hanya bisa dari laporan unduhan.
- **Usulan jawaban:** 12 bulan terakhir untuk kanal yang laporannya masih bisa diunduh sejauh itu, dan kanal lain mulai dari data tertua yang tersedia. Diimpor developer dari laporan resmi yang dikirim owner.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [x] Diubah: mulai dari sekarang, tanpa riwayat (owner, 2026-11-26, di dialog bersama Ferdi). Angka BI mulai dari saat dashboard dipakai
- **Status:** dijawab

## Topik: Tampilan

### Q-038: Letak halaman Bisnis di panel

- **Tahap:** System design
- **Kelas:** scope
- **Blocking:** ya, sebelum system design (batch 3)
- **Pertanyaan:** Dua belas halaman Bisnis ditaruh di mana di panel?
- **Kenapa ditanyakan:** Anda pernah menetapkan hanya satu grup lipat di sidebar ("Navigasi menu"). PRD (2026-11-26) menetapkan dua belas halaman Bisnis, dan jumlah itu tidak muat rapi tanpa mengubah aturan itu atau menambah cara navigasi lain. Peta navigasi di tahap 5 boleh menggabungkan beberapa halaman menjadi tab.
- **Pilihan lain:** Grup lipat kedua "Bisnis" di sidebar (mengubah aturan satu grup lipat). Semua halaman Bisnis sebagai grup biasa tanpa lipatan (sidebar jadi panjang).
- **Usulan jawaban:** Pengalih di atas sidebar dengan dua pilihan, "Kelola situs" dan "Bisnis". Menu situs yang ada tidak berubah, dan "Navigasi menu" tetap satu-satunya grup lipat.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (owner, 2026-11-26, di dialog bersama Ferdi). Pengalih "Kelola situs" dan "Bisnis" di atas sidebar
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

## Topik: Fitur pendukung dan fitur dari PRD

Ditambahkan di tahap 3 (2026-11-26) dari checklist fitur pendukung PRD dan dari butir input yang belum punya aturan. Pertanyaan blocking ada di depan.

### Q-057: Lupa kata sandi

- **Tahap:** PRD
- **Kelas:** fitur
- **Blocking:** ya, sebelum PRD (batch 2)
- **Pertanyaan:** Bila owner atau staff lupa kata sandi, bagaimana ia masuk lagi?
- **Kenapa ditanyakan:** Panel sekarang tidak punya tombol "lupa kata sandi". Owner bisa menyetel ulang kata sandi staff di halaman Pengguna (R-084), tetapi owner yang lupa hanya bisa dibantu developer. Setelah data keuangan masuk, panel makin penting untuk selalu bisa dimasuki. Tautan setel ulang lewat surel butuh layanan pengirim surel, artinya akun baru dan mungkin biaya.
- **Pilihan lain:** Tautan setel ulang dikirim ke surel akun. Butuh layanan pengirim surel yang disetujui dulu (akun baru, kuota gratis atau berbayar).
- **Usulan jawaban:** Tetap seperti sekarang. Owner menyetel ulang kata sandi staff di halaman Pengguna, dan owner yang lupa dibantu developer. Disarankan ada dua akun owner, supaya satu owner bisa menolong yang lain tanpa developer.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-058: Bentuk ekspor laporan

- **Tahap:** PRD
- **Kelas:** fitur
- **Blocking:** ya, sebelum PRD (batch 2)
- **Pertanyaan:** Laporan BI perlu diekspor dalam bentuk apa?
- **Kenapa ditanyakan:** Input §13H meminta ekspor bila relevan, misalnya CSV atau Excel. Setiap ekspor tetap membawa status aktual, estimasi, dan keterbatasan data (R-010, R-012), dan tercatat di jejak audit (R-067).
- **Pilihan lain:** Excel (.xlsx) dengan satu lembar per bagian. PDF ringkasan bulanan untuk dibaca owner.
- **Usulan jawaban:** CSV untuk setiap laporan dan untuk daftar pesanan. CSV bisa dibuka di Excel dan Google Sheets. Kolom status kualitas dan label sumber ikut di setiap baris. Tidak ada PDF.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-059: Pemberitahuan untuk owner

- **Tahap:** PRD
- **Kelas:** fitur
- **Blocking:** ya, sebelum PRD (batch 2)
- **Pertanyaan:** Bagaimana owner tahu ada hal yang perlu ditindak, misalnya sinkronisasi gagal, impor ditolak, dana terlambat cair, selisih pencairan, atau item platform yang belum dipetakan?
- **Kenapa ditanyakan:** Rekonsiliasi menaruh pasangan yang tidak cocok di daftar periksa owner (R-045), tetapi daftar itu baru terlihat bila owner membuka panel. Surel atau WhatsApp butuh layanan pihak ketiga.
- **Pilihan lain:** Surel ringkasan harian ke owner (butuh layanan pengirim surel). WhatsApp (berbayar per pesan).
- **Usulan jawaban:** Di panel saja. Ringkasan bisnis menampilkan daftar periksa dengan jumlah per jenis, dan menu Bisnis memberi tanda angka. Tidak ada surel atau WhatsApp.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-060: Pemilahan analisis pendapatan

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** ya, sebelum PRD (batch 2)
- **Pertanyaan:** Analisis pendapatan dipilah menurut apa saja di rilis pertama?
- **Kenapa ditanyakan:** Input §13B menyebut delapan pemilahan: platform, periode, produk, kategori, metode pembayaran, order channel, attribution channel, dan status transaksi. Metode pembayaran pembeli dan atribusi kreator TikTok belum terbukti ada di data kanal mana pun (Q-018), dan input §13A melarang angka tanpa definisi dan sumber yang jelas.
- **Pilihan lain:** Kedelapannya sejak awal, dengan "tidak tersedia" pada kanal yang datanya tidak membawa pemilahan itu.
- **Usulan jawaban:** ⚠ Mengurangi scope: rilis pertama memilah menurut kanal, periode, produk, kategori, dan status pesanan. "Order channel" dibaca sama dengan kanal penjualan. Metode pembayaran dan atribusi kreator ditambahkan per kanal setelah contoh laporannya membuktikan medannya ada.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26). Pengurangan scope disetujui Ferdi
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-061: Target margin

- **Tahap:** PRD
- **Kelas:** fitur
- **Blocking:** ya, sebelum PRD (batch 2)
- **Pertanyaan:** Perlukah target margin, dan bagaimana bentuknya?
- **Kenapa ditanyakan:** Input §13E menyebut "profit margin target" di halaman harga dan modal, tetapi belum ada aturan apa yang dilakukan dengan target itu.
- **Pilihan lain:** Target per produk. Tidak perlu target (⚠ Mengurangi scope).
- **Usulan jawaban:** Satu target margin kontribusi untuk semua produk, bertanggal berlaku, diisi owner. Halaman laba per produk menandai produk yang marginnya di bawah target, dengan tanda dan label, bukan warna saja.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26). Aturannya R-087
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-062: Halaman sendiri per produk roastery

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** ya, sebelum PRD (batch 2)
- **Bergantung pada:** Q-022, Q-024, Q-026
- **Pertanyaan:** Perlukah setiap biji dan produk kemasan punya halaman sendiri di situs?
- **Kenapa ditanyakan:** Halaman per produk paling sering muncul di pencarian seperti "kopi gayo Palembang" (`assessment-report.md` bagian 2.3). Tanpa fakta per origin dari owner halamannya tipis, dan input §4 melarang memecah halaman hanya demi menambah jumlah halaman.
- **Pilihan lain:** Ya, satu halaman per produk roastery (sepuluh halaman) sejak rilis pertama.
- **Usulan jawaban:** Tidak di rilis pertama. Setiap produk punya bagian sendiri di halaman Roastery dengan tautan langsung ke bagian itu dan data terstruktur produk. Halaman sendiri dibuat setelah owner memberi fakta per origin, misalnya proses, ketinggian, dan catatan rasa.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26). Nama halamannya menjadi Produk (Q-026), jadi setiap produk punya bagian sendiri di halaman Produk
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-063: Perangkat utama owner

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** tidak (batch 2)
- **Pertanyaan:** Owner lebih sering membuka panel dari ponsel atau laptop?
- **Kenapa ditanyakan:** Halaman BI penuh tabel dan grafik. Perangkat utama menentukan halaman mana yang dirancang lebih dulu untuk layar kecil.
- **Usulan jawaban:** Keduanya. Ponsel untuk melihat ringkasan dan daftar periksa setiap hari; laptop untuk impor, pengaturan modal, rekonsiliasi, dan laporan. Semua halaman tetap bisa dipakai di lebar 360 px.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** terbuka

### Q-064: Tanya jawab faktual di halaman Kontak

- **Tahap:** PRD
- **Kelas:** scope
- **Blocking:** tidak (batch 2)
- **Bergantung pada:** Q-021, Q-022
- **Pertanyaan:** Bolehkah halaman Kontak memuat tanya jawab singkat berisi fakta, misalnya alamat, jam buka, cara membeli biji, apakah melayani grosir, dan kanal pesan antar?
- **Kenapa ditanyakan:** Mesin pencari dan mesin jawaban AI mengutip jawaban yang tertulis jelas (input §7, GEO). Isinya hanya fakta yang sudah ada di panel atau sudah dikonfirmasi owner (R-085).
- **Usulan jawaban:** Ya. Pertanyaan dan jawaban dua bahasa disunting owner di halaman Isi situs.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-04, gate spec F-06): lima pasangan, alamat dan jam dijawab dari data outlet
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

## Topik: System design (tahap 4)

Ditambahkan di tahap 4 (2026-11-26). Q-065 sampai Q-067 ditanyakan dan dijawab di dialog yang sama; Q-068 dan Q-069 muncul saat menulis rancangan.

### Q-065: Paket Vercel yang menjadi batas rancangan

- **Tahap:** System design
- **Kelas:** B
- **Blocking:** ya, sebelum system design
- **Pertanyaan:** Rancangan harus muat di paket Vercel yang mana?
- **Kenapa ditanyakan:** Brief keputusan kelas B nomor 7a mencatat paket Vercel belum diketahui. Dokumentasi Vercel (dibaca 2026-11-26): Hobby menjalankan cron paling sering sekali sehari dengan toleransi sampai 59 menit, dan satu function paling lama 300 detik. Pro menjalankan cron per menit dan function sampai 800 detik.
- **Pilihan lain:** Pro (berbayar).
- **Usulan jawaban:** Muat di Hobby. Rancangan yang sama tetap jalan di Pro.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26, dialog tahap 4): "Muat di Hobby"
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab. ADR-0001

### Q-066: Paket Supabase

- **Tahap:** System design
- **Kelas:** B
- **Blocking:** ya, sebelum system design
- **Pertanyaan:** Proyek Supabase Jangkar memakai paket apa?
- **Kenapa ditanyakan:** Paket Free tidak punya cadangan otomatis dan dibatasi 500 MB. Pilihan cadangan (Q-006) bergantung pada jawaban ini.
- **Pilihan lain:** Pro, dengan cadangan harian 7 hari.
- **Usulan jawaban:** Free, sesuai Q-006 yang menolak biaya tambahan.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-11-26, dialog tahap 4): "Free, tetap gratis"
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab. ADR-0001

### Q-067: Cara cadangan tanpa biaya

- **Tahap:** System design
- **Kelas:** B
- **Blocking:** ya, sebelum system design
- **Bergantung pada:** Q-006, Q-066
- **Pertanyaan:** Cadangan data keuangan tanpa biaya dibuat dengan cara apa?
- **Kenapa ditanyakan:** Q-006 dijawab "tanpa biaya tambahan" dan caranya dipilih di system design.
- **Pilihan lain:** GitHub Actions setiap malam, berkas terenkripsi disimpan 90 hari (usulan developer).
- **Usulan jawaban:** GitHub Actions setiap malam.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [x] Diubah (Ferdi, 2026-11-26, dialog tahap 4): "Ekspor manual mingguan". Ferdi menjalankan satu perintah seminggu sekali dan menyimpan hasilnya di luar Supabase
- **Status:** dijawab. ADR-0002

### Q-068: Pembagian potongan pesanan ke produk

- **Tahap:** System design
- **Kelas:** domain
- **Blocking:** ya, sebelum fitur laba per produk (F-36)
- **Pertanyaan:** Untuk laba kontribusi per produk, bagaimana potongan yang tercatat per pesanan (komisi, biaya layanan, diskon toko, potongan owner per pesanan) dibagi ke produk di dalam pesanan itu?
- **Kenapa ditanyakan:** F-36 meminta laba kontribusi dan margin per produk. Sebagian besar kanal mengirim komisi dan biaya per pesanan, bukan per item; hanya Tokopedia yang merinci per SKU (R-074). Tanpa aturan pembagian, laba kontribusi per produk tidak bisa dihitung, dan aturan itu belum ada di `domain/rules.md`.
- **Pilihan lain:** Tidak dibagi. Laba per produk berhenti di laba kotor (penjualan bersih dikurangi modal), dan laba kontribusi hanya per pesanan dan per kanal.
- **Usulan jawaban:** Dibagi menurut porsi penjualan kotor item dalam pesanan itu, dibulatkan per item dengan sisa pembulatan di item terakhir. Potongan per item dari owner (misalnya kemasan antar) tetap per item. Kanal yang datanya merinci biaya per SKU memakai angka aslinya.
- **Contoh:** pesanan Rp75.000 berisi Kopi Susu Rp50.000 dan Croissant Rp25.000, komisi Rp15.000: Kopi Susu menanggung Rp10.000, Croissant Rp5.000.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** terbuka. Sampai dijawab, rancangan menampilkan laba kotor per produk, dan laba kontribusi per produk hanya untuk kanal yang merinci biaya per SKU

### Q-069: Syarat non-komersial paket Hobby Vercel

- **Tahap:** System design
- **Kelas:** scope
- **Blocking:** ya, sebelum rilis BI (tahap 8)
- **Bergantung pada:** Q-065
- **Pertanyaan:** Syarat layanan Vercel bagian 4 berbunyi "You shall only use the Services under a Hobby plan for your personal or non-commercial use". Situs Jangkar adalah situs usaha. Apakah owner tetap memakai Hobby, pindah ke Pro, atau memindahkan proyek ke hosting lain?
- **Kenapa ditanyakan:** Dibaca di `vercel.com/legal/terms` (diperbarui 19 Oktober 2026) saat memeriksa batas Hobby untuk Q-065. Ini keputusan hukum dan biaya milik owner, bukan keputusan teknis.
- **Pilihan lain:** Pindah ke Pro sebelum BI dirilis. Hosting lain yang menjalankan Next.js dan Express tanpa batas komersial.
- **Usulan jawaban:** Tidak ada usulan dari developer, karena ini syarat hukum. Rancangan tidak berubah oleh jawabannya (ADR-0001).
- **Jawaban klien:**
  - [x] Tetap Hobby, risiko diterima owner (Ferdi, gate tahap 8, 2026-12-09; ADR-0011)
  - [ ] Pindah ke Pro
  - [ ] Lainnya: _(tulis jawaban)_
- **Status:** dijawab

### Q-070: Kapan beranda baru boleh tayang

- **Tahap:** Feature loop (F-01)
- **Kelas:** scope
- **Blocking:** ya, sebelum build F-01
- **Pertanyaan:** Situs lama sedang tayang dari basis data produksi. Beranda baru menaut ke Produk, Menu, Tentang, Kontak, dan Menu keliling, yang baru dibangun di F-02 sampai F-06. Kode F-01 masuk ke mana, dan kapan beranda baru boleh tayang?
- **Kenapa ditanyakan:** Kalau beranda baru masuk `main` dan `main` dideploy, pengunjung mendapat empat tautan header yang berujung 404 sampai halaman lain selesai. Ini keputusan rilis, bukan teknis.
- **Pilihan lain:** Kerjakan langsung di `main` tanpa push sampai F-06 selesai. Atau tayangkan beranda baru lebih dulu dengan tautan sementara ke seksi beranda lama.
- **Usulan jawaban:** Kerjakan F-01 sampai F-09 di branch `revamp-situs`, lalu gabung ke `main` sekaligus setelah F-06 dan F-07 lulus gate.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-01, gate F-01)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab: branch `revamp-situs`

### Q-071: Migrasi isi beranda ke basis data produksi

- **Tahap:** Feature loop (F-01)
- **Kelas:** data
- **Blocking:** ya, sebelum tugas T1 F-01
- **Pertanyaan:** Bolehkah migrasi `20261201_0100_home_content.sql` dijalankan ke basis data Supabase produksi?
- **Kenapa ditanyakan:** Proyek hanya punya satu basis data, dan aturan `secrets/ACCESS.md` meminta persetujuan untuk setiap penulisan. Migrasinya hanya menambah satu seksi isi `home` (sekitar 75 medan, id dan en); seksi dan teks yang sedang tayang tidak disentuh, jadi situs lama tidak berubah.
- **Pilihan lain:** Tunda sampai hari rilis; selama itu beranda baru di lokal tampil dari kamus cadangan dan panel belum bisa menyunting isinya.
- **Usulan jawaban:** Jalankan saat T1, setelah Ferdi membaca SQL-nya.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-01, gate F-01)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab: dijalankan saat T1 setelah SQL dibaca

### Q-072: Seksi isi lama `hero` dan `chain`

- **Tahap:** Feature loop (F-01)
- **Kelas:** data
- **Blocking:** ya, sebelum rilis situs
- **Pertanyaan:** Setelah beranda baru tayang, apa yang dilakukan pada seksi isi lama `hero` dan `chain` di panel `/content`?
- **Kenapa ditanyakan:** Tidak ada komponen yang membacanya lagi, jadi panel akan menyunting teks yang tidak terlihat pengunjung, kegagalan yang sudah dua kali diperbaiki di proyek ini (Keliling dan outlet). Teks `hero` di basis data adalah suntingan owner yang sedang tayang ("Caffein Supply and Micro Roastery").
- **Pilihan lain:** Biarkan dan beri label "tidak dipakai" di panel (butuh perubahan F-20).
- **Usulan jawaban:** Simpan nilai keduanya ke `docs/discovery/isi-lama.md` sebagai arsip, lalu hapus kedua seksi dengan migrasi yang dijalankan pada hari rilis. Seksi lama lain (menu, roastery, outlet, keliling, origin, about, contact) diputuskan di fitur halamannya masing-masing.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-01, gate F-01)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab: diarsipkan lalu dihapus saat rilis; **selesai 2026-12-09** (migrasi `20261209_0100`, arsip `docs/discovery/isi-lama.md`)

### Q-073: Fakta mesin dan grinder yang dibaca dari foto

- **Tahap:** Feature loop (F-01)
- **Kelas:** isi
- **Blocking:** tidak; hanya tiga kalimat di bawah, yang tetap tayang dengan usulan sampai dijawab
- **Pertanyaan:** Benarkah tiga hal ini? Centang yang benar.
  - [ ] Drum punya kaca intip dan sonde suhu, dan sangrai dihentikan berdasarkan keduanya
  - [ ] Kipas bermotor biru di puncak siklon menarik asap dan sekam
  - [ ] Grinder di foto ada di bar outlet HQ Sako dan dipakai untuk menu outlet
- **Kenapa ditanyakan:** Ketiganya dibaca dari foto mesin, bukan ditulis owner (R-085). Beranda menyebutnya di seksi proses dan menu.
- **Usulan jawaban:** Benar semua, karena terlihat jelas di foto.
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** terbuka

### Q-074: Empat asal biji yang belum ada di katalog

- **Tahap:** Feature loop (F-02)
- **Kelas:** isi
- **Blocking:** tidak untuk build F-02; ya, sebelum rilis situs
- **Pertanyaan:** Robusta Pagar Alam, Robusta Gayo, Robusta Temanggung, dan Arabika Semendo dijual per 100 gram di Roastery Corner seperti enam asal lainnya? Berapa harganya?
- **Kenapa ditanyakan:** Beranda menulis "Sepuluh kopi, sembilan daerah" (daftar owner, Q-024), tetapi katalog panel hanya punya enam biji per asal berharga (Arabika Toraja Sapan, Papua Wamena, Gayo; Robusta Kerinci, Sidikalang, Bengkulu). Halaman Produk membaca katalog, jadi tanpa keempatnya halaman itu menampilkan enam, berbeda dari beranda.
- **Pilihan lain:** Halaman Produk menampilkan sepuluh nama dari daftar beranda, dan harga hanya untuk yang ada di katalog. Ditolak sebagai bawaan karena butuh pencocokan nama yang rapuh (Bengkulu tersimpan dengan slug `robusta-roasted-beans`).
- **Usulan jawaban:** Owner menambah keempatnya di panel `/menu`: kategori Roastery Corner, kanal outlet, judul diawali "Robusta" atau "Arabika" (slug terbentuk dari judul dan menentukan kelompok di halaman Produk, R-081), harga di catatan harga seperti "19k / 100gr". Tanpa perubahan kode.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-03, gate spec F-02)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab: owner menambah empat asal di panel `/menu` sebelum rilis (data, bukan kode)

### Q-075: Harga kopi kemasan yang kosong di katalog

- **Tahap:** Feature loop (F-02)
- **Kelas:** data
- **Blocking:** tidak untuk build F-02; ya, sebelum rilis situs
- **Pertanyaan:** Harga Kopi Bubuk 80gr, Kopi Bubuk 200gr, dan Robusta Gold Series 250gr masih 9k, 18k, dan 35k seperti di poster menu outlet? Berapa harga Single Origin Arabika - Robusta?
- **Kenapa ditanyakan:** Keempat produk kemasan di katalog tidak punya harga dasar maupun catatan harga, jadi beranda dan halaman Produk tidak menampilkan harga (lebih baik daripada "Rp 0"). Konstanta cadangan dan poster menu outlet memuat 9k, 18k, dan 35k, tetapi harga itu bisa sudah berubah.
- **Pilihan lain:** Migrasi data mengisi ketiga harga dari poster menu (dijalankan lewat MCP sesudah Ferdi membaca SQL-nya).
- **Usulan jawaban:** Owner mengisi harga dasar di panel `/menu` (Rp 9.000, Rp 18.000, Rp 35.000 bila masih berlaku). Selama kosong, produk menampilkan "Harga tertera di toko daring." karena tautan Shopee dan Tokopedia keempatnya sudah terisi.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-03, gate spec F-02)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab: owner mengisi harga dasar di panel `/menu` sebelum rilis

### Q-076: Seksi isi lama `roastery` dan `origin`

- **Tahap:** Feature loop (F-02)
- **Kelas:** data
- **Blocking:** ya, sebelum rilis situs
- **Pertanyaan:** Setelah halaman Produk tayang, apa yang dilakukan pada seksi isi lama `roastery` (8 medan) dan `origin` (5 medan) di panel `/content`?
- **Kenapa ditanyakan:** Komponen yang membacanya (`RoasterySection`, `OriginSection`) sudah tidak dipakai halaman mana pun sejak beranda F-01, dan F-02 menghapusnya. Panel akan menyunting teks yang tidak terlihat. `origin.body` juga memuat klaim yang belum dikonfirmasi ("daerah penghasil kopi terbaik", R-085).
- **Pilihan lain:** Biarkan dan beri label "tidak dipakai" di panel (butuh perubahan F-20).
- **Usulan jawaban:** Sama dengan Q-072: simpan nilainya ke `docs/discovery/isi-lama.md`, lalu hapus kedua seksi dengan migrasi yang dijalankan pada hari rilis bersama `hero` dan `chain`.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-03, gate spec F-02)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab: diarsipkan lalu dihapus saat rilis, bersama Q-072; **selesai 2026-12-09** (migrasi `20261209_0100`, arsip `docs/discovery/isi-lama.md`)

### Q-077: Seksi isi lama `menu` dan `keliling`

- **Tahap:** Feature loop (F-03, F-04)
- **Kelas:** data
- **Blocking:** ya, sebelum rilis situs
- **Pertanyaan:** Setelah halaman Menu tayang, apa yang dilakukan pada seksi isi lama `menu` (6 medan) dan `keliling` (10 medan) di panel `/content`?
- **Kenapa ditanyakan:** Komponen yang membacanya (`MenuSection`, `KelilingSection`) tidak dipakai halaman mana pun sejak beranda F-01, dan F-03 menghapusnya. Halaman Menu memakai seksi baru `menus`; dua medan suntingan owner (`menu.notes`, `keliling.logo`) disalin ke sana oleh migrasinya. `keliling.today` kini berisi "Pelopor Kopi Keliling Kekinian di Kota Palembang", klaim sejenis "pertama di Palembang" yang dulu dicabut atas jawaban owner (`brand-analysis.md` §6, R-085), jadi tidak dibawa ke halaman baru.
- **Pilihan lain:** Pakai ulang seksi `menu` dan `keliling` untuk halaman Menu (medan lama dan baru bercampur di satu editor).
- **Usulan jawaban:** Sama dengan Q-072 dan Q-076: simpan nilainya ke `docs/discovery/isi-lama.md`, lalu hapus kedua seksi dengan migrasi hari rilis. Bila owner ingin klaim "pelopor" tampil, ia menjadi pertanyaan klaim tersendiri dengan buktinya.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-03, gate spec F-03)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab: diarsipkan lalu dihapus saat rilis, bersama Q-072 dan Q-076; **selesai 2026-12-09** (migrasi `20261209_0100`, arsip `docs/discovery/isi-lama.md`)

### Q-078: Tahun tonggak yang sudah diisi owner di panel

- **Tahap:** Feature loop (F-05)
- **Kelas:** isi
- **Blocking:** ya, sebelum build T7 F-05 (seksi perjalanan)
- **Pertanyaan:** Owner menulis ulang tonggak di panel `/timeline` pada 2026-09-26: Langkah Pertama 2023, Gerai Fisik Pertama Buka 2025, Armada Keliling Bergerak 2024. Boleh tahunnya tampil di halaman Tentang, dan dalam urutan apa?
- **Kenapa ditanyakan:** Q-036 menahan tahun "sampai owner memberikannya". Tahun-tahun ini tampaknya diisi owner bersama teks barunya, tetapi tidak ada catatan yang memastikannya. Urutan owner di panel menaruh gerai (2025) sebelum armada (2024), jadi garis waktunya mundur bila tahun tampil apa adanya.
- **Pilihan lain:** tahun tampil dengan urutan owner apa adanya; atau tahun tetap disembunyikan dan tonggak tampil menurut urutan owner.
- **Usulan jawaban:** Tahun tampil, tonggak diurutkan menurut tahun (2023, 2024, 2025). Bila salah satu tahunnya keliru, owner membetulkannya di `/timeline` tanpa kode.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-03, gate spec F-05)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-079: Klaim "pelopor" di teks tonggak armada

- **Tahap:** Feature loop (F-05)
- **Kelas:** isi
- **Blocking:** ya, sebelum rilis situs
- **Pertanyaan:** Deskripsi Indonesia tonggak "Armada Keliling Bergerak" yang ditulis owner di `/timeline` dibuka "Sebagai pelopor Kopi Keliling PERTAMA di kota Palembang". Kalimat itu tampil di halaman Tentang?
- **Kenapa ditanyakan:** Catatan lama bertentangan. `brand-analysis.md` §6 (2026-08-31): owner menolak klaim "pertama di Palembang" di situs. Q-022 (2026-11-26): "pelopor kopi keliling di Palembang" termasuk klaim yang dipakai. Q-077 (F-03): klaim yang sama di `keliling.today` tidak dibawa ke halaman Menu.
- **Pilihan lain:** owner menyunting kalimat itu di `/timeline` sebelum rilis, dan halaman tetap menampilkan apa pun isi panel.
- **Usulan jawaban:** Tampilkan apa adanya. Q-022 lebih baru, owner menulisnya sendiri di panel, dan situs tidak menyaring isi medan owner. Versi Inggrisnya tidak memuat klaim itu.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-03, gate spec F-05)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-080: Seksi isi lama `about`

- **Tahap:** Feature loop (F-05)
- **Kelas:** data
- **Blocking:** ya, sebelum rilis situs
- **Pertanyaan:** Setelah halaman Tentang tayang, apa yang dilakukan pada seksi isi lama `about` (7 medan) di panel `/content`?
- **Kenapa ditanyakan:** Komponen yang membacanya (`AboutSection`) tidak dipakai halaman mana pun sejak beranda F-01, dan F-05 menghapusnya. Judul dan tiga paragraf owner disalin ke seksi baru `company` (`craft.*`) oleh migrasi F-05.
- **Pilihan lain:** pakai ulang seksi `about` untuk halaman Tentang (medan lama dan baru bercampur di satu editor).
- **Usulan jawaban:** Sama dengan Q-072, Q-076, Q-077: simpan nilainya ke `docs/discovery/isi-lama.md`, lalu hapus dengan migrasi hari rilis.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-03, gate spec F-05)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab; **dihapus 2026-12-09** (migrasi `20261209_0100`, arsip `docs/discovery/isi-lama.md`)

### Q-081: Jam buka HQ berbeda di bahasa Indonesia dan Inggris

- **Tahap:** Feature loop (F-06)
- **Kelas:** data
- **Blocking:** ya, sebelum rilis situs (tidak memblokir build)
- **Pertanyaan:** HQ Sako buka jam berapa? Panel `/outlet` menyimpan "Buka Setiap Hari, 08.00 sampai 20.00" (Indonesia) dan "Open Everyday, 07.00 to 20.00" (Inggris).
- **Kenapa ditanyakan:** Halaman Kontak dan tanya jawabnya menampilkan jam dari data outlet apa adanya, jadi pengunjung Indonesia dan Inggris membaca jam buka yang berbeda satu jam.
- **Pilihan lain:** Ferdi tahu jam yang benar dan membetulkan terjemahan yang keliru sekarang lewat satu UPDATE.
- **Usulan jawaban:** Tayang apa adanya selama build; owner membetulkan terjemahan yang keliru di `/outlet` sebelum rilis.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-04, gate spec F-06). Jam yang benar masih ditanyakan ke owner
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab, tugas owner sebelum rilis

### Q-082: Seksi isi lama `contact` dan `outlet`

- **Tahap:** Feature loop (F-06)
- **Kelas:** data
- **Blocking:** ya, sebelum rilis situs
- **Pertanyaan:** Setelah halaman Kontak tayang, apa yang dilakukan pada seksi isi lama `contact` (4 medan tersisa sesudah 21 medan `form.*` dipindah) dan `outlet` (6 medan) di panel `/content`?
- **Kenapa ditanyakan:** Komponen yang membacanya (`ContactSection`, `OutletSection`) tidak dipakai halaman mana pun sejak beranda F-01, dan F-06 menghapusnya. Medan form dipindah dan tiga medan peta disalin ke seksi baru `contacts` oleh migrasi F-06.
- **Pilihan lain:** pakai ulang seksi `contact` untuk halaman Kontak (medan lama dan baru bercampur di satu editor).
- **Usulan jawaban:** Sama dengan Q-072, Q-076, Q-077, Q-080: simpan nilainya ke `docs/discovery/isi-lama.md`, lalu hapus dengan migrasi hari rilis.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-04, gate spec F-06)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab; **dihapus 2026-12-09** (migrasi `20261209_0100`, arsip `docs/discovery/isi-lama.md`)

### Q-083: Cara menguji tampilan dan tindakan staff di panel

- **Tahap:** Feature loop (panel F-10 sampai F-24, `docs/features/10-panel.md`)
- **Kelas:** data
- **Blocking:** ya, sebelum build gelombang e panel (T24); gelombang a sampai d tidak tertahan
- **Pertanyaan:** Tampilan staff (tombol tulis tersembunyi, halaman khusus owner, sakelar habis) diuji dengan respons tiruan atau dengan akun staff sungguhan?
- **Kenapa ditanyakan:** Basis data hanya punya satu akun owner, dan API lokal menulis ke basis data produksi. Akun staff sungguhan berarti satu baris akun di produksi dan sakelar yang benar-benar mengubah menu situs.
- **Pilihan lain:** owner membuat satu akun staff di `/pengguna` untuk uji tangan sebelum rilis, lalu menonaktifkannya.
- **Usulan jawaban:** Respons tiruan lewat `capture-panel.mjs --role staff` (sesi owner, `/auth/me` ditiru berperan staff dengan izin dari `permissions.ts`, semua tulis ditiru atau diblokir), ditambah uji Supertest pagar server (K26). Uji tangan dengan akun staff sungguhan boleh dilakukan owner sebelum rilis, tidak memblokir build.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-07, gate spec panel)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-084: Tabel `page_seo` dari desain sistem

- **Tahap:** Feature loop (F-07 dan F-08, `docs/features/07-bahasa-seo.md`)
- **Kelas:** data
- **Blocking:** ya, sebelum T2 dan T5 F-07/F-08
- **Pertanyaan:** Apakah tabel `page_seo` dan `page_seo_translation` dari desain sistem tetap dibangun?
- **Kenapa ditanyakan:** Judul dan deskripsi tiap halaman sudah tersimpan di seksi isi (`*.meta.*`) sejak F-02 sampai F-06 dan disunting owner di `/content`; beranda di `/seo`. Tabel baru berarti dua tempat untuk judul yang sama.
- **Pilihan lain:** bangun `page_seo` (migrasi, modul API, form panel, pemindahan 10 medan `meta`) supaya gambar berbagi dan izin indeks bisa per halaman.
- **Usulan jawaban:** Tidak dibangun. Desain sistem diperbarui; gambar berbagi dan izin indeks satu untuk seluruh situs di `/seo`.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-09, gate spec F-07/F-08)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab

### Q-085: Host kanonik situs

- **Tahap:** Feature loop (F-08)
- **Kelas:** isi dan merek
- **Blocking:** ya, sebelum rilis situs; tidak memblokir build
- **Pertanyaan:** Apakah domain kopijangkar.com milik Jangkar dan sudah aktif, dan alamat utamanya `https://www.kopijangkar.com` atau `https://kopijangkar.com`?
- **Kenapa ditanyakan:** `/seo` berisi `https://www.kopijangkar.com`, `DEPLOY.md` mencontohkan `https://kopijangkar.com`. Kanonik, `hreflang`, peta situs, dan data terstruktur harus memakai satu host, dan host lain dialihkan ke sana.
- **Usulan jawaban:** `https://www.kopijangkar.com` seperti yang owner isi; apex dialihkan 308 di Vercel.
- **Jawaban klien:**
  - [x] Setuju dengan usulan (Ferdi, 2026-12-09, gate spec F-07/F-08)
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** dijawab
