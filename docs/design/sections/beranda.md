# Spesifikasi section: Beranda (F-01)

Arah A, Lantai sangrai. **Revisi 2026-12-01:** pembuka P1, hub H2 dengan still mesin, S1 di seksi 3, 4, 6, 7; proses keluar ke Tentang (F-05). Dua seksi berat (pembuka dan proses) ditulis rinci dan sebagian besar sudah ada di slice `/arah/a` yang lulus gate tahap 6; tugasnya melipat, bukan merancang ulang. Lima seksi tenang ditulis lebih pendek. Copy per kunci di `docs/design/copy.md`, gerak di `docs/design/motion-spec.md`, tugas di `docs/features/01-beranda.md`.

## 1. Konteks

Beranda situs lima halaman. Tujuannya: pengunjung paham bahwa Jangkar menyangrai sendiri di Sako, lalu membuka Produk. Pengunjung: pembeli biji dan bubuk, pelanggan outlet dan armada, calon mitra grosir; mayoritas Android kelas menengah. Pesan utama: "Disangrai di Sako, dari Gayo sampai Wamena."

## 2. Art direction

Katalog teknik yang dicetak rapi: tenang, terang, jujur tentang alatnya (`direction.md`, arah A). Ruang kosong bercahaya tanpa dinding (`--aa-void` dan kolam cahaya bergerak), tinta netral hangat `#1F1A18`, emas antik `#B08A16` untuk garis, penanda, dan isi tombol utama dengan teks maroon `#320505`; maroon hanya di lambang dan teks tombol. Archivo lebar (800 dan 300) untuk display dua bobot, Geist untuk body, Geist Mono untuk label. Butiran halus (`grain`) di permukaan plester. Radius 3 px tombol, 4 px kartu.

Gerakan khas yang muncul di seksi tenang: judul dua bobot di setiap seksi, garis rambut emas sebagai penghubung (daftar harga, hub, baris bukti), dan turun satu nada permukaan per seksi (dinding, plester, kolam cahaya, lantai).

## 3. Design system

Grid 12 kolom di 1440 (gutter `--aa-gutter`, 24 px di ponsel). Skala display: h1 `clamp(2rem, 9.4vw, 3rem)` di ponsel, sampai 88 px di desktop; h2 seksi 48 sampai 64 px desktop, 32 sampai 40 px ponsel; body 16 sampai 18 px; label mono 12 px huruf kapital hanya untuk label, bukan untuk kalimat. **Teks kalimat tidak pernah di bawah 14 px**: fakta pembuka di slice memakai 12 dan 13 px di ponsel, dinaikkan ke 14 px saat dilipat (checklist kualitas landing).

| Seksi | Mode lebar (`data-width`) | Alasan dari isi | Kepadatan | Yang dominan di layar ini |
| --- | --- | --- | --- | --- |
| Pembuka | `bleed` | Lambang biji butuh ruang kosong bercahaya selebar layar | Pernyataan | Lambang biji, lalu h1 |
| Produk | `wide` | Satu kemasan besar dan dua kecil berdampingan | Katalog | Kemasan besar |
| Menu | `split` | Grinder di satu sisi, daftar harga di sisi lain | Katalog | Grinder |
| Coffee Industry | `wide` | Peta jalur butuh lebar untuk panjang jalurnya | Penjelasan | Stasiun Roastery Sako dengan still mesin |
| Tentang | `text` | Dua kalimat dan tiga klaim, dibaca seperti paragraf | Pernyataan | Judul dua bobot |
| Kontak | `content` | Empat fakta pendek dan satu tombol | Katalog | Judul, lalu alamat |

## Seksi 1: Pembuka (revisi 2026-12-01, "Cangkir tertuang")

Ferdi mengganti P1 sebelum dibangun: subjek pembuka adalah cangkir kopi kaca bening 2.5D berlogo Jangkar dengan kopi yang tertuang keluar, disusun seperti template Soda "Pure Zero" (L-05, S-26), tanpa mesin. Sumber lengkap dan semua angka: `docs/design/pembuka-cangkir.md` (§2 komposisi, §3 gerak, §5 kode). P1 "Biji jadi jangkar" tidak dibangun.

