# Komposisi halaman Tentang (F-05, T5)

Dibuat lewat `design-composition` langkah 1 sampai 4 dan `motion-design`, 2026-12-03, Opus 5.5 (strong). Arah A "Lantai sangrai", resep `minimalism`, perlakuan `grain`. Bentuk tiap seksi sudah dikunci di spec (`split`, `editorial`, `annotated`, `timeline`, `timeline`, `band`). Dokumen ini menentukan susunan di dalam bentuk itu dan pemutar babak di tengah halaman. Keputusan kelas C: diputuskan, dibangun, dilaporkan di gate visual.

## 1. Brief

Pengunjung yang mengetuk Tentang di header atau "Kenali Jangkar" di beranda. Satu hal yang harus terbawa: **mereka menyangrai sendiri, dan saya baru saja melihat caranya.**

Inventaris isi:

| Isi | Sumber | Jumlah hari ini |
| --- | --- | --- |
| Label tempat, judul dua bobot, lede | `company.head` | 1 |
| Judul owner dua baris, tiga paragraf owner | `company.craft` (disalin dari seksi lama `about`) | 3 paragraf, 942 karakter id |
| Lambang Cap Jangkar 999 | `logo-3.PNG`, potongan T13 | 1 |
| Judul proses, pengantar, empat bagian mesin, kartu akhir | `company.process` (dipindah dari `home`) | 18 medan |
| Mesin 3D, poster, still | `public/arah/` | GLB 1,83 MB |
| Tonggak | `/timeline` | 3 (2023, 2024, 2025) |
| Mata rantai | `company.chain` | 6, masing-masing satu tautan |
| Penutup | `company.close` | 1 kalimat, 1 aksi |
| Aset S1 | `tumpuk-hijau.webp` (640x366), `tumpuk-matang.webp` (640x422) | 2 |

Relasi:

- Kepala: **satu klaim dengan satu bukti benda.** "Industri kopi, dari kebun sampai gelas" dibuktikan paling ringkas dengan biji hijau dan biji sangrai berdampingan: perubahan yang dikerjakan Jangkar sendiri.
- Prinsip owner: **satu argumen panjang**, dibaca berurutan. Tidak ada yang bisa dipecah jadi kartu tanpa merusaknya.
- Proses: **urutan sebab akibat pada satu benda.** Subjeknya tetap mesin; teks hanya menunjuk bagian.
- Tonggak: **urutan waktu**, tiga titik yang tidak setara panjangnya.
- Rantai: **urutan tempat**, enam mata yang setara, masing-masing pintu ke halaman lain.
- Penutup: **satu ajakan.**

## 2. Bentuk kandidat

| Relasi | Bentuk | Primitif |
| --- | --- | --- |
| Klaim dan bukti benda | split, teks kiri, panggung kanan | lantai cahaya (`mn-floor` Menu) |
| Argumen panjang | kolom baca tunggal dengan judul menempel di kiri | garis rambut vertikal |
| Urutan pada benda | panggung menempel 100lvh, babak berkecepatan tetap | label 3D, rel babak |
| Urutan waktu | linimasa tegak, tahun besar di kiri garis | titik di garis, garis emas |
| Urutan tempat, enam pintu | rantai mendatar bergaris penghubung (beranda) diperluas jadi enam | titik, titik roastery terisi |
| Satu ajakan | pita plester satu tombol | patahan warna |

## 3. Arah

**A. Lantai, lalu mesin (dipilih).** Kepala tenang dengan dua tumpuk biji di lantai cahaya; prinsip owner sebagai halaman baca bergaya katalog teknik; mesin memenuhi layar di tengah; tonggak dan rantai sebagai dua garis yang berbeda arah (tegak untuk waktu, mendatar untuk tempat); pita penutup.

**B. Mesin di kepala.** Proses langsung sesudah h1. Ditolak: GLB bersaing dengan LCP di 4G (spec, "Muat mesin"), dan owner sudah menolak halaman yang dibuka mesin ("terlalu menjual mesin roaster").

**C. Linimasa menyatu dengan rantai.** Satu garis untuk waktu dan tempat. Ditolak: tonggak owner tidak berurutan sama dengan rantai (armada 2024 sebelum gerai 2025), satu garis akan memaksa salah satunya berbohong.

## 4. Cetak biru arah A

### 4.1 Kepala (`AboutHead`, `split`)

```
| Tentang Jangkar                        |                              |
| INDUSTRI KOPI,                         |     [hijau]                  |
| dari kebun sampai gelas.               |          [matang]            |
| lede ...                               |   ~~~~ lantai cahaya ~~~~    |
```

