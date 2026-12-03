# Spesifikasi motion: Beranda (F-01)

Arah A, Lantai sangrai. **Revisi 2026-12-01 (sesi E1):** Ferdi memilih pembuka P1 "Biji jadi jangkar", hub H2 "Peta jalur" dengan still mesin, login L1, dan elemen pendukung S1 (`docs/design/revisi-beranda.md` §5.1, §6.2, §7.1, §8; slice `/arah/revisi`). Proses sangrai enam babak keluar dari beranda dan pindah ke halaman Tentang (F-05) bersama panggung 3D mesin. **Revisi kedua 2026-12-01:** pembuka P1 diganti pembuka "Cangkir tertuang" (`docs/design/pembuka-cangkir.md`): tanpa sekuens, hero `interactive`, loop cairan ambient. Bagian P1 di bawah adalah sejarah. Easing memakai nama token `references/frontend/motion.md` (`--ease-out-soft`, `--ease-in-out`).

## Rencana gerak

Pola halaman (`data-motion-plan`): `none`. Tidak ada sekuens dan tidak ada gulir terkunci di beranda; pembuka `interactive`, seksi lain `regular`.

| Section | Mode (`data-motion-mode`) | Yang bergerak, atau mengapa diam |
| --- | --- | --- |
| Pembuka | `interactive` (`data-cinematic="scene"`) | Kamera ikut mouse dengan fokus terkunci di cangkir; idle cairan terus (aliran sepanjang cipratan, kilau berjalan, tetes dari ujung); cangkir dan biji melayang; gulir menggeser kamera tanpa kunci |
| Produk | `regular` | Kartu kemasan terbuka dari bawah, sekali; sebaran biji hijau S1 masuk bersama sel asal |
| Menu outlet | `regular` | Grinder naik, garis harga tergambar, sekali; tumpuk biji matang S1 masuk bersama grinder |
| Coffee Industry | `regular` | Empat jalur tergambar dari stasiun, terminal muncul, sekali; titik emas berjalan di jalur (ambient) |
| Tentang | `regular` | Garis rantai tergambar, titik dan spesimen S1 muncul bergiliran, sekali |
| Kontak | `regular` | Fakta tersusun di bawah garisnya, sekali; bayang daun S1 hanyut (ambient) |

## Pembuka cangkir (berlaku)

Semua angka gerak di `docs/design/pembuka-cangkir.md` §3, logika shader di §5.3, fungsi murni dan ujinya di `modules/home/opening/cup/motion.ts` dan `motion.test.ts`. Ringkas:

| Bagian | Pemicu | Rincian |
| --- | --- | --- |
| Paint pertama | SSR | Poster cangkir di kotak subjek; h1 masuk seperti biasa |
| Ambil alih kanvas | Idle (batas 1.200 ms) | Kanvas diam identik poster, opasitas 0 ke 1 dalam 400 ms |
| Masuk | Sesudah ambil alih | Biji datang dari kedalaman 1.100 ms `easeOutCubic`, aliran cairan dan melayang naik bertahap |
| Idle cairan | Terus, ambient | Aliran dua fase 1,8 s, goyang 1 px, kilau berjalan, tetes 1,6 sampai 3 s |
| Kamera mouse | `pointermove` (pointer halus) | Geser kamera dengan bidang fokus di z = 0; biji dekat sekitar 40 px |
| Gulir | `scroll`, tanpa kunci | Kamera naik dengan fokus terkunci, cangkir berputar paling banyak 4 derajat |
| Statis | Gerak dikurangi, Save-Data, tanpa WebGL2 | Poster plus lapisan biji diam |

Tier: DPR 2 ke 1,5 ke 1, iterasi paralaks 4 ke 2, tetes separuh; log `[cangkir]`. Baris "Pembuka" di tabel elemen di bawah adalah sejarah P1.

## Sejarah: P1 "Biji jadi jangkar" (tidak dibangun)

### Sistem partikel

Satu sistem: lambang biji (`modules/home/opening/beans/`, dari slice `modules/arah/revisi/beans/`). Satu `Points`, satu draw call, sprite dari atlas foto biji 512 x 384 (tiga tingkat sangrai, empat pose), titik dari alfa logo Jangkar (6.000 titik berbenih 999, diambil N pertama). Tier: 4.800 titik desktop, 2.400 di bawah 1024 px atau `deviceMemory <= 4` atau `hardwareConcurrency <= 4`, turun ke 1.400 bila rata-rata 60 bingkai pertama di atas 22 ms. Terukur di slice: 17,3 ms per bingkai di 390 px, CPU 4x, DPR 3, 2.400 titik. Render hanya saat pembuka terlihat dan tab aktif; berhenti sesudah tuang selesai. Logika shader dan ujinya ada di `timeline.ts` dan `timeline.test.ts`.