### 4. Komposisi

| Bentuk visual | `data-form` | Alasan dari konten | Sebelum dan sesudah |
| --- | --- | --- | --- |
| Panggung produk: cangkir besar miring di tengah, biji sangrai di tiga kedalaman, kelompok baca mengelilingi | `stage` | Tempat kopi Jangkar berakhir (diseduh di outlet dan Keliling); biji adalah asal isi cangkir, disangrai di Sako | Sebelum: header. Sesudah: produk `bento` (gulir biasa, tanpa kunci) |

| Lapisan (belakang ke depan) | Isi | Teknik |
| --- | --- | --- |
| 1 | `--aa-void`, `.aa-glow` hangat di belakang cangkir, dua sapuan cahaya putih lembut | CSS/SVG |
| 2 | Kaustik amber di bawah dasar cangkir | CSS |
| 3 | Kanvas: biji jauh, tetes belakang, cangkir, biji tengah, tetes depan, biji dekat kabur | R3F |
| 4 | Kelompok baca: label tempat dan `.aa-strong` kiri atas, lede dan aksi kiri tengah, fakta kiri bawah, `.aa-light` kanan bawah | DOM |

Kotak subjek desktop: pusat (52 persen lebar, 50 persen tinggi), tinggi `min(0,82 x 100lvh, 0,60 x lebar)`. Zona tenang: cairan gelap tidak di bawah lede, aksi, dan `.aa-light`.

### 5. Komponen

`HomeOpening` (pengganti `HomeJourney`), `HeroCopy` (dipindah, isi tetap), `CupStage` (R3F, bidang cangkir dengan shader aliran, biji `InstancedMesh`, tetes `Points`), poster `cangkir-2000.webp` dan `cangkir-1200.webp`, lapisan diam `cangkir-biji-still.webp` dan `-ponsel.webp`.

### 6. Motion dan interaksi

Mode `interactive`, tanpa sekuens dan tanpa kunci gulir. Kamera mengikuti mouse dengan bidang fokus terkunci di cangkir, idle cairan terus (aliran, kilau, tetes), cangkir dan biji melayang, gulir menggeser kamera (paralaks kedalaman). Rincian di `motion-spec.md` dan `pembuka-cangkir.md` §3.

### 7. Implementasi teknis

`modules/home/opening/` (`HomeOpening.tsx`, `opening.css`, `cup/`). three.js dan tekstur kanvas dimuat sesudah paint pertama; tanpa GLB di beranda. Poster cangkir SSR adalah kandidat LCP bersama teks.

### 8. Responsif dan aksesibilitas

| Bagian | Inti | Penempatan ponsel | Alasan |
| --- | --- | --- | --- |
| Label tempat, h1 dua baris | Ya | Susun (`stack`) di atas | Sama dengan pembuka yang disetujui |
| Cangkir | Ya | Muat (`fit`) di pita antara bawah h1 dan atas lede, tinggi `min(0,94 x pita, 0,9 x lebar / aspek)` | Subjek utuh tanpa ditimpa teks |
| Lede, dua aksi | Ya | Susun di bawah pita | Aksi di jangkauan jempol |
| Fakta | Tidak | Hapus (`hide`) | Keputusan Ferdi 2026-12-01 |
| Biji, tetes | Tidak | Hanya di dalam persegi pita | Tidak ada yang lewat di bawah teks |

Mode statis (gerak dikurangi, Save-Data, tanpa WebGL2, `?static=1`, galat kanvas): poster cangkir plus lapisan biji diam di kotak yang sama, tanpa kanvas, tanpa three.js.

### 9. QA

