# PRD: Jangkar Coffee Industry, revamp dan Business Intelligence

| | |
| --- | --- |
| Status | Disetujui Ferdi di gate tahap 3, 2026-11-26 |
| Tahap pipeline | 3. PRD |
| Tanggal | 2026-11-26 |
| Rujukan | `00-brief.md`, `domain/glossary.md`, `domain/rules.md` (R-001 sampai R-087), `domain/lifecycle.md`, `questions-for-client.md`, `discovery/existing-audit.md` |

## Ringkasan produk

Satu ekosistem dengan tiga bagian yang dibangun berurutan:

1. **Situs publik dua bahasa** yang berubah dari satu halaman panjang menjadi lima halaman: Beranda, Produk, Menu, Tentang, dan Kontak. Roastery menjadi identitas utama, Coffee Industry menjadi bukti kapabilitas, dan Semendo turun menjadi satu origin dan produk heritage (input §3, §4, Q-025, Q-026, Q-027).
2. **Panel admin yang diredesign** tanpa kehilangan satu pun halaman, operasi, atau peran yang berjalan sekarang (input §8, §10).
3. **Business Intelligence** di dalam panel, hanya untuk owner, yang mengumpulkan data delapan kanal penjualan secara baca saja lewat impor laporan resmi lebih dulu dan API per kanal begitu aksesnya ada. Ia menghitung dari penjualan kotor sampai laba kontribusi, dan berhenti di situ (input §11 sampai §17, R-055).

**Urutan pembangunan.** Situs dan redesign panel lebih dulu karena keduanya tidak bergantung pada platform mana pun. BI dibangun paling akhir, sesuai keputusan gate tahap 2, supaya pertanyaan owner yang masih terbuka sempat terjawab. Integrasi API menyusul per kanal saat platform membuka akses. Semua fitur di bawah berprioritas **wajib** untuk rilis penuh kecuali ditandai **nanti**; urutan ini mengatur kapan, bukan apakah.

**Batas rilis pertama (Ferdi, 2026-11-30).** Jangkar boleh dirilis begitu revamp selesai: situs publik F-01 sampai F-09 dan panel F-10 sampai F-24. BI (F-30 sampai F-52) tidak menahan rilis selama Ferdi belum memberi API key atau belum meminta BI dilanjutkan. Kutipan verbatim di `input.md`, 2026-11-30.

## Role

| Role | Deskripsi | Perkiraan jumlah pengguna | Sumber |
| --- | --- | --- | --- |
| Owner | Pemilik usaha. Mengelola isi situs dan akun panel, dan satu-satunya yang melihat dan mengubah data BI | 1 akun hari ini. Disarankan 2, supaya satu owner bisa menolong owner lain yang lupa kata sandi | Sistem berjalan, Q-001, Q-057 |
| Staff | Menandai menu habis, menyusun menu keliling, membaca pesan kontak, dan melihat sebagian katalog. Tidak melihat BI sama sekali | 0 akun saat audit; jumlah ke depan belum diketahui | Sistem berjalan, Q-001, Q-002 |
| Pengunjung | Tanpa akun. Calon pembeli biji dan kopi kemasan, pelanggan outlet dan armada, mitra grosir dan reseller | Tidak dibatasi; mayoritas dari ponsel | Brief, `CLAUDE.md` |

Satu akun memegang satu peran, dan tidak ada peran baru (Q-002). Pelaku bukan manusia di alur BI adalah **jadwal** (sinkronisasi dan versi yang mulai berlaku) dan **data platform** (webhook, laporan), seperti tercatat di `lifecycle.md`.

## Fitur per role

### Situs publik

| ID | Fitur | Owner | Staff | Pengunjung | Aturan terkait | Sumber | Prioritas |
| --- | --- | --- | --- | --- | --- | --- | --- |
| F-01 | Mengenal Jangkar dari beranda: positioning roastery, pratinjau Produk, proses sangrai, pratinjau Menu, Coffee Industry (outlet, keliling, grosir, marketplace), pratinjau Tentang, dan kontak singkat. Setiap pratinjau menaut ke halamannya | lihat | lihat | lihat | R-085 | input §4, Q-020, Q-025 | wajib |
| F-02 | Melihat produk roastery: biji per origin dan kopi kemasan dengan harga, cara membeli (marketplace, Roastery Corner di outlet, grosir dan reseller lewat WhatsApp), dan bagian sendiri per produk dengan tautan langsung | lihat | lihat | lihat | R-082, R-085 | input §4, Q-023, Q-024, Q-026, Q-062 | wajib |
| F-03 | Melihat menu outlet per kategori, dengan item habis dicoret dan dilabeli | lihat | lihat | lihat | R-078, R-079 | input §4 | wajib |
| F-04 | Melihat menu Jangkar Keliling di tab tersendiri pada halaman Menu, dalam kelompok Coffee dan Non-Coffee, dengan keterangan jadwal titik henti menyusul | lihat | lihat | lihat | R-078, R-080 | Q-027, `CLAUDE.md` bagian Keliling | wajib |
| F-05 | Mengenal perusahaan: identitas, proses dari biji mentah sampai cangkir, perjalanan dalam tonggak, dan kapabilitas industri. Tahun tidak tampil sampai owner memberikannya | lihat | lihat | lihat | R-085 | input §4, Q-022, Q-036 | wajib |
| F-06 | Menghubungi dan mengunjungi Jangkar: WhatsApp, form pesan, alamat, peta, dan jam buka HQ Sako, serta tautan sosial | lihat | lihat | lihat | R-083 | input §4, Q-027 | wajib |
| F-07 | Membaca situs dalam bahasa Indonesia atau Inggris, dengan pengalihan awal menurut bahasa peramban dan pengganti bahasa di setiap halaman | lihat | lihat | lihat | - | Sistem berjalan, input §6 | wajib |
| F-08 | Ditemukan mesin pencari dan mesin jawaban: judul dan deskripsi per halaman, peta situs, aturan robot, data terstruktur untuk organisasi, lokasi, produk, menu, dan jejak halaman, dengan satu nama resmi "Jangkar Coffee Industry" | lihat | lihat | lihat | R-083, R-085 | input §7, Q-021, Q-037 | wajib |
| F-09 | Membaca tanya jawab faktual di halaman Kontak: alamat, jam buka, cara membeli biji, grosir, dan kanal pesan antar | lihat | lihat | lihat | R-085 | input §7, Q-064 (dijawab 2026-12-04: lima pasangan) | wajib |