- Desktop (>= 1024): grid `minmax(0, 7fr) minmax(0, 5fr)`, tinggi minimal `min(78vh, 720px)`, teks rata bawah. Panggung: tumpuk hijau di belakang kiri lebar 46 persen, tumpuk matang di depan kanan lebar 62 persen menumpang 18 persen, keduanya di atas lantai cahaya elips (sama dengan `mn-floor`). Tanpa keterangan: gambar hiasan (`alt=""`), maknanya dibawa h1.
- Ponsel: teks dulu, panggung 220 px di bawah lede, lebar penuh dikurangi tepi.
- h1 adalah elemen LCP; gambar `loading="eager"` tanpa `fetchPriority="high"`, ukuran 640 px asli (`sizes` 40vw / 80vw).
- Tanpa animasi masuk (pola Menu).

### 4.2 Cara kami menyangrai (`CraftNote`, `editorial`, `#prinsip`)

```
| [crest]              | Paragraf satu (lebih besar, 1.25rem) ...       |
| KEINDAHAN TIDAK      | Paragraf dua ...                               |
| LAHIR DARI ...,      | Paragraf tiga ...                              |
| melainkan ... .      |                                                |
```

- Desktop: grid `minmax(0, 5fr) minmax(0, 7fr)`, kolom kiri `position: sticky; top: 96px` berisi lambang 120 px lalu h2 dua bobot (Archivo 800 lalu 400, ukuran display kecil karena kalimat owner panjang: `clamp(1.75rem, 2.6vw, 2.5rem)`). Kolom kanan: paragraf `max-width: 62ch`, paragraf pertama 1.25rem, sisanya 1.0625rem, garis rambut kiri.
- Ponsel: lambang 88 px, h2, lalu paragraf; tanpa sticky.
- `craft.body` dipecah pada baris kosong (`/\n\s*\n/`); baris tunggal di dalam paragraf dipertahankan (`white-space: pre-line`).
- Masuk: `HomeReveal` (naik 12 px, sekali).

### 4.3 Proses sangrai (`AboutProcess`, `annotated`, `sequence`, `#proses`)

Didahului tautan "Lewati proses sangrai" (`SkipProcess`), tersembunyi sampai fokus, menuju `#perjalanan`.

**Babak dipadatkan jadi empat** (Ferdi, gate spec: "Padatkan babak"). Bidikan dimulai dari `uraian`, tanpa bidikan pembuka beranda:

| k | Babak (`data-journey-step`) | Bidikan | Isi kartu | Rel |
| --- | --- | --- | --- | --- |
| 0 | `uraian` | Seluruh mesin dari depan sisi panel, naik; semua label tampil | h2 proses, pengantar, lalu bagian corong (label, judul, isi, asal biji) | corong |
| 1 | `drum` | Muka drum rendah, api menyala | Drum | drum |
| 2 | `bak` | Tinggi dari belakang kanan: bak di depan, siklon di belakang terlihat bersama; pengaduk berputar | Dua artikel: bak dan siklon | bak dan siklon |
| 3 | `utuh` | Seluruh mesin rendah, tenang | Sesudah sangrai | - |

Babak corong digabung ke uraian (bidikan utuh tetap menunjukkan corong di puncaknya, label corong menyala), dan bak digabung dengan siklon karena keduanya terlihat dari satu sisi belakang kanan. Semua 18 medan tetap terbaca.

Panggung dan babak:

- Satu wadah `aa-journey` bertinggi empat babak (setiap babak `100lvh`), panggung `100lvh` menempel di dalam jalur absolutnya, berhenti di akhir babak utuh lalu ikut tergulir (pola beranda yang disetujui).
- Desktop: mesin di kiri, kartu di kanan (`sx` negatif, seperti beranda). Ponsel: mesin di tengah atas, selama animasi hanya keterangan pendek di kanan bawah (Ferdi 2026-11-27); paragraf tampil di mode statis.
- Latar ruang kosong cahaya dan bayangan (`--aa-void`, `.aa-glow`), kanvas transparan, tanpa urai. Revisi gate 1 (2026-12-03): lantai studio melengkung jadi latar di dalam adegan, sewarna ruang, dengan bayangan mesin dipanggang Cycles; memudar ke transparan di keempat tepi layar (`stage/studio-floor.ts`, varian A pilihan Ferdi).

Pemutar di tengah halaman (keputusan kelas C, rincian):

