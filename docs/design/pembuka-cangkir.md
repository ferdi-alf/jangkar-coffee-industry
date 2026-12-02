# Rencana: pembuka beranda "Cangkir tertuang" (2.5D, kamera ikut mouse)

Ditulis 2026-12-01 oleh Opus 5.5 (tier strong, effort xhigh), mode rencana. Dieksekusi oleh Opus 5.5 effort medium: ikuti langkah apa adanya; bila satu langkah bertentangan dengan kode yang ditemukan, tanyakan, jangan menebak.

## Konteks

Owner menilai pembuka lama "terlalu menjual mesin roaster". E1 menghasilkan arah P1 "Biji jadi jangkar" (dipilih Ferdi, belum dibangun di produksi). Hari ini Ferdi mengganti subjek pembuka: **cangkir kopi kaca bening 2.5D berlogo Jangkar dengan kopi yang tertuang keluar**, HD, polish detail, kamera dan 2.5D interaktif dengan mouse, dan **idle loop pada cairan kopinya**. Susunan mengikuti template Soda "Pure Zero" (referensi workbench L-05 dan S-26: produk besar, miring di diagonal, di tengah; bahan pendukung dari cerita produk di kedalaman berbeda). Mock ketiga (cangkir putih dengan mesin) hanya contoh suasana: **tanpa mesin**.

Tujuannya: pembuka singkat yang menjual kopi, bukan mesin, terasa HD dan hidup, tanpa mengunci gulir.

## Keputusan Ferdi (2026-12-01, apa adanya dari dialog)

| Butir | Jawaban |
| --- | --- |
| Pesan 1 | "ubahlah main objectnya menjadi 2.5d cangkir kopi transparant HD berlogo jangkar dan seolah kopi itu tertuang keluar ... tambahkan polish lainnya agar detail plus hd dan juga pastikan kamera dan 2.5D di hero interaktif dengan mouse" |
| Pesan 2 | "kurang lebih seperti ini, lalu animasi idle loop pada cairan kopinya" |
| Pesan 3 | "itu hanya contoh juga, susunannya hampir sama seperti "pure zero" yang cangkir kopi ditengah, tidak ada mesin" |
| Cangkir | Kaca bening bergagang, kopi hitam, logo emas |
| Sumber dan Q-028 | Generator lokal membuat cangkir polos tanpa merek, logo asli (`jangkar-coffee-reference/logo.png`) ditempel. **Pengecualian Q-028 atas keputusan Ferdi**, dicatat; sarankan Ferdi memberi tahu owner |
| Mesin | Tanpa mesin di hero (tetap di hub peta jalur dan Tentang) |
| Gulir | Tanpa kunci; kamera ikut gulir (paralaks kedalaman). Babak tuang P1 1,3 s dibatalkan |

Akibat: P1 (partikel lambang, `jangkar-titik.bin`, poster P1, keterangan `hero.caption.*`) tidak dibangun. **Tidak ada copy baru**, jadi T18 (migrasi) dan T19 (kamus) dibatalkan. Hub H2, login L1, dan S1 tidak berubah.

## Cakupan sesi eksekusi (E2a)

Langkah 0 sampai 8 di bawah: dokumen, aset cangkir (T21 baru), panggung dan pembuka (T22 baru), ukur, gate hero. **Tidak** dikerjakan di E2a: T20, T23 sampai T25, sisa T26, T27 (sesi E2b lewat `/wb-build`). Jangan merge, jangan deploy, jangan menulis ke basis data, jangan memasang dependensi (three r187, R3F 9, Pillow, numpy sudah ada), jangan menjadwalkan wakeup atau loop.

## 1. Nilai mesin

| Hal | Nilai |
| --- | --- |
| Branch | `revamp-situs` |
| Server, port, mematikan server, generator, alat gambar, check-layout | Sama dengan `docs/design/revisi-beranda.md` §1 (baca §1 saja) |
| Mentah (gitignored) | `tools/assets-raw/cangkir/` (sudah tercakup `tools/assets-raw/` di `.gitignore`; periksa) |
| Aset web | `apps/web/public/kopi/cangkir/` |
| Skrip aset baru | `tools/web/cangkir_assets.py` (impor `_dilate`, `_erode`, `_save_webp`, `_trim_alpha` dari `tools/web/revisi_assets.py` di folder yang sama) |
| Token tanah | `--aa-void #e4dbce`, `--aa-void-light #fdfbf7`, `--aa-ink #1f1a18`, `--aa-gold #b08a16`, `--aa-gold-bright #e8c244` (`modules/navigation/site-shell.css`) |
| Tinta logo | `#D9B24C` (emas di antara `--aa-gold` dan `--aa-gold-bright`; terbaca di atas kopi gelap) |
| Sumber biji HD | `tools/assets-raw/revisi/cut/biji-gelap-1..4.png` (potongan E1, ada) |
| Pola kode acuan | `modules/arah/revisi/beans/BeanStage.tsx` (Canvas transparan, `Driver`, `frame` ref, `onReady`, mode poster dev, log tier), `modules/arah/revisi/pembuka-1/OpeningP1.tsx` (deteksi mode statis, pita ponsel, idle load), `modules/home/journey/stage/timeline.ts` `fitPhoneOpening`, `tools/web/capture-revisi-poster.mjs` |

## 2. Komposisi

### 2.1 Desktop (>= 1024 px), susunan "Pure Zero"

```
+--------------------------------------------------------------+
| [header yang ada]                                            |
| ROASTERY JANGKAR · SAKO        .  biji        biji (dekat,   |
| Disangrai                        ~~~~~~~~~      kabur)       |
| di Sako,                    ~~~  ( CANGKIR )~~~              |
|                       biji  ~~   ( KACA,   )  ~  biji        |
| Kami menyangrai ...          ~~  ( LOGO    )~~               |
| [Lihat produk] Lihat menu      ~ ( EMAS    )   dari Gayo     |
|                             biji  ~~~~~~~      sampai        |
| 6 robusta · ... · ...   (kabur)       biji     Wamena.       |
+--------------------------------------------------------------+
```

