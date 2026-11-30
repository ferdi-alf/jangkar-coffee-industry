# Brief: Jangkar Coffee Industry, revamp dan Business Intelligence

| | |
| --- | --- |
| Status | Gate kickoff dan gate domain discovery lulus 2026-11-26. Pertanyaan owner dibawa terbuka ke tahap berikutnya |
| Tahap pipeline | 1. Kickoff (proyek yang sudah berjalan) |
| Tanggal | 2026-11-25, diperbarui 2026-11-26 dengan jawaban batch 1 dan jawaban dialog tahap 2 |
| Sumber | `input.md`, audit di `docs/discovery/`, jawaban di `docs/questions-for-client.md` |

## Ringkasan

Jangkar Coffee Industry, industri kopi di Palembang, sudah punya situs dua bahasa dan panel admin yang berjalan di `www.kopijangkar.com`. Pemilik ingin tiga hal dalam satu ekosistem: situs yang diperbarui dengan positioning 80 persen roastery dan 20 persen coffee industry, panel admin yang diredesign, dan dashboard Business Intelligence internal yang mengumpulkan data pendapatan dari kanal penjualan secara baca-saja (input §1, §3, §11, §12).

Input menyebut enam kanal. Jawaban Q-007 menetapkan **delapan**: QRIS outlet HQ Sako, armada Jangkar Keliling (QRIS statis lain di rekening yang sama dengan outlet, Q-011 dikoreksi owner di Q-004), GrabFood, GoFood, ShopeeFood, Shopee, Tokopedia (TikTok Shop), dan voucher TikTok GO. Penjualan tunai tidak masuk BI (Q-009), dan tidak ada aplikasi kasir (Q-008).

## Tujuan dan ukuran keberhasilan

| Tujuan | Ukuran keberhasilan | Sumber |
| --- | --- | --- |
| Positioning roastery yang jelas, tidak terpaku pada Semendo | Pemilik menyetujui copy dua bahasa, dan tidak ada klaim yang belum dikonfirmasi | input §3, §6 |
| Situs beberapa halaman dengan beranda sebagai pratinjau | Beranda, About, Menu, Products, Contact tayang, beranda menaut ke setiap halaman | input §4 |
| SEO dan GEO | Sitemap, robots, structured data, metadata per halaman tayang dan valid | input §7 |
| Performa | LCP di bawah 2,5 detik di 4G, CLS di bawah 0,1, INP di bawah 200 ms, diuji di lebar 360 px | `CLAUDE.md` (sudah berlaku) |
| Panel yang modern tanpa kehilangan fungsi | Setiap halaman dan operasi yang ada tetap tersedia dengan peran yang sama | input §10 |
| Satu tempat melihat pendapatan, potongan, settlement, dan laba kontribusi semua kanal | Setiap angka punya definisi, sumber, dan status kualitas; estimasi tidak pernah tampil sebagai aktual. Laba berhenti di laba kontribusi: biaya di luar platform seperti sewa dan listrik tidak dicatat | input §12, §16, §17, Q-033 diubah 2026-11-26 |
| Integrasi baca-saja | Tidak ada satu pun panggilan yang mengubah data di platform | input §12.1 |
| Laporan historis yang tidak berubah diam-diam | Laporan periode lalu memakai harga dan modal yang berlaku saat itu | input §14 |
| Potongan yang tidak dikirim platform tetap masuk hitungan | Owner bisa mencatat tiga jenis potongan: pajak di luar aplikasi, kemasan pesan antar, dan pengganti potongan platform yang tidak ada di data. Modal per cup lewat modal per menu, dan untuk QRIS lewat persentase modal rata-rata. Setiap angka menunjukkan apakah potongannya dari platform atau dari owner | input 2026-11-26, Q-043, Q-044 |
| Refund, cancel, dan kondisi sejenis tidak merusak angka | Di semua kanal, satu transaksi tidak pernah terhitung dua kali atau hilang, apa pun urutan beli, pakai, refund, cancel, dan kedaluwarsanya | input 2026-11-26, Q-032 |
| Total yang jujur tentang isinya | Total pendapatan outlet dan keliling menyatakan bahwa tunai tidak termasuk | Q-009 |

## Scope

