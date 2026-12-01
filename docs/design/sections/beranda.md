# Spesifikasi section: Beranda (F-01)

Arah A, Lantai sangrai. Dua seksi berat (pembuka dan proses) ditulis rinci dan sebagian besar sudah ada di slice `/arah/a` yang lulus gate tahap 6; tugasnya melipat, bukan merancang ulang. Lima seksi tenang ditulis lebih pendek. Copy per kunci di `docs/design/copy.md`, gerak di `docs/design/motion-spec.md`, tugas di `docs/features/01-beranda.md`.

## 1. Konteks

Beranda situs lima halaman. Tujuannya: pengunjung paham bahwa Jangkar menyangrai sendiri di Sako, lalu membuka Produk. Pengunjung: pembeli biji dan bubuk, pelanggan outlet dan armada, calon mitra grosir; mayoritas Android kelas menengah. Pesan utama: "Disangrai di Sako, dari Gayo sampai Wamena."

## 2. Art direction

Katalog teknik yang dicetak rapi: tenang, terang, jujur tentang alatnya (`direction.md`, arah A). Ruang kosong bercahaya tanpa dinding (`--aa-void` dan kolam cahaya bergerak), tinta netral hangat `#1F1A18`, emas antik `#B08A16` untuk garis, penanda, dan isi tombol utama dengan teks maroon `#320505`; maroon hanya di lambang dan teks tombol. Archivo lebar (800 dan 300) untuk display dua bobot, Geist untuk body, Geist Mono untuk label. Butiran halus (`grain`) di permukaan plester. Radius 3 px tombol, 4 px kartu.

Gerakan khas yang muncul di seksi tenang: judul dua bobot di setiap seksi, garis rambut emas sebagai penghubung (daftar harga, hub, baris bukti), dan turun satu nada permukaan per seksi (dinding, plester, kolam cahaya, lantai).

## 3. Design system

Grid 12 kolom di 1440 (gutter `--aa-gutter`, 24 px di ponsel). Skala display: h1 `clamp(2rem, 9.4vw, 3rem)` di ponsel, sampai 88 px di desktop; h2 seksi 48 sampai 64 px desktop, 32 sampai 40 px ponsel; body 16 sampai 18 px; label mono 12 px huruf kapital hanya untuk label, bukan untuk kalimat. **Teks kalimat tidak pernah di bawah 14 px**: fakta pembuka di slice memakai 12 dan 13 px di ponsel, dinaikkan ke 14 px saat dilipat (checklist kualitas landing).

| Seksi | Mode lebar (`data-width`) | Alasan dari isi | Kepadatan | Yang dominan di layar ini |
| --- | --- | --- | --- | --- |
| Pembuka | `bleed` | Mesin butuh ruang kosong bercahaya selebar layar | Pernyataan | Mesin, lalu h1 |
| Proses | `bleed` | Kamera bergerak di ruang yang sama | Penjelasan | Mesin; kartu babak sekunder |
| Produk | `wide` | Satu kemasan besar dan dua kecil berdampingan | Katalog | Kemasan besar |
| Menu | `split` | Grinder di satu sisi, daftar harga di sisi lain | Katalog | Grinder |
| Coffee Industry | `wide` | Pusat dan empat simpul butuh lebar untuk garisnya | Penjelasan | Simpul pusat Roastery Sako |
| Tentang | `text` | Dua kalimat dan tiga klaim, dibaca seperti paragraf | Pernyataan | Judul dua bobot |
| Kontak | `content` | Empat fakta pendek dan satu tombol | Katalog | Judul, lalu alamat |

## Seksi 1: Pembuka

### 4. Komposisi

| Bentuk visual | `data-form` | Alasan dari konten | Section sebelum dan sesudah (bentuknya) |
| --- | --- | --- | --- |
| Split: teks kiri, mesin 3D kanan di ruang kosong bercahaya | `split` | Gagasan visualnya mesin itu sendiri; teksnya pendek | Sebelum: header. Sesudah: proses `annotated` di panggung yang sama |