**Perubahan cakupan F-01 dan F-05 (2026-12-01, masukan owner lewat Ferdi, gate visual F-01 dibuka ulang).** Proses sangrai panjang (babak corong, drum, bak pendingin, siklon) keluar dari beranda F-01 dan menjadi isi "proses dari biji mentah sampai cangkir" di Tentang F-05, bersama panggung mesin 3D dan copy `home.process.*` yang dipindah ke seksi isi Tentang. Beranda memakai pembuka singkat yang berfokus pada kopi, bukan mesin. Rincian dan arahnya: `docs/design/revisi-beranda.md`. **Pilihan Ferdi di sesi E1 (2026-12-01):** pembuka P1 (biji menyusun lambang Jangkar), hub peta jalur dengan still mesin, login meja sampel, elemen pendukung di seksi beranda. Catatan Ferdi untuk mesin: "jangan sampai mesin 3d ini sia sia tidak terpakai". Karena itu F-05 memakai panggung mesin 3D (`modules/machine/`, babak uraian sampai utuh, dipindah ke `modules/about/process/` di T22) sebagai subjek proses sangrai; copy `home.process.*` dipindah ke seksi isi Tentang (pindah `section_id` dan kunci, tidak dibuat ulang); penilaian material 3D putaran 51e0e35 dan pilihan Blender (bevel, AO, tekstur) diputuskan Ferdi di F-05; babak boleh dipadatkan, ditanyakan di gate F-05.

**F-05 dibangun 2026-12-03 (sesi build).** Halaman `/id/tentang` dan `/en/about`; seksi isi `company` (59 medan, 18 dipindah dari `home`); tahun tonggak tampil dan diurut tahun (Q-078, menggantikan "Tahun tidak tampil sampai owner memberikannya": owner sudah mengisinya di panel); babak proses dipadatkan jadi empat; AO verteks di GLB mesin; lambang Cap Jangkar 999. Gate visual menunggu Ferdi. Spec: `docs/features/05-tentang.md`.

### Panel: akun dan isi situs (sistem berjalan, diredesign)

| ID | Fitur | Owner | Staff | Pengunjung | Aturan terkait | Sumber | Prioritas |
| --- | --- | --- | --- | --- | --- | --- | --- |
| F-10 | Masuk dan keluar panel dengan surel dan kata sandi, lewat halaman masuk yang beridentitas merek | proses | proses | - | R-084 | Sistem berjalan, input §8 | wajib |
| F-11 | Mengubah profil sendiri: nama dan kata sandi | kelola | kelola | - | R-084 | Sistem berjalan | wajib |
| F-12 | Mengelola akun panel: membuat, mengubah nama dan peran, menonaktifkan, menyetel ulang kata sandi, dan menghapus | kelola | - | - | R-084 | Sistem berjalan, Q-057 | wajib |
| F-13 | Melihat ringkasan isi situs: jumlah produk, kategori, dan outlet, pesan baru, kunjungan per hari dan per negara, kelengkapan terjemahan, jumlah item per kanal menu, dan jejak perubahan isi terbaru | lihat | lihat | - | R-086 | Sistem berjalan | wajib |
| F-14 | Mengelola kategori menu dalam dua bahasa | kelola | lihat | - | R-079, R-081 | Sistem berjalan | wajib |
| F-15 | Mengelola menu outlet: produk, harga, kategori, gambar, dan kanal | kelola | lihat | - | R-068, R-079, R-081 | Sistem berjalan | wajib |
| F-16 | Memasang dan melepas tanda habis pada menu | proses | proses | - | R-078 | Sistem berjalan | wajib |
| F-17 | Menyusun menu keliling: memilih item kanal keliling dan mengambilnya dari menu utama | kelola | kelola | - | R-080 | Sistem berjalan | wajib |
| F-18 | Mengelola produk roastery dan tautan marketplace-nya | kelola | lihat | - | R-081, R-082 | Sistem berjalan | wajib |
| F-19 | Mengelola data outlet HQ: alamat, koordinat dan tanda perkiraannya, jam buka | kelola | lihat | - | R-083 | Sistem berjalan | wajib |
| F-20 | Menyunting isi teks dan gambar situs dalam dua bahasa, per halaman, termasuk isi halaman baru dan tanya jawab Kontak | kelola | - | - | R-085 | Sistem berjalan, input §4, §6 | wajib |
| F-21 | Mengelola tonggak perjalanan | kelola | - | - | R-085 | Sistem berjalan, Q-036 | wajib |
| F-22 | Mengatur metadata pencarian per halaman: judul, deskripsi, kata kunci, gambar berbagi, dan izin diindeks | kelola | - | - | - | Sistem berjalan, input §7 | wajib |
| F-23 | Mengelola nomor, surel, alamat, dan tautan delapan platform sosial | kelola | - | - | - | Sistem berjalan | wajib |
| F-24 | Membaca pesan kontak masuk dan menandainya sudah dibaca; owner juga menghapusnya | kelola | proses | - | - | Sistem berjalan | wajib |

### Business Intelligence (owner saja)

Kolom Staff dan Pengunjung bernilai **-** untuk semua fitur di bagian ini, ditegakkan di server (R-066). Kolomnya tidak diulang.

