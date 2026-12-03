# Komposisi halaman Produk (F-02, T5)

Dibuat lewat `design-composition` langkah 1 sampai 4, 2026-12-03, Opus 5.5 (strong). Arah A "Lantai sangrai", resep `minimalism`, perlakuan `grain`. Bentuk tiap seksi sudah dikunci di spec (`split`, `bento`, `list`, `band`). Dokumen ini menentukan susunan di dalam bentuk itu. Keputusan kelas C: diputuskan, dibangun, dilaporkan di gate visual.

## 1. Brief

Pengunjung yang mengetuk "Lihat semua produk" di beranda, atau tautan `#slug` yang dibagikan. Satu hal yang harus terbawa: **ini yang bisa saya bawa pulang, segini harganya, di sini membelinya.**

Inventaris isi (sumber):

| Isi | Sumber | Jumlah hari ini |
| --- | --- | --- |
| Judul dua bobot, label tempat, lede | seksi isi `products.head` | 1 |
| Kopi kemasan: foto, nama, harga atau "Harga tertera di toko daring.", dua tombol toko, label habis, kalimat outlet, deskripsi bila ada | katalog `isEcommerce` | 4, tanpa harga, tanpa deskripsi |
| Biji per asal: nama tanpa jenis, catatan harga per 100 gram, habis | katalog `roastery-corner` | 3 Robusta, 3 Arabika |
| Tiga jalan membeli: judul, kalimat, satu aksi | seksi isi, outlet HQ, setelan kontak | 3 |

Relasi di dalam isi:

- Kemasan: **satu kelompok dengan satu pusat** (unggulan menurut harga dasar tertinggi) dan anggota setara. Bukan urutan, bukan perbandingan angka.
- Biji: **perbandingan harga dalam dua kelompok** (Robusta, Arabika). Angka per 100 gram adalah fakta yang dibandingkan, jadi angka harus sejajar.
- Cara membeli: **tiga pilihan sejajar**, tanpa urutan dan tanpa yang lebih penting. Penomoran dilarang (aturan gaya: tanpa kartu bernomor).
- Kepala: **indeks halaman**, tiga tujuan di halaman yang sama.

Foto kemasan: empat persegi 1:1 dengan latar berbeda (kayu gelap bertulisan poster pada Gold Series, marmer putih dengan kemasan di kanan untuk dua Kopi Bubuk, kayu terang untuk Single Origin). Akibatnya foto **tidak boleh dipotong**: kemasan Kopi Bubuk ada di sepertiga kanan, dan tulisan Gold Series ada di bawah. Semua ubin memakai bingkai persegi penuh.

## 2. Bentuk kandidat

| Relasi | Bentuk | Primitif |
| --- | --- | --- |
| Pusat dan anggota | bento satu besar, sisanya baris | jangkar fokus (foto unggulan), permukaan |
| Perbandingan harga dua kelompok | papan harga dua kolom, angka rata kanan berfont mono | garis rambut sebagai penghubung baris |
| Tiga pilihan sejajar | pita tiga kolom bergaris rambut | patahan warna (latar `--aa-plaster`) |
| Indeks halaman | daftar tautan lompat bergaris rambut | tanpa |

## 3. Arah

**A. Rak roastery.** Kepala terbelah: judul di kiri, lede dan indeks tiga tautan di kanan. Kemasan: unggulan persegi besar di kiri (6 dari 12 kolom), anggota lain sebagai baris berfoto persegi kecil di kanan, ditumpuk. Biji: papan harga dua kolom, nama di kiri dan harga mono rata kanan, dipisah garis rambut. Cara membeli: pita penutup berlatar plester, tiga kolom dipisah garis rambut tegak.

```
| Roastery Sako                 | lede ..................          |
| KOPI UNTUK DIBAWA PULANG,     | Kopi kemasan              ↓      |
| dari mesin sangrai kami.      | Biji per asal             ↓      |
|                               | Cara membeli              ↓      |
+-------------------------------+----------------------------------+
| [ foto unggulan 1:1        ]  | [foto] Kopi Bubuk 200gr          |
|                               |        Shopee | Tokopedia        |
|                               | [foto] Kopi Bubuk 80gr  ...      |
| Gold Series 250gr             | [foto] Single Origin ...         |
| Shopee | Tokopedia            |                                  |
+------------------------------------------------------------------+
| ROBUSTA         per 100 gr    | ARABIKA          per 100 gr      |
| Kerinci            19k / 100gr| Toraja Sapan        37k / 100gr  |
| ...                           | ...                              |
+==================================================================+
| Toko daring   |  Roastery Corner, outlet Sako  |  Grosir         |
```

