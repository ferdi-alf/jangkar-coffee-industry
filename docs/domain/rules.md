# Aturan domain: Jangkar Coffee Industry, Business Intelligence

| | |
| --- | --- |
| Status | Draf, menunggu review |
| Tahap pipeline | 2. Domain discovery |
| Tanggal | 2026-11-26 |
| Istilah | Semua istilah ada di [`glossary.md`](glossary.md). Status pesanan, voucher, pencairan, batch, dan bulan buku ada di [`lifecycle.md`](lifecycle.md) |

**Cara membaca status.** `terkonfirmasi` bersumber dari `input.md`, jawaban Q-xxx yang `dijawab`, atau usulan yang diterima Ferdi (`assumed`). `turunan` adalah akibat logis dari aturan terkonfirmasi tanpa angka atau pilihan baru. `asumsi` adalah usulan dan selalu menaut pertanyaan terbuka. `dicabut` adalah aturan yang gugur karena jawaban klien; isinya dibiarkan agar nomornya tidak dipakai ulang. Dokumen resmi platform dan peraturan pajak **bukan** sumber konfirmasi: aturan yang bersandar padanya tetap `asumsi` sampai cocok dengan laporan Jangkar sendiri (Q-018) atau dijawab owner. Pengecualiannya R-069 sampai R-075: Ferdi menetapkan dokumentasi resmi API sebagai acuan di gate tahap 3 (2026-11-26), sehingga ketujuhnya `terkonfirmasi`.

**Contoh angka berjalan.** Supaya rumus bisa dicek satu sama lain, sebagian besar contoh memakai satu pesanan GrabFood fiktif: 2 Kopi Susu Jangkar Rp25.000 (harga GrabFood, PBJT sudah termasuk bila cabang A dari R-035), promo toko Rp5.000, promo Grab Rp3.000, komisi aktual Rp9.000, modal Rp9.000 per gelas, potongan owner kemasan antar Rp500 per item (Rp1.000 untuk 2 item). Semua angka contoh adalah ilustrasi, bukan data Jangkar.

## Ringkasan

| ID | Aturan singkat | Status | Pertanyaan terkait |
| --- | --- | --- | --- |
| R-001 | Delapan kanal penjualan aktif | terkonfirmasi | Q-007 |
| R-002 | Outlet HQ dan Keliling dari satu rekening QRIS, dipisah bila data menunjukkan QRIS-nya | terkonfirmasi | Q-011, Q-004 |
| R-003 | Tunai tidak masuk; total yang memuat QRIS berlabel "tanpa tunai" | terkonfirmasi | Q-009 |
| R-004 | Rincian item hanya dari kanal berincian | terkonfirmasi | Q-010 |
| R-005 | Harga per kanal dari data pesanan, harga cadangan hanya bila tidak ada | terkonfirmasi | Q-012 |
| R-006 | Integrasi hanya membaca | terkonfirmasi | input §12.1 |
| R-007 | Setiap komponen uang membawa label sumber | terkonfirmasi | input §12.3 |
| R-008 | Urutan prioritas sumber, nilai aktual tidak pernah ditimpa | terkonfirmasi | input §12.4 |
| R-009 | Tanpa data tampil "tidak tersedia", bukan nol | terkonfirmasi | input §12.4, Q-034 |
| R-010 | Empat status kualitas data | terkonfirmasi | input §17 |
| R-011 | Arti dan urutan status kualitas | terkonfirmasi | Q-050 |
| R-012 | Laba aktual dan laba estimasi tidak pernah dijumlah diam-diam | terkonfirmasi | input §13A, §17 |
| R-013 | Data contoh berlabel dan terpisah dari data nyata | terkonfirmasi | input §19 |
| R-014 | Satu pesanan tercatat satu kali | terkonfirmasi | input §12.2, §17 |
| R-015 | Penjualan sekali, pembatalan dan refund sebagai baris pembalik | terkonfirmasi | Q-032 |
| R-016 | Penjualan diakui saat pembeli membayar, semua kanal | terkonfirmasi | Q-041 |
| R-017 | Pesanan batal sebelum pengakuan bukan penjualan | turunan | Q-032, Q-041 |
| R-018 | Penebusan voucher tidak mencatat penjualan | terkonfirmasi | input §11 |
| R-019 | Voucher beredar | turunan | Q-032 |
| R-020 | Voucher kedaluwarsa menjadi baris pembalik | terkonfirmasi | Q-032 |
| R-021 | Refund sebagian | turunan | Q-032 |
| R-022 | Nilai yang berubah atau tiba belakangan | terkonfirmasi | Q-046 |
| R-023 | Pesanan platform yang dibayar di kasir lewat QRIS | terkonfirmasi | Q-047 |
| R-024 | Refund pembayaran QRIS | terkonfirmasi | Q-048 |
| R-025 | Zona waktu `Asia/Jakarta` | terkonfirmasi | input §14 |
| R-026 | Tanggal terpisah dan berasal dari sumber | terkonfirmasi | input §14 |
| R-027 | Tanggal laporan penjualan dan laporan kas | terkonfirmasi | Q-041 |
| R-028 | Pilihan periode tampilan | terkonfirmasi | input §14 |
| R-029 | Batas periode tampilan | terkonfirmasi | Q-053 |
| R-030 | Uang rupiah utuh | terkonfirmasi | brief B6 |
| R-031 | Pembulatan nilai hitungan | terkonfirmasi | Q-051 |
| R-032 | Peringatan salah ketik | terkonfirmasi | Q-051 |
| R-033 | Penjualan kotor | terkonfirmasi | Q-042 |
| R-034 | Diskon ditanggung toko dan ditanggung platform | terkonfirmasi | Q-042 |
| R-035 | PBJT: Jangkar belum memungut, cabang C | terkonfirmasi | Q-030, Q-045 |
| R-036 | PPN: Jangkar bukan PKP | terkonfirmasi | Q-031 |
| R-037 | Penjualan bersih | terkonfirmasi | Q-042 |
| R-038 | Potongan platform | terkonfirmasi | Q-042 |
| R-039 | Settlement perkiraan | terkonfirmasi | Q-042 |
| R-040 | Settlement aktual satu-satunya uang diterima | terkonfirmasi | input §16 |
| R-041 | Selisih settlement | terkonfirmasi | Q-051 |
| R-042 | Settlement tertunda dan terlambat | terkonfirmasi | Q-052 |
| R-043 | Potongan non-pesanan | terkonfirmasi | Q-049 |
| R-044 | Pencairan bersih bisa negatif | turunan | input §12.3 |
| R-045 | Rekonsiliasi tiga arah | terkonfirmasi | input §17 |
| R-046 | Modal per produk bertanggal berlaku | terkonfirmasi | Q-034 |
| R-047 | Versi berlaku sejak 00.00 WIB | turunan | Q-034 |
| R-048 | Modal belum diisi, laba "belum tersedia" | terkonfirmasi | Q-034 |
| R-049 | Modal juga untuk produk kemasan di marketplace | turunan | Q-034 |
| R-050 | Item platform wajib dipetakan ke produk | turunan | Q-034 |
| R-051 | Persentase modal untuk penjualan QRIS | terkonfirmasi | Q-043 |
| R-052 | Varian, tambahan berbayar, kemasan antar | terkonfirmasi | Q-054 |
| R-053 | Laba kotor | terkonfirmasi | Q-042 |
| R-054 | Laba kontribusi, laba terakhir yang dihitung | terkonfirmasi | Q-042, Q-033 |
| R-055 | Tanpa biaya tetap dan tanpa laba operasional | terkonfirmasi | Q-033 |
| R-056 | ~~Bulan tanpa biaya tetap~~ | dicabut | Q-033 |
| R-057 | ~~Pengisian biaya tetap per bulan~~ | dicabut | Q-033, Q-056 |
| R-058 | Margin dan nilai rata-rata pesanan | terkonfirmasi | Q-042 |
| R-059 | Tiga jenis potongan owner dan medan wajibnya | terkonfirmasi | input §13F, input 2026-11-26 |
| R-060 | Dasar hitung dan label potongan owner | terkonfirmasi | Q-044 |
| R-061 | Pengganti komponen berhenti saat data aktual ada | turunan | input §12.3 |
| R-062 | Pajak di luar aplikasi | terkonfirmasi | Q-045 |
| R-063 | Versi tidak pernah ditimpa | terkonfirmasi | Q-034, input §13E |
| R-064 | Bulan buku dan tanggal berlaku mundur | terkonfirmasi | Q-046 |
| R-065 | Data aktual tidak disunting, batch salah dihapus utuh | terkonfirmasi | Q-003 |
| R-066 | Siapa melihat dan mengubah data BI | terkonfirmasi | Q-001, Q-002 |
| R-067 | Jejak audit keuangan | terkonfirmasi | Q-055 |
| R-068 | Yang boleh dan tidak boleh dihapus | terkonfirmasi | Q-003 |
| R-069 | Komponen per kanal: QRIS Mandiri | terkonfirmasi | Q-018 |
| R-070 | Komponen per kanal: GrabFood | terkonfirmasi | Q-018 |
| R-071 | Komponen per kanal: GoFood | terkonfirmasi | Q-018 |
| R-072 | Komponen per kanal: ShopeeFood | terkonfirmasi | Q-018 |
| R-073 | Komponen per kanal: Shopee | terkonfirmasi | Q-018 |
| R-074 | Komponen per kanal: Tokopedia | terkonfirmasi | Q-018 |
| R-075 | Komponen per kanal: TikTok GO | terkonfirmasi | Q-018 |
| R-076 | Cara hitung selama jawaban owner belum ada | terkonfirmasi | Q-018, Q-030, Q-043, Q-045, Q-047 |
| R-077 | Perlakuan PBJT per kanal adalah isian bertanggal berlaku | turunan | Q-030, Q-045 |
| R-078 | Item habis dicoret dan dilabeli | terkonfirmasi | input §10 |
| R-079 | Menu outlet per kategori, produk tanpa kategori tidak tampil | terkonfirmasi | input §10 |
| R-080 | Menu keliling dibagi Coffee dan Non-Coffee | terkonfirmasi | input §10 |
| R-081 | Slug produk dan kategori dibuat sekali lalu dikunci | terkonfirmasi | input §10 |
| R-082 | Tombol marketplace aktif hanya bila tautannya terisi | terkonfirmasi | input §10 |
| R-083 | Navigasi ke HQ memakai alamat selama koordinat perkiraan | terkonfirmasi | input §10 |
| R-084 | Perlindungan akun panel | terkonfirmasi | input §10 |
| R-085 | Klaim bisnis hanya setelah dikonfirmasi owner | terkonfirmasi | input §6, Q-022 |
| R-086 | Kunjungan situs dihitung per muat halaman | terkonfirmasi | input §10 |
| R-087 | Satu target margin kontribusi untuk semua produk | terkonfirmasi | Q-061 |

Jumlah: 87 aturan. 76 `terkonfirmasi`, 9 `turunan`, 0 `asumsi`, 2 `dicabut` (R-056 dan R-057, karena biaya tetap dikeluarkan dari scope). Nomor tidak pernah dipakai ulang.

**Tambahan tahap 4 (system design, 2026-11-26).** Ferdi menyetujui usulan Q-049 sampai Q-055 di dialog, sehingga sembilan aturan yang masih `asumsi` menjadi `terkonfirmasi`: R-011, R-029, R-031, R-032, R-041, R-042, R-043, R-052, dan R-067. Isinya tidak berubah; hanya kata "Usulan" yang dihapus dari pernyataannya. Tidak ada aturan baru. Satu kebutuhan aturan baru ditemukan dan ditanyakan sebagai Q-068 (pembagian potongan pesanan ke produk untuk F-36), belum menjadi aturan sampai dijawab.

**Tambahan tahap 3 (PRD, 2026-11-26).** R-077 diturunkan karena fitur pengaturan keuangan butuh tempat untuk jawaban Q-030. R-087 lahir dari jawaban Q-061. R-066 menjadi `terkonfirmasi` setelah Q-001 dan Q-002 dijawab. R-069 sampai R-075 menjadi `terkonfirmasi` di gate tahap 3 karena Ferdi menetapkan dokumentasi resmi API sebagai acuan. R-023 menjadi `terkonfirmasi` setelah Q-047 dijawab sesudah gate. Dalam sesi bersama owner pada hari yang sama, R-002, R-024, R-035, R-062, R-065, dan R-068 juga menjadi `terkonfirmasi` (Q-004, Q-048, Q-030, Q-045, Q-003). R-078 sampai R-086 mencatat aturan situs dan panel yang sudah berjalan, supaya fitur PRD yang mempertahankannya punya rujukan. Statusnya `terkonfirmasi` karena input §10 meminta fungsi dan logika bisnis yang berjalan dipertahankan, dan sumbernya adalah kode yang berjalan beserta `CLAUDE.md`.

**Perubahan setelah dialog 2026-11-26.** Ferdi menjawab Q-031, Q-041 sampai Q-044, dan Q-046 di dialog, dan mengubah Q-033: biaya tetap dan laba operasional dibuang, sehingga laba kontribusi menjadi laba terakhir yang dihitung BI. Q-043 sempat dijawab "QRIS tanpa laba", lalu ditetapkan "QRIS pakai persen modal" setelah ditanya mana yang berlaku.