| ID | Fitur | Owner | Aturan terkait | Sumber | Prioritas |
| --- | --- | --- | --- | --- | --- |
| F-30 | Melihat ringkasan bisnis per periode: penjualan kotor, penjualan bersih, diskon ditanggung toko dan ditanggung platform, potongan platform, potongan owner, laba kontribusi aktual dan estimasi yang terpisah, uang diterima, settlement tertunda, jumlah pesanan, nilai rata-rata pesanan, angka per kanal, tren penjualan dan laba, produk terlaris dari kanal berincian, dan kontribusi kanal. Setiap angka membawa status kualitasnya, label "tanpa tunai" bila memuat QRIS, dan keterangan "belum dijawab owner" bila terdampak | lihat | R-002, R-003, R-004, R-009, R-010, R-012, R-023, R-027, R-028, R-029, R-031, R-033, R-034, R-035, R-037, R-038, R-040, R-042, R-043, R-054, R-055, R-058, R-066, R-076 | input §13A, §14 | wajib |
| F-31 | Melihat daftar periksa: pesanan yang tidak cocok dengan pencairan, selisih yang belum dijelaskan, settlement terlambat, item belum dipetakan, produk tanpa modal, sinkronisasi gagal, impor ditolak, perubahan status pesanan yang tidak dikenal, dan cadangan data yang lebih tua dari 7 hari (ditambahkan di gate tahap 4). Menu Bisnis memberi tanda angka | lihat | R-011, R-041, R-042, R-045, R-048, R-050 | input §17, Q-059 | wajib |
| F-32 | Menganalisis pendapatan menurut kanal, periode, produk, kategori, dan status pesanan | lihat | R-002, R-004, R-016, R-023, R-027, R-028, R-029, R-033, R-034, R-037 | input §13B, Q-060 | wajib |
| F-33 | Memeriksa pesanan semua kanal: daftar dengan saringan kanal, tanggal, status pesanan, status settlement, status kualitas, dan jalur data; rincian per pesanan berisi item, setiap komponen uang dengan label sumbernya, baris keuangan, tanggal order, bayar, dan selesai, pencairan, dan catatan mentah. Owner bisa menambah catatan tanpa mengubah angka. Tidak ada aksi yang menyentuh platform | lihat | R-006, R-007, R-008, R-010, R-011, R-014, R-015, R-016, R-017, R-021, R-022, R-026, R-031, R-035, R-065, R-068 | input §13C | wajib |
| F-34 | Memantau voucher TikTok GO: terjual, ditebus, beredar, direfund, dibatalkan, dan kedaluwarsa, dengan tanggal beli dan tanggal tebus yang terpisah | lihat | R-018, R-019, R-020, R-075 | input §11 | wajib |
| F-35 | Merekonsiliasi pencairan: daftar pencairan, pesanan yang dicakupnya, settlement perkiraan dan aktual, selisih dan statusnya, potongan non-pesanan, settlement tertunda beserta umurnya, dan alasan selisih yang diisi owner | proses | R-031, R-039, R-040, R-041, R-042, R-043, R-044, R-045, R-069 sampai R-075 | input §16, §17 | wajib |
| F-36 | Menganalisis laba per produk dari kanal berincian: harga jual per kanal, modal, potongan per kanal, laba kotor, laba kontribusi, margin, dan tanda di bawah target. Produk tanpa modal dan item belum dipetakan tampil "belum tersedia" | lihat | R-004, R-012, R-048, R-050, R-052, R-053, R-054, R-058, R-087 | input §13D, Q-035 | wajib |
| F-37 | Mengatur modal per produk bertanggal berlaku, dengan riwayat versi, penghapusan versi yang salah, peringatan salah ketik, dan impor sekali dari spreadsheet owner | kelola | R-032, R-046, R-047, R-048, R-049, R-052, R-063, R-064 | input §13E, Q-034 | wajib |
| F-38 | Mengatur harga cadangan per produk per kanal bertanggal berlaku, untuk kanal yang datanya tidak membawa harga | kelola | R-005, R-032, R-047, R-063, R-064 | input §13E, Q-012 | wajib |
| F-39 | Mengatur persentase modal QRIS bertanggal berlaku | kelola | R-051, R-063, R-064 | Q-043 | wajib |
| F-40 | Mengatur satu target margin kontribusi bertanggal berlaku untuk semua produk | kelola | R-063, R-087 | input §13E, Q-061 | wajib |
| F-41 | Mengatur potongan owner dari tiga jenis, dengan dasar hitung, kanal, produk, tanggal berlaku, sumber, dan tanda pengganti komponen platform | kelola | R-032, R-059, R-060, R-061, R-062, R-063, R-064 | input §13F, Q-044 | wajib |
| F-42 | Mengatur parameter perhitungan bertanggal berlaku: perlakuan PBJT per kanal, status PKP, dan batas terlambat cair per kanal. Begitu diisi, keterangan "belum dijawab owner" yang terkait hilang | kelola | R-035, R-036, R-042, R-063, R-064, R-076, R-077 | input §13F | wajib |
| F-43 | Memetakan item platform ke produk katalog, dengan daftar item yang belum dipetakan dan jumlah pesanannya | kelola | R-014, R-050 | input §12.2 | wajib |
| F-44 | Mengimpor laporan resmi kanal: unggah, pratinjau pesanan baru, yang sudah ada, dan galat, lalu komit atau buang, dan menghapus batch yang salah | kelola | R-013, R-014, R-022, R-026, R-064, R-065, R-067, R-068, R-069 sampai R-075 | input §12.4 | wajib |
| F-45 | Memantau sumber data kanal: status koneksi dan kredensial tanpa isinya, sinkronisasi terakhir dan riwayatnya, galat, ketersediaan dan kelengkapan data per kanal, dan batas laju bila platform memberikannya. Owner bisa meminta ambil ulang bila API kanal itu mendukungnya | proses | R-006, R-014 | input §13G, Q-005 | wajib |
| F-46 | Menghubungkan dan memutus akun kanal lewat jalur otorisasi resmi platform, per kanal setelah platform menyetujui akses API | kelola | R-006 | input §13G, §15 | nanti |
| F-47 | Melihat laporan harian, bulanan, enam bulan, dan tahunan, dengan status aktual, estimasi, dan keterbatasan data. Laporan penjualan memakai tanggal pengakuan, laporan uang diterima memakai tanggal pencairan | lihat | R-010, R-012, R-013, R-027, R-028, R-029, R-064, R-076 | input §13H, §14 | wajib |
| F-48 | Mengekspor laporan dan daftar pesanan sebagai CSV, dengan status kualitas dan label sumber di setiap baris | proses | R-007, R-010, R-012, R-067 | input §13H, Q-058 | wajib |
| F-49 | Menutup bulan buku setelah dicocokkan dengan pencairan, dan membukanya kembali dengan alasan tertulis | proses | R-022, R-064, R-067 | Q-046 | wajib |
| F-50 | Membaca jejak perubahan keuangan: siapa, kapan, dan apa yang berubah | lihat | R-067 | input §13F, Q-055 | wajib |
| F-51 | Mencatat refund pembayaran QRIS yang dikembalikan di luar QRIS: tanggal, nominal, dan alasan, dan menghapus refund yang salah dicatat | kelola | R-024, R-068 | input 2026-11-26, Q-048 | wajib |
| F-52 | Menandai setiap QRIS di rekening Jangkar sebagai Outlet HQ Sako atau Jangkar Keliling, supaya pembayaran QRIS terpisah per kanal bila data transaksinya menunjukkan QRIS yang dipakai | kelola | R-002 | Q-004 | wajib |