| Bagian | Termasuk? | Catatan |
| --- | --- | --- |
| Web utama | ya | Revamp situs publik dua bahasa yang ada (input scope 01) |
| Landing page | ya | Beranda sebagai halaman terpenting (input §4) |
| Admin dashboard | ya | Redesign panel yang ada dan modul BI di dalamnya (input scope 02 dan 03) |
| API untuk pihak lain | tidak | API Express hanya melayani situs dan panel. Integrasi platform adalah klien API pihak lain, bukan penyedia |
| Aplikasi mobile | tidak | Tidak disebut di input |

Di luar scope menurut input §11 dan §12.1: pemindai QR, sistem voucher dan penebusan, sistem kasir, pembayaran, dan segala perubahan data di platform eksternal. Ditambah menurut Q-009: pencatatan penjualan tunai. Ditambah menurut Q-033 yang diubah Ferdi (2026-11-26): biaya tetap bulanan (sewa, gaji, listrik, gas, air, internet) dan laba operasional.

## Pengguna awal

- Owner: mengelola isi situs dan, menurut input, pengguna utama BI.
- Staff: menandai menu habis dan menyusun menu keliling (sistem berjalan). Tidak melihat BI (Q-001).
- Pengunjung situs: calon pembeli biji dan kopi kemasan, pelanggan outlet dan armada, mitra grosir dan reseller (dugaan dari isi situs sekarang).

## Stack dan hosting

| Hal | Nilai | Sumber |
| --- | --- | --- |
| Stack | Next.js 16 (situs dan panel) + Express 5 (API) + Supabase, monorepo npm workspaces dan Turborepo | Kode yang berjalan, dipertahankan (ADR-0059 workbench) |
| Hosting | Vercel, dua proyek. Paket belum diketahui | Diamati di produksi, Q-005 |
| Kemampuan server | Serverless: tanpa proses tetap jalan, tanpa Redis, body permintaan 4,5 MB, Node 24 | `DEPLOY.md`, `package.json`, Q-005 |
| Lokasi database | Supabase project `fylxkwqwuaidbfpmdwhu`. Paket dan cadangan belum diketahui | `CLAUDE.md`, Q-006 |

## Arah desain awal

Dari input §5 dan §9: modern, premium, profesional, editorial, boleh 3D, partikel, aura, dan animasi berbasis scroll selama punya tujuan dan tidak mengorbankan performa; panel tetap aplikasi operasional yang mengutamakan keterbacaan data. Konteks yang sudah ada: konsep 06 Arus, palet Cap Jangkar 999, tanpa serif, pagar WebGL di `PROJECT-SPEC.md`. Arah rinci diturunkan dari produk di tahap 5.

## Keputusan kelas B

| No | Keputusan | Status | Jawaban / usulan default | Rujukan |
| --- | --- | --- | --- | --- |
| 1 | Model role dan hak akses | dijawab | Dua peran tetap, owner dan staff, satu peran per pengguna. Hanya owner yang melihat data keuangan, dan tidak ada peran baru (dijawab tahap 3, 2026-11-26) | Q-001, Q-002 |
| 2 | Tenancy | dijawab | Satu organisasi. Laporan per kanal; QRIS dipisah menjadi Outlet HQ Sako dan Jangkar Keliling bila data menunjukkan QRIS-nya (2026-11-26) | Q-004 |
| 3a | Identitas data | dijawab | UUID di semua tabel (migrasi `supabase/migrations/`) | Sistem berjalan |
| 3b | Kebijakan hapus | dijawab | Katalog dan pesan dihapus permanen seperti sekarang. Di BI, owner boleh menghapus isian owner dan batch impor yang salah, tercatat di jejak audit; pesanan tidak dihapus satu per satu (2026-11-26) | Q-003 |
| 4 | Login dan API mobile | dijawab | Email dan kata sandi lewat Supabase Auth, tanpa API mobile | Sistem berjalan, input tidak menyebut mobile |
| 5 | Zona waktu | dijawab | `Asia/Jakarta`, penyimpanan UTC | input §14 |
| 6 | Mata uang dan bahasa | dijawab | IDR sebagai integer. Situs id dan en, panel bahasa Indonesia | input §6, sistem berjalan |
| 7a | Hosting dan kemampuan server | dijawab | Vercel, rancangan muat di paket Hobby (tahap 4, 2026-11-26); syarat non-komersial Hobby terbuka di Q-069. Data API diperbarui sekali sehari pukul 04.00 WIB | Q-005, Q-065, Q-069 |
| 7b | Lokasi database | dijawab | Supabase yang ada, paket Free (Q-066). Tanpa biaya bulanan untuk cadangan, jadi cadangan berupa ekspor manual mingguan (Q-067, ADR-0002) | Q-006, Q-066, Q-067 |