Lihat V18 dan `pembuka-cangkir.md` §8: poster tampil di paint pertama, kanvas mengambil alih tanpa lompatan (selisih rata-rata < 3/255), cangkir bergeser paling banyak 1 px saat pointer ke empat sudut, tanpa galat konsol, `scrollWidth` sama dengan lebar layar, tanpa GLB di jaringan `/id`.

## Seksi 2: Proses sangrai (pindah ke Tentang, F-05)

Seksi ini keluar dari beranda atas masukan owner 2026-12-01. Enam babak (uraian, corong, drum, bak pendingin, siklon, utuh), panggung 3D mesin (`modules/machine/`, `HomeStage`, `SHOTS`, `ProcessChapters`, pemutar berkecepatan tetap), dan copy `home.process.*` menjadi isi proses halaman Tentang. Kodenya dipindah utuh ke `modules/about/process/` di T22, tidak dihapus. Ferdi, 2026-12-01: model 3D mesin "jangan sampai sia sia tidak terpakai"; di F-05 ia tetap subjek utama proses sangrai. Spesifikasi lamanya ada di riwayat git berkas ini (sebelum E1).

## Seksi 3: Produk

| Bentuk visual | `data-form` | Alasan dari konten | Sebelum dan sesudah |
| --- | --- | --- | --- |
| Bento: satu kemasan besar, dua kecil, sel daftar asal dengan tombol | `bento` | Kemasan nyata dan harga adalah buktinya; daftar asal menjawab "kopi apa saja" | Sebelum: proses `annotated`. Sesudah: menu `stage` |

| Lapisan | Isi | Ukuran (desktop) |
| --- | --- | --- |
| 1 | Plester satu nada lebih gelap (`--aa-plaster`) dan butiran | Selebar seksi |
| 2 | Judul dua bobot di kiri atas | h2 56 px |
| 3 | Kemasan besar di kiri setinggi dua baris; dua kecil berdampingan; sel asal di bawah dua kecil, selebar keduanya (seperti slice `/arah/a`, dikoreksi Ferdi 2026-12-01) | Grid 3 kolom 1,35fr 1fr 1fr |

Komponen: ProductTile (gambar `next/image` rasio 4:5, nama, harga), OriginList (`dl` Robusta dan Arabika, tombol "Lihat semua produk"). Gerak `regular`: kartu terbuka dari bawah (clip-path dan naik 16 px), 600 ms, jeda 90 ms, sekali.

| Elemen | Inti | Desktop | Ponsel | Penempatan | Alasan |
| --- | --- | --- | --- | --- | --- |
| Kemasan besar | Ya | 6 kolom | Selebar layar | Susun (`stack`) | Produk unggulan tetap paling besar |
| Dua kemasan kecil | Ya | 3 kolom masing-masing | Dua berdampingan | Muat (`fit`) | Dua kemasan muat di 360 px dengan nama dua baris |
| Kartu asal dan tombol | Ya | Di bawah dua kemasan kecil | Di bawah kemasan, selebar layar; angka, garis tegak, kaki bertumpuk | Susun (`stack`) | Tombol tetap di akhir seksi |

Kosong: tanpa produk, grid hanya berisi sel asal selebar konten. QA: tidak ada "Rp 0"; alt "Kemasan {nama}".

**Kartu asal (E2c tahap 4, 2026-12-02, menggantikan sel asal dan sebaran biji S1).** Kaca pekat satu hue tinta, radius 24 px (penyimpangan dari 3/4 px atas permintaan Ferdi), tanpa biji kopi. Isi: angka raksasa jumlah asal yang dihitung dari kedua daftar, garis tegak dua titik (Robusta lingkar putih, Arabika isi emas) dengan daerah berderet, judul sel dan tombol di kaki. Kontur ketinggian emas di kanan atas (dataran tinggi tempat kopinya tumbuh) di atas kisi titik yang memudar; tergambar sekali saat KARTU terlihat. Ponsel dan kartu di bawah 700 px: angka di atas, garis di bawahnya, kontur di sudut kanan atas tanpa menimpa teks. `s1-hijau.webp` tidak dipakai lagi. Tata letak bento tidak berubah.

