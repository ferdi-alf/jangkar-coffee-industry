# Sebelum dan sesudah: beranda (F-01)

Tanggal 2026-12-01, branch `revamp-situs`. Beranda yang tayang di produksi masih yang lama sampai F-01 sampai F-06 digabung ke `main` (Q-070).

| Aspek | Sebelum (06 Arus) | Sesudah (arah A, Lantai sangrai) |
| --- | --- | --- |
| Pembuka | Film tersemat dengan aurora CSS, foto ranting, judul dipecah per kata, kartu rantai di atasnya | Mesin sangrai 3D dari foto mesin asli di ruang kosong cahaya dan bayangan, judul dua bobot, satu aksi "Lihat produk" |
| Gerak | Sinematik di pembuka, reveal di semua seksi | Sinematik hanya di proses sangrai (enam babak, kecepatan tetap); seksi lain satu koreografi masuk sekali |
| Urutan | Rantai, Tentang, Menu, Roastery, Outlet, Keliling, Asal, Kontak dalam satu halaman | Pembuka, proses, Produk, Menu outlet, Coffee Industry, Tentang, Kontak; setiap seksi pratinjau yang menaut ke halamannya |
| Header | Dock mengambang dengan tautan jangkar `#menu`, `#roastery` | Bar terpisah dengan tautan halaman, pengalih bahasa ke pasangan halaman, tanpa tombol aksi; ponsel `autohide` dan menu layar penuh |
| Marquee dan Semendo | Kata berjalan dan Semendo di footer | Dicabut (Q-025, aturan visual 12) |
| Isi | Kamus seksi lama ditimpa basis data | Seksi isi `home` (78 medan) ditimpa basis data; produk, menu, outlet, kontak dari tabelnya |
| Gerak dikurangi | Halaman statis | Halaman statis, kini juga untuk Save-Data dan WebGL gagal |
| CSS | `globals.css` 3.024 baris dimuat di semua halaman | `globals.css` sekitar 1.850 baris; gaya beranda per seksi |

## Revisi owner (2026-12-01, sesi E1 sampai E2b)

| Aspek | Gate pertama F-01 | Sesudah revisi |
| --- | --- | --- |
| Pembuka | Mesin sangrai 3D dan proses enam babak di beranda ("terlalu menjual mesin", owner) | Cangkir kaca 2.5D berlogo asli dengan cipratan dan biji, judul "Jangkar / Coffee Industry", tanpa kunci gulir; proses pindah ke Tentang (F-05) |
| Coffee Industry | Hub satu pusat dan empat kartu ("kaku, kotak-kotak") | Peta jalur: stasiun Roastery Sako dengan still mesin, empat jalur berbelok 45 derajat, panjang menyandi jangkauan, titik berjalan |
| Asal biji | Hanya sel daftar di bento Produk | Ditambah seksi roda asal sesudah Produk (sepuluh asal, dua roda cermin) |
| Elemen pendukung | Logo, grinder, dan mesin saja | Satu keluarga benda: biji hijau di sel asal, tumpuk biji matang di kaki grinder, spesimen di rantai Tentang, bayang daun di pita Kontak |
| Login | Mesin, grinder, dan ranting | Meja sampel: kertas, bayang daun, ranting ceri, dua tumpuk biji dengan jejak berubah warna, uap; form dengan kicker "Panel Jangkar" |

## Polish E2c (2026-12-02)