| Lapisan (belakang ke depan) | Isi | Ukuran (desktop) | Gerak komposisi |
| --- | --- | --- | --- |
| 1 | Ruang `--aa-void` dan kolam cahaya `.aa-glow` | Selebar layar, `100lvh` | Atmosphere field |
| 2 | Mesin (poster lalu kanvas transparan), bayangan kontak lembut | Sekitar 78 persen tinggi layar, kanan | Subjek dominan, dilihat rendah dan serong dari sisi kanan |
| 3 | Label tempat, h1 dua bobot, lede, dua aksi, tiga fakta | Kolom kiri sekitar 5 dari 12 kolom | Judul dua bobot |

| Kelompok baca | Anggota, tambatan, jarak |
| --- | --- |
| Pembuka | Label tempat, h1, lede, aksi, fakta; satu blok di kiri, h1 di sepertiga atas, kaki (lede, aksi, fakta) di bawah; jarak 12, 24, 16, 16 px; belahan antara h1 dan kaki karena mesin mengisi tengah di ponsel |

| Pose subjek | Sudut, arah, dan ukuran terhadap headline |
| --- | --- |
| Mesin sangrai | Kamera rendah di depan sisi +X (azimuth 40, elevasi -5), muka mesin dan emblem JANGKAR menghadap ke h1; sekitar 78 persen tinggi layar |

| Area kosong | Peran |
| --- | --- |
| Ruang di atas dan kiri mesin | Panggung dan atmosfer cahaya |

### 5. Komponen

| Komponen | Posisi | Ukuran | Tanggung jawab |
| --- | --- | --- | --- |
| HeroCopy | Kiri | 5 kolom | h1 satu-satunya, aksi utama `data-check="primary-action"` |
| MachineStage dan HomeStage | Kanan, panggung tersemat bersama proses | Selebar layar | Poster, kanvas, kamera, kolam cahaya |

### 6. Motion dan interaksi

| Mode gerak | `data-motion-mode` | Alasan | Sekuens |
| --- | --- | --- | --- |
| Interaktif | `interactive` | Mesin diam terlihat seperti gambar (ditolak Ferdi); goyang tipis mengikuti pointer membuatnya terasa benda | - |

| Lapisan atau komponen | Masuk | Hidup | Respons | Diam (reduced motion) | Durasi dan easing |
| --- | --- | --- | --- | --- | --- |
| Ruang dan kolam cahaya | Sudah ada di paint pertama | Kolam cahaya bergeser mengikuti kamera | - | Diam | ditulis kanvas tiap frame, hanya transform |
| Mesin | Poster di paint pertama; kanvas memudar masuk setelah GLB, Draco, dan tekstur siap | Diam | Goyang kamera mengikuti pointer, desktop saja | Poster | 600 ms memudar, `--ease-out-soft` |
| h1 | Dua baris naik dari balik topeng baris, sekali | Diam | - | Langsung tampil | 900 ms, jeda 120 ms per baris |
| Lede, aksi, fakta | Naik pelan setelah h1 | Diam | Tombol: hover ke `#E8C244`, fokus 2 px `--signal` | Langsung tampil | 600 ms, jeda 80 ms |

### 7. Implementasi teknis

Kode dari slice: `JourneyA.tsx`, `stage/StageA.tsx`, `stage/timeline.ts`, `stage/textures.ts` dilipat ke `modules/home/journey/`; `MachineStage.tsx` dan `scene.ts` dari `modules/machine/`. StageA dimuat `dynamic(..., { ssr: false })` dan dimulai di `requestIdleCallback` (batas 1.200 ms); GLB dan Draco di-`preload` berprioritas rendah. Poster `a-pembuka.webp` (desktop dan ponsel lewat `<picture>`) adalah elemen LCP dengan `fetchPriority="high"` dan ukuran eksplisit. Save-Data, reduced motion, dan WebGL gagal: mode poster.

### 8. Responsif dan aksesibilitas