- Kotak subjek (cangkir dan cipratan): pusat `(52% lebar, 50% tinggi hero)`, tinggi `h = min(0,82 x 100lvh, 0,60 x lebar)`, lebar `h x aspek gambar`. Kemiringan datang dari gambar (cangkir miring sekitar 20 derajat, S-26).
- Kelompok baca dengan tata letak, bukan koordinat gambar: label tempat dan `.aa-strong` kiri atas; lede dan dua aksi kiri tengah (lebar paling banyak 30rem); tiga fakta kiri bawah (posisi lencana Soda); `.aa-light` (h1 baris kedua) kanan bawah, rata kanan, `position: absolute` terhadap seksi hero. h1 tetap satu elemen dengan `aria-label` (HeroCopy tidak diubah strukturnya).
- Zona tenang: piksel cangkir dan cairan gelap (alfa > 0,5) tidak boleh di bawah kotak lede dan aksi, dan tidak di bawah kotak `.aa-light`, kecuali tepi kaca dan tetes dalam 16 px. Disetel lewat pusat x (50 sampai 56 persen) dan faktor tinggi (0,76 sampai 0,84) di 1280 x 720, 1440 x 900, 1920 x 1080.
- Biji tidak pernah di bawah teks; biji kabur dekat hanya di sudut (kanan atas, kiri bawah di bawah fakta, kanan bawah terpotong tepi).

### 2.2 Ponsel (< 1024 px)

| Bagian | Penempatan |
| --- | --- |
| Label tempat, h1 dua baris | Susun di atas (seperti yang disetujui) |
| Cangkir | Muat di pita antara bawah h1 dan atas lede (pola `fitPhoneOpening`), tinggi `min(0,94 x pita, 0,9 x lebar / aspek)` |
| Lede, dua aksi | Susun di bawah pita |
| Fakta | Hapus (keputusan 2026-12-01) |
| Biji, tetes | Hanya di dalam persegi pita; tidak ada yang lewat di bawah teks |

### 2.3 Lapisan (belakang ke depan) dan makna

| # | Lapisan | Teknik |
| --- | --- | --- |
| 1 | `--aa-void`, `.aa-glow` hangat di belakang cangkir, dua sapuan cahaya putih lembut (SVG dua path kubik, stroke `#FDFBF7` 140 px, opasitas 0,5, `filter: blur(36px)` statis; hanyut `translate` 12 px per 24 s, ambient) | CSS/SVG |
| 2 | Kaustik amber di bawah cangkir: elips `radial-gradient` satu hue `rgba(176,110,30,.18)`, 46 x 10 persen kotak, di bawah dasar cangkir | CSS |
| 3 | Kanvas: biji jauh (lembut), tetes belakang, **cangkir**, biji tengah (tajam), tetes depan, biji dekat (kabur berat) | R3F |
| 4 | Kelompok baca | DOM |

| Benda | Bentuk | Bahan | Jumlah | Mewakili |
| --- | --- | --- | --- | --- |
| Cangkir | Kaca bergagang, miring | Kaca bening, logo emas tercetak | 1 | Tempat kopi Jangkar berakhir: diseduh di outlet dan Keliling |
| Cipratan | Gelombang melingkar keluar dari bibir cangkir | Kopi hitam berkilau, tembus amber | 1 | Kopi yang baru tertuang, hidup |
| Biji | Biji sangrai gelap | Foto (aset E1) | 19 desktop, 11 ponsel | Biji yang disangrai di Sako, asal isi cangkir |
| Tetes, sapuan, kaustik | Atmosfer | - | - | Tanpa makna benda |

## 3. Gerak

