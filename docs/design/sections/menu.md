# Komposisi halaman Menu (F-03 dan F-04, T5)

Dibuat lewat `design-composition` langkah 1 sampai 4, 2026-12-03, Opus 5.5 (strong). Arah A "Lantai sangrai", resep `minimalism`, perlakuan `grain`. Bentuk tiap seksi sudah dikunci di spec (`split`, `list`, `band`). Dokumen ini menentukan susunan di dalam bentuk itu. Keputusan kelas C: diputuskan, dibangun, dilaporkan di gate visual.

## 1. Brief

Pengunjung yang mengetuk Menu di header, "Lihat menu outlet" di beranda, atau "Lihat menu keliling" di peta jalur. Satu hal yang harus terbawa: **ini yang bisa saya pesan, segini harganya, ini yang sedang habis.**

Inventaris isi (sumber):

| Isi | Sumber | Jumlah hari ini |
| --- | --- | --- |
| Label tempat, judul dua bobot, lede berjumlah | seksi isi `menus.outlet` atau `menus.keliling` | 1 per tab |
| Tab Outlet dan Keliling | seksi isi `menus.tabs` | 2 |
| Kelompok menu outlet: nama kategori, item (nama, harga pendek, habis) | katalog kanal outlet, kategori | 4 kelompok, 29 item (4, 13, 8, 4) |
| Catatan tambahan | `menus.outlet.notes` | 1 ("Gratis extra shot") |
| Roastery Corner dan kunjungan | seksi isi, outlet HQ | 2 jalan |
| Kelompok menu keliling: Coffee, Non-Coffee; item dengan favorit dan habis | katalog kanal keliling | 6 dan 4, tiga favorit |
| Jadwal | seksi isi | 1 kalimat |
| Still grinder (Outlet), logo Jangkar Keliling (Keliling) | aset yang ada | 1 per tab |

Relasi di dalam isi:

- Menu: **daftar berkelompok berpasangan nama dan harga.** Angka dibandingkan antarbaris (berapa harga ini dibanding itu), jadi harga sejajar dalam satu kolom. Kelompok berurutan (urutan kategori pilihan owner), tetapi tidak ada kelompok yang lebih penting.
- Panjang kelompok sangat timpang: Black & White 13 item, Signature dan Snacks 4. Tata letak dua kolom harus menyeimbangkan tinggi, bukan memasangkan kelompok berdasarkan urutan.
- Tab: **dua tempat sejajar** (gerai tetap, armada keliling), bukan urutan.
- Roastery Corner dan kunjungan: **dua penunjuk keluar** dari halaman, setara.
- Jadwal: **satu fakta yang belum ada**, dinyatakan jujur, tidak dibesar-besarkan.

## 2. Bentuk kandidat

| Relasi | Bentuk | Primitif |
| --- | --- | --- |
| Daftar berpasangan berkelompok | papan harga, nama kiri harga mono kanan, garis rambut | rel emas 2 px di bawah judul kelompok (sama dengan papan biji Produk) |
| Tinggi kelompok timpang | kolom CSS (`columns: 2`) dengan kelompok tidak terbelah | tanpa |
| Dua tempat sejajar | tab tautan dua sel bergaris rambut di bawah kepala | garis bawah tebal pada tab aktif |
| Dua penunjuk | pita dua jalan berlatar plester | patahan warna |
| Satu fakta tertunda | baris tunggal bergaris rambut atas, teks kecil | tanpa |

## 3. Arah

**A. Papan bar.** Kepala terbelah: judul, lede, dan tab di kiri; panggung (still grinder atau logo Keliling) di kanan, sama dengan seksi menu beranda tapi lebih tenang. Papan: kelompok mengalir dalam dua kolom seimbang (kolom CSS), tiap kelompok berjudul Archivo 800 dengan rel emas, baris 48 px. Catatan tambahan sebagai baris kecil di akhir papan. Pita penutup dua jalan.

```
| Outlet HQ Sako                       |                          |
| DIPESAN DI BAR,                      |     [ still grinder ]    |
| diseduh dari biji kami.              |                          |
| lede ... 29 item ...                 |                          |
| [ Outlet HQ Sako ] [ Jangkar Keliling ]                         |
+-----------------------------------------------------------------+
| SIGNATURE SERIES                 | NON-COFFEE                   |
| Kopi Susu Jangkar           8k   | Mineral Water            5k  |
| ...                              | ...                          |
| BLACK & WHITE COFFEE             | SNACKS                       |
| ... 13 baris ...                 | ...                          |
|                                  | Tambahan: Gratis extra shot  |
+=================================================================+
| Biji dan kopi kemasan  →         |  Datang ke outlet  →         |
```

**B. Rak kategori geser.** Tab kategori lengket di atas, satu kategori tampil sekaligus, gulir samping antarkategori.

**C. Tabel tunggal.** Satu tabel lebar dengan kolom kategori, item berurutan, filter kategori di atas.