| Elemen | Inti | Desktop | Ponsel | Penempatan | Alasan |
| --- | --- | --- | --- | --- | --- |
| Mesin | Ya | Kanan, 78 persen tinggi | Tengah layar, lebih besar dari slice tahap 5 | Jadi latar (`background`) | Mesin mengisi tengah; teks di atas dan bawahnya, tidak menimpanya |
| h1 dan label tempat | Ya | Kiri atas | Atas, di atas mesin | Susun (`stack`) | Judul pendek muat di atas subjek |
| Lede dan aksi | Ya | Kiri bawah | Bawah, di bawah mesin | Susun (`stack`) | Aksi tetap di jangkauan jempol |
| Tiga fakta | Tidak | Baris tiga kolom di bawah aksi | Baris tiga kolom ringkas, 14 px | Ringkas atau gabung (`condense`) | Tiga fakta pendek tetap terbaca bila nilainya satu baris |
| Label bagian mesin | Tidak | Dua label menempel di mesin | Tidak ada | Hapus (`hide`) | Ferdi: tidak ada teks di atas mesin di ponsel (2026-11-27) |

Reduced motion: poster dan teks langsung tampil. Keyboard: aksi berurutan sesudah tautan header. Kontras: tinta di `--aa-void` di atas 14:1, tombol emas 3,10:1 terhadap dinding.

### 9. QA

Poster dan render pertama berimpit tanpa lompatan bayangan atau tekstur (butir 9 tahap 6). LCP poster atau h1 di bawah 2,5 s di 4G. Tidak ada teks atau tombol melintas di atas mesin saat gulir mulai di 360 px.

## Seksi 2: Proses sangrai

### 4. Komposisi

| Bentuk visual | `data-form` | Alasan dari konten | Section sebelum dan sesudah |
| --- | --- | --- | --- |
| Mesin beranotasi, kamera singgah di empat bagian | `annotated` | Isinya cara kerja satu alat, bagian demi bagian | Sebelum: pembuka `split`. Sesudah: produk `bento` |

| Lapisan | Isi | Ukuran | Gerak komposisi |
| --- | --- | --- | --- |
| 1 | Ruang dan kolam cahaya yang sama | Selebar layar, panggung tersemat `100lvh` | Atmosphere field |
| 2 | Mesin utuh, api di drum, pengaduk di bak | Kiri layar saat kartu tampil | Subjek menghadap kartunya (sisi -X) |
| 3 | Kartu babak dan rel babak | Kartu sekitar 4 kolom di kanan; rel tegak di tepi | Anotasi sebagai tekstur |
| 4 | Label bagian yang menempel di titik 3D | Garis rambut emas dan chip mono | Anotasi |

Babak: uraian (seluruh mesin, semua label), corong, drum, bak pendingin, siklon, pijakan akhir ("Sesudah sangrai"). Mesin tidak pernah diurai (Ferdi, 2026-12-01).

### 5. Komponen

| Komponen | Posisi | Ukuran | Tanggung jawab |
| --- | --- | --- | --- |
| ProcessChapters | Kanan, satu kartu per babak | 4 kolom | h2 seksi di babak uraian, h3 per bagian, daftar asal di babak corong |
| Rel babak | Tepi kiri, desktop | Tegak | Menunjukkan babak sekarang, selesai, dan berikutnya |
| Label bagian | Menempel di mesin, desktop | Chip | Menamai bagian yang sedang diceritakan |

### 6. Motion dan interaksi

| Mode gerak | `data-motion-mode` | Alasan | Sekuens |
| --- | --- | --- | --- |
| Sekuens sinematik | `sequence` | Satu-satunya bagian sinematik beranda (Ferdi, 2026-11-27); cerita sangrai dibawa kamera | `anatomi`, enam segmen putar dan satu segmen lepas, lihat motion-spec |

Rincian per segmen di `motion-spec.md`. Kartu: masuk sesudah kamera berhenti, anak-anaknya naik bergiliran 80 ms; keluar sebelum kamera bergerak.

### 7. Implementasi teknis

Pemutar babak berkecepatan tetap dari slice (`JourneyA.tsx`): satu gerakan gulir sama dengan satu babak, gulir selama babak berputar ditelan, ujung dilepas ke gulir biasa, gulir yang tak bisa dicegat disejajarkan ke babak terdekat. Lenis tidak dipakai. Render hanya saat kamera berubah; DPR dibatasi 1,25 di ponsel, tanpa antialias, bayangan kontak dihitung sekali.

### 8. Responsif dan aksesibilitas