Legenda: **kelola** = membuat, mengubah, menghapus · **proses** = mengubah status atau menjalankan aksi (masuk, menandai, menutup, mengekspor) tanpa memiliki datanya · **lihat** = hanya melihat · **-** = tidak punya akses. Batasan per data ada di kolom Aturan terkait. Di bagian BI, pesanan dan baris keuangan tidak pernah dihapus satu per satu; yang boleh dihapus owner hanya isian owner dan batch impor yang salah, dan setiap penghapusan tercatat (R-068).

Nomor F-25 sampai F-29 sengaja kosong, supaya fitur panel yang ditemukan kemudian tidak menggeser nomor fitur BI.

## Daftar halaman

### Situs publik

Alamat Indonesia dan Inggris mengikuti pola yang Ferdi pilih di Q-026 (`/id/produk`, `/en/products`). Alamat Tentang dan Kontak di bawah adalah turunan pola itu, dan masih boleh diubah di system design.

| Halaman | Role | Tujuan | Pola | Fitur |
| --- | --- | --- | --- | --- |
| Beranda (`/id`, `/en`) | Pengunjung | Mengenal Jangkar dan menuju halaman lain | halaman publik | F-01, F-07, F-08 |
| Produk (`/id/produk`, `/en/products`) | Pengunjung | Memilih dan membeli biji dan kopi kemasan | halaman publik | F-02, F-07, F-08 |
| Menu (`/id/menu`, `/en/menu`), tab Outlet dan Keliling | Pengunjung | Melihat yang bisa dipesan di gerai dan di armada | halaman publik | F-03, F-04, F-07, F-08 |
| Tentang (`/id/tentang`, `/en/about`) | Pengunjung | Memahami siapa Jangkar dan cara kerjanya | halaman publik | F-05, F-07, F-08 |
| Kontak (`/id/kontak`, `/en/contact`) | Pengunjung | Menghubungi, menemukan HQ Sako, dan menjawab pertanyaan faktual | halaman publik | F-06, F-07, F-08, F-09 |
| Halaman tidak ditemukan | Pengunjung | Mengarahkan kembali ke halaman yang ada | halaman publik | F-07 |

### Panel: akun dan isi situs

Semua halaman ini sudah berjalan dan tetap ada setelah redesign dengan operasi dan peran yang sama.

| Halaman | Role | Tujuan | Pola | Fitur |
| --- | --- | --- | --- | --- |
| Masuk | Owner, Staff | Masuk ke panel | form | F-10 |
| Ringkasan situs (halaman pertama setelah masuk) | Owner, Staff | Melihat keadaan isi situs dan kunjungan | dashboard | F-13 |
| Kategori | Owner kelola, Staff lihat | Mengatur kelompok menu | daftar | F-14 |
| Menu utama | Owner kelola, Staff tanda habis | Mengatur menu outlet | daftar | F-15, F-16 |
| Menu keliling | Owner, Staff | Menyusun menu armada | daftar | F-17 |
| Produk roastery | Owner kelola, Staff lihat | Mengatur produk kemasan dan tautan marketplace | daftar | F-18 |
| Outlet | Owner kelola, Staff lihat | Mengatur data HQ Sako | form | F-19 |
| Isi situs | Owner | Menyunting teks dan gambar per halaman situs | form | F-20 |
| Timeline | Owner | Mengatur tonggak perjalanan | daftar | F-21 |
| SEO | Owner | Mengatur metadata pencarian per halaman | form | F-22 |
| Kontak dan sosial | Owner | Mengatur data kontak dan sosial | form | F-23 |
| Pesan | Owner, Staff | Membaca pesan kontak masuk | daftar | F-24 |
| Profil | Owner, Staff | Mengubah nama dan kata sandi sendiri | form | F-11 |
| Pengguna | Owner | Mengelola akun panel | daftar | F-12 |

### Panel: Bisnis (owner saja)

Dua belas halaman. Peta navigasi di tahap 5 boleh menggabungkan beberapa di antaranya menjadi tab dalam satu halaman. Semuanya berada di balik pengalih "Kelola situs" dan "Bisnis" di atas sidebar (Q-038).

| Halaman | Role | Tujuan | Pola | Fitur |
| --- | --- | --- | --- | --- |
| Ringkasan bisnis | Owner | Melihat kondisi pendapatan, potongan, uang diterima, dan laba, lalu tahu apa yang perlu ditindak | dashboard | F-30, F-31 |
| Pendapatan | Owner | Membandingkan pendapatan antarkanal, periode, produk, dan kategori | dashboard | F-32 |
| Pesanan | Owner | Memeriksa satu pesanan sampai ke komponen dan sumbernya, dan mencatat refund QRIS | daftar dengan rincian | F-33, F-48, F-51 |
| Voucher TikTok GO | Owner | Melihat voucher dari terjual sampai ditebus atau kedaluwarsa | daftar dengan rincian | F-34 |
| Pencairan | Owner | Mencocokkan uang yang cair dengan pesanan dan menjelaskan selisih | daftar dengan rincian | F-35 |
| Laba per produk | Owner | Melihat produk mana yang menguntungkan di kanal mana | daftar | F-36 |
| Harga dan modal | Owner | Mengisi modal, harga cadangan, persentase modal QRIS, dan target margin | daftar dengan form | F-37, F-38, F-39, F-40 |
| Potongan dan parameter | Owner | Mengisi potongan owner, parameter perhitungan, dan penanda QRIS per lokasi | daftar dengan form | F-41, F-42, F-52 |
| Pemetaan produk | Owner | Menghubungkan item platform ke produk katalog | daftar | F-43 |
| Data kanal | Owner | Mengimpor laporan dan memantau sinkronisasi per kanal | daftar dengan rincian | F-44, F-45, F-46 |
| Laporan | Owner | Membaca dan mengekspor laporan periodik, dan menutup bulan buku | dashboard | F-47, F-48, F-49 |
| Jejak perubahan keuangan | Owner | Melihat siapa mengubah apa di data keuangan | daftar | F-50 |

## Alur pengguna

### Alur 1: Pengunjung membeli biji kopi