## Seksi 4: Menu outlet

| Bentuk visual | `data-form` | Alasan dari konten | Sebelum dan sesudah |
| --- | --- | --- | --- |
| Panggung grinder 2.5D di samping daftar harga | `stage` | Grinder adalah alat di bar outlet; daftar harga dibaca seperti menu cetak | Sebelum: produk `bento`. Sesudah: Coffee Industry `graph` |

| Lapisan | Isi | Ukuran (desktop) |
| --- | --- | --- |
| 1 | Kolam cahaya galeri di atas grinder, lantai lembut | Separuh kiri |
| 2 | Still `grinder-kanan.webp` (1200 px, sisi berlogo MANGKOCAK dan emblem jangkar), tanpa tag (dicabut Ferdi 2026-12-02) | 5 kolom |
| 3 | Judul, lede dengan jumlah item, daftar maks 6 minuman bergaris titik ke harga, tautan | 6 kolom kanan |

Gerak `regular`: grinder naik 24 px dan memudar, lalu garis titik harga tergambar kiri ke kanan bergiliran 60 ms. Item habis: nama dicoret, harga diredupkan, label "Habis" di sampingnya (R-078).

| Elemen | Inti | Desktop | Ponsel | Penempatan | Alasan |
| --- | --- | --- | --- | --- | --- |
| Grinder | Ya | Kiri | Atas, selebar isi (sampai 480 px), tanpa label tempat (Ferdi 2026-12-01) | Susun (`stack`) | Subjek masuk lebih dulu, lalu harga |
| Daftar harga | Ya | Kanan | Di bawah grinder | Susun (`stack`) | Harga sejajar kanan tetap terbaca di 360 px |

**Elemen pendukung S1 (revisi 2026-12-01).** Tumpuk biji matang kecil (`tumpuk-matang.webp`, 180 px desktop, 120 px ponsel) di kaki grinder, kiri depan; masuk bersama grinder. Makna: biji yang digiling grinder.

## Seksi 5: Coffee Industry (revisi 2026-12-01, H2 "Peta jalur" dengan still mesin)

Dipilih Ferdi di sesi E1 dari slice `/arah/revisi/hub-2?mesin=1`. Sumber: `docs/design/revisi-beranda.md` §6.0 dan §6.2. Isi, kunci, dan tautan tidak berubah.

| Bentuk visual | `data-form` | Alasan dari konten | Sebelum dan sesudah |
| --- | --- | --- | --- |
| Peta jalur: Roastery Sako sebagai stasiun pusat, empat jalur keluar dengan belokan 45 derajat, panjang menyandi jangkauan | `graph` | Judul dibaca harfiah, "empat jalan ke cangkir"; relasi satu sumber ke empat kanal tanpa kotak | Sebelum: menu `stage`. Sesudah: Tentang `timeline` |

| Lapisan | Isi | Ukuran (desktop) |
| --- | --- | --- |
| 1 | Plester terang dengan tekstur kertas 0,35 dan butiran; tepi atas dan bawah bergradien ke `#f4efe7` | Selebar seksi |
| 2 | Judul dua bobot kiri atas | h2 56 px |
| 3 | SVG `viewBox 0 0 1200 580`, `xMidYMid meet`; stasiun (260, 300), cincin 24 px bergaris 3 px | Lebar isi sampai 1200 px |
| 4 | Jalur `--aa-gold-text` 3 px ujung bundar: Outlet (191 unit), Keliling (406), Grosir (581, koridor sejajar 14 unit), Marketplace (keluar peta, putus-putus memudar) | Lihat `HubTransit.tsx` slice |
| 5 | **Still mesin realistis** berdiri di atas batang jalur, kiri atas stasiun (`roaster-hub.webp`, potongan rapat render Cycles, bukan AI). Lebar `clamp(230px, 20vw, 320px)`, ponsel `clamp(170px, 40vw, 260px)`. Ferdi 2026-12-02: "terlalu kecil, perbesar lagi"; dari 200 px (mesin tampil sekitar 60 px) | Kanan atas label stasiun |
| 6 | Terminal putih 16 px bergaris 3 px; Keliling memakai logonya 40 px di ujung jalur | - |
| 7 | Blok teks simpul tanpa kotak, paling sedikit 24 px dari garis; Marketplace dengan glif Shopee dan Tokopedia | Sekitar 240 sampai 270 unit |

