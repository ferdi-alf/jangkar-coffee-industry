# Spesifikasi motion: Beranda (F-01)

Arah A, Lantai sangrai. Nilai sekuens diambil dari slice `/arah/a` yang lulus gate tahap 6 sesudah koreksi Ferdi 2026-12-01 (`docs/tahap-6-perbaikan.md`); F-01 melipatnya tanpa mengubah rasa. Easing memakai nama token `references/frontend/motion.md`. Durasi babak (1.700 dan 1.350 ms) terukur di gate tahap 6; angka goyang pointer dan pudar kanvas di tabel elemen adalah sasaran, dan bila kode slice memakai angka lain, angka slice yang lulus gate yang dipakai dan T7 menuliskannya kembali di sini.

## Rencana gerak

Pola halaman (`data-motion-plan`): `mixed`, karena hanya proses sangrai yang menjelaskan cara kerja satu alat dan layak menjadi film; seksi lain adalah katalog dan fakta yang dibaca, cukup satu perlakuan masuk. Ferdi, 2026-11-27: "jangan halaman utamanya cinematic semua".

| Section | Mode (`data-motion-mode`) | Yang bergerak, atau mengapa diam |
| --- | --- | --- |
| Pembuka | `interactive` | Mesin bergoyang tipis mengikuti pointer di desktop; judul masuk sekali |
| Proses sangrai | `sequence` | Kamera mengitari mesin utuh lewat enam babak berkecepatan tetap |
| Produk | `regular` | Kartu kemasan terbuka dari bawah, sekali |
| Menu outlet | `regular` | Grinder naik, garis harga tergambar, sekali |
| Coffee Industry | `regular` | Garis dari pusat ke empat simpul tergambar, simpul muncul, sekali |
| Tentang | `regular` | Garis rantai tergambar dari kebun ke armada, titik menyala bergiliran, sekali |
| Kontak | `regular` | Fakta tersusun di bawah garisnya, sekali |

## Sistem partikel

Tidak memakai partikel. Api di drum dan biji di bak pendingin adalah efek kecil di dalam model, bukan sistem partikel halaman.

## Skor halaman

Panggung (`data-journey="stage"`): mesin sangrai Jangkar, utuh dari awal sampai akhir, di ruang kosong bercahaya warna situs. Ia mulai di pembuka sebagai subjek split dan berakhir di pijakan akhir sebelum seksi produk, karena seluruh cerita "roastery dulu" adalah alat ini. Grinder tidak ikut panggung; tempatnya di seksi menu sebagai still (fungsinya di bar outlet).

| Bab | Rentang scroll | Panggung | Teks | Serah terima ke bab berikutnya | Teknik | Compact (ponsel) | Still |
| --- | --- | --- | --- | --- | --- | --- | --- |
| pembuka | Layar pertama | Kamera rendah di depan sisi +X, mesin kanan, muka ke judul | h1, lede, aksi, fakta | Teks keluar (judul ke atas, kaki ke bawah), kamera berbusur ke depan sisi panel | R3F, pemutar babak | Mesin tengah, teks di atas dan bawahnya | Poster pembuka |
| uraian | 1 layar | Busur panjang melewati emblem ke sisi panel, naik; seluruh jalan biji terlihat | h2 "Satu batch, dari corong sampai siklon." dan intro; semua label (desktop) | Kamera naik ke mulut corong | R3F | Keterangan kanan bawah | Kartu uraian |
| corong | 1 layar | Mulut corong dari atas | Kartu corong dan daftar asal | Turun rendah ke muka drum | R3F | Keterangan kanan bawah, kartu saat diam | Kartu corong |
| drum | 1 layar | Muka drum rendah, kaca intip menyala dari api | Kartu drum | Naik tinggi menatap bak | R3F, efek api | Sama | Kartu drum |
| bak | 1 layar | Bak pendingin dari atas, biji turun, lengan berputar | Kartu bak | Busur terpanjang mengitari sisi kanan ke belakang | R3F, efek biji dan lengan | Sama | Kartu bak |
| siklon | 1 layar | Siklon dan motor biru dari belakang | Kartu siklon | Kembali ke depan sisi kanan yang rendah | R3F | Sama | Kartu siklon |
| utuh | 1 layar, lalu lepas | Pijakan akhir: seluruh mesin, tenang, bertahan; saat dilepas kamera naik dan mundur pelan sementara panggung tergulir pergi | Kartu "Sesudah sangrai", tanpa tautan | Gulir biasa; ujung panggung sewarna `--aa-void` menyambung ke awal seksi produk | R3F, sticky berakhir | Sama | Kartu utuh |