1. Pengunjung membuka Beranda dari pencarian atau tautan sosial, membaca hero dan pratinjau Produk, lalu menuju halaman Produk.
2. Di Produk ia memilih origin atau kemasan dan melihat harga beserta satuannya.
3. Ia menekan tombol Shopee atau Tokopedia dan pindah ke marketplace, atau menekan WhatsApp untuk pesanan grosir dan reseller.
4. **Gagal:** produk belum punya tautan marketplace, maka tombolnya tampil tidak aktif (R-082). API mati saat situs dibangun, maka situs memakai isi cadangan dan tetap tayang. Alamat yang tidak ada membuka halaman tidak ditemukan dengan tautan kembali.

### Alur 2: Pengunjung mencari menu lalu datang ke HQ Sako

1. Pengunjung membuka Menu, tab Outlet, dan membaca menu per kategori. Item habis tampil dicoret dan berlabel (R-078).
2. Ia pindah ke tab Keliling bila mencari menu armada (R-080).
3. Ia membuka Kontak untuk alamat, jam buka, dan peta, lalu menekan petunjuk arah.
4. **Gagal:** koordinat HQ masih perkiraan, maka petunjuk arah memakai alamat teks (R-083).

### Alur 3: Pengunjung mengirim pesan

1. Pengunjung mengisi nama, kontak, dan pesan di Kontak, lalu mengirim.
2. Ia melihat konfirmasi bahwa pesan terkirim. Pesan muncul di halaman Pesan di panel.
3. **Gagal:** medan wajib kosong atau formatnya salah, maka pesan galat tampil di medan itu dan isian tidak hilang. Terlalu banyak kiriman dari satu pengunjung, maka ia diminta mencoba lagi nanti. Server tidak bisa dihubungi, maka pengunjung diarahkan ke WhatsApp.

### Alur 4: Staff menandai menu habis

1. Staff masuk panel dan membuka Menu utama.
2. Ia memasang tanda habis pada satu produk. Menu situs menampilkan perubahan itu (R-078).
3. **Gagal:** sesi habis, maka staff diarahkan ke Masuk lalu kembali ke halaman tadi. Staff membuka alamat halaman Bisnis secara langsung, maka server menolak dan panel menampilkan halaman tanpa akses (R-066).

### Alur 5: Masuk panel dan lupa kata sandi

1. Owner atau staff memasukkan surel dan kata sandi di halaman Masuk.
2. **Gagal:** kata sandi salah, maka pesan umum tampil tanpa menyebut medan mana yang salah, dan percobaan beruntun dibatasi. Akun nonaktif ditolak.
3. Staff yang lupa kata sandi meminta owner menyetelnya ulang di halaman Pengguna, lalu menggantinya sendiri di Profil (R-084).
4. Owner yang lupa kata sandi meminta owner lain menyetelnya ulang. Bila hanya ada satu owner, developer yang membantu (Q-057).

### Alur 6: Owner mengimpor laporan kanal

1. Owner membuka Data kanal, memilih kanal, dan mengunggah berkas laporan resmi.
2. Panel menampilkan pratinjau: jumlah pesanan baru, yang sudah ada, dan baris yang galat.
3. Owner mengomit, dan angka di Ringkasan bisnis, Pesanan, dan Laporan ikut berubah.
4. **Gagal:** format berkas tidak dikenali, maka batch ditolak tanpa satu baris pun masuk. Berkas yang sama diunggah lagi, maka pratinjau menyatakan nol pesanan baru (R-014). Batch menyentuh bulan yang sudah ditutup, maka perubahannya menjadi penyesuaian periode lalu di bulan terbuka (R-064). Batch ternyata salah, maka owner menghapusnya utuh lalu mengunggah berkas yang benar (R-065). Bila batch menyentuh bulan yang sudah ditutup, bulan itu dibuka dulu.

### Alur 7: Owner mengisi modal dan melihat laba per produk

1. Owner membuka Pemetaan produk dan menghubungkan item platform yang belum dipetakan ke produk katalog (R-050).
2. Ia membuka Harga dan modal dan mengisi modal per produk dengan tanggal berlaku (R-046).
3. Ia membuka Laba per produk dan membaca laba kontribusi dan margin per produk per kanal.
4. **Gagal:** modal sama atau lebih besar dari harga jual, maka panel memberi peringatan dan owner tetap bisa menyimpan (R-032). Tanggal berlaku jatuh di bulan yang sudah ditutup, maka penyimpanan ditolak dengan pilihan membuka bulan itu atau memilih tanggal lain (R-064). Produk belum punya modal, maka labanya tampil "belum tersedia" (R-048).

### Alur 8: Owner merekonsiliasi pencairan dan menutup bulan

1. Owner membuka Pencairan dan melihat pencairan bulan lalu beserta selisihnya.
2. Untuk setiap selisih yang belum dijelaskan, owner menulis alasannya (R-041).
3. Owner membuka Laporan, memilih bulan itu, lalu menutupnya. Angkanya tersimpan sebagai potret (R-064).
4. **Gagal:** owner mencoba menutup bulan yang sedang berjalan, maka panel menolaknya. Data terlambat tiba untuk bulan yang sudah ditutup, maka ia menjadi penyesuaian periode lalu di bulan terbuka (R-022). Owner perlu mengubah bulan yang ditutup, maka ia membukanya kembali dengan alasan tertulis.

### Alur 9: Owner melihat Ringkasan bisnis setiap hari

1. Owner membuka Ringkasan bisnis. Periode bawaannya hari ini (R-028).
2. Ia membaca angka utama, status kualitasnya, label "tanpa tunai", dan keterangan "belum dijawab owner" (R-003, R-076).
3. Ia membuka daftar periksa dan menindaklanjuti setiap jenis dari halaman tujuannya.
4. **Kosong:** belum ada data dari kanal mana pun, maka halaman menjelaskan langkah pertama (impor laporan di Data kanal), tidak menampilkan nol. Kanal tanpa data tampil "tidak tersedia" (R-009).

### Alur 10: Owner menjawab pertanyaan perhitungan lewat panel

1. Owner membuka Harga dan modal dan mengisi persentase modal QRIS (R-051), atau membuka Potongan dan parameter bila ada yang berubah, misalnya Jangkar mulai memungut PBJT (R-077).
2. Bulan yang masih terbuka dihitung ulang, bulan yang sudah ditutup mendapat penyesuaian periode lalu, dan keterangan "belum dijawab owner" yang terkait hilang (R-076).
3. **Gagal:** tanggal berlaku jatuh di bulan tertutup, maka berlaku R-064 seperti di Alur 7.