| Elemen | Inti | Desktop | Ponsel | Penempatan | Alasan |
| --- | --- | --- | --- | --- | --- |
| Mesin dan kamera | Ya | Kiri, kamera berbusur | Tengah, jarak kamera lebih jauh dan sedikit lebih tinggi | Jadi latar (`background`) | Panggung adalah isinya |
| Kartu babak | Ya | Kanan, tampil saat babak diam | Sepertiga bawah, tampil hanya saat babak diam, keluar sebelum kamera bergerak | Tumpang sebagian (`overlap`) | Teks tidak pernah menimpa mesin yang sedang bergerak |
| Keterangan pendek nama bagian | Ya | Tidak ada, label menempel menggantikannya | Kanan bawah selama kamera bergerak | Muat (`fit`) | Ferdi: hanya teks pendek di sudut selama animasi |
| Rel babak | Tidak | Tepi kiri | Tidak ada | Hapus (`hide`) | Keterangan kanan bawah sudah menyebut babaknya; rel memakan lebar 360 px |
| Label menempel | Tidak | Ya | Tidak ada | Hapus (`hide`) | Teks di atas mesin bergerak dilarang di ponsel |

Reduced motion, Save-Data, tanpa WebGL: poster diam di atas, lalu semua kartu sebagai artikel biasa berurutan; heading h2 dan h3 tetap. Rel dan label `aria-hidden`.

### 9. QA

Satu babak 1,7 s desktop dan 1,35 s ponsel apa pun kecepatan gulirnya; tidak ada babak terlewati; pijakan akhir bertahan; mesin tidak lenyap saat masuk seksi produk.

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
| Daftar asal dan tombol | Ya | Di bawah dua kemasan kecil | Di bawah kemasan, selebar layar | Susun (`stack`) | Tombol tetap di akhir seksi |

Kosong: tanpa produk, grid hanya berisi sel asal selebar konten. QA: tidak ada "Rp 0"; alt "Kemasan {nama}".

## Seksi 4: Menu outlet

| Bentuk visual | `data-form` | Alasan dari konten | Sebelum dan sesudah |
| --- | --- | --- | --- |
| Panggung grinder 2.5D di samping daftar harga | `stage` | Grinder adalah alat di bar outlet; daftar harga dibaca seperti menu cetak | Sebelum: produk `bento`. Sesudah: Coffee Industry `graph` |

| Lapisan | Isi | Ukuran (desktop) |
| --- | --- | --- |
| 1 | Kolam cahaya galeri di atas grinder, lantai lembut | Separuh kiri |
| 2 | Still `grinder-kanan.webp` (1200 px, sisi berlogo MANGKOCAK dan emblem jangkar) dengan tag mono | 5 kolom |
| 3 | Judul, lede dengan jumlah item, daftar maks 6 minuman bergaris titik ke harga, tautan | 6 kolom kanan |

Gerak `regular`: grinder naik 24 px dan memudar, lalu garis titik harga tergambar kiri ke kanan bergiliran 60 ms. Item habis: nama dicoret, harga diredupkan, label "Habis" di sampingnya (R-078).

| Elemen | Inti | Desktop | Ponsel | Penempatan | Alasan |
| --- | --- | --- | --- | --- | --- |
| Grinder | Ya | Kiri | Atas, selebar isi (sampai 480 px), tanpa label tempat (Ferdi 2026-12-01) | Susun (`stack`) | Subjek masuk lebih dulu, lalu harga |
| Daftar harga | Ya | Kanan | Di bawah grinder | Susun (`stack`) | Harga sejajar kanan tetap terbaca di 360 px |
| Tag grinder | Tidak | Di alas | Di alas, 14 px | Muat (`fit`) | Pendek |

## Seksi 5: Coffee Industry

| Bentuk visual | `data-form` | Alasan dari konten | Sebelum dan sesudah |
| --- | --- | --- | --- |
| Graph hub: Roastery Sako di pusat, empat jalan di sekelilingnya | `graph` | Isinya relasi satu sumber ke empat kanal; kartu sejajar akan menyembunyikan bahwa semuanya dari satu mesin | Sebelum: menu `stage`. Sesudah: Tentang `timeline` |