## Aturan

### Kanal dan sumber data

#### R-001: Delapan kanal penjualan aktif

- **Pernyataan:** BI mencakup tepat delapan kanal penjualan: Outlet HQ Sako, Jangkar Keliling, GrabFood, GoFood, ShopeeFood, Shopee, Tokopedia (TikTok Shop), dan voucher TikTok GO. Tidak ada mesin EDC kartu.
- **Kategori:** lainnya
- **Sumber:** jawaban Q-007 (Ferdi, 2026-11-26)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-007
- **Dampak ke sistem:** daftar kanal tetap delapan; kanal kesembilan berarti perubahan aturan, bukan isian bebas.
- **Contoh:** laporan "Pendapatan per kanal" punya paling banyak delapan baris kanal, ditambah catatan bahwa Outlet HQ dan Keliling berbagi satu sumber data (R-002).

#### R-002: Outlet HQ dan Keliling dari satu rekening QRIS, dipisah bila data menunjukkan QRIS-nya

- **Pernyataan:** Pembayaran QRIS di Outlet HQ Sako dan Jangkar Keliling masuk ke satu rekening induk Mandiri yang memegang beberapa QRIS statis: satu di toko dan lainnya di armada. Bila data transaksi Livin' Merchant menunjukkan QRIS mana yang dipakai, owner menandai setiap QRIS sebagai Outlet HQ Sako atau Jangkar Keliling, dan semua QRIS armada digabung menjadi Jangkar Keliling. Sampai contoh laporan membuktikan penanda itu ada, keduanya tampil sebagai satu baris "QRIS outlet dan keliling".
- **Kategori:** lainnya
- **Sumber:** keterangan owner di Q-004 (2026-11-26: "1 akun induk rekening dibagi/dipecah menjadi beberapa qris rupanya (termasuk di toko) qris statisnya") yang mengoreksi Q-011, dan pilihan owner "Pisah outlet dan keliling" di Q-004
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-011, Q-004, Q-018
- **Dampak ke sistem:** tujuh sumber data kanal untuk delapan kanal penjualan, dengan penanda QRIS per pembayaran bila sumbernya membawanya. Setiap aturan yang menyebut "kanal QRIS" berlaku untuk keduanya, termasuk PBJT (R-035) dan modal QRIS (R-051).
- **Contoh:** pembayaran Rp60.000 lewat QRIS toko dan Rp18.000 lewat QRIS armada 1. Bila laporan menyebut QRIS masing-masing, yang pertama masuk Outlet HQ Sako dan yang kedua Jangkar Keliling. Bila tidak, keduanya masuk baris "QRIS outlet dan keliling".

#### R-003: Tunai tidak masuk BI

- **Pernyataan:** Penjualan tunai di outlet dan armada tidak dicatat. Setiap angka yang memuat kanal QRIS menampilkan label "tanpa tunai" di dekat angkanya.
- **Kategori:** validasi
- **Sumber:** jawaban Q-009 (Ferdi, 2026-11-26)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-009
- **Dampak ke sistem:** tidak ada form rekap tunai. Label "tanpa tunai" melekat pada total semua kanal, total QRIS, dan laba kontribusi yang memuat QRIS.
- **Contoh:** total penjualan bersih hari ini Rp2.400.000, dengan keterangan "tanpa tunai outlet dan keliling".

#### R-004: Rincian item hanya dari kanal berincian

- **Pernyataan:** Laba per produk dan produk terlaris dihitung hanya dari GrabFood, GoFood, ShopeeFood, Shopee, Tokopedia, dan TikTok GO. Kanal QRIS tampil sebagai total nominal per hari.
- **Kategori:** perhitungan
- **Sumber:** jawaban Q-010 (Ferdi, 2026-11-26)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-010
- **Dampak ke sistem:** pesanan QRIS tidak punya item. Daftar produk terlaris menyatakan kanal yang tercakup.
- **Contoh:** "Produk terlaris November (enam kanal berincian, tanpa QRIS): Kopi Susu Jangkar 312 gelas".

#### R-005: Harga per kanal dari data pesanan

- **Pernyataan:** Harga jual per kanal dibaca dari data pesanan platform. Harga cadangan yang diisi owner dipakai hanya untuk kanal yang datanya tidak memuat harga item, dan berlabel konfigurasi owner.
- **Kategori:** perhitungan
- **Sumber:** jawaban Q-012 (Ferdi, 2026-11-26)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-012
- **Dampak ke sistem:** harga cadangan per produk per kanal dengan versi (R-063). Tidak dipakai untuk QRIS karena QRIS tidak punya item.
- **Contoh:** GrabFood mengirim harga Kopi Susu Rp25.000, maka Rp25.000 dipakai walaupun harga cadangan GrabFood di panel Rp24.000.

#### R-006: Integrasi hanya membaca

- **Pernyataan:** Tidak ada panggilan ke platform yang membuat, mengubah, atau menghapus data di platform: pesanan, harga, stok, voucher, transaksi, refund, pembayaran, penebusan, pemindaian QR, atau setelan merchant. Permintaan POST hanya boleh bila ia membaca.
- **Kategori:** hak akses
- **Sumber:** input §12.1
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §12.1
- **Dampak ke sistem:** daftar endpoint yang diizinkan per platform. `Redeem Voucher` TikTok GO, endpoint tulis Grab, dan penerimaan pesanan GoFood tidak pernah dipanggil. Langganan webhook GoFood hanya dipasang bila terbukti tidak mengambil alih penerimaan pesanan dari aplikasi GoFood Merchant (pertanyaan ke Gojek, `api-feasibility.md` bagian 12).
- **Contoh:** sinkronisasi GrabFood memanggil `GET /partner/v1/orders` dan tidak pernah memanggil `RefundOrder`, walaupun pesanan itu berstatus direfund.

### Sumber nilai dan kualitas data

#### R-007: Label sumber per komponen uang

- **Pernyataan:** Setiap komponen uang membawa tepat satu label sumber: API aktual, impor aktual, konfigurasi owner, estimasi, tidak tersedia, atau belum terverifikasi.
- **Kategori:** validasi
- **Sumber:** input §12.3
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §12.3
- **Dampak ke sistem:** kolom label sumber wajib di setiap komponen. Rincian pesanan menampilkan label setiap baris, sehingga owner melihat penjualan kotor, setiap potongan, dan sisanya beserta asalnya.
- **Contoh:** pesanan GrabFood: penjualan kotor Rp50.000 (API aktual), komisi Rp9.000 (API aktual), kemasan antar Rp1.000 (konfigurasi owner), modal Rp18.000 (konfigurasi owner).

#### R-008: Urutan prioritas sumber

- **Pernyataan:** Untuk satu komponen, nilai dipilih dengan urutan API aktual, lalu impor aktual, lalu konfigurasi owner yang terkonfirmasi, lalu estimasi dengan rumus terdokumentasi. Nilai aktual tidak pernah ditimpa konfigurasi atau estimasi.
- **Kategori:** perhitungan
- **Sumber:** input §12.3, §12.4, §16
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §12.4
- **Dampak ke sistem:** pemilihan nilai per komponen per pesanan. Bila API dan impor sama-sama punya nilai, nilai API dipakai dan perbedaannya dicatat untuk rekonsiliasi.
- **Contoh:** komisi ShopeeFood di laporan impor Rp7.500 dan owner mengisi pengganti 20 persen (Rp9.000). Yang dipakai Rp7.500.

#### R-009: Tanpa data, tidak mengarang

- **Pernyataan:** Komponen atau angka yang tidak punya sumber tampil "tidak tersedia" atau "belum tersedia", tidak pernah nol dan tidak pernah nilai tebakan.
- **Kategori:** validasi
- **Sumber:** input §12.4 ("Jika data tidak tersedia, jangan mengarang nilai"), jawaban Q-034 ("laba menu itu tampil belum tersedia, bukan nol")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §12.4, Q-034
- **Dampak ke sistem:** "tidak tersedia" dibedakan dari nol di data dan di layar. Jumlah ringkasan menyebut berapa pesanan yang angkanya tidak tersedia.
- **Contoh:** laba kontribusi ShopeeFood November "tidak tersedia untuk 41 dari 41 pesanan: komisi belum ada di data".

#### R-010: Empat status kualitas data

- **Pernyataan:** Setiap pesanan dan setiap angka ringkasan punya satu status kualitas: lengkap, sebagian, estimasi, atau belum terverifikasi. Estimasi tidak pernah ditampilkan sebagai aktual.
- **Kategori:** validasi
- **Sumber:** input §17
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §17
- **Dampak ke sistem:** status disimpan per pesanan dan diturunkan untuk ringkasan.
- **Contoh:** kartu "Laba kontribusi hari ini Rp850.000" disertai lencana "estimasi".

#### R-011: Arti dan urutan status kualitas

- **Pernyataan:** Lengkap: semua komponen platform aktual, dan komponen owner berupa konfigurasi terkonfirmasi (modal per produk, potongan owner yang bukan pengganti). Estimasi: paling sedikit satu komponen berlabel estimasi (pengganti komponen, persentase modal QRIS, tarif MDR perkiraan). Sebagian: paling sedikit satu komponen yang dibutuhkan angka itu "tidak tersedia", sehingga angka itu sendiri "tidak tersedia" untuk pesanan tersebut. Belum terverifikasi: medan yang arti atau keberadaannya tidak dijelaskan dokumentasi resmi sumbernya, atau kolom laporan impor yang belum pernah dipetakan dari contoh berkas (diubah di gate tahap 3, 2026-11-26, mengikuti acuan dokumentasi API). Bila beberapa berlaku, yang tampil adalah yang paling lemah: belum terverifikasi, lalu sebagian, lalu estimasi, lalu lengkap.
- **Kategori:** validasi
- **Sumber:** praktik umum (bukan sumber konfirmasi), turunan sebagian dari input §17. Disetujui Ferdi di Q-050 (2026-11-26, dialog tahap 4)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-050
- **Dampak ke sistem:** fungsi penentu status per pesanan dan aturan gabungan untuk ringkasan.
- **Contoh:** voucher TikTok GO yang biaya platformnya memakai pengganti 20 persen (estimasi) dan komisi kreatornya tidak dijelaskan dokumentasi TikTok GO berstatus "belum terverifikasi", bukan "estimasi".

#### R-012: Laba aktual dan estimasi dipisah

- **Pernyataan:** Ringkasan laba menampilkan bagian yang aktual dan bagian yang estimasi secara terpisah, dan tidak pernah menjumlahkan keduanya tanpa menyatakan porsinya.
- **Kategori:** perhitungan
- **Sumber:** input §13A ("Pisahkan actual profit dan estimated profit"), §17 ("Jangan menyajikan estimasi sebagai keuntungan aktual")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §13A, §17
- **Dampak ke sistem:** setiap agregasi laba dikelompokkan per status kualitas.
- **Contoh:** "Laba kontribusi November Rp14.200.000: Rp9.100.000 aktual, Rp5.100.000 estimasi (QRIS dengan modal persentase)".

#### R-013: Data contoh

- **Pernyataan:** Data contoh selalu berlabel "data contoh" di setiap layar yang menampilkannya dan tidak pernah dijumlah dengan data nyata.
- **Kategori:** validasi
- **Sumber:** input §19 ("Gunakan mock data yang diberi label secara eksplisit", "Jangan ... menyajikan mock data sebagai transaksi nyata")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §19
- **Dampak ke sistem:** penanda data contoh pada catatan mentah. Tempat penyimpanannya diputuskan di system design.
- **Contoh:** pratinjau dashboard sebelum laporan pertama tiba menampilkan spanduk "Data contoh, bukan transaksi Jangkar".

### Pencatatan dan pengakuan

#### R-014: Satu pesanan tercatat satu kali

- **Pernyataan:** Pesanan dikenali dari sumber data kanal dan ID asli. Sinkronisasi ulang, impor ulang berkas yang sama, atau pesanan yang datang lewat API dan lewat impor tetap menghasilkan satu pesanan dan satu baris penjualan.
- **Kategori:** validasi
- **Sumber:** input §12.2 (simpan external transaction ID untuk pencegahan duplikasi), §17 ("Pastikan satu transaksi tidak dihitung berulang kali ketika proses sinkronisasi berjalan kembali")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §17
- **Dampak ke sistem:** kunci unik sumber data kanal + ID asli. Catatan yang datang ulang menambah versi catatan mentah, bukan pesanan baru.
- **Contoh:** laporan GoFood Oktober diunggah dua kali. Pesanan `F-123` tetap satu, dan batch kedua melaporkan "0 pesanan baru, 214 sudah ada".

#### R-015: Penjualan sekali, perubahan sebagai baris pembalik