### Alur 11: Sinkronisasi kanal gagal

1. Jadwal menjalankan sinkronisasi untuk kanal yang sudah terhubung lewat API.
2. **Gagal:** galat autentikasi, batas laju, atau platform mati, maka sinkronisasi tercatat gagal atau sebagian, data yang terambil tetap disimpan, dan daftar periksa owner bertambah.
3. Owner membuka Data kanal, membaca galatnya, dan meminta ambil ulang bila kanal itu mendukungnya. Ambil ulang adalah sinkronisasi baru, bukan pengulangan yang lama (`lifecycle.md`).

## Aturan bisnis

Rujukan lengkap per fitur ada di tabel fitur. **Tahap 4 (2026-11-26):** kesembilan aturan di tabel ini menjadi `terkonfirmasi` setelah Ferdi menyetujui usulan Q-049 sampai Q-055 di dialog system design, jadi tidak ada lagi aturan `asumsi`. Tabelnya dibiarkan sebagai catatan dari mana aturan itu datang. Kebutuhan aturan baru untuk F-36 ditanyakan sebagai Q-068.

Tabel ini memuat 9 aturan yang di tahap 3 masih `asumsi` dan fitur yang bergantung padanya. Semua aturan lain yang dirujuk PRD berstatus `terkonfirmasi` atau `turunan`. R-069 sampai R-075 (komponen per kanal) menjadi `terkonfirmasi` di gate: medan API mengikuti dokumentasi resmi, dan kolom laporan impor ditetapkan dari contoh berkas per kanal (Q-018).

| Aturan | Isi singkat | Dipakai di fitur | Menunggu |
| --- | --- | --- | --- |
| R-011 | Arti dan urutan status kualitas | F-31, F-33 | Q-050 |
| R-029 | Batas periode tampilan | F-30, F-32, F-47 | Q-053 |
| R-031 | Pembulatan per komponen per pesanan | F-30, F-33, F-35 | Q-051 |
| R-032 | Peringatan salah ketik | F-37, F-38, F-41 | Q-051 |
| R-041 | Selisih settlement dan ambang pembulatan | F-31, F-35 | Q-051 |
| R-042 | Settlement tertunda dan batas terlambat | F-30, F-31, F-35, F-42 | Q-052 |
| R-043 | Potongan non-pesanan | F-30, F-35 | Q-049 |
| R-052 | Varian, tambahan berbayar, kemasan antar | F-36, F-37 | Q-054 |
| R-067 | Jejak audit keuangan | F-44, F-48, F-49, F-50 | Q-055 |

Selama contoh berkas (Q-018) belum ada dan angka persentase modal QRIS belum diisi, BI menghitung menurut R-076, yang sudah `terkonfirmasi`. Pertanyaan owner lain dijawab dalam sesi bersama owner pada 2026-11-26.

## Kebutuhan non-fungsional

| Kebutuhan | Isi | Sumber |
| --- | --- | --- |
| Performa situs | LCP di bawah 2,5 detik pada 4G, CLS di bawah 0,1, INP di bawah 200 ms, diuji di lebar 360 px. Efek 3D dan latar WebGL hanya di dalam pagar `PROJECT-SPEC.md` | `CLAUDE.md`, brief |
| Aksesibilitas | Kontras teks 4,5:1 dan UI 3:1, mode gerak dikurangi menjadi halaman statis yang bersih, warna tidak pernah jadi satu-satunya pembawa makna, fokus selalu terlihat, target sentuh 44 px | `CLAUDE.md` |
| Perangkat | Pengunjung mayoritas dari ponsel Android kelas menengah. Owner memakai ponsel untuk ringkasan dan daftar periksa, laptop untuk impor, pengaturan, rekonsiliasi, dan laporan (asumsi). Semua halaman panel tetap bisa dipakai di 360 px | `CLAUDE.md`, Q-063 (asumsi) |
| Bahasa | Situs Indonesia dan Inggris, ditulis sebagai teks masing-masing, bukan terjemahan kalimat per kalimat. Panel bahasa Indonesia | brief B6, input §6 |
| Waktu dan uang | Semua tanggal laporan dalam `Asia/Jakarta`. Uang dalam rupiah utuh | R-025, R-030 |
| Volume dan riwayat | Sekitar 1.000 sampai 5.000 transaksi per bulan di semua kanal. Tidak ada riwayat yang diimpor; data mulai dari saat dashboard dipakai | Q-013, Q-014 |
| Pembaruan data | Data API diperbarui sekali sehari pukul 04.00 WIB untuk hari sebelumnya, dengan ambil ulang manual untuk kanal yang mendukung. Data berkas diperbarui saat diunggah | Q-005 |
| Cadangan data | Tanpa biaya bulanan. Ekspor manual mingguan terenkripsi oleh Ferdi, disimpan di luar Supabase, dimulai sebelum data keuangan pertama masuk (dipilih di system design) | Q-006, Q-067, ADR-0002 |
| Ketersediaan situs | Situs tetap tayang bila API mati saat dibangun, dengan isi cadangan yang sudah ditulis ulang sesuai positioning baru | Sistem berjalan, R-085 |
| Integrasi | Hanya membaca. Kredensial platform tidak pernah tampil dan tidak pernah dikirim ke peramban | R-006, input §13G |
| Data pribadi | Data pribadi pembeli dari platform tidak disimpan selain yang perlu untuk mencegah hitung ganda. Pesan kontak dan kunjungan tidak menyimpan alamat IP mentah | glosarium Pembeli, R-086 |
| Data contoh | Selalu berlabel, tidak pernah dijumlah dengan data nyata, dan tidak pernah masuk basis data produksi | R-013, `assessment-report.md` 4.7 |
| Isi situs | Headline singkat, tanpa klaim yang belum dikonfirmasi, satu nama resmi, Semendo hanya sebagai origin dan heritage, dan kamus cadangan ikut ditulis ulang. Klaim yang dipakai, ditahan, dan diganti tercatat di Q-022. Foto asli hanya untuk mesin sangrai dan grinder, sebagai bahan model 3D atau 2.5D yang mengikuti bentuk aslinya; outlet, armada, proses, biji, dan kemasan memakai aset yang sudah ada dan ilustrasi; gambar AI tidak menggambarkan tempat, produk, atau orang Jangkar. Logo dan palet Cap Jangkar 999 tetap | input §6, R-085, Q-020 sampai Q-025, Q-028, Q-029 |
| Redesign panel | Setiap halaman mempertahankan operasi dan perannya. Setiap halaman punya keadaan kosong, memuat, dan galat. Aturan bentuk input pemilik tetap: drawer kanan untuk form panjang, modal sampai tiga medan, drawer bawah 85 persen untuk detail, toast kanan atas, dan modal lebar untuk Timeline | input §8, §10, `PROJECT-SPEC.md` |
| Angka BI | Setiap angka punya definisi di glosarium dan sumber yang terlihat. Estimasi tidak pernah tampil sebagai aktual, dan laba tidak pernah dinamai "laba bersih" atau "laba usaha" | R-007, R-010, R-012, R-055 |