**B. Etalase geser.** Kemasan sebagai rel horizontal bergeser (scroll-snap) berkartu tinggi, biji sebagai satu tabel lebar dengan kolom jenis, cara membeli sebagai tiga kartu.

**C. Papan tunggal.** Kemasan dan biji digabung jadi satu papan harga besar dengan foto kecil di samping baris kemasan, cara membeli sebagai teks di kaki papan.

| Kriteria | A. Rak roastery | B. Etalase geser | C. Papan tunggal |
| --- | --- | --- | --- |
| Makna | Pusat dan anggota terlihat, papan harga untuk perbandingan, pita untuk pilihan sejajar | Rel menyiratkan urutan yang tidak ada | Menyamakan barang daring dan barang outlet, padahal cara membelinya beda |
| Kejelasan | Fokus jelas: foto unggulan, lalu angka | Separuh produk tersembunyi di luar layar | Padat, foto kemasan nyaris hilang padahal itulah buktinya |
| Kecocokan | Bento produk adalah resep arah A untuk Produk | Kartu tinggi melawan "satu grid kartu" | Melanggar bentuk `bento` yang dikunci spec |
| Ponsel | Unggulan penuh, anggota tetap baris berfoto, papan dua kelompok bertumpuk | Geser samping di ponsel rawan dikira terpotong | Baik |
| Biaya | Rendah, CSS grid | Sedang, snap dan tombol geser | Rendah |
| Performa | Tiga gambar kecil lazy, satu besar | Sama | Ringan |
| Variasi | Berbeda dari bento beranda (anggota berupa baris, bukan ubin) | | |

**Pilihan: A.** Satu-satunya yang menjaga ketiga relasi apa adanya, dan berbeda dari bento beranda (yang memakai ubin kecil dan sel asal) tanpa membuang bahasanya. B dan C masing-masing menambah relasi palsu (urutan) atau menghapus yang nyata (kemasan berbeda jalan beli dari biji).

## 4. Cetak biru

### Kepala (`data-form="split"`)

| Elemen | Peran | Catatan |
| --- | --- | --- |
| Label tempat `.aa-place` | penanda | "Roastery Sako" |
| h1 dua bobot | jangkar | satu-satunya h1, ukuran display halaman (lebih besar dari h2 seksi, lebih kecil dari pembuka beranda) |
| Lede | isi | maksimal 48ch |
| Indeks tiga tautan lompat (`nav` berlabel) | anggota | tiap baris 52 px, garis rambut atas, teks kiri dan tanda panah bawah kecil di kanan sebagai penunjuk arah (bukan hiasan); tautan seksi kosong tidak dirender |

Lapisan: latar `--aa-ground` dengan butir `grain`, isi. 1440: dua kolom 7 dan 5 dari 12, indeks sejajar bawah dengan judul. 768: sama, rasio 1:1. 360: `stack`, judul lalu lede lalu indeks penuh lebar (indeks tetap daftar, tidak diubah jadi chip, karena 52 px per baris sudah target sentuh). Kepala diberi ruang atas setinggi header (72 px, ponsel 64 px).

### Kopi kemasan (`data-form="bento"`, `#kemasan`)

| Elemen | Peran | Catatan |
| --- | --- | --- |
| Kepala seksi h2 + lede | penanda | "Kopi kemasan", klaim katup satu arah (Q-022) |
| Unggulan | jangkar | foto 1:1 penuh, nama sebagai h3 besar, harga atau "Harga tertera di toko daring.", deskripsi bila ada, kalimat outlet, dua tombol toko berdampingan |
| Anggota | anggota | baris: foto 1:1 di kiri (lebar 160 px di 1440, 112 px di 360), di kanan nama h3, harga, kalimat outlet, tombol toko |
| Tombol toko | aksi | aktif: `.aa-btn` kecil (tinggi 44 px) dengan glif toko `aria-hidden` dan nama aksesibel "Beli {nama} di {toko}"; tidak aktif: teks redup bergaris putus "Belum ada di {toko}" (`<span aria-disabled>`), tanpa isi emas |
| Label "Habis" | status | lencana teks di atas foto, plus foto diredupkan dan nama dicoret (warna bukan satu-satunya pembawa) |