| Bagian | Pemicu | Rincian |
| --- | --- | --- |
| Paint pertama | SSR | Poster `<img>` cangkir (berkas yang sama dengan tekstur kanvas, `srcset` 1200w dan 2000w, `fetchPriority="high"`, ukuran eksplisit) di kotak subjek. Masuk h1 tetap (dua baris naik dari topeng) |
| Ambil alih kanvas | `requestIdleCallback` (batas 1.200 ms) lalu bingkai pertama | Kanvas di pose diam identik poster, `opacity` 0 ke 1 dalam 400 ms, lalu poster `visibility: hidden` |
| Masuk | Sesudah ambil alih | Biji tengah dan dekat datang dari arah penonton (z +1,5 ke z akhir), biji jauh dari kedalaman (z -1,5), `easeOutCubic` 1.100 ms, jeda 35 ms per biji; amplitudo aliran cairan 0 ke 1 dalam 1.200 ms; tetes mulai 200 ms; amplitudo melayang cangkir 0 ke 1 dalam 1.400 ms |
| Idle cairan (permintaan Ferdi) | Terus, ambient | (a) aliran dua fase sepanjang cipratan dari bibir ke ujung, geser maks 5 px di tekstur 2000 px, periode fase 1,8 s; (b) goyang permukaan 1 px; (c) kilau yang berjalan keluar sepanjang cipratan pada piksel terang; (d) tetes terlempar dari ujung cipratan, hidup 1,6 sampai 3 s, mengecil dan memudar, lahir lagi di ujung lain. Rumus di §5.3 |
| Melayang | Terus, ambient | Cangkir `y` +-0,006 kotak (sekitar 4,5 px) per 7 s, rotasi z +-0,6 derajat per 9 s; tiap biji geser +-0,008 dan +-0,010 kotak, rotasi +-6 derajat, siklus 6 sampai 10 s, fase sendiri |
| Kamera mouse (desktop, `(hover: hover) and (pointer: fine)`) | `pointermove` | Pointer dinormalkan terhadap pusat cangkir per setengah layar, dijepit -1..1, dihaluskan `1 - (1 - 0,05)^(dt x 60)`. Kamera bergeser `tx = nx x 0,14`, `ty = -ny x 0,09` (satuan tinggi kotak) dengan **bidang fokus terkunci di z = 0** (§5.2): cangkir tetap di tempatnya, biji dekat bergeser sekitar 40 px, biji jauh sekitar 15 px berlawanan, dan isi cangkir punya paralaks kedalaman internal (maks sekitar 7,5 px). Biji tengah dalam radius 0,22 kotak dari pointer terdorong keluar paling banyak 0,05 kotak, redaman 0,1. `pointerleave` kembali ke 0 |
| Kamera ponsel | Ambient | `tx = sin(t 2pi / 14) x 0,04`, `ty = sin(t 2pi / 19) x 0,025` |
| Gulir | `scroll` (rAF), tanpa kunci | `s = clamp(-top hero / tinggi hero, 0, 1)`; `ty += -s x 0,30` dengan fokus terkunci (biji dekat naik lebih cepat dari halaman, biji jauh tertinggal), rotasi z cangkir `+ s x 4` derajat. Kanvas memanjang 30lvh di bawah hero; seksi produk opak dan di atasnya |
| Berhenti | IntersectionObserver hero (`rootMargin "33% 0px"`), `visibilitychange` | Render berhenti di luar layar dan tab tersembunyi |
| Statis (reduced motion, Save-Data, tanpa WebGL2, `?static=1`, galat kanvas) | Sekali | Poster cangkir plus lapisan `cangkir-biji-still.webp` (biji dan tetes di pose diam, ditangkap dari kanvas) di kotak yang sama; tanpa kanvas, tanpa three.js, tanpa galat |
| Tier | 60 bingkai pertama sesudah masuk | Rata-rata > 22 ms (desktop) atau > 24 ms (ponsel), atau `deviceMemory <= 4` atau `hardwareConcurrency <= 4`: DPR 2 ke 1,5 ke 1, iterasi paralaks 4 ke 2, tetes separuh. Jumlah biji tidak dikurangi (murah). Log `[cangkir] rata-rata 60 bingkai ...` seperti BeanStage |

Atribut: hero `data-form="stage"`, `data-motion-mode="interactive"`, `data-cinematic="scene"`, `data-width="bleed"`, kotak subjek `data-check="hero-subject"` dan `data-asset` (daftar berkas), lapisan ambient `data-motion="ambient"`; `main` `data-motion-plan="none"`. Bila `check-layout.mjs` menolak nilai itu, baca pesan galatnya, pilih nilai yang sah terdekat, dan catat.

## 4. Aset (T21 baru)

### 4.1 Kandidat dari generator

Prompt A (tempel utuh):

```
Studio product photograph of a clear transparent glass coffee cup with a glass handle on the right side, floating in mid-air and tilted about 20 degrees to the left, filled with hot black coffee. The coffee splashes up and out of the cup in one large glossy swirling wave that curls around the cup from behind and arcs over the top to the right, with amber light glowing through the thin parts of the liquid and fine droplets flying off the edge of the wave. The front of the cup is smooth blank glass with no print. Centered with generous empty space around the subject, isolated on a plain seamless very light warm off-white background, soft daylight from the upper left, crisp reflections on the glass, high detail, sharp focus, photorealistic, no text, no logo, no people
```

Delapan kandidat, satu per satu di latar, berurutan (satu GPU):

```
node .workbench/skills/creative-mode/scripts/generate-image.mjs --prompt "<Prompt A>" --out tools/assets-raw/cangkir/kandidat/kandidat-<seed>.png --width 1536 --height 1536 --seed <seed>
```

Seed 2101 sampai 2108. Bila VRAM gagal di 1536, pakai 1344 x 1344 untuk semuanya. Lembar kontak: `python tools/web/revisi_assets.py sheet --in tools/assets-raw/cangkir/kandidat --out .screenshots/cangkir-kandidat.png --row 360`, dibaca sekali.

Daftar pendek (paling banyak tiga) dengan syarat: cangkir utuh dan bergagang; bagian depan badan cangkir minimal 40 persen lebarnya bebas cipratan (tempat logo); cipratan terutama ke atas dan kanan, sisi kiri cangkir paling sepi (zona lede); tidak ada teks, logo, biji, atau orang (Q-028: gambar yang melanggar dibuang, tidak disunting); latar rata.

Gagal semua: satu batch lagi, seed 2111 sampai 2118, Prompt A dengan "a glass coffee cup with a handle" diganti "a cylindrical clear glass coffee mug with a handle". Gagal lagi: berhenti dan lapor.

### 4.2 Gate kecil: Ferdi memilih

Kirim `.screenshots/cangkir-kandidat.png` lalu satu AskUserQuestion: "Kandidat cangkir mana yang dipakai untuk hero? Logo emas ditempel sesudahnya." Opsi: tiga kandidat pendek ("Seed 2103", dan seterusnya, dengan satu kalimat kelebihannya) dan "Buat ulang dengan seed lain". Catat pilihan di `docs/gate-log.md`.

### 4.3 Pascaproses (seed terpilih S)