### Skor halaman

Panggung: lapisan tetap di bawah seksi produk (`--aa-void`, kolam cahaya, bayang daun bertepi lebur, kanvas biji transparan, uap). Pusat lambang desktop di 68 persen lebar dan 54 persen tinggi, tinggi `min(0,62 x tinggi layar, 0,40 x lebar)`; ponsel di pita antara bawah h1 dan atas teks bawah, tinggi `min(0,92 x pita, 0,84 x lebar)`.

| Bab | Rentang | Panggung | Teks | Serah terima | Teknik | Compact (ponsel) | Still |
| --- | --- | --- | --- | --- | --- | --- | --- |
| asal | 0,15 sampai 2,4 s sesudah kanvas siap | Sembilan gugus biji hijau melengkung ke titik tujuannya; tidak ada gugus dari arah teks | h1 dan lede masuk seperti biasa | Langsung ke sangrai | R3F `Points`, shader | Gugus dari tepi kiri dan kanan di dalam pita | Poster lambang tersangrai |
| sangrai | 1,25 sampai 2,9 s | Gelombang panas naik dari bawah lambang ke mahkota: hijau, cokelat muda, cokelat tua, tepi berpendar emas; kolam hangat 0,25 ke 0,6 ke 0,3 | Keterangan sudut "9 daerah · 1 roastery · Sako" memudar masuk sesudahnya | Diam | Shader | Sama | Sama |
| diam | Sesudah 3,0 s, terus | Biji bernapas, uap naik dari mahkota mulai 2,6 s, pointer mendorong biji di radius 70 px (desktop), goyang paling banyak 3 derajat | Tetap | Gulir pertama | Shader, CSS uap ambient | Tanpa pointer | Sama |
| tuang | Gulir pertama | Biji lepas dari bawah ke atas dan jatuh ke arah seksi produk; halaman tergulir ke puncak Produk | Teks keluar di 30 persen pertama; ponsel: keterangan berganti "Lalu dikemas untuk dibawa pulang." | Seksi produk menutup lapisan tetap, lapisan disembunyikan, render berhenti | Pemutar satu babak | 1.100 ms | Tanpa tuang, gulir biasa |

Pemilik properti: posisi, warna, dan jatuh biji -> shader (`uT`, `uPour`, `uTime`); `uPour` -> posisi gulir antara puncak pembuka dan puncak Produk; posisi lambang -> tata letak DOM (`--rv-cx`, `--rv-cy`, `--rv-h`); keterangan dan teks -> CSS dari `--rv-out` dan `--rv-pour`. Catatan E1: rumus tuang di blueprint §10.3 (`(1 - yn) * 0,4`) melepas titik atas dulu; yang dibangun `yn * 0,4` sesuai §5.1 dan ujinya (bawah dulu).

### Timeline bersegmen

| Segmen | Rentang atau ambang | Penggerak | Durasi atau jarak scroll | Easing dan ancang-ancang | Kunci scroll dan pelepasannya | Scroll cepat | Arah balik | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| asal | Kanvas siap (sesudah paint pertama, `requestIdleCallback` batas 1.200 ms) | waktu | 0,15 sampai 2,4 s | `easeOutCubic` per biji, tunda per gugus 70 ms dan acak 250 ms | Tidak | - | - | Poster diam |
| sangrai | Sambungan langsung | waktu | 1,25 sampai 2,9 s | Linear per biji menurut tinggi, 0,7 s | Tidak | - | - | Poster diam |
| diam | Sesudah 3,0 s | waktu | Terus selama terlihat | Sinus 7 s per biji | Tidak | - | - | Diam |
| tuang | Gerakan gulir pertama di pembuka (roda, usapan, panah, PageDown, spasi) | play | 1.300 ms desktop, 1.100 ms ponsel | `easeInOutCubic` pada gulir; biji lepas bertahap dari bawah | Ya: lepas di puncak Produk sesudah tahan 650 ms; gulir selama putar ditelan | Satu babak saja, sisa ditelan | Gulir naik dari puncak Produk memutar balik dan menyusun lambang lagi | Tanpa kunci, gulir biasa |

Mode statis (gerak dikurangi, Save-Data, tanpa WebGL): `p1-poster.webp` dan `p1-poster-ponsel.webp` (tangkapan kanvas sendiri, transparan) di posisi lambang, satu gumpal uap diam, tanpa kanvas, tanpa kunci. Produksi menambah poster sebaran biji hijau yang berimpit dengan bingkai pertama kanvas.

## Elemen per section