| Lapisan | Isi | Ukuran (desktop) |
| --- | --- | --- |
| 1 | Dinding `--aa-ground` dengan butiran | Selebar seksi |
| 2 | Judul dua bobot di kiri atas | h2 56 px |
| 3 | Simpul pusat: titik emas 12 px dan "Roastery Sako" | Tengah |
| 4 | Garis rambut emas 1 px dari pusat ke empat simpul (SVG statis) | Diagonal ke empat penjuru |
| 5 | Empat simpul: judul h3, satu kalimat, satu tautan bila ada; logo Jangkar Keliling 48 px di simpul keliling | Masing-masing sekitar 3 kolom |

Simpul: Outlet HQ Sako (jam dari data, tanpa tautan; Kontak sudah di seksi 7), Jangkar Keliling (tautan ke `/id/menu/keliling`), Grosir dan reseller (WhatsApp dengan pesan terisi, jatuh ke telepon), Shopee dan Tokopedia (tautan ke `/id/produk#cara-membeli`). Gerak `regular`: garis tumbuh dari pusat (clip-path melebar; stroke-dashoffset menggambar putus-putus di Chrome) 700 ms, lalu simpul muncul bergiliran 100 ms.

| Elemen | Inti | Desktop | Ponsel | Penempatan | Alasan |
| --- | --- | --- | --- | --- | --- |
| Simpul pusat | Ya | Tengah | Atas, di awal tulang tegak | Susun (`stack`) | Sumber tetap dibaca pertama |
| Garis | Ya | Empat diagonal | Satu tulang tegak dengan cabang pendek ke tiap simpul | Susun (`stack`) | Relasinya membawa makna; dihitung ulang, tidak dibuang |
| Empat simpul | Ya | Di empat penjuru | Satu kolom di sisi kanan tulang | Susun (`stack`) | Teks satu kalimat terbaca penuh |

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

## Seksi 7: Kontak

| Bentuk visual | `data-form` | Alasan dari konten | Sebelum dan sesudah |
| --- | --- | --- | --- |
| Pita fakta dengan satu aksi | `band` | Empat fakta pendek dibaca sekilas | Sebelum: Tentang `timeline`. Sesudah: footer |

Lantai `--aa-void` menurun ke footer. Tata letak slice `/arah/a` (dipulihkan atas pilihan Ferdi, 2026-12-01): satu baris tiga kolom rata bawah, judul, empat fakta (`dl`: alamat, jam, telepon dan WhatsApp, Instagram) dalam kisi 2x2, lalu tombol "Hubungi kami". Baris yang datanya kosong tidak tampil. Gerak `regular`: fakta tersusun bergiliran 70 ms di bawah garisnya.

| Elemen | Inti | Desktop | Ponsel | Penempatan | Alasan |
| --- | --- | --- | --- | --- | --- |
| Empat fakta | Ya | Kisi 2x2 di kolom tengah | Satu kolom (dua kolom mematahkan handle Instagram di 360 px) | Susun (`stack`) | Tiap fakta terbaca utuh |
| Tombol | Ya | Kolom kanan, rata bawah | Di bawah fakta, selebar layar, 52 px | Susun (`stack`) | Target sentuh tombol utama ponsel |

## Header dan footer

Header: desktop bar terpisah, logo kiri, empat tautan di tengah (Produk diberi penekanan), pengalih bahasa berbendera dengan kode di kanan, tanpa tombol aksi (S-54). Ponsel: bar `autohide` (menyingkir saat gulir turun lebih dari 8 px, kembali saat naik) dengan logo dan tombol "Navigasi"; menu `overlay` layar penuh dengan empat tautan besar, pengalih bahasa, dan mesin diredupkan di belakangnya. Menu memerangkap fokus, tertutup dengan Escape dan saat tautan dipilih. `data-nav-bar="autohide"` di header, `data-nav-pattern="overlay"` di akar menu.

Footer: logo Jangkar dan Jangkar Keliling, tagline, kolom Halaman (empat tautan), Kunjungi (alamat dan jam HQ), Ikuti (tautan sosial yang terisi, ikon dengan `aria-label` nama platform), baris hak cipta. Tanpa Semendo dan tanpa marquee.