| Aspek | Sebelum | Sesudah |
| --- | --- | --- |
| Mesin peta jalur | Still 200 px, mesin tampak sekitar 60 px | Potongan rapat sampai 380 px; stasiun bercincin tebal |
| Roda asal | Tombol jeda; biji pusat 72 px; pita kosong kiri, kanan, dan bawah | Tanpa tombol jeda (penyimpangan WCAG 2.2.2 disetujui); biji 128 px bercahaya emas, penghitung jenis, kepala dua kolom, dasar kertas, bantalan dipangkas |
| Peta jalur | Sekitar 110 px kosong di antara judul dan peta | Peta naik 56 px, bantalan bawah dipangkas |
| Sel asal Produk | Kotak bergaris merah muda, daftar dipisah koma, biji hijau kecil di sudut; kosong di bawah "Kopi Bubuk 80gr" | Panel kertas bergaris rambut emas di atas, Robusta dan Arabika dua kolom, tiap daerah satu keping dengan biji hijau dari atlas, gugus biji lebih besar keluar tepi panel; foto unggulan direntang sampai sejajar ujung panel |
| Menu | Label grinder menimpa tumpukan biji; bantalan tegak lebar | Label tergantung di bawah alas grinder seperti plakat; bantalan dipangkas |
| Rantai Tentang | Spesimen beda ukuran dan bobot (uap pudar, logo kecil); judul langkah 22 px; kosong lebar di bawah "Kenali Jangkar" | Tiap spesimen di cakram kertas 56 px (ponsel 52 px), uap dipertegas, logo 38 px; judul sampai 28 px; bantalan bawah dipangkas |
| Kontak | Tengah pita terasa kosong, bayang daun nyaris tak terlihat, tombol tidak sejajar fakta | Garis rambut emas di atas tiap kelompok fakta dan di atas tombol, tombol di baris fakta kedua lewat subgrid; bayang daun 0,28; kolom judul 4fr supaya handle Instagram tidak patah di 1024 px |
| Hero | Satu biji tengah terbang dari arah penonton dan melintasi "y" di "Industry" saat masuk | Biji itu (dan pasangannya di ponsel) masuk dari kedalaman; lintasannya tidak lagi menyapu judul |

## E2c tahap 4 (2026-12-02 sampai 2026-12-03)

| Aspek | Sebelum (tahap 3) | Sesudah (tahap 4) |
| --- | --- | --- |
| Mesin peta jalur | Still datar 420 px, `clamp(260px, 24vw, 380px)`, tergantung di atas label stasiun; ponsel `clamp(170px, 40vw, 260px)` | Mesin 2.5D (still Cycles plus peta kedalaman Blender): kamera mengikuti mouse di desktop, ayunan pelan di ponsel, poster diam pada gerak dikurangi, Save-Data, dan tanpa WebGL. Desktop `clamp(360px, 43% peta, 520px)`, berdiri tepat di atas stasiun dengan roda di atas rel; peta turun di bawah judul. Ponsel: badan mesin hampir selebar kontainer |
| Jalur Keliling | Naik miring dari stasiun lalu mendatar di y 220 | Berangkat sejajar 14 satuan di atas jalur marketplace (seperti grosir di bawahnya), lalu naik ke simpulnya; tidak lagi lewat di bawah badan mesin |
| Label grinder | "Grinder di bar outlet Sako" tergantung di bawah alas | Dicabut dari kode, kamus, dan basis data (migrasi `20261202_0100`) |
| Kartu asal Produk | Panel kertas, keping berbiji hijau, gugus biji di sudut (Ferdi: tempelan, "tidak ada usaha") | Kaca pekat bersudut 24 px: angka raksasa "10" yang dihitung, garis tegak Robusta lalu Arabika, kontur ketinggian emas yang tergambar saat kartu terlihat, kilap kaca mengikuti mouse; tanpa biji |

## Yang dibawa ke hari rilis

- Arsipkan nilai seksi `hero` dan `chain` ke `docs/discovery/isi-lama.md`, lalu hapus kedua seksi dengan migrasi pada hari rilis (Q-072).
- Komponen seksi lama di `modules/home/components/` tidak dirender lagi; hapus yang tidak dipakai F-02 sampai F-06 beserta CSS-nya di `globals.css`.
- `/arah/a` dihapus setelah Ferdi menyetujui tampilan beranda (T17); `/arah/b` tetap.