| Langkah | Perintah | Lolos bila |
| --- | --- | --- |
| Perbesar | `image-tools.mjs upscale tools/assets-raw/cangkir/kandidat/kandidat-S.png --out tools/assets-raw/cangkir/cangkir-3072.png --width 3072` | Potongan 100 persen tanpa tekstur karangan yang mengganggu |
| Potong | `image-tools.mjs cutout tools/assets-raw/cangkir/cangkir-3072.png --out tools/assets-raw/cangkir/cangkir-cut.png` (TANPA `--trim`, supaya bingkai penuh 3072 dan selaras dengan peta kedalaman) | Ukuran 3072 x 3072; cipratan utama ikut; tetes halus boleh hilang |
| Kedalaman | `image-tools.mjs depth tools/assets-raw/cangkir/cangkir-3072.png --out tools/assets-raw/cangkir/cangkir-depth.png` | Dekat putih |
| Kisi | `python tools/web/cangkir_assets.py grid --in tools/assets-raw/cangkir/cangkir-cut.png --out .screenshots/cangkir-grid.png --step 128` (gambar 50 persen dengan kisi berlabel koordinat penuh) | - |
| Ukur | Baca kisi, tulis `tools/assets-raw/cangkir/fit.json` (§4.4) | - |
| Logo | `python tools/web/cangkir_assets.py logo --in tools/assets-raw/cangkir/cangkir-cut.png --logo jangkar-coffee-reference/logo.png --fit tools/assets-raw/cangkir/fit.json --out tools/assets-raw/cangkir/cangkir-logo.png --ink-mask tools/assets-raw/cangkir/cangkir-ink.png --debug .screenshots/cangkir-fit.png` | Garis bantu (elips bibir, elips dasar, dua sisi, kotak label) menempel di cangkir; logo tegak menurut sumbu cangkir, melengkung dan memudar ke tepi. Paling banyak tiga putaran ukur; gagal: berhenti dan lapor |
| Tepi cahaya (opsional) | `image-tools.mjs grade tools/assets-raw/cangkir/cangkir-logo.png --out tools/assets-raw/cangkir/cangkir-rim.png --rim "#E8C244" --rim-angle 315 --rim-width 6 --rim-strength 0.35` | Dipakai hanya bila lebih baik dibanding tanpa, dilihat sekali di atas `#e4dbce` |
| Peta dan berkas web | `python tools/web/cangkir_assets.py data --in <logo atau rim> --depth tools/assets-raw/cangkir/cangkir-depth.png --fit tools/assets-raw/cangkir/fit.json --ink-mask tools/assets-raw/cangkir/cangkir-ink.png --out apps/web/public/kopi/cangkir --debug .screenshots/cangkir-data.png` | Lembar debug: warna, topeng cairan, arah aliran (HSV), jarak, kedalaman, badan cangkir. Aliran mengarah keluar dari bibir di sepanjang cipratan; logo dan kaca tidak masuk topeng cairan |
| Biji HD | `python tools/web/cangkir_assets.py beans --in tools/assets-raw/revisi/cut --out apps/web/public/kopi/cangkir/biji-hd.webp` | Atlas 1536 x 1152, tanpa halo gelap pada baris kabur |

Keluaran di `apps/web/public/kopi/cangkir/`: `cangkir-2000.webp`, `cangkir-1200.webp` (RGBA, kualitas 90 dan 88), `cangkir-data.png` (512 px, lossless), `cangkir-depth.webp` (sisi panjang 1024, kualitas 92), `cangkir.json` (potongan, aspek, ukuran, 64 titik ujung), `biji-hd.webp` dan `biji-hd.json`; kemudian `cangkir-biji-still.webp` dan `cangkir-biji-still-ponsel.webp` dari langkah 6.

### 4.4 Spesifikasi `tools/web/cangkir_assets.py`

Python, Pillow dan numpy saja; `argparse` dengan subperintah `grid`, `logo`, `data`, `beans`.

**`fit.json`** (koordinat piksel bingkai penuh 3072):

```json
{ "rim": { "cx": 0, "cy": 0, "a": 0, "b": 0 },
  "axisDeg": 90, "length": 0, "taper": 1.0,
  "label": { "v0": 0.24, "v1": 0.74, "thetaC": 0 },
  "ink": "#D9B24C", "inkOpacity": 0.94, "lightDeg": -35 }
```

`rim`: elips bibir (a setengah sumbu panjang, b setengah sumbu pendek, sumbu panjang tegak lurus sumbu cangkir). `axisDeg`: arah dari pusat bibir ke pusat dasar dalam koordinat gambar (90 = lurus ke bawah). `length`: jarak bibir ke dasar. `taper`: jari-jari dasar dibagi jari-jari bibir. `label.v0`, `v1`: rentang tinggi logo sebagai pecahan `length` dari bibir.

**`logo`** (pemetaan balik per piksel di sekitar badan cangkir):
- `e_v = (cos A, sin A)`, `e_u = (sin A, -cos A)` dengan `A = axisDeg`; `dp = p - rim`; `u = dp . e_u`, `vv = dp . e_v`.
- `r = a x (1 + (taper - 1) x vv / length)`, `k = b / a`.
- `theta = asin(clamp(u / r, -1, 1))`; `h = vv - k x r x cos(theta)` (hitung ulang `r` dengan `h`, dua kali).
- Logo dibuka: tinggi `Hl = (v1 - v0) x length`, lebar `Wl = aspek logo x Hl`; `lx = r x (theta - thetaC) / Wl + 0,5`, `ly = (h - v0 x length) / Hl`.
- Tinta: alfa logo = `1 - luminansi` dari `logo.png` (hitam jadi tinta); di dalam 0..1 dan `cos(theta) > 0,05`.
- Bayang tinta: `ink x (0,62 + 0,55 x max(0, cos(theta - lightDeg)))`; pudar tepi `x smoothstep(0,05, 0,35, cos theta)`; lapisan tinta diburamkan 0,7 px; sorot asli dikembalikan: `+ max(0, L_asli - 0,80) x 1,5 x alfaTinta`.
- Komposit: `mix(asli, tinta, alfaTinta x inkOpacity)`, alfa gambar tidak berubah. Simpan topeng tinta ke `--ink-mask`.
- `--debug`: garis bantu di salinan 50 persen.