Pemilik properti: posisi, arah, dan zoom kamera -> `timeline.ts` (`poseAt`) yang digerakkan pemutar babak; opasitas efek api dan biji -> `poseAt` (pudar di paruh pertama peralihan, masuk di paruh kedua); posisi kolam cahaya -> kanvas tiap frame (transform saja); opasitas label -> `labelAlpha`; kartu babak -> atribut `data-active` dari pemutar. Tidak ada properti yang ditulis dua timeline.

## Timeline bersegmen

| Segmen | Rentang atau ambang | Penggerak | Durasi atau jarak scroll | Easing dan ancang-ancang | Kunci scroll dan pelepasannya | Scroll cepat | Arah balik | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| pembuka ke uraian | Gerakan gulir pertama di dalam perjalanan | play | 1.700 ms desktop, 1.350 ms ponsel | `--ease-in-out`, kurva dipegang pemutar; teks pembuka keluar 30 persen pertama | Ya: lepas saat selesai, saat tab disembunyikan, atau di 2.700 ms | Gulir selama putar ditelan; sisa inersia trackpad diabaikan | Gerakan naik memutar babak mundur dengan durasi sama | Tanpa putar; poster dan kartu berurutan |
| uraian ke corong | Gerakan gulir berikutnya | play | 1.700 / 1.350 ms | sama | Ya: sama, batas 2.700 ms | sama | sama | sama |
| corong ke drum | sama | play | 1.700 / 1.350 ms | sama | Ya: sama | sama | sama | sama |
| drum ke bak | sama | play | 1.700 / 1.350 ms | sama | Ya: sama | sama | sama | sama |
| bak ke siklon | sama | play | 1.700 / 1.350 ms | sama | Ya: sama | sama | sama | sama |
| siklon ke utuh | sama | play | 1.700 / 1.350 ms | sama | Ya: sama | sama | sama | sama |
| diam di tiap babak | Sesudah tiap putar | hold | Sampai gerakan gulir berikutnya | Kartu masuk 80 ms sesudah kamera berhenti | Tidak | - | - | Semua kartu tampil |
| lepas | Gerakan gulir sesudah babak utuh | scrub | Sisa tinggi panggung, sekitar 100lvh | `--ease-out-soft`; mesin utuh tetap di layar, kamera naik dan mundur | Tidak | Gulir biasa | Kembali masuk dari bawah: pemutar menyejajarkan ke babak utuh begitu diam | Tidak ada panggung tersemat |

Tombol yang juga memutar satu babak: roda, usapan, panah atas dan bawah, PageUp, PageDown, spasi. Gulir yang tidak bisa dicegat (menyeret bilah gulir, kembali dengan momentum) disejajarkan ke babak terdekat begitu diam.

## Elemen per section