## Bukan target (non-goal)

- Sistem kasir, pemindai QR, pembuatan dan penebusan voucher, pembayaran, dan perubahan apa pun di platform (input §11, §12.1, R-006).
- Pencatatan penjualan tunai (Q-009).
- Jumlah terjual per menu untuk penjualan QRIS (Q-010).
- Biaya tetap bulanan dan laba operasional (Q-033, R-055).
- Pemilahan pendapatan menurut metode pembayaran dan atribusi kreator di rilis pertama. ⚠ Mengurangi scope, disetujui Ferdi di Q-060. Ditambahkan per kanal setelah contoh laporannya membuktikan datanya ada.
- Halaman sendiri per produk roastery di rilis pertama (Q-062).
- Pemberitahuan lewat surel atau WhatsApp (Q-059), dan tautan setel ulang kata sandi lewat surel (Q-057).
- Ekspor Excel dan PDF (Q-058).
- Jumlah armada, titik henti, dan jadwal Jangkar Keliling (`CLAUDE.md` bagian Keliling).
- Peran baru selain owner dan staff (Q-002).
- Mengubah alamat surel akun panel (R-084).
- Aplikasi mobile dan API untuk pihak lain (brief, Scope).
- Layanan agregator berbayar untuk menarik data, sampai Q-019 dijawab lain.

## Asumsi dan pertanyaan terbuka

**Asumsi PRD.**

1. Semua halaman dan operasi panel yang berjalan masih dipakai (brief, asumsi 1). Kalau ada yang tidak dipakai, redesign bisa lebih ramping.
2. Halaman Tentang dan Kontak memakai alamat berbahasa seperti pola Produk yang dipilih di Q-026.
3. Q-063 (perangkat owner) dan Q-064 (tanya jawab di Kontak) memakai usulannya sampai dijawab lain.

**Masih terbuka dari owner:** Q-018, contoh berkas per kanal yang datanya masuk lewat impor; owner belum bisa mengirimnya (2026-11-26). Angka persentase modal QRIS diisi owner sendiri di panel (Q-043).

**Yang ditutup potongan owner dan yang tidak** (pertanyaan Ferdi di gate, 2026-11-26). Potongan owner dalam persen atau rupiah sudah ada di F-41, dengan lima dasar hitung (R-060) dan tanda pengganti komponen platform (R-061). Bersama acuan dokumentasi API, ia menutup semua penghalang hitungan: komponen biaya yang tidak dikirim platform, pajak yang dibayar di luar aplikasi, dan kemasan antar. PBJT dan persentase modal QRIS juga isian owner (F-42, F-39). Tiga hal tidak bisa ditutup potongan, karena bukan potongan. Yang ketiga sudah selesai:

1. **Angka dan menu terjual dari kanal yang belum punya akses API.** Ini angka yang sama yang dipakai sistem, hanya sumbernya berbeda. Potongan mengurangi angka, tapi tidak bisa menciptakan nominal dan menu terjual. Untuk QRIS yang dibutuhkan hanya nominal per pembayaran (R-004). Kanal tanpa API membawa angka itu lewat berkas laporan unduhan, dan importernya butuh satu contoh berkas untuk tahu kolom mana yang berisi nominal, nama menu, dan jumlah (Q-018). QRIS termasuk di sini, karena rekeningnya tabungan perorangan dan Mandiri API butuh Giro atas nama usaha (Q-039). Owner belum bisa mengirim contohnya (2026-11-26).
2. **Uang diterima.** Artinya dana yang benar-benar ditransfer platform ke rekening Jangkar setelah komisi dan biayanya dipotong, misalnya pencairan GrabFood atau pencairan QRIS dari Mandiri. Ini bukan uang tunai; tunai tetap tidak dihitung (Q-009). Hanya data pencairan yang boleh disebut uang diterima (R-040). Potongan hanya menghasilkan settlement perkiraan.
3. **Pesanan platform yang dibayar lewat QRIS Jangkar** (Q-047). Dijawab Ferdi setelah gate: tidak pernah terjadi (R-023, `terkonfirmasi`).

Dua yang tersisa tidak menghalangi system design maupun pembangunan mesin hitung. Keduanya hanya menentukan kapan kanal tertentu mulai punya angka.

**Sebelum tahap berikutnya.** Semua pertanyaan blocking sudah dijawab kecuali Q-018, dalam sesi bersama owner pada 2026-11-26. Yang tersisa tidak blocking:

| Kapan | Pertanyaan |
| --- | --- |
| Saat system design | Q-019 anggaran agregator, Q-049 sampai Q-055 aturan BI rinci. Semuanya dijawab di tahap 4 (2026-11-26) |
| Sebelum rilis BI (tahap 8) | Q-069 syarat non-komersial paket Hobby Vercel |
| Sebelum design direction | Foto mesin sangrai dan grinder, dan daftar 10 jenis kopi (Q-028), daftar periksanya di `docs/tugas-sebelum-tahap-5.md` |
| Sebelum fitur laba per produk (F-36) | Penggabungan dua Americano (Q-035), bisa dilakukan owner sendiri di halaman Menu utama. Pembagian potongan pesanan ke produk (Q-068, ditambahkan tahap 4) |
| Tidak blocking | Q-037 Google Business Profile, Q-040 kategori usaha QRIS, Q-063, Q-064 |

## Hasil checklist PRD