| Kriteria | A. Papan bar | B. Rak geser | C. Tabel tunggal |
| --- | --- | --- | --- |
| Makna | Semua kelompok terlihat sekaligus seperti menu yang tergantung di bar | Menyembunyikan tiga perempat menu, padahal pengunjung ingin membandingkan | Kategori jadi kolom data, kehilangan rasa menu |
| Kejelasan | Pindai dari atas ke bawah, harga sejajar | Butuh interaksi untuk melihat isi | Padat, nama kategori diulang di tiap baris |
| Kecocokan | Melanjutkan papan biji Produk dan daftar minuman beranda | State klien di halaman statis | Kartu dan tabel bukan bahasa arah A di situs |
| Ponsel | Satu kolom, kelompok bertumpuk | Gesture samping rawan | Tabel lebar memaksa gulir samping |
| Biaya | Rendah, CSS | Sedang, skrip | Rendah |
| Performa | Tanpa skrip | Skrip klien | Tanpa skrip |

**Pilihan: A.** Satu-satunya yang menampilkan seluruh menu sekaligus dan menjaga harga sejajar. Kolom CSS menyelesaikan ketimpangan 13 lawan 4 tanpa memasangkan kelompok secara paksa. Tab Keliling memakai susunan yang sama dengan logo sebagai panggung, jadi kedua tab terbaca satu keluarga.

## 4. Cetak biru

### Kepala dan tab (`data-form="split"`, kedua tab)

| Elemen | Peran | Catatan |
| --- | --- | --- |
| Label tempat `.aa-place` | penanda | "Outlet HQ Sako" atau "Jangkar Keliling" |
| h1 dua bobot | jangkar | satu-satunya h1; ukuran sama dengan kepala Produk |
| Lede | isi | maksimal 48ch, jumlah item dari data |
| Tab (`nav` berlabel "Pilih menu") | navigasi | dua sel sama lebar, tinggi 52 px, garis rambut atas dan bawah; aktif: teks tinta 700 dan garis bawah 3 px tinta, `aria-current="page"`; tidak aktif: tinta kedua, hover garis bawah emas |
| Panggung | bukti | Outlet: still grinder 1:1 di atas lantai lembut (`aa-menu-floor` beranda); Keliling: logo Jangkar Keliling 1:1 di atas plester, merah sub-brand dibiarkan apa adanya |

1440: dua kolom 7 dan 5 dari 12, tab di kolom kiri di bawah lede. 768: 7 dan 5. 360: `stack`; label, judul, lede, tab penuh lebar, lalu panggung dibatasi 240 px dan dipusatkan (bukti tetap tampil, tidak disembunyikan). Panggung `priority` tidak dipakai: h1 adalah LCP.

### Papan menu (`data-form="list"`, `#menu-outlet` dan `#menu-keliling`)

| Elemen | Peran | Catatan |
| --- | --- | --- |
| h2 tersembunyi secara visual ("Menu outlet HQ Sako") | penanda | heading berurutan tanpa menambah judul kedua yang sama dengan h1 |
| Kelompok h3 | kelompok | Archivo 800 huruf kapital tracking rapat, rel emas 2 px di bawahnya; `break-inside: avoid` |
| Baris `<dl>` | anggota | `dt` nama (boleh membungkus) dengan label, `dd` harga Geist Mono `tabular-nums` rata kanan tidak membungkus; tinggi minimal 48 px; garis rambut bawah |
| Favorit | status | teks kecil "Favorit" dengan glif bintang 11 px `aria-hidden`, di bawah nama (hanya tab Keliling, gate spec) |
| Habis | status | nama dicoret, harga dicoret, label "Habis" bergaris `--aa-signal` |
| Tambahan | catatan | judul kecil mono dan satu baris per catatan, di akhir papan, tidak terbelah kolom |

1440 dan 768: `columns: 2`, jarak kolom 64 px. 360: satu kolom. Keliling dengan dua kelompok: dua kolom sejajar (bukan aliran), Coffee kiri, Non-Coffee kanan.

### Pita outlet (`data-form="band"`, tab Outlet)

Latar `--aa-plaster`, dua jalan memakai `BuyWay` Produk: "Biji dan kopi kemasan" (tautan `/id/produk#biji`) dan "Datang ke outlet" (alamat, jam bila ada, tautan Kontak). 1440: dua kolom dipisah garis rambut tegak. 360: `stack`.

### Jadwal (`data-form="band"`, tab Keliling)

Bukan pita berwarna: satu baris bergaris rambut atas, h2 kecil "Di mana armada hari ini?" dan kalimat "Jadwal titik henti menyusul." Tanpa ikon peta, tanpa ilustrasi armada (tidak ada data).

### Gerak

Rencana `none`, mode `regular`. Lengkap: `HomeReveal` untuk papan dan pita (kelompok muncul naik 16 px bertahap 60 ms). Ringkas (ponsel): tanpa tahap. Diam (`prefers-reduced-motion`): keadaan akhir; tanpa skrip tidak ada yang tersembunyi. Kepala tidak beranimasi masuk (LCP). Tab tanpa animasi selain transisi warna 150 ms.

### Aset

`/arah/grinder-kanan.webp` (sudah dipakai beranda) dan logo dari medan `menus.keliling.logo` (`/brand/keliling-logo.webp`). Tanpa aset baru (Q-028).

### Sumber UI

Komponen proyek: `.aa-sec`, `.aa-display`, `.aa-mline`, `.aa-link`, `.aa-place`, `HomeReveal`, `BuyWay`. Tidak ada kode dari luar proyek.