**`data`**:
1. Kotak potong dari alfa (> 8) plus margin 32 px; potong warna dan kedalaman dengan kotak yang sama.
2. Kerja di 384 px sisi panjang. Topeng cairan: HSV, `alfa > 0,5` dan ((`V < 0,55` dan `S > 0,22` dan hue 0..50 derajat) atau `V < 0,22`); tutup (dilate 4, erode 4); kurangi topeng tinta yang dilebarkan 2 px; Gaussian 1,5.
3. Badan cangkir dari `fit.json` (elips bibir, segi empat sisi, elips dasar). Benih = cairan di dalam elips bibir yang diperkecil 0,95. Cipratan = cairan di luar badan, ditambah benih.
4. Jarak geodesik dari benih di dalam cipratan: relaksasi 8 tetangga (biaya 1 dan 1,414) dengan numpy sampai tidak berubah; dinormalkan 0..1. Cairan yang tak terjangkau (tetes terpisah): jarak 1.
5. Aliran = gradien jarak (Gaussian sigma 2 dulu), dinormalkan, nol di luar cipratan, vektornya dihaluskan sigma 3 lalu dinormalkan lagi.
6. `cangkir-data.png` 512 px RGBA: R = 0,5 + 0,5 x aliran.x, G = 0,5 + 0,5 x aliran.y (koordinat gambar, y ke bawah), B = jarak, A = bobot cairan (cipratan 1, cairan di badan 0,35, tetes terpisah 0,6, lainnya 0).
7. Kedalaman: dikali alfa, dinormalkan persentil 2..98 di dalam alfa, Gaussian 1,5, `cangkir-depth.webp` 1024.
8. 64 titik ujung: piksel cipratan dengan jarak > 0,82, acak seed 7, jarak minimum 12 px (skala 512); simpan `x`, `y` (0..1, koordinat gambar), arah aliran, kedalaman di `cangkir.json` bersama `crop`, `aspect`, `sizes`.
9. Warna: Lanczos ke sisi panjang 2000 dan 1200, WebP dengan alfa.

**`beans`**: untuk `biji-gelap-1..4.png`: potong alfa, putar supaya sumbu panjang tegak (PCA alfa), skala sisi panjang 280 px, tengah sel 384. Tiga baris kabur 0, 5, 14 px dengan blur **premultiplied** (`blur(rgb x a) / blur(a)`, bukan GaussianBlur RGBA langsung, supaya tidak berhalo). WebP kualitas 90 plus `biji-hd.json` (`cols` 4, `rows` 3, `cell` 384, `blur` [0, 5, 14]).

**`grid`**: salinan 50 persen dengan garis tiap `--step` px koordinat penuh dan labelnya.

### 4.5 Manifest

`docs/design/asset-manifest.md`, bagian baru "Pembuka cangkir 2026-12": satu baris per berkas web (mentah, prompt lengkap, model `Z-Image-Turbo Q4_K (stable-diffusion.cpp)`, lisensi `Apache-2.0 (models), MIT (stable-diffusion.cpp)`, seed, ukuran, alat pascaproses dan lisensinya: Real-ESRGAN BSD-3-Clause, BiRefNet lite MIT, Depth Anything V2 Small Apache-2.0), plus catatan **pengecualian Q-028 (Ferdi 2026-12-01): cangkir kaca polos dari generator, logo asli ditempel; tidak ada logo atau merek yang digenerate**.

## 5. Kode (T22 baru)

### 5.1 Berkas

```
apps/web/modules/home/opening/
  HomeOpening.tsx     klien: seksi hero, poster SSR, frame tata letak, mode statis, IO dan visibilitas, pointer dan gulir ke handle
  HeroCopy.tsx        dipindah dari modules/home/journey/ (isi tidak berubah)
  opening.css         aturan hero dari journey.css (.aa-hero, .aa-copy, .aa-place, .aa-h1, .aa-line, .aa-foot, .aa-lede, .aa-actions, .aa-facts, .aa-glow) plus susunan Pure Zero, pita ponsel, sapuan, kaustik, kotak subjek
  cup/CupStage.tsx    default export: Canvas, muat tekstur, lapisan, Driver, handle imperatif
  cup/shaders.ts      cup, bean, drop (vertex dan fragment)
  cup/scene.ts        konstanta: BEANS desktop dan ponsel (x, y, z, ukuran, pose, grup, fase; satuan tinggi kotak, relatif pusat cangkir), CAMERA, FLOW, TIER
  cup/motion.ts       fungsi murni: smooth, cameraOffset, shear, beanPose, dropState, entrance (cermin shader)
  cup/motion.test.ts  Vitest
  cup/assets.ts       URL dan pemuat (colorSpace, flipY, mipmap, anisotropi), baca cangkir.json dan biji-hd.json
apps/web/modules/about/process/   HomeJourney, ProcessChapters, stage/, sisa journey.css dipindah utuh untuk F-05 (impor diperbarui, tetap lolos typecheck dan lint; tidak dirender)
apps/web/app/(site)/[locale]/page.tsx   HomeOpening menggantikan HomeJourney; data-motion-plan="none"
tools/web/capture-poster.mjs            ditambah varian cangkir-biji-still (desktop, ponsel)
```

Seksi produk: pastikan akarnya `position: relative`, tanah opak, dan z-index token di atas lapisan kanvas (hanya penumpukan, tata letak yang disetujui tidak berubah).

### 5.2 Panggung (CupStage)