| Checklist | Item | Hasil |
| --- | --- | --- |
| Fitur pendukung | Cara masuk per peran | F-10: owner dan staff dengan surel dan kata sandi. Pengunjung tanpa akun |
| Fitur pendukung | Lupa kata sandi per peran | Q-057 (dijawab): staff disetel ulang owner (F-12), owner disetel ulang owner lain atau developer |
| Fitur pendukung | Siapa membuat, mengubah, dan menonaktifkan akun; admin pertama | F-12: owner saja. Owner pertama sudah ada, dibuat developer lewat skrip bootstrap (sistem berjalan) |
| Fitur pendukung | Mengubah identitas masuk sendiri | R-084: surel tidak bisa diubah; penggantinya akun baru lalu akun lama dinonaktifkan |
| Fitur pendukung | Data pengguna yang dinonaktifkan | R-084, R-067: akun nonaktif tidak bisa masuk, jejak perubahannya tetap tersimpan atas namanya. Tidak ada item terbuka per pengguna karena tidak ada alur persetujuan |
| Fitur pendukung | Kata sandi sementara wajib diganti | tidak relevan: sistem berjalan tidak memaksanya dan input §10 meminta alur autentikasi tidak diubah tanpa alasan teknis. Pengguna bisa menggantinya di Profil (F-11) |
| Fitur pendukung | Buat, lihat, ubah, nonaktifkan, hapus per entitas | Tabel fitur per peran (F-12 sampai F-24, F-37 sampai F-44, F-51, F-52). Pesanan tidak dihapus satu per satu; isian owner dan batch impor boleh dihapus owner (R-068) |
| Fitur pendukung | Pencarian dan saringan di daftar | F-33 (kanal, tanggal, status pesanan, status settlement, status kualitas, jalur data), F-34, F-35, F-43 (belum dipetakan), F-50. Daftar panel yang berjalan mempertahankan pencariannya |
| Fitur pendukung | Setelan dan data acuan yang berubah, siapa, dengan riwayat | F-37 sampai F-42, semuanya versi bertanggal berlaku (R-063), diisi owner (R-066) |
| Fitur pendukung | Data lama untuk diimpor | F-37 (spreadsheet modal, sekali). Riwayat penjualan tidak diimpor; data mulai dari saat dashboard dipakai (Q-014) |
| Fitur pendukung | Angka sekilas per peran | Owner: F-13 dan F-30. Staff: F-13 |
| Fitur pendukung | Rekap periodik dan pembacanya | F-47: harian, bulanan, enam bulan, tahunan, dibaca owner |
| Fitur pendukung | Ekspor | F-48: CSV (Q-058) |
| Fitur pendukung | Bukti atau struk untuk pengguna akhir | tidak relevan: sistem tidak mencatat transaksi pembeli; bukti ada di platform masing-masing |
| Fitur pendukung | Peristiwa yang dikabarkan ke siapa | F-31: daftar periksa owner (Q-059) |
| Fitur pendukung | Saluran pemberitahuan | Q-059 (dijawab): di panel saja |
| Fitur pendukung | Tanpa pemberitahuan, bagaimana pengguna tahu | F-31 dengan tanda angka di menu Bisnis; F-13 dengan jumlah pesan baru |
| Fitur pendukung | Aksi yang harus tercatat siapa dan kapan | Isi situs: jejak yang berjalan (F-13). Keuangan: R-067 (asumsi Q-055), dibaca di F-50 |
| Fitur pendukung | Melihat riwayat data sendiri | F-13 untuk kedua peran (jejak isi terbaru), F-50 untuk owner |
| Fitur pendukung | Perangkat per peran | Q-063 (asumsi): owner ponsel dan laptop. Pengunjung mayoritas ponsel. Staff belum diketahui, panel tetap dipakai di 360 px |
| Fitur pendukung | Volume | Q-013: sekitar 1.000 sampai 5.000 transaksi per bulan |
| Fitur pendukung | Bahasa dan zona waktu | Brief B5 dan B6, R-025 |
| Interaksi role | Kombinasi peran yang mungkin | tidak relevan: satu akun satu peran (sistem berjalan), dan tidak ada peran baru (Q-002) |
| Interaksi role | Cara masuk dan halaman awal pengguna gabungan | tidak relevan: tidak ada pengguna gabungan. Kedua peran mendarat di Ringkasan situs |
| Interaksi role | Bertindak atas data milik sendiri | R-084: tidak bisa menurunkan peran, menonaktifkan, atau menghapus akun sendiri. Data BI milik usaha, bukan milik perorangan, dan hanya owner yang bertindak (R-066) |
| Interaksi role | Pengganti bila pelaku adalah pemilik data | tidak relevan: di luar akun (R-084) tidak ada data milik perorangan yang diproses peran lain |
| Interaksi role | Hanya satu orang di satu peran | R-084: owner aktif terakhir dilindungi. Q-057: disarankan dua owner supaya kata sandi bisa saling disetel ulang |
| Interaksi role | Wajib dua orang per peran | tidak relevan: tidak ada langkah persetujuan; impor dan penutupan bulan dilakukan owner sendiri dan tercatat (R-067) |
| Interaksi role | Pencatat dan penyetuju berbeda | tidak relevan: owner tunggal adalah pemilik usaha, dan angka BI tidak membayar siapa pun |
| Interaksi role | Mengubah setelan dan diuntungkan olehnya | tidak relevan: modal, potongan, dan parameter hanya memengaruhi laporan owner sendiri, tidak ada pihak lain yang dibayar dari angka itu |
| Interaksi role | Melihat data yang tidak bisa diubah | Staff melihat kategori, menu, produk roastery, dan outlet tanpa mengubahnya (F-14, F-15, F-18, F-19). Staff tidak melihat BI (R-066) |
| Interaksi role | Data yang disembunyikan dari pengguna lain | Data pribadi pembeli tidak disimpan (glosarium Pembeli). Kredensial platform tidak pernah tampil (input §13G). Pesan kontak dibaca kedua peran seperti sekarang |

**Catatan F-07 dan F-08 (dibangun 2026-12-09, gate 404 lulus).** Tanpa tabel `page_seo` (Q-084): judul per halaman di seksi isi
`*.meta`, beranda dan gambar berbagi di `/seo`. Host kanonik `https://www.kopijangkar.com` (Q-085). Data terstruktur hanya
memuat fakta yang tampil di halaman (R-085): tanpa jam buka (Q-081), rating, atau rentang harga; `Product` hanya untuk produk
berharga, jadi kemasan dan biji baru terbaca mesin pencari setelah owner mengisi harganya (Q-074, Q-075). Halaman tidak
ditemukan dua bahasa dilayani `proxy.ts` dengan status 404. Usulan ingat pilihan bahasa dan gambar berbagi arah A tidak dipilih.