Volume dan data lama: sekitar 1.000 sampai 5.000 transaksi per bulan di semua kanal (Q-013), dan data dimulai dari saat dashboard dipakai tanpa riwayat (Q-014). Keduanya dijawab owner 2026-11-26.

## Asumsi

1. Fungsi panel yang ada sekarang masih dipakai semua. Kalau ada yang sudah tidak dipakai, redesign bisa lebih ramping.
2. Isi situs yang tayang (hasil suntingan pemilik di basis data) mewakili arah yang diinginkan pemilik, dan kamus di kode tidak lagi. Kalau salah, audit konten harus diulang dari kamus.
3. ~~Keenam kanal di input semuanya aktif.~~ Dijawab Q-007 (2026-11-26): delapan kanal aktif, termasuk GoFood.
4. ~~Data keuangan cukup dilihat owner.~~ Dijawab Q-001 dan Q-002 (2026-11-26): hanya owner, tanpa peran baru.
5. ~~Tidak ada aplikasi kasir yang tercatat di repositori.~~ Dijawab Q-008 (2026-11-26): memang tidak ada. Rincian menu outlet dan keliling tidak tersedia, jadi laba per menu hanya dari kanal berincian (Q-010). Laba QRIS dihitung dengan persentase modal rata-rata yang diisi owner dan selalu berlabel estimasi (Q-043).
6. Tidak ada pengembang lain yang bekerja di repositori ini bersamaan. Kalau ada, sinkronisasi workbench dan migrasi perlu dikoordinasikan.
7. ~~Outlet dan keliling dibaca sebagai satu kanal QRIS sampai owner punya QRIS kedua.~~ Dikoreksi owner (Q-004, 2026-11-26): satu rekening induk sudah memegang beberapa QRIS statis. Pemisahan bergantung pada apakah laporan Livin' Merchant menunjukkan QRIS per pembayaran (R-002).

## Risiko

Daftar lengkap ada di `docs/discovery/assessment-report.md` bagian 5. Tiga yang paling besar:

| Risiko | Dampak | Mitigasi awal |
| --- | --- | --- |
| Akses API sebagian besar kanal bergantung persetujuan platform | BI tidak lengkap bila hanya menunggu API | Jalur impor laporan resmi lebih dulu |
| Data keuangan kanal tidak lengkap, termasuk tunai dan rincian item outlet | Laba yang menyesatkan | Label sumber dan status kualitas pada setiap angka |
| Hanya ada satu basis data dan itu produksi, tanpa tes otomatis | Data contoh atau bug perhitungan menyentuh angka nyata | Basis data pengembangan dan kerangka tes sebelum BI |
| Contoh laporan per kanal belum bisa dikirim owner (Q-018, 2026-11-26). Q-015, Q-030, Q-039, Q-045, dan Q-047 sudah dijawab | Kanal tanpa akses API, termasuk QRIS karena rekeningnya tabungan perorangan (Q-039), belum punya jalur data sampai contoh berkasnya tiba. Aturan per kanal (R-069 sampai R-075) mengikuti dokumentasi resmi API sejak gate tahap 3 | Aturan ditulis bercabang dan setiap angka yang bergantung padanya berlabel, sampai owner menjawab |

## Perlu domain discovery?

Ya, dan sudah dijalankan pada 2026-11-26: [`domain/glossary.md`](domain/glossary.md), [`domain/rules.md`](domain/rules.md) (75 aturan), [`domain/lifecycle.md`](domain/lifecycle.md). GoFood diriset di `discovery/api-feasibility.md` bagian 12. Alasan awalnya tetap di bawah.