- **Pernyataan:** Setiap pesanan menghasilkan tepat satu baris penjualan pada tanggal pengakuannya. Pembatalan, refund, dan voucher kedaluwarsa dicatat sebagai baris pembalik bertanda negatif pada tanggal kejadiannya. Baris penjualan yang sudah ada tidak pernah diubah atau dihapus. Angka laporan adalah jumlah baris keuangan dalam periodenya; tidak ada saldo yang disimpan terpisah.
- **Kategori:** alur status
- **Sumber:** jawaban Q-032 (status `assumed`: Ferdi menerima usulan dan memperluasnya ke semua kanal, 2026-11-26), input 2026-11-26 ("ada refund atau cancel dan lain lain di berbagai kondisi")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-032
- **Dampak ke sistem:** baris keuangan tanpa operasi ubah dan hapus. Jenis baris: penjualan, pembatalan, refund, voucher kedaluwarsa, penyesuaian, penyesuaian periode lalu (R-022, R-064).
- **Contoh:** pesanan Shopee dibayar 30 Oktober Rp150.000 lalu dibatalkan 2 November. Oktober: +Rp150.000. November: −Rp150.000. Laporan Oktober tetap Rp150.000.

#### R-016: Peristiwa pengakuan per kanal

- **Pernyataan:** Penjualan diakui saat pembeli membayar, di semua kanal. QRIS: waktu bayar. GrabFood, GoFood, ShopeeFood: waktu pesanan dibuat dan dibayar. Shopee dan Tokopedia: waktu pembayaran dikonfirmasi platform. TikTok GO: waktu voucher dibeli. Pembatalan dan refund sesudahnya menjadi baris pembalik (R-015).
- **Kategori:** perhitungan
- **Sumber:** jawaban Q-041 (Ferdi, 2026-11-26, memilih "Saat dibayar, semua"), selaras dengan Q-032
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-041
- **Dampak ke sistem:** satu medan waktu per kanal menjadi tanggal pengakuan. Untuk GoFood, waktu dari event `gofood.order.created`.
- **Contoh:** pesanan GoFood dibuat 31 Oktober 23.50 WIB dan selesai 1 November 00.20 WIB. Ia penjualan Oktober.

#### R-017: Batal sebelum pengakuan bukan penjualan

- **Pernyataan:** Pesanan yang batal sebelum peristiwa pengakuannya tidak pernah punya baris penjualan dan tidak masuk angka keuangan mana pun, tapi tetap tercatat sebagai pesanan berstatus batal.
- **Kategori:** alur status
- **Sumber:** turunan dari R-015 (penjualan hanya pada tanggal pengakuan) dan R-016 (peristiwa pengakuan). Tanpa peristiwa pengakuan tidak ada yang dibalik.
- **Status:** turunan
- **Pertanyaan terkait:** Q-032, Q-041
- **Dampak ke sistem:** pesanan dan baris keuangan adalah dua hal berbeda; volume transaksi menghitung pesanan yang punya baris penjualan.
- **Contoh:** pesanan Tokopedia dibuat tapi tidak pernah dibayar lalu kedaluwarsa: tercatat sebagai pesanan batal, penjualan Rp0, tidak ada baris pembalik.

#### R-018: Penebusan voucher tidak mencatat penjualan

- **Pernyataan:** Penebusan voucher TikTok GO hanya mengubah status voucher menjadi ditebus. Ia tidak menambah baris penjualan, dan voucher yang sama tidak pernah dihitung dua kali.
- **Kategori:** alur status
- **Sumber:** input §11 ("Voucher yang sudah terjual dan kemudian diredeem tidak boleh kembali dicatat sebagai penjualan baru")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §11
- **Dampak ke sistem:** pembelian dan penebusan adalah dua status terpisah pada satu voucher (lifecycle).
- **Contoh:** voucher dibeli 3 November (penjualan kotor Rp40.000) dan ditebus 10 November. Penjualan 10 November dari voucher ini: Rp0.

#### R-019: Voucher beredar

- **Pernyataan:** Voucher beredar per tanggal = voucher yang sudah dibeli sampai tanggal itu, dikurangi yang ditebus, direfund, dibatalkan, atau kedaluwarsa sampai tanggal itu. Ditampilkan dalam jumlah kode dan nilai penjualan kotornya.
- **Kategori:** perhitungan
- **Sumber:** turunan dari Q-032 ("Voucher yang belum dipakai tampil sebagai voucher beredar"), R-018, dan R-020. Definisi ini hanya menghitung yang belum dipakai dan belum dibalik.
- **Status:** turunan
- **Pertanyaan terkait:** Q-032
- **Dampak ke sistem:** hanya bisa dihitung bila pembelian dan penebusan tersedia dari sumber yang sama (R-075). Sebelum itu tampil "tidak tersedia".
- **Contoh:** sampai 30 November: 120 dibeli, 85 ditebus, 4 direfund, 6 kedaluwarsa. Beredar 25 voucher.

#### R-020: Voucher kedaluwarsa menjadi baris pembalik

- **Pernyataan:** Voucher yang kedaluwarsa tanpa ditebus menghasilkan baris pembalik sebesar penjualannya pada tanggal kedaluwarsa.
- **Kategori:** perhitungan
- **Sumber:** jawaban Q-032 (status `assumed`: "voucher yang direfund atau kedaluwarsa mengurangi penjualan pada tanggal kejadiannya")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-032
- **Dampak ke sistem:** dokumen TikTok GO menyebut refund otomatis saat kedaluwarsa (`api-feasibility.md` bagian 8), jadi aturan ini sejalan. Bila laporan pencairan ternyata membayar Jangkar untuk voucher kedaluwarsa yang tidak bisa direfund, selisihnya muncul di R-041 dan aturan ini ditinjau lagi.
- **Contoh:** voucher dibeli 1 Oktober Rp40.000 dengan diskon toko Rp6.000, kedaluwarsa 31 Oktober. 31 Oktober: penjualan kotor −Rp40.000, diskon toko −Rp6.000.

#### R-021: Refund sebagian

- **Pernyataan:** Refund sebagian menghasilkan satu baris pembalik sebesar nilai yang direfund saja, pada tanggal refund. Satu pesanan boleh punya lebih dari satu refund sebagian.
- **Kategori:** perhitungan
- **Sumber:** turunan dari R-015: membalik hanya bagian yang direfund adalah satu-satunya cara memenuhi "baris asli tidak pernah diubah" tanpa menghapus bagian yang tidak direfund.
- **Status:** turunan
- **Pertanyaan terkait:** Q-032
- **Dampak ke sistem:** baris pembalik membawa nilai dan, bila sumber menyediakannya, item yang direfund.
- **Contoh:** pesanan Shopee 2 kemasan Rp75.000 dibayar 5 November. 1 kemasan dikembalikan, refund 12 November. 5 November: +Rp150.000. 12 November: −Rp75.000.

#### R-022: Nilai yang berubah atau tiba belakangan

- **Pernyataan:** Bila platform mengirim nilai baru untuk pesanan lama, atau nilai aktual tiba untuk komponen yang tadinya estimasi, catatan mentah versi baru disimpan. Selama bulan buku pesanan itu masih terbuka, komponennya dihitung ulang dari versi terbaru dengan jejak. Bila bulannya sudah ditutup, selisihnya menjadi penyesuaian periode lalu di bulan terbuka (R-064).
- **Kategori:** alur status
- **Sumber:** jawaban Q-046 (Ferdi, 2026-11-26), input §17 ("Historical data changes"), input §14
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-046
- **Dampak ke sistem:** versi catatan mentah, hitung ulang per pesanan untuk bulan terbuka, baris penyesuaian periode lalu.
- **Contoh:** komisi ShopeeFood pesanan 8 Oktober diestimasi Rp9.000. Laporan tiba 5 November dengan komisi Rp7.500. Oktober masih terbuka: komisi pesanan itu menjadi Rp7.500 aktual. Oktober sudah ditutup: penyesuaian periode lalu +Rp1.500 di November, berasal dari Oktober.

#### R-023: Pesanan platform yang dibayar di kasir lewat QRIS

- **Pernyataan:** Pengemudi atau pembeli platform tidak pernah membayar pesanan platform di kasir dengan QRIS Jangkar, sehingga setiap pembayaran QRIS adalah penjualan QRIS dan tidak ada pencocokan antara QRIS dan pesanan platform.
- **Kategori:** validasi
- **Sumber:** jawaban Q-047 (Ferdi, 2026-11-26: "nomor 3 saya konfimasi itu tidak pernah terjadi"). Risikonya semula dicatat di `assessment-report.md` bagian 4.4
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-047
- **Dampak ke sistem:** tidak ada pencocokan antara pembayaran QRIS dan pesanan platform. Bila kebiasaan ini berubah, aturan ini ditinjau ulang, karena QRIS tidak membawa penanda untuk membedakannya.
- **Contoh:** pengemudi GoFood membayar pesanan Rp45.000 dengan QRIS Jangkar: pesanan itu muncul sebagai GoFood Rp45.000 dan QRIS Rp45.000, padahal uangnya satu kali.

#### R-024: Refund pembayaran QRIS

- **Pernyataan:** Refund atas pembayaran QRIS yang diberikan di luar QRIS (uang tunai atau transfer) dicatat owner sebagai baris pembalik berlabel konfigurasi owner, dengan tanggal, nominal, dan alasan. Tanpa catatan itu BI tidak mengetahuinya.
- **Kategori:** alur status
- **Sumber:** jawaban Q-048 (owner, 2026-11-26, di dialog bersama Ferdi): "Dicatat owner"
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-048
- **Dampak ke sistem:** satu isian kecil di panel untuk refund QRIS. Chargeback dari bank, bila muncul di laporan pencairan, adalah data aktual dan tidak perlu diisi owner.
- **Contoh:** pembeli membayar Rp36.000, minumannya salah, uang dikembalikan tunai 14 November. Owner mencatat refund QRIS −Rp36.000 pada 14 November dengan alasan "pesanan salah".

### Tanggal dan periode

#### R-025: Zona waktu

- **Pernyataan:** Semua waktu disimpan sebagai waktu UTC. "Hari ini", "bulan ini", batas versi, dan semua tanggal laporan dihitung dalam zona `Asia/Jakarta` (WIB).
- **Kategori:** jadwal
- **Sumber:** input §14 ("Perhatikan timezone Asia/Jakarta"), brief keputusan kelas B nomor 5
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §14
- **Dampak ke sistem:** tanggal laporan selalu diturunkan dari waktu dengan zona eksplisit, tidak dari tanggal server.
- **Contoh:** pembayaran 1 November 2026 pukul 05.30 WIB tersimpan 31 Oktober 22.30 UTC dan masuk laporan 1 November.

#### R-026: Tanggal terpisah dan berasal dari sumber

- **Pernyataan:** Tanggal order, tanggal bayar, tanggal selesai, tanggal pencairan, tanggal beli voucher, dan tanggal tebus voucher disimpan terpisah, persis seperti dikirim sumbernya. Waktu impor atau sinkronisasi tidak pernah dipakai sebagai tanggal transaksi.
- **Kategori:** jadwal
- **Sumber:** input §14
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §14
- **Dampak ke sistem:** medan tanggal yang tidak dikirim sumber bernilai "tidak tersedia", bukan diisi waktu impor.
- **Contoh:** laporan Oktober diimpor 5 November. Pesanan di dalamnya tetap bertanggal Oktober.

#### R-027: Tanggal laporan penjualan dan laporan kas

- **Pernyataan:** Laporan penjualan, potongan, dan laba memakai tanggal pengakuan (R-016). Laporan uang diterima memakai tanggal pencairan.
- **Kategori:** jadwal
- **Sumber:** jawaban Q-041 (Ferdi, 2026-11-26), yang usulannya memuat tanggal pencairan untuk laporan uang diterima
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-041
- **Dampak ke sistem:** dua sumbu tanggal di laporan; owner bisa melihat bahwa penjualan Oktober sebagian baru cair di November.
- **Contoh:** penjualan Tokopedia 28 Oktober Rp150.000, cair 6 November Rp131.000. Laporan penjualan Oktober memuat Rp150.000; laporan uang diterima November memuat Rp131.000.

#### R-028: Pilihan periode tampilan

- **Pernyataan:** Dashboard dibuka dengan data harian, dan owner bisa memilih per hari, satu bulan terakhir, enam bulan terakhir, dan satu tahun terakhir.
- **Kategori:** jadwal
- **Sumber:** input §14
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §14
- **Dampak ke sistem:** empat pilihan periode di setiap halaman BI.
- **Contoh:** membuka dashboard pada 26 November menampilkan angka 26 November.

#### R-029: Batas periode tampilan

- **Pernyataan:** "per hari" adalah satu tanggal WIB. "Satu bulan terakhir", "enam bulan terakhir", dan "satu tahun terakhir" adalah 30, 182, dan 365 hari terakhir termasuk hari ini. Laporan bulanan dan bulan buku selalu memakai bulan kalender.
- **Kategori:** jadwal
- **Sumber:** praktik umum (bukan sumber konfirmasi). Disetujui Ferdi di Q-053 (2026-11-26, dialog tahap 4)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-053
- **Dampak ke sistem:** dua jenis rentang: bergulir untuk tren, bulan kalender untuk laporan bulanan dan bulan buku (R-064).
- **Contoh:** pada 26 November, "satu bulan terakhir" adalah 28 Oktober sampai 26 November.

### Uang dan hitungan

#### R-030: Uang rupiah utuh