| Section | Elemen | Kondisi awal | Pemicu | Timeline (durasi, easing, stagger) | Kondisi akhir | Tier full | Tier compact | Tier still | Anggaran |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Pembuka | Kanvas biji | Opasitas 0 | Atlas dan titik termuat, bingkai pertama tergambar | 400 ms linear | Tampil | 4.800 titik, DPR sampai 2 | 2.400 titik, DPR sampai 1,5 | Poster | Satu draw call, sekitar 180 KB aset |
| Pembuka | Bayang daun | Tepi dipudarkan masker radial (catatan Ferdi: tidak boleh terbaca sebagai persegi) | Paint pertama | Hanyut 12 px dalam 14 s, ambient | Sama | Ya | Berkas ponsel sendiri | Diam | CSS, satu gambar 55 KB |
| Pembuka | Uap | Opasitas 0 | 2,6 s sesudah intro | Naik 40 px dan memudar 7 s, tiga gumpal bergiliran, ambient | Sama | Ya | Ya | Satu gumpal diam | CSS |
| Pembuka | h1 dua baris | `translateY(100%)` di balik topeng | Paint pertama | 900 ms, `--ease-out-soft`, jeda 120 ms | Di tempat | Ya | Ya | Langsung tampil | CSS transform saja |
| Pembuka | Lede, aksi, fakta | Naik 12 px | Sesudah h1 | 600 ms, jeda 80 ms | Di tempat | Ya | Ya, tanpa fakta | Langsung tampil | CSS |
| Produk | `regular` | Kartu kemasan terbuka dari bawah, sekali |
| Produk | Kartu kemasan | `clip-path: inset(100% 0 0 0)`, naik 16 px | Puncak seksi mencapai 78 persen tinggi layar | 600 ms, `--ease-out-soft`, jeda 90 ms | Terbuka penuh | Ya | Ya | Langsung tampil | CSS, satu IntersectionObserver |
| Produk | Sebaran biji hijau S1 | Ikut sel asal | Sama dengan sel | Sama | Di sudut kanan atas sel asal | Ya | Ya, 96 px | Langsung tampil | Satu gambar 17 KB |
| Menu | Grinder | Opasitas 0, naik 24 px | Ambang sama | 700 ms, `--ease-out-soft` | Di tempat | Ya | Ya | Langsung tampil | CSS |
| Menu | Garis titik harga | `scaleX(0)` dari kiri | Sesudah grinder | 400 ms, jeda 60 ms | `scaleX(1)` | Ya | Ya | Langsung tampil | CSS |
| Menu | Tumpuk biji matang S1 | Opasitas 0, naik 24 px | Bersama grinder | 700 ms | Di kaki grinder | Ya | Ya, 120 px | Langsung tampil | Satu gambar 61 KB |
| Coffee Industry | Jalur | `stroke-dashoffset` sama dengan panjangnya (`getTotalLength`, SVG berskala seragam) | Puncak seksi 78 persen tinggi layar | 900 ms, jeda 120 ms | Tergambar | Ya | Batang tegak tergambar dari atas | Langsung tampil | SVG |
| Coffee Industry | Terminal, still mesin, teks simpul | Skala 0; teks opasitas 0, naik 12 px | Saat jalurnya tiba | 300 ms; teks 600 ms | Di tempat | Ya | Ya | Langsung tampil | CSS |
| Coffee Industry | Titik emas berjalan | Opasitas 0 | Sesudah masuk | Sekitar 7 s per jalur lewat `offset-path`, jeda antarjalur 1,7 s, ambient | Berulang | Ya | Tidak ada | Tidak ada | CSS, empat titik |
| Tentang | `regular` | Garis rantai tergambar dari kebun ke armada, titik menyala bergiliran, sekali |
| Tentang | Garis rantai, empat titik, judul dan kalimatnya | Garis `scaleX(0)` (ponsel `scaleY`); titik `scale(0)`; teks opasitas 0 | Ambang sama | Garis 1.500 ms, titik bergiliran 360 ms | Tampil | Ya | Garis tegak tergambar dari atas | Langsung tampil | CSS, dari slice `/arah/a` |
| Tentang | Spesimen S1 di atas titik rantai | Opasitas 0 | Saat garis lewat titiknya | 360 ms | Tampil | Ya | Ya | Langsung tampil | Tiga gambar kecil dan satu tanda |
| Kontak | `regular` | Fakta tersusun di bawah garisnya, sekali |
| Kontak | Fakta | Opasitas 0, naik 12 px | Ambang sama | 500 ms, jeda 70 ms | Di tempat | Ya | Ya | Langsung tampil | CSS |
| Kontak | Bayang daun S1 | Tampil, `multiply` 0,2 | Masuk layar | Hanyut 16 s, ambient | Sama | Ya | Ya | Diam | CSS |
| Header | Bar ponsel | Tampil | Arah gulir sesudah 8 px | 240 ms, `--ease-out-soft` | Menyingkir ke atas atau kembali | - | Ya | Selalu tampil | CSS transform |
| Header | Menu overlay | Tertutup | Tombol "Navigasi" | 320 ms masuk, 240 ms keluar; tautan jeda 40 ms | Terbuka, fokus di tautan pertama | Ya | Ya | Langsung tampil tanpa transisi | CSS |