| Elemen | Inti | Desktop | Ponsel | Penempatan | Alasan |
| --- | --- | --- | --- | --- | --- |
| Stasiun dan still mesin | Ya | Kiri tengah | Atas kiri, mesin 88 px | Susun (`stack`) | Sumber dibaca pertama |
| Jalur | Ya | Empat jalur 45 derajat | Satu batang tegak di selokan kiri (x 28 px), empat cabang 45 derajat ke kanan; cabang marketplace keluar tepi kanan dan memudar | Muat (`fit`), dihitung ulang | Relasi dan panjang tetap |
| Empat simpul | Ya | Di ujung jalurnya | Kanan batang, lebar sekitar 340 px | Susun (`stack`) | Teks satu kalimat terbaca penuh |

Di bawah 1100 px dipakai tata letak ponsel yang dilebarkan. Gerak di `motion-spec.md`. Kosong yang aman (K10) tetap: jam kosong menghapus kalimat jam, WhatsApp kosong jatuh ke telepon, tanpa keduanya simpul grosir tanpa tautan.

## Seksi 6: Tentang

| Bentuk visual | `data-form` | Alasan dari konten | Sebelum dan sesudah |
| --- | --- | --- | --- |
| Rantai: satu garis emas menghubungkan empat titik, Kebun, Roastery Sako, Outlet HQ, Jangkar Keliling | `timeline` | Isinya urutan dari kebun ke armada; garis membawa urutan itu | Sebelum: Coffee Industry `graph`. Sesudah: kontak `band` |

Tata letak slice `/arah/a`. Spec ini sempat menggantinya dengan paragraf dan tiga baris bukti tanpa dibawa ke gate; Ferdi memilih rantai slice pada 2026-12-01. Plester terang, judul dua bobot, empat titik sejajar (titik Roastery terisi penuh), lalu logo Jangkar Keliling 64 px dan tautan "Kenali Jangkar". Titik tanpa judul tidak dirender. Gerak `regular`: garis tergambar dari kebun ke armada 1.500 ms, tiap titik menyala saat garis lewat, judul dan kalimat menyusul.

| Elemen | Inti | Desktop | Ponsel | Penempatan | Alasan |
| --- | --- | --- | --- | --- | --- |
| Judul | Ya | Kiri atas | Selebar layar | Muat (`fit`) | Dua baris |
| Rantai | Ya | Empat kolom di satu garis datar | Garis tegak di kiri, titik di sampingnya | Susun (`stack`) | Urutan tetap terbaca di 360 px |
| Logo dan tautan | Ya | Di bawah rantai | Sama | Muat (`fit`) | Pendek |

**Elemen pendukung S1 (revisi 2026-12-01).** Spesimen kecil di atas tiap titik rantai: Kebun ceri (potongan ranting ceri, 56 px), Roastery Sako satu biji gelap (atlas, 40 px), Outlet HQ uap (48 px), Jangkar Keliling tanda Keliling (32 px). Logo Keliling 64 px di bawah rantai dicabut supaya tidak ganda. Muncul saat garis lewat titiknya.

## Seksi 7: Kontak

| Bentuk visual | `data-form` | Alasan dari konten | Sebelum dan sesudah |
| --- | --- | --- | --- |
| Pita fakta dengan satu aksi | `band` | Empat fakta pendek dibaca sekilas | Sebelum: Tentang `timeline`. Sesudah: footer |