- **Pernyataan:** Semua nilai uang disimpan dan ditampilkan dalam rupiah utuh tanpa sen. Jumlah item adalah bilangan bulat.
- **Kategori:** perhitungan
- **Sumber:** brief keputusan kelas B nomor 6 ("IDR sebagai integer")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** brief B6
- **Dampak ke sistem:** kolom uang berupa bilangan bulat. Persen disimpan dengan cara yang dipilih di system design.
- **Contoh:** Rp25.000 disimpan sebagai 25000.

#### R-031: Pembulatan nilai hitungan

- **Pernyataan:** setiap nilai yang dihitung (PBJT, PPN, potongan berbasis persen, estimasi) dibulatkan ke rupiah terdekat, setengah ke atas, per komponen per pesanan, lalu dijumlah. Nilai sumber yang berpecahan dibulatkan dengan cara yang sama, dan nilai aslinya tetap di catatan mentah.
- **Kategori:** perhitungan
- **Sumber:** praktik umum (bukan sumber konfirmasi). Disetujui Ferdi di Q-051 (2026-11-26, dialog tahap 4)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-051
- **Dampak ke sistem:** satu fungsi pembulatan untuk seluruh mesin hitung.
- **Contoh:** PBJT Rp45.000 × 10/110 = Rp4.090,91 dibulatkan Rp4.091.

#### R-032: Peringatan salah ketik

- **Pernyataan:** panel memberi peringatan, tanpa menolak, saat owner menyimpan modal yang sama atau lebih besar dari harga jual produk itu di kanal mana pun, potongan berbasis persen di atas 50 persen, atau nilai baru yang lebih dari 3 kali atau kurang dari sepertiga versi sebelumnya.
- **Kategori:** validasi
- **Sumber:** praktik umum (bukan sumber konfirmasi). Disetujui Ferdi di Q-051 (2026-11-26, dialog tahap 4)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-051
- **Dampak ke sistem:** pemeriksaan di form modal, harga cadangan, dan potongan owner.
- **Contoh:** modal Kopi Susu diketik Rp90.000 (maksudnya Rp9.000): peringatan "lebih besar dari harga jual Rp25.000, tetap simpan?".

#### R-033: Penjualan kotor

- **Pernyataan:** Penjualan kotor per pesanan = jumlah (harga satuan item menurut kanal × jumlah), sebelum diskon apa pun, termasuk pajak yang sudah ada dalam harga. Untuk QRIS: nominal bayar.
- **Kategori:** perhitungan
- **Sumber:** input §16 ("Gross Sales = Total nilai penjualan item sebelum diskon", rumus konseptual yang diminta dievaluasi), jawaban Q-042 (Ferdi, 2026-11-26)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-042
- **Dampak ke sistem:** komponen penjualan kotor per pesanan; ongkir yang dibayar pembeli untuk kurir tidak termasuk.
- **Contoh:** 2 × Rp25.000 = Rp50.000.

#### R-034: Diskon ditanggung toko dan ditanggung platform

- **Pernyataan:** Setiap diskon dibagi menjadi bagian yang ditanggung Jangkar (diskon ditanggung toko) dan bagian yang ditanggung platform (diskon ditanggung platform). Hanya diskon ditanggung toko yang mengurangi penjualan bersih; diskon ditanggung platform dicatat untuk analisis.
- **Kategori:** perhitungan
- **Sumber:** input §16 (Seller-funded dan Platform-funded Discount), jawaban Q-042 (Ferdi, 2026-11-26)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-042
- **Dampak ke sistem:** dua komponen diskon per pesanan. Bila sumber tidak memisahkan penanggungnya, diskon itu "tidak tersedia" dan pesanan berstatus sebagian.
- **Contoh:** promo toko Rp5.000 dan promo Grab Rp3.000: diskon ditanggung toko Rp5.000, ditanggung platform Rp3.000. Pembeli membayar Rp42.000, Grab menanggung Rp3.000 kepada Jangkar.

#### R-035: PBJT, tiga cabang

- **Pernyataan:** Jangkar belum memungut PBJT, jadi **cabang C berlaku sejak awal data**. Cabang A dan B tetap tertulis untuk bila Jangkar kelak mulai memungut, lewat versi baru bertanggal berlaku (R-077). **Cabang A, harga sudah termasuk PBJT:** pajak dipungut dari pembeli = (penjualan kotor − diskon ditanggung toko) × 10/110 per pesanan. **Cabang B, PBJT ditambahkan saat bayar:** nilai pajak dari medan pajak di data bila ada; untuk QRIS nominal sudah memuat pajak sehingga rumus cabang A dipakai pada nominalnya. **Cabang C, Jangkar belum memungut PBJT:** tidak ada komponen PBJT. Di cabang A dan B, PBJT berlaku untuk kanal yang ditetapkan di Q-045, dengan usulan QRIS, GrabFood, GoFood, ShopeeFood, dan TikTok GO, tidak untuk Shopee dan Tokopedia.
- **Kategori:** perhitungan
- **Sumber:** Perda Kota Palembang 4/2023 Pasal 24 ayat (1) tarif 10 persen dan Pasal 22 ayat (1) huruf a dasar pengenaan "jumlah pembayaran yang diterima oleh penyedia" (dokumen hukum, bukan sumber klien). jawaban Q-030 (owner, 2026-11-26, di dialog bersama Ferdi): "Belum memungut PBJT"
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-030, Q-045
- **Dampak ke sistem:** PBJT tidak pernah dihitung sebagai biaya dan tidak masuk penjualan bersih. Ia tetap masuk settlement perkiraan karena platform membayarkannya ke Jangkar untuk disetor (R-039). Karena QRIS tidak memisahkan outlet, keliling, dan biji kemasan yang dijual di kasir, PBJT QRIS berlaku pada seluruh nominal QRIS kecuali owner menetapkan lain di Q-045.
- **Contoh:** sekarang (cabang C): pesanan GrabFood Rp50.000 tidak punya komponen PBJT. Bila kelak cabang A berlaku: (Rp50.000 − Rp5.000) × 10/110 = Rp4.091.

#### R-036: PPN, Jangkar bukan PKP

- **Pernyataan:** Jangkar bukan Pengusaha Kena Pajak. Tidak ada PPN atas penjualan di kanal mana pun, dan PPN yang ditagih platform atas biayanya ikut menjadi potongan platform. Bila status ini berubah, ia dicatat sebagai versi baru dengan tanggal berlaku (R-063), dan aturan cabang PKP ditulis saat itu.
- **Kategori:** perhitungan
- **Sumber:** jawaban Q-031 (Ferdi, 2026-11-26, tahap 2: "Tidak PKP")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-031
- **Dampak ke sistem:** satu setelan status PKP bertanggal berlaku, bernilai "bukan PKP" sejak awal data.
- **Contoh:** komisi Shopee Rp9.000 ditambah PPN Rp990 yang ditagih Shopee: potongan platform Rp9.990. Satu kemasan Rp75.000: tidak ada PPN yang dikeluarkan dari penjualan bersih.

#### R-037: Penjualan bersih

- **Pernyataan:** Penjualan bersih = penjualan kotor − diskon ditanggung toko − pajak dipungut dari pembeli. Baris pembalik pada periode yang sama mengurangi penjualan bersih pada tanggalnya.
- **Kategori:** perhitungan
- **Sumber:** input §16 ("Net Sales = Gross Sales dikurangi diskon yang ditanggung seller dan refund yang relevan"), dan jawaban Q-042 (Ferdi, 2026-11-26) yang memilih pajak pembeli dikeluarkan dari penjualan bersih, bukan diperlakukan sebagai potongan
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-042
- **Dampak ke sistem:** penjualan bersih adalah pendapatan Jangkar sendiri, dasar margin (R-058).
- **Contoh:** Rp50.000 − Rp5.000 − Rp4.091 = Rp40.909.

#### R-038: Potongan platform

- **Pernyataan:** Potongan platform per pesanan = jumlah komisi, biaya layanan, biaya pembayaran, komisi affiliate, ongkir yang ditanggung toko, dan biaya lain yang melekat pada pesanan itu, dari data aktual atau pengganti komponen (R-061).
- **Kategori:** perhitungan
- **Sumber:** input §16 (Deduction Layer), jawaban Q-042 (Ferdi, 2026-11-26)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-042
- **Dampak ke sistem:** potongan yang tidak melekat pada pesanan diperlakukan di R-043. PPN atas biaya mengikuti R-036.
- **Contoh:** komisi Rp9.000, tidak ada biaya lain: potongan platform Rp9.000.

#### R-039: Settlement perkiraan

- **Pernyataan:** Settlement perkiraan per pesanan = penjualan kotor − diskon ditanggung toko − potongan platform − pajak dipotong platform + komponen yang diteruskan platform ke Jangkar. PBJT tidak dikurangkan karena ia ikut dibayarkan ke Jangkar untuk disetor sendiri. Rumus akhirnya per kanal ditetapkan dari contoh laporan (R-069 sampai R-075).
- **Kategori:** perhitungan
- **Sumber:** input §16 (Expected Settlement), `assessment-report.md` bagian 4.4, jawaban Q-042 (Ferdi, 2026-11-26)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-042
- **Dampak ke sistem:** angka pembanding untuk selisih (R-041) dan settlement tertunda (R-042).
- **Contoh:** GrabFood: Rp50.000 − Rp5.000 − Rp9.000 = Rp36.000. QRIS: Rp60.000 − MDR Rp420 = Rp59.580.

#### R-040: Settlement aktual satu-satunya uang diterima

- **Pernyataan:** Hanya settlement aktual dari laporan pencairan atau API settlement yang disebut "uang diterima". Penjualan kotor, penjualan bersih, dan settlement perkiraan tidak pernah diberi label itu.
- **Kategori:** validasi
- **Sumber:** input §16 ("Actual Settlement = Dana yang benar-benar dibayarkan platform kepada merchant", "Jangan menyamakan gross sales dengan uang yang diterima owner", "Jangan menyamakan settlement dengan profit")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §16
- **Dampak ke sistem:** kanal tanpa data pencairan menampilkan uang diterima "tidak tersedia".
- **Contoh:** GoFood tanpa laporan pencairan: penjualan bersih Rp1.200.000 tampil, uang diterima "tidak tersedia".

#### R-041: Selisih settlement

- **Pernyataan:** selisih = settlement aktual − settlement perkiraan, dihitung per pesanan bila laporan pencairan merinci per pesanan, dan per pencairan bila tidak. Selisih yang nilai mutlaknya paling banyak Rp1 dikali jumlah pesanan di pencairan itu ditandai "pembulatan". Selisih lain berstatus "belum dijelaskan" sampai owner memberi alasan.
- **Kategori:** perhitungan
- **Sumber:** input §16 (Settlement Difference), §17. Ambang Rp1 per pesanan adalah usulan (bukan sumber konfirmasi). Disetujui Ferdi di Q-051 (2026-11-26, dialog tahap 4)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-051
- **Dampak ke sistem:** status selisih per pencairan (lifecycle) dan isian alasan.
- **Contoh:** pencairan GrabFood 6 November mencakup 10 pesanan, perkiraan Rp352.000, aktual Rp350.000. Selisih −Rp2.000 melebihi Rp10, jadi "belum dijelaskan".

#### R-042: Settlement tertunda dan terlambat

- **Pernyataan:** settlement tertunda adalah settlement perkiraan pesanan yang belum masuk pencairan mana pun, dengan umur = jumlah hari WIB sejak tanggal pengakuan. Ia ditandai "terlambat" bila umurnya melewati batas kanal: QRIS 2 hari; kanal lain belum punya batas sampai contoh laporannya menunjukkan jadwal pencairan.
- **Kategori:** jadwal
- **Sumber:** input §16 (Outstanding Settlement). Jadwal QRIS tiga kali sehari menurut halaman Livin' Merchant (`api-feasibility.md` bagian 3, bukan sumber klien). Batas 2 hari adalah usulan. Disetujui Ferdi di Q-052 (2026-11-26, dialog tahap 4)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-052
- **Dampak ke sistem:** batas per kanal sebagai setelan owner dengan versi.
- **Contoh:** pesanan GrabFood 1 November Rp36.000 belum cair pada 5 November: tertunda Rp36.000, umur 4 hari, belum diberi tanda terlambat karena GrabFood belum punya batas.

#### R-043: Potongan non-pesanan

- **Pernyataan:** potongan di laporan pencairan yang tidak melekat pada satu pesanan (iklan, langganan, denda, penyesuaian platform) dicatat sebagai baris pencairan tanpa pesanan, masuk laba kontribusi pada tanggal pencairannya, dan tidak dibagi ke pesanan.
- **Kategori:** perhitungan
- **Sumber:** praktik umum (bukan sumber konfirmasi). Input §17 meminta selisih nilai order dan payout dijelaskan. Disetujui Ferdi di Q-049 (2026-11-26, dialog tahap 4)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-049
- **Dampak ke sistem:** laba kontribusi per pesanan tidak memuatnya; laba kontribusi harian dan bulanan memuatnya sebagai baris tersendiri.
- **Contoh:** iklan Shopee Rp50.000 dipotong dari pencairan 20 November: laba kontribusi 20 November berkurang Rp50.000 dengan baris "iklan Shopee".

#### R-044: Pencairan bersih bisa negatif