Garis rambut `--aa-line` memisah baris anggota. Lapisan: latar, isi; tanpa lapisan depan.

- 1440: grid 12 kolom, unggulan 6 kolom (kiri), anggota 6 kolom ditumpuk. Tinggi kolom anggota mengikuti isinya; unggulan tidak diregangkan (foto persegi tidak boleh terpotong).
- 768: unggulan 6 dari 12, anggota 6 dari 12, foto anggota 120 px.
- 360: `stack` untuk unggulan (penuh lebar, foto persegi), anggota tetap `fit` sebagai baris berfoto kiri 112 px, tombol toko pindah ke bawah teks dan dibagi dua sama lebar. Tidak ada yang disembunyikan.
- Unggulan satu saja: anggota kosong, unggulan 7 kolom dengan teks di sampingnya (1440). Tanpa kemasan: seksi tidak dirender.

### Biji per asal (`data-form="list"`, `#biji`)

| Elemen | Peran | Catatan |
| --- | --- | --- |
| Kepala seksi h2 + lede | penanda | "Dijual per 100 gram di Roastery Corner outlet Sako." |
| Kelompok (h3 "Robusta", "Arabika", "Biji lain") | kelompok | label besar Archivo 800, garis rambut tebal emas 2 px di bawahnya sebagai rel papan |
| Baris | anggota | `<li>` ber-`id` slug, nama kiri, catatan harga kanan Geist Mono `tabular-nums`, garis rambut bawah; tinggi 56 px |
| Habis | status | nama dan harga dicoret, label "Habis" tertulis |

1440: dua kolom (Robusta, Arabika), "Biji lain" turun ke baris berikut di kolom kiri. 768: dua kolom. 360: `stack`, Robusta lalu Arabika, baris tetap nama kiri dan harga kanan. Cadangan tanpa harga: kolom harga kosong, barisnya tetap.

### Cara membeli (`data-form="band"`, `#cara-membeli`)

| Elemen | Peran | Catatan |
| --- | --- | --- |
| Latar `--aa-plaster` | patahan warna | menandai akhir halaman: dari "apa" ke "di mana" |
| h2 "Cara membeli" | penanda | |
| Tiga jalan | anggota | h3, kalimat, satu aksi `.aa-link`; Toko daring menambah tautan toko per toko yang terisi (K16) |

1440: tiga kolom sama lebar dipisah garis rambut tegak. 768: tiga kolom. 360: `stack`, dipisah garis rambut datar. Aksi tidak lebih dari satu baris tautan per jalan, kecuali tautan toko daring.

### Gerak

Rencana `none`, mode `regular` per seksi. Lengkap: `HomeReveal` (topeng baris judul, label dan lede menyusul) untuk seksi 2 sampai 4; ubin kemasan naik 16 px dan muncul bertahap 60 ms; baris biji muncul bertahap 40 ms. Ringkas (ponsel): sama, tanpa tahap. Diam (`prefers-reduced-motion`): keadaan akhir, tanpa transisi; tanpa skrip tidak ada yang tersembunyi. Kepala tidak beranimasi masuk supaya h1 dicat segera (LCP).

### Aset

Hanya foto kemasan yang ada (`/roastery/*.webp`, Storage untuk Single Origin). Tanpa gambar hasil generator (Q-028), tanpa aset baru. Glif Shopee dan Tokopedia dari `components/ui/social-icons.tsx` (T15).

### Sumber UI

Komponen proyek: `.aa-sec`, `.aa-sec-head`, `.aa-display`, `.aa-mline`, `.aa-btn`, `.aa-link`, `.aa-place`, `HomeReveal`. Tidak ada kode dari luar proyek.