- `<Canvas frameloop="demand" dpr={[1, phone ? 1.5 : 2]} gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}>`, `setClearColor(0x000000, 0)`, Suspense di DALAM Canvas (jebakan R3F lama), `Driver` seperti BeanStage.
- Satuan dunia: 1 = tinggi kotak subjek `h` px. PerspectiveCamera fov 24; jarak `d = tinggiKanvas / (h x 2 x tan 12 derajat)`. Grup cangkir di `((cx - W/2) / h, -(cy - H/2) / h, 0)`.
- **Fokus terkunci (off-axis).** Tiap bingkai: `camera.position = (base.x + tx, base.y + ty, d)`, arah pandang tetap -z, lalu sesudah `updateProjectionMatrix()`: `P.elements[8] = -P.elements[0] x tx / d`, `P.elements[9] = -P.elements[5] x ty / d`, lalu `projectionMatrixInverse.copy(P).invert()`. Bidang z = 0 tidak bergeser; z > 0 bergeser berlawanan, z < 0 searah.
- Urutan gambar (`renderOrder`, semua `depthWrite: false`, `depthTest: false`): biji jauh 1, tetes belakang 2, cangkir 3, biji tengah 4, tetes depan 5, biji dekat 6.
- Tekstur: SEMUA `NoColorSpace` dan shader TANPA konversi ruang warna, supaya pencampuran sama dengan komposit CSS dan kanvas diam identik poster. Warna: mipmap, `LinearMipmapLinearFilter`, anisotropi maksimum. Data dan kedalaman: tanpa mipmap, linear. `flipY` true untuk semua, jadi aliran uv = `(R x 2 - 1, -(G x 2 - 1))`. Tekstur cangkir dimuat dari `img.currentSrc` poster (cache HTTP, tanpa unduh ganda).
- Bidang cangkir: `PlaneGeometry(aspect, 1)` di z = 0, menghadap kamera.
- Biji: `InstancedMesh` per grup (jauh, tengah, dekat), quad billboard di vertex shader; atribut instans: pusat, ukuran, pose, kabur, fase. Kabur kontinu `b` di 0..2: campur dua baris atlas. Kabut jauh: `mix(rgb, #E4DBCE, 0,2 x jauh)`. Dorongan pointer dan posisi melayang dihitung di CPU (19 benda) ke atribut offset.
- Tetes: `Points` (48 desktop, 24 ponsel) anak grup cangkir, `uniform vec4 uTips[64]` dari `cangkir.json`.
- Handle: `setPointer(nx, ny | null)`, `setScroll(s)`, `setActive(on)`, `startEntrance()`. Dev saja (`NODE_ENV !== "production"`): `window.__cup = { tx, ty, cupPx, nearPx }` dan parameter `?cup=rest` (waktu beku, aliran 0, biji disembunyikan) serta `?poster=biji` dan `?poster=biji-ponsel` (cangkir disembunyikan, biji dan tetes di pose diam, tandai `html[data-cup-poster="ready"]`).

### 5.3 Logika shader

Cangkir (fragment):

```
uv = vUv
for 4 kali: h = depth(uv).r; uv = vUv - uCam * uPar * (h - 0.5)      // uPar 0.010, ponsel 0.008; uCam = (tx, ty) / 0.14
d    = data(uv); flow = (d.r*2-1, -(d.g*2-1)); liq = d.a * uFlowOn
p0 = fract(uTime/1.8); p1 = fract(uTime/1.8 + 0.5); w = abs(p0 - 0.5) * 2
S   = flow * 0.0025 * liq
wob = vec2(sin(uv.y*40 + uTime*1.1), cos(uv.x*36 + uTime*0.9)) * 0.0006 * liq
col = mix(color(uv - S*p0 + wob), color(uv - S*p1 + wob), w)
g    = fract(d.b * 2.5 - uTime * 0.22)
band = smoothstep(0.0, 0.04, g) * smoothstep(0.10, 0.04, g)
col.rgb += band * smoothstep(0.55, 0.85, luminansi(col)) * 0.35 * liq
gl_FragColor = col                                                    // alfa lurus, NormalBlending
```

Tetes (vertex, per titik dengan `seed` vec4):

```
len = 1.6 + seed.x*1.4; t = uTime + seed.y*len; cyc = floor(t/len); ph = fract(t/len)
k   = int(floor(hash(seed.z + cyc) * 64.0))
tip = uTips[k]      // xy bidang lokal, zw arah aliran
pos = tip.xy + tip.zw * (0.02 + 0.05*seed.w) * easeOut(ph) + vec2(0, -0.03*ph*ph); z = (kedalamanTip - 0.5) * 0.3
size = mix(1.0, 0.35, ph) * (2.5..8 px) ; life = smoothstep(0, 0.15, ph) * (1 - smoothstep(0.7, 1, ph))
```

Tetes (fragment): cakram dengan tepi lunak (0,08 ditambah kabur kedalaman), badan `#2A140A`, inti amber `#9A5420` ke kanan bawah, titik sorot putih 0,9 di (0,32, 0,30) jari-jari 0,18, alfa `x life`. Konversi bidang lokal: `X = (x - 0,5) x aspect`, `Y = 0,5 - y`.

Biji (fragment): `c = mix(atlas(pose, floor b), atlas(pose, ceil b), fract b)`, kabut jauh, `if (c.a < 0.01) discard`.

### 5.4 Uji Vitest (`cup/motion.test.ts`)

1. `cameraOffset`: pointer tengah dan gulir 0 memberi (0, 0); sudut dijepit ke (+-0,14, +-0,09); gulir 1 menambah `ty -0,30`.
2. `shear`: titik di z = 0 terproyeksi sama dengan kamera di asal untuk (tx, ty) acak, selisih < 1e-6.
3. Paralaks: geser piksel biji z +1 lebih besar dari biji z -0,8, arahnya berlawanan.
4. `dropState`: hidup 0 di ph 0 dan 1; indeks ujung 0..63.
5. Bobot dua fase di 0..1 dan kontinu saat `p0` membungkus.
6. `entrance`: semua biji di pose akhir pada t >= 1,6 s.

## 6. Langkah eksekusi