- **Pernyataan:** Pencairan yang nilainya negatif atau nol, misalnya karena potongan non-pesanan lebih besar dari penjualannya, ditampilkan apa adanya dan tidak pernah dipotong menjadi nol.
- **Kategori:** validasi
- **Sumber:** turunan dari R-008 (nilai aktual tidak ditimpa) dan R-040 (hanya pencairan yang uang diterima). Mengubah nilai negatif menjadi nol adalah menimpa nilai aktual.
- **Status:** turunan
- **Pertanyaan terkait:** input §12.3
- **Dampak ke sistem:** uang diterima per hari boleh bernilai negatif.
- **Contoh:** pencairan Tokopedia 21 November: penjualan Rp30.000, iklan Rp45.000, uang diterima −Rp15.000.

#### R-045: Rekonsiliasi tiga arah

- **Pernyataan:** Setiap pesanan dicocokkan ke pembayarannya, pembayaran ke pencairan, dan pencairan ke dana masuk, dan setiap pasangan yang tidak cocok tampil di daftar periksa owner.
- **Kategori:** perhitungan
- **Sumber:** input §17 (rekonsiliasi pesanan, pembayaran, settlement, biaya, keuntungan)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §17
- **Dampak ke sistem:** rekonsiliasi berjalan setiap kali impor atau sinkronisasi selesai. Dana masuk ke rekening hanya bisa dicocokkan bila sumbernya ada (laporan pencairan Livin' Merchant untuk QRIS; mutasi rekening untuk kanal lain belum ada sumbernya).
- **Contoh:** 214 pesanan GoFood Oktober, 209 masuk pencairan, 5 tertunda: daftar periksa menampilkan lima pesanan itu.

### Modal dan laba

#### R-046: Modal per produk bertanggal berlaku

- **Pernyataan:** Owner mengisi modal bahan baku dan kemasan per unit dalam rupiah untuk setiap produk, dengan tanggal berlaku. Setiap pesanan memakai versi modal yang berlaku pada tanggal laporannya.
- **Kategori:** perhitungan
- **Sumber:** jawaban Q-034 (Ferdi, 2026-11-26: "Modal per menu berlaku mulai tanggal tertentu"), input §14 ("Jangan menghitung ulang histori menggunakan harga atau modal terbaru")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-034
- **Dampak ke sistem:** versi modal per produk. Impor sekali dari spreadsheet owner bila ada (Q-034).
- **Contoh:** Kopi Susu: Rp8.000 berlaku 1 Oktober, Rp9.000 berlaku 15 November. Pesanan 14 November memakai Rp8.000, pesanan 16 November memakai Rp9.000.

#### R-047: Versi berlaku sejak 00.00 WIB

- **Pernyataan:** Versi modal, harga cadangan, dan potongan owner berlaku dari pukul 00.00 WIB tanggal berlakunya sampai pukul 00.00 WIB tanggal berlaku versi berikutnya.
- **Kategori:** jadwal
- **Sumber:** turunan dari Q-034 ("berlaku mulai tanggal tertentu", jadi satuannya tanggal) dan R-025 (tanggal dihitung dalam WIB).
- **Status:** turunan
- **Pertanyaan terkait:** Q-034
- **Dampak ke sistem:** batas versi dibandingkan dengan tanggal laporan, bukan waktu UTC.
- **Contoh:** pesanan 14 November 23.30 WIB (16.30 UTC) memakai Rp8.000. Pesanan 15 November 00.10 WIB (14 November 17.10 UTC) memakai Rp9.000.

#### R-048: Modal belum diisi

- **Pernyataan:** Produk tanpa versi modal yang berlaku pada tanggal pesanan menampilkan laba "belum tersedia", bukan nol, dan tidak ikut dijumlah ke laba aktual.
- **Kategori:** validasi
- **Sumber:** jawaban Q-034 ("Sebelum terisi, laba menu itu tampil belum tersedia, bukan nol")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-034
- **Dampak ke sistem:** daftar produk yang modalnya belum diisi, dengan jumlah pesanan yang terdampak.
- **Contoh:** Matcha Latte belum punya modal: 18 pesanan November tampil "laba belum tersedia".

#### R-049: Modal untuk produk kemasan

- **Pernyataan:** Modal per produk juga berlaku untuk produk kemasan yang dijual di Shopee dan Tokopedia, dengan satuan per kemasan.
- **Kategori:** perhitungan
- **Sumber:** turunan dari Q-034 (modal per menu) dan input §13D (Product and Menu Profitability mencakup produk). Produk kemasan sudah berada di katalog yang sama, jadi mekanismenya sama tanpa angka baru.
- **Status:** turunan
- **Pertanyaan terkait:** Q-034
- **Dampak ke sistem:** satu mekanisme modal untuk menu dan produk kemasan.
- **Contoh:** Robusta Gold Series 250 gr: modal Rp38.000 per kemasan.

#### R-050: Item platform wajib dipetakan

- **Pernyataan:** Item pesanan dari platform memakai modal per produk hanya bila sudah dipetakan ke satu produk katalog. Item yang belum dipetakan menampilkan modal dan laba "belum tersedia" dan masuk daftar "belum dipetakan".
- **Kategori:** validasi
- **Sumber:** turunan dari R-046 (modal melekat pada produk katalog) dan R-009 (tidak mengarang): tanpa pemetaan tidak ada modal yang bisa dipilih.
- **Status:** turunan
- **Pertanyaan terkait:** Q-034
- **Dampak ke sistem:** pemetaan nama atau SKU per kanal ke produk. Yang memetakan adalah owner (R-066). Dua produk untuk satu minuman (Q-035) harus diselesaikan dulu agar laba per menu tidak terbelah.
- **Contoh:** GrabFood menulis "Es Kopi Susu Jangkar (L)". Sampai dipetakan ke Kopi Susu Jangkar, 40 pesanannya tampil "belum dipetakan".

#### R-051: Modal untuk penjualan QRIS

- **Pernyataan:** Owner mengisi persentase modal rata-rata untuk penjualan QRIS, dengan tanggal berlaku. Modal QRIS per pesanan = penjualan bersih × persentase itu, berlabel estimasi. Sampai persentasenya diisi, laba kotor dan laba kontribusi QRIS tampil "belum tersedia". QRIS tetap tidak punya menu, cup, atau produk terlaris (R-004).
- **Kategori:** perhitungan
- **Sumber:** jawaban Q-043 (Ferdi, 2026-11-26: "untuk qris sebenarnya benar katamu kita bisa mengambil rata rata modal percup", lalu memilih "QRIS pakai persen modal"). Rata-rata dalam rupiah per cup tidak bisa dipakai karena QRIS tidak mencatat jumlah cup, jadi bentuknya persen
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-043
- **Dampak ke sistem:** satu parameter persen bertanggal berlaku untuk kanal QRIS. Angka persennya diisi owner; sampai itu belum ada.
- **Contoh:** pembayaran QRIS Rp60.000, penjualan bersih Rp54.545 (cabang A), persentase 35: modal QRIS Rp19.091 (estimasi).

#### R-052: Varian, tambahan berbayar, kemasan antar

- **Pernyataan:** produk dengan varian yang modalnya berbeda (ukuran, panas atau dingin) punya modal per varian; tambahan berbayar (misalnya extra shot) diabaikan sampai owner memetakannya ke produk bermodal; kemasan tambahan untuk pesan antar diisi sebagai potongan owner nominal per item untuk kanal pesan antar.
- **Kategori:** perhitungan
- **Sumber:** kemasan pesan antar sebagai potongan owner dikonfirmasi Ferdi (2026-11-26, memilih "Kemasan pesan antar" di antara potongan yang dipertahankan). Bentuk nominal per item, modal per varian, dan tambahan berbayar adalah praktik umum (bukan sumber konfirmasi). Katalog berjalan sudah punya varian produk. Disetujui Ferdi di Q-054 (2026-11-26, dialog tahap 4)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-054
- **Dampak ke sistem:** modal pada tingkat varian bila owner mengisinya; tambahan berbayar sebagai item terpisah di data.
- **Contoh:** Kopi Susu varian Regular modal Rp9.000 dan Large Rp11.500. Kantong dan segel pesan antar Rp500 per item di GrabFood, GoFood, ShopeeFood.

#### R-053: Laba kotor

- **Pernyataan:** Laba kotor = penjualan bersih − modal (modal per produk × jumlah, atau modal QRIS).
- **Kategori:** perhitungan
- **Sumber:** input §16 (Gross Profit), jawaban Q-042 (Ferdi, 2026-11-26)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-042
- **Dampak ke sistem:** angka di halaman profitabilitas.
- **Contoh:** Rp40.909 − (2 × Rp9.000) = Rp22.909.

#### R-054: Laba kontribusi

- **Pernyataan:** Laba kontribusi = penjualan bersih − potongan platform − potongan owner − modal. Untuk hari dan bulan, potongan non-pesanan (R-043) ikut dikurangkan. Laba kontribusi adalah laba terakhir yang dihitung BI, untuk periode apa pun.
- **Kategori:** perhitungan
- **Sumber:** input §16 (Contribution Profit), jawaban Q-042 (Ferdi, 2026-11-26), jawaban Q-033 yang diubah (Ferdi, 2026-11-26: "menjumlahkan pendapatan setelah di potong dari modal percup, pajak platform dan potongan platform lain")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-042, Q-033
- **Dampak ke sistem:** inilah angka yang menjawab contoh brief "Rp35.000 dikurangi Rp12.000 tidak cukup".
- **Contoh:** Rp40.909 − Rp9.000 − Rp1.000 − Rp18.000 = Rp12.909. Cek dari sisi uang: settlement perkiraan Rp36.000 − PBJT Rp4.091 − modal Rp18.000 − kemasan Rp1.000 = Rp12.909.

#### R-055: Tanpa biaya tetap dan tanpa laba operasional

- **Pernyataan:** BI tidak mencatat biaya di luar platform seperti sewa, gaji, listrik, gas, air, dan internet, dan tidak menghitung laba operasional. Laba terakhir yang dihitung adalah laba kontribusi (R-054), untuk hari, bulan, dan periode mana pun.
- **Kategori:** perhitungan
- **Sumber:** jawaban Q-033 yang diubah (Ferdi, 2026-11-26: "untuk potongan juga selain diluar operasional platform seperti listrik, sewa dan lain lain tidak usah dihitung dan buang"). Sebelumnya Q-033 dijawab "sampai laba operasional bulanan"
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-033
- **Dampak ke sistem:** tidak ada halaman atau isian biaya tetap. Angka laba di layar tidak boleh diberi nama "laba bersih" atau "laba usaha", karena biaya tetap tidak dikurangkan.
- **Contoh:** laporan November berakhir di "Laba kontribusi Rp18.500.000". Tidak ada baris sewa atau gaji di bawahnya.

#### R-056: Bulan tanpa biaya tetap (dicabut)

- **Status:** dicabut 2026-11-26. Biaya tetap tidak lagi dicatat (R-055, Q-033 diubah), jadi aturan ini tidak punya objek.

#### R-057: Pengisian biaya tetap per bulan (dicabut)

- **Status:** dicabut 2026-11-26 bersama R-056. Pertanyaannya, Q-056, gugur.

#### R-058: Margin dan nilai rata-rata pesanan

- **Pernyataan:** Margin = laba yang disebut namanya ÷ penjualan bersih × 100 persen, satu desimal. Nilai rata-rata pesanan = penjualan bersih ÷ jumlah pesanan yang punya baris penjualan dan tidak dibatalkan penuh.
- **Kategori:** perhitungan
- **Sumber:** input §16 (Profit Margin), input §13A (Average order value), jawaban Q-042 (Ferdi, 2026-11-26)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-042
- **Dampak ke sistem:** label margin selalu menyebut laba yang dipakai ("margin kontribusi", "margin kotor").
- **Contoh:** margin kontribusi Rp12.909 ÷ Rp40.909 = 31,6 persen. Sehari 42 pesanan, 2 batal penuh, penjualan bersih Rp1.200.000: rata-rata Rp30.000.

### Potongan owner

#### R-059: Tiga jenis potongan owner dan medan wajibnya

- **Pernyataan:** Owner bisa membuat potongan sendiri dari tiga jenis: pajak di luar aplikasi, kemasan pesan antar, dan pengganti potongan platform yang tidak dikirim lengkap oleh data. Biaya di luar platform seperti listrik dan sewa tidak termasuk. Setiap potongan owner punya nama, nilai, satuan, kanal atau produk terkait, tanggal berlaku, sumber atau keterangan, waktu terakhir diubah, dan riwayat perubahan, dan selalu tampil dengan label "dari owner".
- **Kategori:** lainnya
- **Sumber:** jawaban Ferdi di dialog tahap 2 (2026-11-26: "Pajak di luar aplikasi, Kemasan pesan antar, Pengganti potongan platform"), input 2026-11-26 (Ferdi: "mengatur potongan potongan ... potongan pajak diluar apps atauppun dari masing masing API itu tidak memberikan data potongan lengkap"), input §13F (medan wajib konfigurasi), brief (setiap angka menunjukkan potongan dari platform atau dari owner)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §13F
- **Dampak ke sistem:** daftar potongan owner dengan versi (R-063). Modal per cup yang disebut Ferdi dicatat lewat modal per produk (R-046) dan persentase modal QRIS (R-051), dikonfirmasi di Q-044.
- **Contoh:** "Komisi ShopeeFood, 20 persen dari penjualan kotor, kanal ShopeeFood, berlaku 1 Oktober 2026, sumber: perjanjian merchant".

#### R-060: Dasar hitung dan label potongan owner

- **Pernyataan:** Dasar hitung potongan owner adalah salah satu dari lima: persen dari penjualan kotor, persen dari penjualan bersih, nominal per pesanan, nominal per item, atau nominal per bulan. Potongan yang menggantikan komponen platform berlabel estimasi; potongan milik owner sendiri (misalnya pajak yang ia bayar sendiri atau kemasan antar) berlabel konfigurasi owner. Potongan berbasis pesanan dan item masuk laba kontribusi pesanan; potongan per bulan masuk laba kontribusi bulanan.
- **Kategori:** perhitungan
- **Sumber:** jawaban Q-044 (Ferdi, 2026-11-26)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-044
- **Dampak ke sistem:** lima dasar hitung; potongan per bulan tidak dibagi ke pesanan.
- **Contoh:** kemasan antar Rp500 per item, kanal GrabFood: pesanan contoh 2 item berkurang Rp1.000 (konfigurasi owner). Komisi ShopeeFood 20 persen dari Rp30.000 = Rp6.000 (estimasi).

#### R-061: Pengganti komponen berhenti saat data aktual ada

- **Pernyataan:** Potongan owner yang ditandai sebagai pengganti satu komponen platform di satu kanal dipakai hanya pada pesanan kanal itu yang datanya tidak membawa nilai untuk komponen tersebut. Nilai nol yang dikirim platform adalah data aktual, dan penggantinya tidak dipakai.
- **Kategori:** perhitungan
- **Sumber:** turunan dari input §12.3 ("Jangan menimpa data aktual dari API dengan konfigurasi manual", "Gunakan konfigurasi internal ketika API tidak menyediakan informasi spesifik") dan input 2026-11-26 ("makanya ini untuk jaga jaga"). Pengganti yang dipakai di samping nilai aktual akan menimpa atau menggandakan nilai aktual.
- **Status:** turunan
- **Pertanyaan terkait:** input §12.3
- **Dampak ke sistem:** "tidak ada nilai" dibedakan dari nol per komponen per pesanan. Pajak yang dipotong platform juga mematikan pengganti pajak yang sama (R-062).
- **Contoh:** pengganti komisi ShopeeFood 20 persen. Pesanan A tanpa komisi di data: Rp6.000 estimasi. Pesanan B komisi Rp7.500 di laporan: Rp7.500, pengganti tidak dipakai. Pesanan C komisi Rp0 di laporan: Rp0.

#### R-062: Pajak di luar aplikasi

- **Pernyataan:** Tidak ada pajak di luar aplikasi yang diisi sebelum owner menyebutnya, dan saat ini tidak ada. Pajak yang kelak owner bayar sendiri dicatat sebagai potongan owner bertanggal berlaku, misalnya PPh final UMKM 0,5 persen dari penjualan bersih, dengan pengganti untuk komponen pajak dipotong platform sehingga pesanan marketplace yang sudah dipotong PPh Pasal 22 tidak dipotong dua kali. PBJT tidak dicatat di sini karena diatur R-035.
- **Kategori:** perhitungan
- **Sumber:** jawaban Q-045 (owner, 2026-11-26, di dialog bersama Ferdi): "Tidak ada atau belum tahu". Jenis potongan "Pajak di luar aplikasi" dipertahankan Ferdi (2026-11-26). PP 55/2022 dan PMK 37/2025 hanya contoh peraturan, bukan sumber klien
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-045
- **Dampak ke sistem:** tidak ada tarif pajak yang tertanam di kode; semua lewat potongan owner bertanggal.
- **Contoh:** owner kelak mengisi PPh 0,5 persen. Penjualan bersih Shopee Rp1.000.000 dengan PPh Pasal 22 Rp5.000 dipotong Shopee: Shopee memakai Rp5.000 aktual, bukan Rp5.000 tambahan.

### Koreksi, periode, akses, dan jejak

#### R-063: Versi tidak pernah ditimpa

- **Pernyataan:** Setiap perubahan modal, harga cadangan, persentase modal QRIS, dan potongan owner menyimpan versi baru; versi lama tetap ada dan tetap dipakai untuk tanggal yang dicakupnya.
- **Kategori:** lainnya
- **Sumber:** jawaban Q-034, input §13E ("Perubahan harga dan modal harus memiliki histori agar laporan periode sebelumnya tidak berubah secara retroaktif"), input §13F (change history)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-034
- **Dampak ke sistem:** tidak ada operasi ubah pada nilai yang sudah berlaku; versi yang salah dihapus owner (R-068), dengan batas bulan buku R-064.
- **Contoh:** mengubah modal Kopi Susu menjadi Rp9.000 pada 15 November tidak mengubah laba Oktober.

#### R-064: Bulan buku dan tanggal berlaku mundur

- **Pernyataan:** Owner menutup satu bulan setelah mencocokkannya dengan pencairan. Angka bulan yang ditutup disimpan sebagai potret dan tidak berubah. Versi bertanggal berlaku mundur hanya boleh jatuh di bulan yang masih terbuka. Perubahan yang menyentuh bulan tertutup menjadi penyesuaian periode lalu di bulan terbuka. Owner bisa membuka kembali bulan yang ditutup dengan alasan tertulis.
- **Kategori:** alur status
- **Sumber:** jawaban Q-046 (Ferdi, 2026-11-26), input §14
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-046
- **Dampak ke sistem:** status bulan buku (lifecycle), potret laporan bulanan, baris penyesuaian periode lalu.
- **Contoh:** Oktober ditutup 10 November. Pada 12 November owner memasukkan modal Matcha Latte berlaku 1 Oktober: ditolak dengan pesan "Oktober sudah ditutup, buka kembali atau pilih tanggal di November".

#### R-065: Data aktual tidak disunting, batch salah dihapus utuh

- **Pernyataan:** Tidak ada pengguna yang bisa menyunting nilai aktual dari API atau impor. Batch impor yang salah dihapus owner utuh beserta semua baris yang dibawanya, tercatat di jejak audit, lalu berkas yang benar diimpor ulang. Bila batch menyentuh bulan yang sudah ditutup, bulan itu dibuka dulu (R-064).
- **Kategori:** hak akses
- **Sumber:** jawaban Q-003 (owner, 2026-11-26, di dialog bersama Ferdi): "Boleh dihapus owner", diperjelas di dialog yang sama menjadi "Isian owner dan batch". Input §12.3 untuk larangan menimpa nilai aktual
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-003
- **Dampak ke sistem:** penghapusan batch, bukan penyuntingan baris. Owner bisa menambah catatan pada pesanan atau selisih tanpa mengubah angka.
- **Contoh:** laporan GoFood terunggah dengan kolom tertukar. Owner menghapus batch itu, pesanannya hilang dari angka, jejak audit mencatat penghapusannya, lalu berkas diimpor ulang.

#### R-066: Siapa melihat dan mengubah data BI

- **Pernyataan:** Hanya owner yang melihat halaman BI dan mengubah modal, harga cadangan, persentase modal QRIS, potongan owner, parameter keuangan, target margin, pemetaan produk, impor, koneksi kanal, dan bulan buku. Staff tidak melihat angka keuangan sama sekali. Kunci ini ditegakkan di server. Peran tetap dua, owner dan staff.
- **Kategori:** hak akses
- **Sumber:** jawaban Q-001 (Ferdi, 2026-11-26: "Hanya owner") dan Q-002 (Ferdi, 2026-11-26: "Tidak, owner dan staff")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-001, Q-002
- **Dampak ke sistem:** pemeriksaan peran pada setiap endpoint BI. Karena tidak ada rekening per orang dan satu orang memegang satu peran, tidak ada kasus bertindak atas rekening sendiri.
- **Contoh:** staff membuka alamat halaman BI langsung: server menjawab akses ditolak.

#### R-067: Jejak audit keuangan

- **Pernyataan:** setiap pembuatan, perubahan, dan penghapusan versi modal, harga cadangan, persentase modal QRIS, dan potongan owner; setiap komit dan penghapusan batch impor; penutupan dan pembukaan bulan; pemetaan produk; alasan selisih; perubahan status kredensial platform; dan setiap ekspor laporan dicatat dengan siapa, kapan, dan apa yang berubah. Jejak dibaca owner dan disimpan selama data keuangannya ada.
- **Kategori:** hak akses
- **Sumber:** praktik umum (bukan sumber konfirmasi). Panel berjalan sudah punya jejak audit untuk isi situs. Disetujui Ferdi di Q-055 (2026-11-26, dialog tahap 4)
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-055
- **Dampak ke sistem:** jenis aksi jejak audit bertambah, karena yang ada sekarang hanya create, update, delete, login.
- **Contoh:** "26 November 14.02 WIB, owner, modal Kopi Susu Rp8.000 menjadi Rp9.000 berlaku 15 November".

#### R-068: Yang boleh dan tidak boleh dihapus

- **Pernyataan:** Owner boleh menghapus isian owner (versi modal, harga cadangan, persentase modal QRIS, potongan owner, parameter perhitungan, target margin, dan refund QRIS yang ia catat) dan batch impor yang salah. Pesanan, baris keuangan, pencairan, dan catatan mentah tidak dihapus satu per satu; mereka hanya hilang bersama batch impornya. Setiap penghapusan tercatat di jejak audit dengan nilai yang dihapus (R-067). Data yang jatuh di bulan yang sudah ditutup baru bisa dihapus setelah bulan itu dibuka (R-064). Katalog dan pesan kontak tetap bisa dihapus seperti sekarang.
- **Kategori:** hak akses
- **Sumber:** jawaban Q-003 (owner, 2026-11-26, di dialog bersama Ferdi): "Boleh dihapus owner", diperjelas di dialog yang sama menjadi "Isian owner dan batch", karena pesanan dari API yang dihapus akan masuk lagi saat sinkronisasi berikutnya dan bulan tertutup tidak boleh berubah diam-diam (Q-046). Refund QRIS ditambahkan Ferdi di gate tahap 4 (2026-11-26: "Boleh dihapus")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-003
- **Dampak ke sistem:** menghapus produk katalog tidak boleh menghapus pesanan yang memetakannya. Versi yang dihapus berhenti dipakai untuk tanggal mana pun, dan bulan terbuka yang dicakupnya dihitung ulang.
- **Contoh:** owner salah mengetik modal Kopi Susu Rp90.000 berlaku 1 November lalu menghapus versi itu: laba November dihitung ulang dengan versi sebelumnya, dan jejak audit mencatat versi Rp90.000 yang dihapus.

### Komponen per kanal

Ketujuh aturan di bawah memetakan komponen ke sumbernya menurut dokumen resmi yang terbaca (`api-feasibility.md`). **Ferdi menetapkan dokumentasi resmi API sebagai acuan** (gate tahap 3, 2026-11-26: "disemua platform itukan ada documentasi untuk masing masing API, ya kita ikuti saja data api itu"), jadi ketujuhnya `terkonfirmasi`. Tiga akibatnya: (1) medan API dipakai sesuai arti di dokumentasinya tanpa menunggu contoh laporan; (2) bagian yang hanya ada di laporan unduhan, yaitu seluruh QRIS, seluruh ShopeeFood, daftar voucher TikTok GO, serta pencairan GrabFood dan GoFood, kolomnya ditetapkan dari contoh berkas pertama kanal itu (Q-018), karena dokumentasi API tidak menjelaskan isi laporan; (3) komponen yang tidak ada di data memakai pengganti dari owner (R-061) berlabel estimasi, dan bila penggantinya juga tidak ada, angka yang membutuhkannya "tidak tersedia" (R-009). Komponen yang arti atau keberadaannya tidak dijelaskan dokumentasi tetap berstatus "belum terverifikasi".

#### R-069: QRIS Mandiri

- **Pernyataan:** Penjualan kotor = nominal setiap transaksi di riwayat transaksi Livin' Merchant. MDR diambil dari laporan pencairan bila dirinci per transaksi, kalau tidak dari selisih nominal dan dana cair per pencairan. Sebelum laporan diperiksa, MDR adalah estimasi dengan tarif yang diisi owner sebagai pengganti komponen. Tidak ada item, diskon, komisi, dan ongkir.
- **Kategori:** perhitungan
- **Sumber:** `api-feasibility.md` bagian 3 (halaman resmi Mandiri, bukan sumber klien). Tabel MDR di halaman Mandiri saling bertentangan untuk usaha kecil
- **Status:** terkonfirmasi (acuan dokumentasi resmi API, ditetapkan Ferdi di gate tahap 3, 2026-11-26)
- **Pertanyaan terkait:** Q-018
- **Dampak ke sistem:** importer riwayat transaksi dan importer laporan pencairan. Kategori MCC 2741 tidak dipakai dalam hitungan.
- **Contoh:** transaksi Rp60.000, pengganti MDR 0,7 persen: MDR Rp420 (estimasi). Setelah laporan pencairan memuat MDR Rp420 untuk transaksi itu, labelnya menjadi impor aktual.

#### R-070: GrabFood

- **Pernyataan:** Penjualan kotor = `price.subtotal` (sudah termasuk pajak), diskon ditanggung toko = `price.merchantFundPromo`, diskon ditanggung platform = `price.grabFundPromo`, komisi = `price.merchantEarning.commission`, pajak = `price.tax`, pendapatan bersih platform = `price.merchantEarning.netEarning`. Pencairan tidak ada di API dan berasal dari laporan GrabMerchant. API hanya memberi 30 hari ke belakang.
- **Kategori:** perhitungan
- **Sumber:** `api-feasibility.md` bagian 4 (dokumentasi GrabFood Partner API v1.1.3, bukan sumber klien)
- **Status:** terkonfirmasi (acuan dokumentasi resmi API, ditetapkan Ferdi di gate tahap 3, 2026-11-26)
- **Pertanyaan terkait:** Q-018
- **Dampak ke sistem:** `netEarning` dipakai sebagai pemeriksa settlement perkiraan, bukan pengganti rumus R-039.
- **Contoh:** subtotal Rp50.000, merchantFundPromo Rp5.000, commission Rp9.000, netEarning Rp36.000, sama dengan settlement perkiraan R-039.

#### R-071: GoFood

- **Pernyataan:** Lewat API, pesanan hanya datang sebagai event webhook saat terjadi, tanpa endpoint riwayat. Penjualan kotor = jumlah `order_items[].price` × `quantity` (harga menu sudah termasuk pajak). Untuk promo `sku_v2`, diskon ditanggung toko = `redeemed_amount` × `merchant_budget_share_percentage` ÷ 100 dan sisanya ditanggung platform. Komisi, biaya, pajak, dan pencairan tidak ada di API dan berasal dari laporan GoFood Merchant. Pembatalan lewat event `gofood.order.cancelled`; refund tidak punya event.
- **Kategori:** perhitungan
- **Sumber:** portal resmi GoBiz (`developer.gobiz.com`, dibaca 2026-11-26), dicatat di `api-feasibility.md` bagian 12 (bukan sumber klien)
- **Status:** terkonfirmasi (acuan dokumentasi resmi API, ditetapkan Ferdi di gate tahap 3, 2026-11-26)
- **Pertanyaan terkait:** Q-018
- **Dampak ke sistem:** pesanan yang terlewat saat penerima webhook mati hanya bisa ditutup dari laporan impor, yang digabung lewat R-014. Riwayat sebelum integrasi hanya dari laporan.
- **Contoh:** promo Rp10.000 dengan bagian toko 50 persen: diskon ditanggung toko Rp5.000, ditanggung platform Rp5.000.

#### R-072: ShopeeFood

- **Pernyataan:** Semua komponen berasal dari laporan aplikasi Shopee Partner, karena tidak ada API resmi yang terverifikasi. Sampai contoh laporan diperiksa, setiap komponen selain yang owner isi sebagai pengganti berstatus belum terverifikasi.
- **Kategori:** perhitungan
- **Sumber:** `api-feasibility.md` bagian 5 (bukan sumber klien)
- **Status:** terkonfirmasi (acuan dokumentasi resmi API, ditetapkan Ferdi di gate tahap 3, 2026-11-26)
- **Pertanyaan terkait:** Q-018
- **Dampak ke sistem:** kanal pertama yang kemungkinan butuh pengganti komisi dari owner.
- **Contoh:** laporan ShopeeFood hanya memuat total per hari tanpa komisi: komisi memakai pengganti owner, status estimasi.

#### R-073: Shopee

- **Pernyataan:** Rincian per pesanan (komisi, biaya layanan, biaya transaksi, voucher penjual dan Shopee, ongkir, pajak) diharapkan dari detail escrow Shopee Open Platform atau laporan penghasilan Seller Centre. Bila omzet Jangkar setahun melebihi Rp500 juta dan surat pernyataan tidak disampaikan, Shopee memotong PPh Pasal 22 0,5 persen yang menjadi komponen pajak dipotong platform.
- **Kategori:** perhitungan
- **Sumber:** `api-feasibility.md` bagian 6 (isi dokumen belum terbaca), PMK 37/2025 lewat pajak.go.id (bukan sumber klien)
- **Status:** terkonfirmasi (acuan dokumentasi resmi API, ditetapkan Ferdi di gate tahap 3, 2026-11-26)
- **Pertanyaan terkait:** Q-018
- **Dampak ke sistem:** komponen pajak dipotong platform mematikan pengganti PPh owner untuk pesanan itu (R-061, R-062).
- **Contoh:** pesanan Rp150.000 dengan PPh Pasal 22 Rp750 di laporan: pajak dipotong platform Rp750 (impor aktual).

#### R-074: Tokopedia

- **Pernyataan:** Rincian per SKU untuk penjualan, biaya, komisi, ongkir, pajak, dan refund berasal dari Finance API TikTok Shop dengan `settlement_amount` per pesanan, hanya untuk data setelah 1 Juli 2023. Nilai dari transaksi yang belum terselesaikan adalah perkiraan platform dan berlabel estimasi sampai masuk statement.
- **Kategori:** perhitungan
- **Sumber:** `api-feasibility.md` bagian 7 (ringkasan halaman resmi, nama medan belum dibaca, bukan sumber klien). PPh Pasal 22 marketplace berlaku sama seperti R-073
- **Status:** terkonfirmasi (acuan dokumentasi resmi API, ditetapkan Ferdi di gate tahap 3, 2026-11-26)
- **Pertanyaan terkait:** Q-018
- **Dampak ke sistem:** nilai estimasi dari platform menjadi aktual saat statement terbit, lewat R-022.
- **Contoh:** biaya pesanan diperkirakan Rp9.200 sebelum settlement dan Rp9.000 di statement: berlabel estimasi lalu menjadi aktual Rp9.000.

#### R-075: TikTok GO

- **Pernyataan:** Daftar voucher terjual, penebusan, refund, dan pencairan berasal dari laporan Merchant Portal, karena API baca hanya bekerja per kode voucher. Per kode, penjualan kotor = `crossed_amount`, diskon ditanggung toko = `merchant_discount_amount`, diskon ditanggung platform = `platform_discount_amount`, dan `pay_amount` dipakai sebagai pemeriksa. Komisi kreator, biaya platform, dan waktu pencairan (saat terjual atau saat ditebus) belum terverifikasi.
- **Kategori:** perhitungan
- **Sumber:** `api-feasibility.md` bagian 8 (dokumentasi TikTok GO Dining, bukan sumber klien)
- **Status:** terkonfirmasi (acuan dokumentasi resmi API, ditetapkan Ferdi di gate tahap 3, 2026-11-26)
- **Pertanyaan terkait:** Q-018
- **Dampak ke sistem:** voucher beredar (R-019) hanya bisa dihitung dari laporan yang memuat pembelian dan penebusan sekaligus.
- **Contoh:** `crossed_amount` Rp40.000, diskon toko Rp6.000, diskon platform Rp4.000, `pay_amount` Rp30.000: pemeriksa cocok (Rp40.000 − Rp6.000 − Rp4.000 = Rp30.000).

### Selama jawaban owner belum ada

#### R-076: Cara hitung selama jawaban owner belum ada

- **Pernyataan:** Selama pertanyaan owner di bawah belum dijawab, BI menghitung dengan cara berikut, dan setiap angka yang terdampak membawa keterangan penyebabnya.
  - **PBJT (Q-030):** dijawab owner 2026-11-26: Jangkar belum memungut PBJT, jadi cabang C berlaku dan tidak ada komponen PBJT. Cara hitung sementara (cabang A berlabel estimasi) tidak pernah dipakai pada data nyata.
  - **Pajak di luar aplikasi (Q-045):** dijawab owner 2026-11-26: "Tidak ada atau belum tahu". Tidak ada yang dipotong, dan angka laba tetap diberi keterangan "belum dipotong pajak yang dibayar sendiri" sampai owner menambah potongan pajak atau menyatakan tidak ada.
  - **Angka persentase modal QRIS (Q-043):** laba QRIS "belum tersedia", dan total laba semua kanal diberi keterangan "tanpa QRIS".
  - **Pengemudi membayar dengan QRIS (Q-047):** dijawab Ferdi 2026-11-26, memang tidak pernah terjadi (R-023).
  - **Contoh laporan (Q-018):** kanal tanpa akses API dan tanpa berkas laporan belum punya data. Data API dibaca menurut dokumentasi resmi (R-069 sampai R-075, diubah di gate tahap 3). Potongan platform yang tidak ada di data memakai pengganti dari owner bila ada; tanpa pengganti, laba pesanan itu "tidak tersedia". Owner belum bisa mengirim contoh berkas (2026-11-26).
  - **Bentuk usaha dan rekening (Q-015, Q-039):** dijawab owner 2026-11-26: PT Perorangan dengan tabungan perorangan. Tidak memengaruhi hitungan. Mandiri API tidak dipakai karena butuh Giro atas nama usaha, jadi QRIS lewat laporan Livin' Merchant.

  Begitu owner menjawab, bulan yang masih terbuka dihitung ulang, dan bulan yang sudah ditutup mendapat penyesuaian periode lalu (R-022, R-064).
- **Kategori:** perhitungan
- **Sumber:** permintaan Ferdi (2026-11-26: "tuliskan cara apps ini menghitung nantinya jika beberapa itu tidak dijawab owner"), disetujui Ferdi di gate tahap 2 (2026-11-26: "1 setuju")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-018, Q-030, Q-043, Q-045, Q-047
- **Dampak ke sistem:** setiap angka ringkasan membawa daftar keterangan "belum dijawab owner" yang hilang sendiri saat jawabannya masuk.
- **Contoh:** owner menjawab Q-030 pada 10 Desember: "Jangkar belum memungut PBJT". November masih terbuka: PBJT estimasi November dihapus dari hitungan dan laba November naik. Oktober sudah ditutup: Desember mendapat penyesuaian periode lalu sebesar PBJT estimasi Oktober, bertanda "dari Oktober".

### Tambahan tahap 3: pengaturan keuangan

#### R-077: Perlakuan PBJT per kanal adalah isian bertanggal berlaku

- **Pernyataan:** Cabang PBJT yang berlaku (R-035) dan kanal yang dikenainya disimpan sebagai isian owner bertanggal berlaku, dengan siklus "Versi isian owner" di `lifecycle.md`. Sebelum isian pertama disimpan, cara hitung R-076 yang berlaku. Mengganti cabang menyimpan versi baru, dan versi lama tetap dipakai untuk tanggal yang dicakupnya.
- **Kategori:** perhitungan
- **Sumber:** turunan dari R-035 (perlakuan bercabang menurut fakta yang bisa berubah, misalnya Jangkar mulai memungut PBJT), R-063 (nilai yang berubah disimpan sebagai versi), dan R-076 (keterangan hilang sendiri saat jawaban masuk). Tanpa tanggal berlaku, jawaban owner akan mengubah laporan bulan yang sudah ditutup.
- **Status:** turunan
- **Pertanyaan terkait:** Q-030, Q-045
- **Dampak ke sistem:** satu isian PBJT per kanal dengan versi. Pelakunya mengikuti R-066.
- **Contoh:** owner menyimpan "harga sudah termasuk PBJT, kanal QRIS, GrabFood, GoFood, ShopeeFood, TikTok GO, berlaku 1 Oktober 2026". Label estimasi PBJT pada pesanan sejak 1 Oktober hilang. Pesanan September tetap memakai cara hitung R-076 sampai owner menyimpan versi yang mencakupnya.

#### R-087: Satu target margin kontribusi untuk semua produk

- **Pernyataan:** Owner bisa mengisi satu target margin kontribusi (R-058) yang berlaku untuk semua produk, dengan tanggal berlaku. Halaman laba per produk menandai produk yang margin kontribusinya di bawah target, dengan tanda dan label, bukan warna saja. Produk yang laba kontribusinya belum tersedia tidak ditandai. Target tidak mengubah angka apa pun.
- **Kategori:** perhitungan
- **Sumber:** input §13E ("Profit margin target"), jawaban Q-061 (Ferdi, 2026-11-26: "Satu target semua produk")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-061
- **Dampak ke sistem:** satu isian bertanggal berlaku dengan siklus "Versi isian owner". Untuk periode tampilan yang mencakup dua versi, yang dipakai adalah versi yang berlaku pada hari terakhir periode, turunan dari R-047. Sebelum target pertama diisi, tidak ada produk yang ditandai.
- **Contoh:** target 30 persen berlaku 1 November. Margin kontribusi November Kopi Susu Jangkar 31,6 persen: tidak ditandai. Produk lain dengan margin 24,0 persen: ditandai "di bawah target 30 persen".

### Situs dan panel yang sudah berjalan

Ditambahkan di tahap 3 (2026-11-26). Aturan ini sudah ditegakkan kode yang berjalan, dan input §10 meminta logika bisnis yang berjalan dipertahankan. Redesign dan revamp tidak boleh melemahkannya.

#### R-078: Item habis dicoret dan dilabeli

- **Pernyataan:** Produk yang ditandai habis tetap tampil di menu situs, dicoret dan berlabel "habis", tidak hanya diredupkan. Owner dan staff bisa memasang dan melepas tanda habis.
- **Kategori:** validasi
- **Sumber:** sistem berjalan (penanda habis di `/menu`, `CLAUDE.md` bagian Aksesibilitas: "Item habis dicoret dan dilabeli, bukan sekadar diredupkan"), input §10
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §10
- **Dampak ke sistem:** warna tidak pernah menjadi satu-satunya penanda habis, di situs maupun di panel.
- **Contoh:** Matcha Latte ditandai habis pukul 14.00: menu outlet menampilkannya dicoret dengan label "Habis".

#### R-079: Menu outlet per kategori, produk tanpa kategori tidak tampil

- **Pernyataan:** Menu outlet di situs dikelompokkan menurut kategori dan urutannya, dan nama kategori di panel menjadi judul kelompoknya. Produk tanpa kategori tidak tampil di menu situs, dan panel menandainya "Tanpa kategori, tidak tampil".
- **Kategori:** validasi
- **Sumber:** sistem berjalan (`CLAUDE.md` bagian "Situs membaca isinya dari basis data"), input §10
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §10
- **Dampak ke sistem:** daftar menu di panel memperlihatkan produk yang tidak akan tampil, supaya hilangnya tidak diam-diam.
- **Contoh:** produk baru kanal outlet disimpan tanpa kategori: tidak muncul di situs, dan baris produknya di panel berlencana "Tanpa kategori, tidak tampil".

#### R-080: Menu keliling dibagi Coffee dan Non-Coffee

- **Pernyataan:** Menu Jangkar Keliling di situs dibagi dua kelompok: produk berkategori Non-Coffee masuk kelompok Non-Coffee, sisanya Coffee. Ini aturan tampilan, bukan kategori produk.
- **Kategori:** lainnya
- **Sumber:** sistem berjalan (`CLAUDE.md` bagian "Keliling: menu saja"), poster menu keliling asli, input §10
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §10
- **Dampak ke sistem:** satu produk punya satu kategori untuk menu outlet, dan menu keliling memakai aturan dua kelompok ini.
- **Contoh:** Kopi Susu Jangkar berkategori Signature Series tampil di kelompok Coffee pada menu keliling.

#### R-081: Slug produk dan kategori dibuat sekali lalu dikunci

- **Pernyataan:** Alamat (slug) produk dan kategori dibuat dari nama Indonesia saat item dibuat, dan tidak berubah saat namanya disunting. Slug outlet diisi manual.
- **Kategori:** validasi
- **Sumber:** sistem berjalan (`CLAUDE.md` bagian "Slug dibuat otomatis, lalu DIKUNCI"), input §10
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §10
- **Dampak ke sistem:** form produk dan kategori tidak punya medan slug. Mengganti nama kategori Non-Coffee tidak memindahkan produk ke kelompok lain (R-080).
- **Contoh:** kategori "Non-Coffee" diganti nama menjadi "Tanpa Kopi": slugnya tetap `non-coffee`, dan empat produknya tetap di kelompok Non-Coffee.

#### R-082: Tombol marketplace aktif hanya bila tautannya terisi

- **Pernyataan:** Tombol beli di Shopee atau Tokopedia pada produk roastery menjadi tautan hanya bila tautan marketplace produk itu terisi. Bila kosong, tombolnya tampil tidak aktif.
- **Kategori:** validasi
- **Sumber:** sistem berjalan (`CLAUDE.md` status proyek butir 2), input §10
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §10
- **Dampak ke sistem:** tidak ada tautan mati di situs.
- **Contoh:** Kopi Bubuk 80 gr belum punya tautan Tokopedia: tombol Tokopedia tampil tetapi tidak bisa diklik.

#### R-083: Navigasi ke HQ memakai alamat selama koordinat perkiraan

- **Pernyataan:** Selama koordinat HQ Sako ditandai perkiraan, tombol navigasi peta memakai alamat teks, bukan koordinat.
- **Kategori:** validasi
- **Sumber:** sistem berjalan (`CLAUDE.md` status proyek butir 3), input §10
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §10
- **Dampak ke sistem:** data terstruktur lokasi juga tidak memakai koordinat perkiraan.
- **Contoh:** koordinat HQ masih perkiraan: tombol "Petunjuk arah" membuka peta dengan alamat teks HQ Sako, bukan titik koordinatnya.

#### R-084: Perlindungan akun panel

- **Pernyataan:** Pengguna tidak bisa menurunkan peran, menonaktifkan, atau menghapus akunnya sendiri. Owner aktif terakhir tidak bisa diturunkan, dinonaktifkan, atau dihapus. Alamat surel akun tidak bisa diubah; penggantinya adalah akun baru, lalu akun lama dinonaktifkan. Owner bisa menyetel ulang kata sandi pengguna lain tanpa tahu yang lama. Mengganti kata sandi sendiri butuh kata sandi saat ini.
- **Kategori:** hak akses
- **Sumber:** sistem berjalan (`apps/api/src/modules/user/`), input §10 ("Jangan mengubah authorization, authentication, atau alur bisnis existing tanpa alasan teknis yang jelas")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §10, Q-057
- **Dampak ke sistem:** panel tidak pernah tertinggal tanpa owner aktif.
- **Contoh:** satu-satunya owner mencoba menghapus akunnya: ditolak dengan pesan "Ini owner aktif terakhir".

#### R-085: Klaim bisnis hanya setelah dikonfirmasi owner

- **Pernyataan:** Klaim tentang sertifikasi, kapasitas produksi, kualitas tertentu, jumlah mitra, atau pencapaian hanya tampil di situs setelah owner mengonfirmasinya. Klaim yang belum dikonfirmasi tidak tampil, baik di isi dari basis data maupun di kamus cadangan.
- **Kategori:** validasi
- **Sumber:** input §6 ("Jangan membuat klaim bisnis yang belum dikonfirmasi, seperti kapasitas produksi, sertifikasi, kualitas tertentu, jumlah mitra, atau pencapaian perusahaan")
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** Q-022 (klaim mana yang benar)
- **Dampak ke sistem:** kamus cadangan ikut ditulis ulang, karena ia tayang saat API mati ketika build.
- **Contoh:** kata "Halal" tidak tampil di situs sampai owner mencentangnya di Q-022 beserta nomor sertifikatnya.

#### R-086: Kunjungan situs dihitung per muat halaman

- **Pernyataan:** Kunjungan dihitung satu per muat halaman berbahasa, bukan per orang. Kunjungan tanpa negara adalah keadaan normal. Alamat IP tidak pernah disimpan; ia hanya bahan penanda pengunjung harian bersama tanggal lalu dibuang. Bila pencatatnya tidak aktif, dashboard panel menyatakannya, supaya situs yang sepi tidak tertukar dengan pencatat yang mati.
- **Kategori:** lainnya
- **Sumber:** sistem berjalan (`CLAUDE.md` bagian "Pencatat kunjungan" dan "Peta pengunjung"), input §10
- **Status:** terkonfirmasi
- **Pertanyaan terkait:** input §10
- **Dampak ke sistem:** keterangan dua batas ini tetap tertulis di kartu kunjungan setelah redesign.
- **Contoh:** pengunjung membuka `/`, dialihkan ke `/id`: tercatat satu kunjungan, bukan dua.

## Hasil checklist domain

Modul yang dipakai: `money` (status draft). BI menghitung jumlah uang, mencatat pembayaran dari platform, dan menerapkan potongan.

Modul lain di `references/domain-checklists/`: `scheduling`, `competition`, dan `inventory` berstatus planned dan **tidak cocok** dengan proyek ini, jadi tidak ada yang dilewati. Inventory diperiksa khusus: BI tidak mencatat stok, dan input §12.1 melarang mengubah stok di platform.

| Modul | Bagian | Item | Hasil |
| --- | --- | --- | --- |
| money | 1. Ledger dan saldo | (blocking) Saldo tersimpan dan jenis transaksi | R-015: tidak ada saldo tersimpan; angka adalah jumlah baris keuangan berjenis penjualan, pembatalan, refund, voucher kedaluwarsa, penyesuaian, penyesuaian periode lalu |
| money | 1. Ledger dan saldo | Pemegang melihat semua transaksi termasuk koreksi | R-066: tidak ada pemegang rekening selain usaha itu sendiri; yang melihat hanya owner (Q-001) |
| money | 1. Ledger dan saldo | Saldo boleh negatif | R-044 |
| money | 1. Ledger dan saldo | Batas minimal dan maksimal per jenis transaksi | tidak relevan: BI tidak membuat transaksi, semua nilai datang dari platform. Batas kewajaran isian owner di R-032 |
| money | 1. Ledger dan saldo | Saldo awal atau data lama, siapa yang mengesahkan | Q-014 (sudah ada, batch 3) |
| money | 2. Jumlah ditahan | (blocking) Transaksi diminta sekarang, diselesaikan nanti | R-042 (settlement tertunda), R-019 (voucher beredar) |
| money | 2. Jumlah ditahan | Jumlah ditahan dari saldo | tidak relevan: tidak ada saldo yang bisa dipakai; settlement tertunda hanya ditampilkan |
| money | 2. Jumlah ditahan | Ditolak, batal, atau kedaluwarsa | R-017, R-020 |
| money | 2. Jumlah ditahan | Dicek ulang saat settlement | R-041 |
| money | 3. Tanggal transaksi | (blocking) Tanggal saat dicatat atau boleh mundur | R-026 (tanggal dari sumber), R-064 (isian owner bertanggal mundur) |
| money | 3. Tanggal transaksi | Bila boleh mundur: seberapa jauh, siapa, nilai mana | R-064 (Q-046), R-046 (versi pada tanggal pesanan) |
| money | 3. Tanggal transaksi | Periode tertutup | R-064 (Q-046) |
| money | 3. Tanggal transaksi | Zona waktu | R-025 |
| money | 4. Koreksi dan pembalikan | (blocking) Cara memperbaiki transaksi yang salah | R-015, R-022, R-065 |
| money | 4. Koreksi dan pembalikan | Siapa boleh mengoreksi, alasan wajib | R-065 (Q-003), R-064 |
| money | 4. Koreksi dan pembalikan | Jendela batal singkat | tidak relevan: owner tidak mencatat transaksi; isian owner diperbaiki dengan versi baru (R-063) |
| money | 4. Koreksi dan pembalikan | Koreksi membuat saldo negatif | tidak relevan: tidak ada saldo; nilai negatif di R-044 |
| money | 4. Koreksi dan pembalikan | Koreksi tampil di riwayat | R-067 |
| money | 5. Hitungan dan pembulatan | (blocking) Rumus setiap nilai, contoh dari klien | R-033 sampai R-039, R-053, R-054, R-055, R-058 (Q-042 dijawab) |
| money | 5. Hitungan dan pembulatan | Satuan dan presisi | R-030 |
| money | 5. Hitungan dan pembulatan | Arah dan tempat pembulatan | R-031 |
| money | 5. Hitungan dan pembulatan | Tarif dan harga berubah, transaksi lama tetap | R-046, R-063 |
| money | 5. Hitungan dan pembulatan | Batas kewajaran salah ketik | R-032 |
| money | 6. Biaya, potongan, bagi hasil | (blocking) Bagian yang diambil pihak ketiga | R-038, R-035, R-036, R-062, R-069 sampai R-075 |
| money | 6. Biaya, potongan, bagi hasil | Persen atau nominal, nilai sekarang | R-060 (potongan owner); nilai platform dari data (R-069 sampai R-075, Q-018) |
| money | 6. Biaya, potongan, bagi hasil | Pada transaksi apa dan kapan diterapkan | R-038 (per pesanan), R-043 (non-pesanan) |
| money | 6. Biaya, potongan, bagi hasil | Siapa menerima, perlu saldo bagian organisasi | tidak relevan: Jangkar tidak memegang bagian pihak lain, potongan hanya dicatat |
| money | 6. Biaya, potongan, bagi hasil | Nilai berubah, transaksi lama tetap | R-063, R-060 |
| money | 6. Biaya, potongan, bagi hasil | Pemegang melihat kotor, potongan, bersih | R-007 |
| money | 7. Peran ganda | (blocking) Satu orang dua peran | tidak relevan: satu pengguna satu peran (sistem berjalan), dan tidak ada peran baru (Q-002) |
| money | 7. Peran ganda | Bertindak atas rekening sendiri | tidak relevan: tidak ada rekening per orang (R-066) |
| money | 7. Peran ganda | Pengganti penyetuju | tidak relevan: tidak ada langkah persetujuan; pengubahnya owner (Q-001) |
| money | 7. Peran ganda | Pencatat dan penyetuju berbeda | tidak relevan: owner tunggal; setiap perubahan tercatat di R-067 |
| money | 7. Peran ganda | Satu identitas untuk beberapa pemegang | tidak relevan: tidak ada pemegang rekening; akun panel satu per orang |
| money | 8. Jejak audit | Aksi yang dicatat | R-067 |
| money | 8. Jejak audit | Siapa membaca, berapa lama | R-067 |
| money | 8. Jejak audit | Rekonsiliasi berkala | R-045, R-041 |
| money | Periksa juga | Kewajiban berkala | tidak relevan: tidak ada iuran, cicilan, atau biaya tetap (R-055) |
| money | Periksa juga | Uang tunai | tidak relevan: Q-009 |
| money | Periksa juga | Layanan uang pihak ketiga | Q-019 (sudah ada), keputusan Ferdi tingkat 3 |