| Section | Elemen | Kondisi awal | Pemicu | Timeline (durasi, easing, stagger) | Kondisi akhir | Tier full | Tier compact | Tier still | Anggaran |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Pembuka | Kanvas mesin | Opasitas 0 di atas poster yang berimpit | GLB, Draco, tekstur, dan bayangan kontak siap | 600 ms, `--ease-out-soft` | Kanvas tampil, poster tetap di bawahnya | DPR sampai 2, antialias | DPR 1,25, tanpa antialias | Poster | GLB 1,7 MB dimuat saat senggang; three.js sekitar 200 KB gzip di luar bundel awal; 50 fps di ponsel menengah |
| Pembuka | Goyang pointer | Kamera di pose pembuka | Pointer di atas pembuka, desktop | Mengikuti pointer dengan redaman 0,08 per frame, maksimal 2 derajat | Kembali ke pose saat pointer keluar | Ya | Tidak ada | Tidak ada | Satu transform kamera per frame |
| Pembuka | h1 dua baris | `translateY(100%)` di balik topeng | Paint pertama | 900 ms, `--ease-out-soft`, jeda 120 ms | Di tempat | Ya | Ya | Langsung tampil | CSS transform saja |
| Pembuka | Lede, aksi, fakta | Opasitas 0, naik 12 px | Sesudah h1 | 600 ms, jeda 80 ms | Di tempat | Ya | Ya | Langsung tampil | CSS |
| Proses | Label menempel | Opasitas 0 | Babak uraian dan bagian aktif | Mengikuti `labelAlpha` | Hanya label bagian aktif | Desktop saja | Tidak ada | Tidak ada | Lima elemen, transform per frame |
| Proses | Kartu babak | Opasitas 0, naik 16 px | `data-active` sesudah kamera berhenti | 500 ms, `--ease-out-soft`, anak 80 ms | Tampil sampai babak berikutnya mulai | Ya | Sepertiga bawah | Artikel biasa | CSS |
| Produk | Kartu kemasan | `clip-path: inset(100% 0 0 0)`, naik 16 px | Puncak seksi mencapai 78 persen tinggi layar | 600 ms, `--ease-out-soft`, jeda 90 ms | Terbuka penuh | Ya | Ya | Langsung tampil | CSS, satu IntersectionObserver |
| Menu | Grinder | Opasitas 0, naik 24 px | Ambang sama | 700 ms, `--ease-out-soft` | Di tempat | Ya | Ya | Langsung tampil | CSS |
| Menu | Garis titik harga | `scaleX(0)` dari kiri | Sesudah grinder | 400 ms, jeda 60 ms | `scaleX(1)` | Ya | Ya | Langsung tampil | CSS |
| Coffee Industry | Garis hub | `clip-path: circle(0%)` dari pusat (dash putus-putus di Chrome) | Ambang sama | 700 ms, `--ease-in-out` | Tergambar | Ya | Tulang tegak tergambar dari atas | Langsung tampil | SVG statis, satu properti |
| Coffee Industry | Simpul | Opasitas 0, naik 12 px | Sesudah garis | 500 ms, jeda 100 ms | Di tempat | Ya | Ya | Langsung tampil | CSS |
| Tentang | Garis rantai, empat titik, judul dan kalimatnya | Garis `scaleX(0)` (ponsel `scaleY`); titik `scale(0)`; teks opasitas 0 | Ambang sama | Garis 1.500 ms, titik bergiliran 360 ms | Tampil | Ya | Garis tegak tergambar dari atas | Langsung tampil | CSS, dari slice `/arah/a` |
| Kontak | Fakta | Opasitas 0, naik 12 px | Ambang sama | 500 ms, jeda 70 ms | Di tempat | Ya | Ya | Langsung tampil | CSS |
| Header | Bar ponsel | Tampil | Arah gulir sesudah 8 px | 240 ms, `--ease-out-soft` | Menyingkir ke atas atau kembali | - | Ya | Selalu tampil | CSS transform |
| Header | Menu overlay | Tertutup | Tombol "Navigasi" | 320 ms masuk, 240 ms keluar; tautan jeda 40 ms | Terbuka, fokus di tautan pertama | Ya | Ya | Langsung tampil tanpa transisi | CSS |

Tanpa JavaScript, semua elemen yang menunggu pemicu tampil lewat `<noscript>` di halaman. Tidak ada loop pada kontrol, dan tidak ada filter yang dianimasikan.