Alasan awal: BI punya aturan yang belum diketahui tim: komponen biaya per platform, perlakuan pajak restoran dan PPN, kapan pendapatan voucher diakui, kapan dana dicairkan, dan bagaimana refund dan kedaluwarsa memengaruhi settlement. Semua rumus di `assessment-report.md` bagian 4.4 masih draf sampai dicocokkan dengan laporan nyata.

Ditambah dari jawaban batch 1:

- **GoFood** belum diriset sama sekali: jalur data GoBiz, komponen potongannya, dan jadwal pencairannya.
- **Refund, cancel, dan kondisi sejenis di semua kanal**, bukan hanya voucher. Q-032 menetapkan prinsipnya (dicatat sekali, dibalik dengan baris baru), tahap 2 menetapkan peristiwanya per kanal.
- **Potongan yang diatur owner**: jenis potongan apa saja, apakah berupa persen atau nominal, dan bagaimana ia berhenti dipakai begitu data platform membawa potongan aktualnya, supaya estimasi tidak pernah tampil sebagai aktual.
- **Tarif MDR QRIS** untuk kriteria merchant UKE, dicocokkan dengan laporan pencairan Livin' Merchant.

## Pertanyaan terbuka

55 pertanyaan di `docs/questions-for-client.md` (39 dari kickoff, 16 dari domain discovery), dibagi tiga batch:

- **Batch 1 (15 blocking), dijawab Ferdi 2026-11-26:** 11 terjawab, yaitu sepuluh dijawab (Q-007 sampai Q-011, Q-016, Q-017, Q-033, Q-034, dan Q-031 di tahap 2) dan Q-032 `assumed`, ditambah Q-012 yang tidak blocking. Q-033 diubah di tahap 2 menjadi berhenti di laba kontribusi. Empat menunggu owner (Q-015, Q-039, Q-018, Q-030), sudah ditanyakan ulang.
- **Domain discovery (Q-041 sampai Q-056), 2026-11-26:** enam blocking; lima dijawab Ferdi di dialog (Q-041 sampai Q-044, Q-046), Q-047 menunggu owner. Sepuluh tidak blocking dengan usulan jawaban, satu gugur (Q-056).
- **Batch 2, sebelum PRD (11 blocking):** isi dan merek (Q-020 sampai Q-029), Americano ganda (Q-035). Ditambah tahun timeline (Q-036), Google Business Profile (Q-037), dan kategori usaha QRIS (Q-040), ketiganya tidak blocking.
- **Batch 3, sebelum system design (9 blocking):** keputusan kelas B (Q-001 sampai Q-006), volume (Q-013), data lama (Q-014), letak halaman Bisnis di panel (Q-038). Ditambah anggaran agregator (Q-019, tidak blocking).

## Langkah berikutnya

Gate tahap 1:

1. ~~Pemilik menjawab batch 1, atau Ferdi menyatakan memakai usulan jawaban untuk pertanyaan tertentu.~~ Diputuskan 2026-11-26: gate lulus dengan lima pertanyaan dibawa terbuka (lihat `docs/gate-log.md`).
2. ~~Ferdi memutuskan apakah workbench disinkronkan ke proyek ini sekarang.~~ Diputuskan 2026-11-25: workbench disinkronkan (lihat `docs/gate-log.md`).
3. Pemilik mulai mengumpulkan contoh laporan ekspor (Q-018), sekarang termasuk GoBiz. Langkah ini tidak menunggu gate dan tetap terbuka.
4. Foto mesin sangrai dan grinder untuk model 3D atau 2.5D, dan daftar 10 jenis kopi berupa teks, sebelum tahap 5 dimulai (Q-028, diubah Ferdi 2026-11-26). Daftar periksanya di [`tugas-sebelum-tahap-5.md`](tugas-sebelum-tahap-5.md).

**Gate tahap 1 dan tahap 2 lulus.** Gate domain discovery diputuskan Ferdi pada 2026-11-26: R-076 disetujui, dan pertanyaan owner (Q-015, Q-018, Q-030, Q-039, Q-045, Q-047, angka persentase modal QRIS) dibiarkan terbuka karena dashboard BI adalah tahap terakhir pembangunan. Ringkasan untuk owner ada di `docs/domain/perhitungan-bi.pdf`. Tahap berikutnya: PRD, di sesi baru.