0. **Dokumen dulu.** Salin rencana ini ke `docs/design/pembuka-cangkir.md` (blueprint repo). Catat tiga pesan Ferdi apa adanya di `input.md` di bawah judul bertanggal. Baris gate-log "Pembuka diganti: cangkir kaca 2.5D (Ferdi 2026-12-01)" dengan empat jawaban dialog. `docs/design/direction.md`: catatan selera (cangkir, tanpa mesin, susunan Pure Zero, pengecualian Q-028). `docs/design/revisi-beranda.md` §5 status "diganti oleh pembuka-cangkir.md". `docs/features/01-beranda.md`: T18 dan T19 "dibatalkan (tanpa copy baru)", T21 dan T22 ditulis ulang (§4, §5), K12, K13, K14, K17, U5, V18 diganti (§7), T26 bergantung "T21, T22 sampai T25". `sections/beranda.md` seksi 1, `motion-spec.md` (tanpa sekuens; hero `interactive` dan loop cairan ambient), `component-mapping.md` (CupStage, alasan, biaya, cadangan), `copy.md` (kunci `hero.caption.*` tidak dipakai). Simpan memori: feedback "hero produk: baca dulu L-05, S-26, dan template Soda di workbench" dan perbarui memori pipeline.
1. Matikan server lama lewat PID (§1 revisi-beranda).
2. Aset §4.1, lalu gate kecil §4.2, lalu §4.3 dan §4.5.
3. Kode §5: `motion.ts` dan ujinya dulu (gagal dulu, lalu lolos), lalu CupStage, HomeOpening, CSS, pemindahan proses, `page.tsx`.
4. Server dev 3300 (`node ../../node_modules/next/dist/bin/next dev -p 3300` dari `apps/web`). Setel komposisi §2.1 di 1280, 1440, 1920 dan 390 (pusat, faktor tinggi, posisi biji di `scene.ts`).
5. Pemeriksaan kunci: `?cup=rest`, potret kotak subjek dengan kanvas `opacity` 0 lalu 1; selisih rata-rata < 3/255 (warna dan posisi). Gerakkan pointer ke empat sudut: `__cup.cupPx` bergeser <= 1 px, biji dekat sekitar 40 px.
6. Poster biji: `node tools/web/capture-poster.mjs` (varian baru, server dev 3300) menghasilkan `cangkir-biji-still.webp` dan `-ponsel.webp`, potongan wilayah `[-1,2, 1,2] x [-0,7, 0,75]` kotak di sekitar pusat cangkir; CSS memakai geometri yang sama.
7. Ukur sekali (§8). Perbaikan paling banyak dua putaran.
8. Matikan dev, API nyala, build, `next start -p 3200`, lalu gate hero: pesan bahasa sederhana (apa yang dibuat, gerak dalam kata biasa, penempatan ponsel dengan istilah baku, hasil ukur, satu kalimat kritik sendiri) dan satu AskUserQuestion: "Hero cangkir di http://localhost:3200/id: setujui?" Opsi "Setujui (Recommended)", "Perbaiki dulu" (Ferdi menulis catatan). Catat di gate-log. Tidak commit kecuali Ferdi meminta.

## 7. Kriteria yang berubah (`01-beranda.md`)

- **K12**: Desktop dan ponsel, gerak menyala, WebGL tersedia. Pointer desktop menggeser kamera dengan cangkir terkunci di tempatnya: biji dekat dan jauh bergeser menurut kedalaman, isi cangkir punya paralaks internal. Cairan kopi beridle terus (aliran sepanjang cipratan, kilau berjalan, tetes terlempar dari ujung). Gulir tidak pernah dikunci; saat pembuka keluar layar, biji dekat melintas lebih cepat dari cangkir.
- **K13**: Reduced motion, Save-Data, atau WebGL gagal: poster cangkir dan lapisan biji diam di kotak yang sama, tanpa kanvas, tanpa three.js diminta, tanpa galat konsol.
- **K14**: 360 px tanpa gulir samping; tidak ada teks atau tombol di atas pita cangkir; h1 di atas pita, lede dan aksi di bawahnya.
- **K17**: LCP < 2,5 s (poster cangkir atau teks), CLS < 0,1, three.js dan tekstur kanvas sesudah paint pertama, tanpa GLB di `/id`.
- **U5**: HomeOpening (props: hero, routes), klien; loading: poster cangkir; error dan mode statis: poster plus lapisan biji diam.
- **V18**: 1440 dan 390, muat dingin: poster tampil di paint pertama, kanvas mengambil alih tanpa lompatan, biji masuk 1,1 s, cairan beridle; pointer ke empat sudut (desktop); gulir sampai produk tanpa kunci; ulangi dengan reduced motion; jaringan `/id` tanpa GLB.

## 8. Verifikasi

- `npm run typecheck`, `npm run lint`, `npx vitest run` di `apps/web`, `npm run build -w apps/web`: hijau.
- `check-layout.mjs --url http://localhost:3300/id --widths 1440,390 --laptops none --out .screenshots/beranda-cangkir.md --json docs/design/slices/beranda-cangkir.json` (prefetch tautan header ke halaman yang belum ada diblokir seperti `docs/design/slices/beranda-layout.md`).
- Mode statis tiga kombinasi (reduced motion, Save-Data, tanpa WebGL) di 1440 dan 390 lewat Playwright, seperti V10 sebelumnya.
- Profil V17 (CDP 1,6 Mbps, RTT 150 ms, CPU 4x) di build produksi: LCP dan CLS di 360 dan 1440; frame ponsel dari log `[cangkir]`: >= 45 fps atau tier turun.
- Satu lembar kontak (1440 dan 390, sesudah masuk selesai) dibaca sekali; tidak memotret ulang dan tidak memakai agen visual-reviewer (Ferdi reviewer alpha).

## 9. Syarat berhenti