Lantai `--aa-void` menurun ke footer. Tata letak slice `/arah/a` (dipulihkan atas pilihan Ferdi, 2026-12-01): satu baris tiga kolom rata bawah, judul, empat fakta (`dl`: alamat, jam, telepon dan WhatsApp, Instagram) dalam kisi 2x2, lalu tombol "Hubungi kami". Baris yang datanya kosong tidak tampil. Gerak `regular`: fakta tersusun bergiliran 70 ms di bawah garisnya.

| Elemen | Inti | Desktop | Ponsel | Penempatan | Alasan |
| --- | --- | --- | --- | --- | --- |
| Empat fakta | Ya | Kisi 2x2 di kolom tengah | Satu kolom (dua kolom mematahkan handle Instagram di 360 px) | Susun (`stack`) | Tiap fakta terbaca utuh |
| Tombol | Ya | Kolom kanan, rata bawah | Di bawah fakta, selebar layar, 52 px | Susun (`stack`) | Target sentuh tombol utama ponsel |

**Elemen pendukung S1 (revisi 2026-12-01).** Bayang daun di tanah pita, `multiply` 0,2, tepi lebur, hanyut 16 s (ambient). Makna: cahaya siang di outlet yang bisa dikunjungi.

## Header dan footer

Header: desktop bar terpisah, logo kiri, empat tautan di tengah (Produk diberi penekanan), pengalih bahasa berbendera dengan kode di kanan, tanpa tombol aksi (S-54). Ponsel: bar `autohide` (menyingkir saat gulir turun lebih dari 8 px, kembali saat naik) dengan logo dan tombol "Navigasi"; menu `overlay` layar penuh dengan empat tautan besar, pengalih bahasa, dan mesin diredupkan di belakangnya. Menu memerangkap fokus, tertutup dengan Escape dan saat tautan dipilih. `data-nav-bar="autohide"` di header, `data-nav-pattern="overlay"` di akar menu.

Footer: logo Jangkar dan Jangkar Keliling, tagline, kolom Halaman (empat tautan), Kunjungi (alamat dan jam HQ), Ikuti (tautan sosial yang terisi, ikon dengan `aria-label` nama platform), baris hak cipta. Tanpa Semendo dan tanpa marquee.

## Seksi 3b: Asal biji (roda, Ferdi 2026-12-01)

Sesudah Produk, sebelum Menu outlet. `data-form="wheel"`, `data-motion-mode="regular"`. Pola Chain Carousel Lightswind tanpa pencarian, ditulis ulang dengan CSS seksi (komponen vendor tidak diimpor).

| Bagian | Desktop | Ponsel (360) | Alasan |
| --- | --- | --- | --- |
| Judul | `origins.place`, dua bobot, lede | Sama | Kerangka seksi |
| Roda | Dua roda cermin tujuh baris (biji hijau atlas, nama, jenis), memudar ke atas dan bawah | Satu roda, kolom kiri tetap | Cermin tidak membawa isi baru di layar sempit |
| Pusat | Biji 72 px, nama asal besar, jenis; garis rambut emas ke kedua roda | Di atas roda | Asal yang sedang dibaca |
| Tombol jeda | 44 px kanan bawah panggung, `aria-pressed` | Sama | WCAG 2.2.2: gerak lebih dari 5 s |

Gerak: maju satu asal tiap 2,2 s, 450 ms per langkah; berhenti di luar layar, tab tersembunyi, atau pointer mouse di atas panggung. Tanpa tombol jeda (Ferdi 2026-12-02, penyimpangan WCAG 2.2.2 yang disetujui; gerak dikurangi tetap menampilkan daftar diam). Gerak dikurangi (CSS): panggung disembunyikan, daftar dua kolom Robusta dan Arabika tampil. Daftar utuh selalu ada untuk pembaca layar; roda dan pusat `aria-hidden`. Data: `products.robusta`, `products.arabika`, label jenisnya; judul `origins.*` (migrasi `20261201_0400_home_origins.sql`).