Loop ambient diberi `data-motion="ambient"` dan diamati per elemen, bukan per akar seksi: `data-playing` hanya saat elemen berada sepertiga layar dari viewport dan tab terlihat. Aturan jeda memakai `!important` supaya tidak kalah spesifisitas dari aturan animasinya (temuan slice E1).

Tanpa JavaScript, semua elemen yang menunggu pemicu tampil lewat `<noscript>` di halaman. Tidak ada loop pada kontrol, dan tidak ada filter yang dianimasikan.

## Halaman Tentang (F-05)

Rencana gerak halaman `sequence` (satu seksi). Cetak biru: `docs/design/sections/tentang.md` §4.3.

| Section | Mode | Ringkas |
| --- | --- | --- |
| Kepala | `regular` | Tanpa animasi masuk, h1 adalah LCP |
| Prinsip | `regular` | `HomeReveal`, naik 12 px sekali |
| Proses | `sequence` | Empat babak berkecepatan tetap (uraian dengan corong, drum, bak dengan siklon, utuh), pemutar di tengah halaman, lepas di kedua ujung |
| Perjalanan | `regular` | `HomeReveal` |
| Rantai | `regular` | Garis tergambar, titik bergiliran, sekali (pola beranda) |
| Penutup | `regular` | `HomeReveal` |

| Section | Elemen | Kondisi awal | Pemicu | Timeline | Kondisi akhir | Tier full | Tier compact | Tier still | Anggaran |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Proses | Panggung mesin | Poster bidikan `uraian` | Seksi berjarak satu layar (`IntersectionObserver`, `100% 0px`) | Kanvas menggantikan poster tanpa lompatan | Kanvas | DPR sampai 2 | DPR sampai 1,5, tanpa label | Still `roaster-34.webp`, tanpa three.js | GLB 1,83 MB (maks +15 persen sesudah T12), dimuat malas |
| Proses | Babak | Babak sejajar (toleransi 0,05 layar) | Satu gerakan gulir (roda, usapan 26 px, panah, PageDown, spasi); gerakan baru = arah berbalik, delta membesar 1,5 kali, jeda di atas 300 ms, atau jeda di atas 120 ms dengan delta tidak mengecil (`e.timeStamp`); roda pelan dijumlahkan, babak mulai di 6 px | 1.250 ms desktop, 1.050 ms ponsel (revisi gate 1, dari 1.700 dan 1.350), tempo separuh `easeInOutSine` separuh `easeOutCubic` (bergerak sejak bingkai pertama); tahan 240 ms, 350 ms di babak terakhir | Babak berikutnya | Ya | Ya | Artikel berurutan, gulir biasa | Gerakan yang dimulai selama babak berputar atau menahan ditelan seluruhnya, termasuk ekor inersianya |
| Proses | Masuk dan keluar | Gulir biasa | Gerakan MENUJU seksi di zona dekat (0,6 layar di luar seksi), ditangkap sebelum menyeberang; momentum sentuh yang tak bisa dicegat ditangkap `onScroll`, searah gerak, dengan akar dokumen dikunci selama babak supaya momentum berhenti | Masuk ke babak 0 (dari atas) atau terakhir (dari bawah), tempo babak sebanding jarak; tidak pernah berbalik arah (V17: nol pembalikan di 17 skenario) | Pemutar aktif; lepas di ujung pada gerakan baru pertama | Ya | Ya | Tidak ada | - |
| Proses | Label bagian | Opasitas 0 | Babak bagiannya | Menyala di babak uraian (semua) dan babak sendiri | Menempel di titik 3D | Ya | Tidak ada di ponsel | Tidak ada | Lima label HTML |
| Proses | Api drum, pengaduk bak | Mati | Babak drum, babak bak | Memudar keluar di paruh pertama peralihan, masuk di paruh kedua | Menyala | Ya | Ya | Tidak ada | Dalam kanvas |
| Rantai | Garis, enam titik | Garis `scaleX(0)` (tegak: `scaleY`), titik `scale(0)` | Puncak seksi 78 persen tinggi layar | Garis 1.500 ms, titik bergiliran 360 ms | Tampil | Ya | Garis tegak | Langsung tampil | CSS |