Berhenti dan lapor bila: dua batch generator tanpa kandidat layak; logo tidak menempel meyakinkan sesudah tiga putaran ukur; kanvas diam tidak bisa disamakan dengan poster; ponsel CPU 4x di bawah 45 fps sesudah tier terendah; gambar memuat teks, logo, atau orang; ada kebutuhan menulis basis data, memasang dependensi, merge, atau deploy; satu pemeriksaan gagal dua kali dengan cara sama.

## 10. Prompt sesi eksekusi (E2a)

```
Lanjutan revamp Jangkar di branch revamp-situs: bangun pembuka beranda "Cangkir tertuang"
(sesi E2a). Sebutkan model dan tingkat Anda di awal. Ikuti rencana
C:\Users\User\.claude\plans\perubahan-rencana-dibagian-her-calm-stardust-of-d0506496-2e29-41e0-86a8-4f40c72a54ef.md
langkah demi langkah (§6). Arah sudah diputuskan; jangan merancang ulang. Bila satu langkah
bertentangan dengan kode, tanyakan ke saya, jangan menebak.

Baca dulu: rencana itu utuh, lalu docs/design/revisi-beranda.md §1 saja.
Memori: jangkar-revamp-pipeline, ferdi-alpha-reviewer-one-pass, ask-blocking-questions-in-chat.

Cakupan: dokumen (langkah 0), aset cangkir dengan gate kecil pilihan kandidat, CupStage dan
HomeOpening, ukur sekali, gate hero. T20, T23 sampai T25, sisa T26, dan T27 di sesi berikutnya.

Aturan: jangan merge atau deploy; jangan menulis ke basis data; tanpa dependensi baru; jangan
menjadwalkan wakeup, cron, atau loop; berhenti dan lapor sesuai §9. Teks mengikuti aturan tulis
workbench (tanpa em dash). Server: node ../../node_modules/next/dist/bin/next dari apps/web
supaya bisa dimatikan lewat PID; matikan server lama sebelum build ulang.
```

## 11. Hasil sesi E2a (2026-12-01, Opus 5.5 effort medium)

**Aset.** Delapan kandidat dalam satu batch; Ferdi memilih seed 2108 (gate-log). Logo menempel pada putaran ukur pertama (`fit.json`: bibir 1470, 1210, a 728, b 76, sumbu 75,3 derajat, panjang 1044, taper 0,6, label 0,38 sampai 0,82). Tepi cahaya opsional tidak dipakai. Aspek potongan 0,94645 (`CUP_POSTER` di `cup/files.ts`).

**Ukur (sekali, dua putaran perbaikan).**

| Pemeriksaan | Hasil |
| --- | --- |
| typecheck, lint, Vitest (51 uji, 6 baru), build | Hijau |
| Kanvas diam lawan poster (`?cup=rest`) | 1440: 1,89/255; 390: 0,96/255 (sesudah DPR ponsel 2) |
| Pointer ke empat sudut (1440) | Cangkir bergeser 0,00 px; biji dekat 32 sampai 35 px |
| Zona tenang (piksel cairan gelap di bawah teks, tepi 16 px) | 1440, 390: 0; 1920: 3 piksel gambar; 1280: sekitar 10 x 10 px CSS (tetes ujung lidah kiri di bawah lede) |
| Mode statis x 3 (gerak dikurangi, Save-Data, tanpa WebGL) di 1440 dan 390 | Tanpa kanvas, poster dan lapisan biji tampil, gulir 300 px bebas, tanpa galat, tanpa three.js di build produksi |
| V17 (1,6 Mbps, RTT 150 ms, CPU 4x), build produksi | 360: LCP 2,02 s (poster), CLS 0; 1440: LCP 1,93 s, CLS 0,0003; 60 bingkai pertama 16,6 ms (60 fps) di keduanya; tanpa GLB |
| V17 dengan gerak dikurangi, 360 | LCP 3,36 s: lapisan biji diam baru dimuat sesudah hidrasi dan menjadi elemen terbesar. Terbuka |
| check-layout 1440, 390 (`docs/design/slices/beranda-cangkir.json`) | Gagal tersisa: kontras fakta "Batch kecil" 1:1 (artefak tangkapan, sama seperti E1); 390 "hero HP berlapis" (pita cangkir di antara h1 dan lede disengaja, K14); 390 tombol tertimpa (lencana dev Next); 1920 menu 27 persen (lama). Sambungan hero ke Produk diperbaiki dengan tepi 120 px |

**Penyimpangan dari rencana, dengan alasan.**

1. Topeng cairan memakai saturasi (S > 0,35, hue 0..50, V < 0,97, atau V < 0,22), bukan V < 0,55: rumus rencana kehilangan cipratan amber yang terang. Badan dilebarkan 12 px dan pita bibir 14 px menjembatani benih ke cipratan.
2. Tanda paralaks internal `uv = vUv + ...` (rencana menulis minus): dengan minus isi dekat bergeser searah kamera, berlawanan dengan biji dekat di z > 0.
3. Jeda masuk 35 ms dihitung per grup, supaya uji 6 (semua biji di pose akhir pada 1,6 s) lolos dengan 19 biji.
4. DPR kanvas ponsel 2 (rencana §5.2: 1,5). Dengan 1,5 kanvas diam berselisih 3,4/255 dari poster; §3 tier sendiri mulai dari DPR 2. Tier tetap menurunkan ke 1,5 lalu 1.
5. Poster mendapat varian 800w; `sizes` mengikuti lebar kotak sebenarnya dan ponsel dibatasi 260px (berkas 800w). Gambar mesin di menu ponsel (`PhoneMenu`) dibuat `loading="lazy"`: ia mengunduh 133 KB di setiap kunjungan dan bersaing dengan poster.
6. `React.lazy` menggantikan `next/dynamic`, dan konstanta berkas dipisah ke `cup/files.ts` tanpa three, supaya mode statis tidak meminta three.js.
7. Semua kandidat berupa cipratan mahkota ke atas, bukan gelombang melingkar seperti Prompt A.