1. **Aktif** hanya ketika jarak gulir `s` dari puncak seksi ada di `[-4, marks[LAST] + 4]`. Di luar itu gulir biasa, tanpa pendengar yang menunggu.
2. **Masuk dari atas**: begitu gulir biasa menyeberang ke dalam rentang (dari `s < 0`), pemutar langsung menyejajarkan ke babak 0 dengan tempo babak. Masuk dari bawah: menyejajarkan ke babak terakhir.
3. **Gerakan pertama sesudah masuk** dihitung dari posisi sebenarnya, bukan babak yang terakhir diingat: bila belum sejajar, gerakan itu menyejajarkan ke babak terdekat di arah geraknya.
4. **Lepas** di babak terakhir saat turun dan babak pertama saat naik, sesudah jeda tahan; mesin tetap tampil di pose tenang (babak keluar `LAST..LAST+1`, seperti beranda).
5. **Hash langsung** (`#perjalanan`, `#rantai`) dan **pemulihan gulir** di luar rentang tidak memicu apa pun; pemulihan di dalam rentang menyejajar ke babak terdekat.
6. **Tautan lewati** melompat lewat seluruh rentang; penyeberangan yang mendarat di luar rentang tidak ditangkap.
7. Menu ponsel terbuka: pemutar diam (pola beranda).

Muat:

- Poster `aa-poster` tampil sejak awal; GLB, dekoder Draco, dan chunk three.js diminta oleh `IntersectionObserver` pada akar seksi dengan `rootMargin: 100% 0px` (satu layar), tidak saat halaman dibuka.
- Mode statis (gerak dikurangi, Save-Data, tanpa WebGL): tanpa kanvas, tanpa three.js, still `roaster-34.webp` di kepala seksi, empat babak sebagai artikel berurutan.
- Poster digambar ulang dari bidikan `uraian` (T12), desktop dan ponsel; sejak revisi gate 1 rapat 2x dan membawa lantai serta bayangannya.

### 4.4 Perjalanan (`JourneySection`, `timeline`, `#perjalanan`)

```
| Perjalanan                    |  2023  o  Langkah Pertama                    |
| DARI SATU MESIN KECIL,        |        |  ROASTERY                           |
| sampai ke jalan kota.         |        |  paragraf ...                       |
|                               |  2024  o  Armada Keliling Bergerak           |
|                               |  2025  o  Gerai Fisik Pertama Buka           |
```

- Desktop: kepala seksi di kolom kiri (sticky seperti prinsip), `<ol>` di kanan. Tiap butir grid `5.5rem 1fr`: tahun Archivo 800 1.75rem rata kanan, garis tegak 1 px `--aa-line` dengan titik 10 px di depan tahun; titik terakhir terisi emas.
- Ponsel: satu kolom, tahun di atas judul (mono kecil), garis di tepi kiri.
- Subjudul mono huruf kapital kecil; deskripsi `white-space: pre-line`, `max-width: 60ch`. Bagian kosong tidak dirender (K9). Tanpa tonggak, seksi tidak dirender (K8).
- `tabIndex={-1}` pada seksi supaya tautan lewati memindah fokus.
- Masuk: `HomeReveal`.

### 4.5 Rantai industri (`IndustryChain`, `timeline`, `#rantai`)

- Pola rantai beranda yang disetujui (garis emas, titik, titik roastery terisi, logo Keliling di titiknya), diperluas ke enam mata dengan satu tautan `aa-link` per mata (tinggi minimal 44 px).
- Desktop (>= 1100): enam kolom sejajar di satu garis mendatar. 768 sampai 1099 dan ponsel: garis tegak di kiri, mata bertumpuk (enam mata tidak muat mendatar di bawah 1100 tanpa memotong kalimat).
- Tujuan: kebun `/produk#biji`, roastery `#proses`, kemasan `/produk`, outlet `/menu`, keliling `/menu/keliling`, grosir `wholesaleHref` (tab baru, `rel="noopener"`).
- Masuk: garis tergambar, titik bergiliran (CSS beranda `data-enter="chain"`).

### 4.6 Penutup (`AboutClose`, `band`)

Pita plester (`--aa-plaster`) lebar penuh: h2 dua bobot kiri, kalimat dan tombol utama terisi tinta (`aa-btn` primer, 52 px di ponsel) kanan. Ponsel: bertumpuk.

## 5. Ritme halaman

Terang (kepala), baca (prinsip), gelap-terang ruang kosong (proses, satu-satunya seksi bergerak), baca (perjalanan), garis (rantai), patahan warna (penutup). Satu aksen per layar: emas hanya di garis rantai dan titik tonggak terakhir; maroon hanya di lambang.

## 6. Yang sengaja tidak ada

- Foto outlet, kebun, atau orang (Q-028). Tanpa gambar AI.
- Grid kartu.
- Jumlah armada, tahun berdiri, atau klaim baru (R-085).
