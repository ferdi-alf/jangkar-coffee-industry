# Panggung best seller di halaman Menu (revisi F-03 dan F-04)

> **Revisi Ferdi 2026-12-07 (menggantikan bagian blueprint yang bertentangan):** (1) tata letak templat Soda: label, judul, dan lede di kiri atas, pemilih di kanan atas, nama minuman besar di kanan bawah menimpa tepi panggung, panggung di tengah di belakang teks; di ponsel kelompok nama, harga, dan tombol naik menimpa dasar gelas. (2) Pita prosedural (`stage/ribbon.ts`) DIHAPUS: cairan adalah cipratan HD di gambar AI yang "seolah" bergerak lewat peta aliran (`<minuman>-data.png`, pola pembuka cangkir): aliran dua fase, kilau berjalan, tetes dari ujung cipratan. Urutan kedalaman benar karena cipratan bagian dari gambar. (3) Kandidat maksimal tiga per minuman. (4) Still hanya dirender untuk minuman yang pernah tampil dan baru saat panggung terlihat 35 % (LCP Keliling 1440 sempat 4,5 s).

## Context

Ferdi menyetujui gate F-06 Kontak ("oke sudah setuju") dan menambah satu pekerjaan sebelum sisa revamp. Di atas daftar menu, kedua tab (`/id/menu` dan `/id/menu/keliling`), tampil panggung tiga best seller: **Kopi Susu Jangkar, Jangkar Gold Latte, Matcha Latte**.

Arah yang diminta:
- Gelas 2.5D dengan pose dan polesan seperti referensi gelas kopi berpercik.
- Bagian atas gelas condong ke arah pengunjung; sisi dan depan (logo) terlihat.
- Logo jangkar-daun hitam, kecuali Gold Latte yang emas.
- Transisi antar minuman seperti templat Soda: berputar, mengabur di puncak, berganti, lalu tajam kembali. Latar tidak berubah dan punya kedalaman ruang.
- Idle loop: pita cairan sewarna minumannya berputar mengelilingi gelas dengan kemiringan 30 sampai 40 derajat. Gerak harus halus.

Keputusan Ferdi di dialog 2026-12-04:
- Gelas plastik bening tanpa tutup, berisi es.
- Gelas dibuat dari **gambar AI lalu dipotong** (pengecualian Q-028 seperti cangkir beranda: gelas polos dari generator, logo asli ditempel, tidak ada logo atau merek yang digenerate).
- Tampil di **Outlet dan Keliling**.
- Warna dari tiga foto menu yang Ferdi kirim:
  - matcha: hijau pucat berlapis susu;
  - gold latte: karamel keemasan bermarmer susu dengan serpih emas;
  - kopi susu: susu krem dengan guratan kopi turun dari atas.

Tiga produk sudah ada di basis data, ketiganya `is_favourite = true`:

| SKU | Slug | Harga | Kanal |
| --- | --- | --- | --- |
| SIG-001 | `kopi-susu-jangkar` | 8000 | outlet + keliling |
| SIG-004 | `jangkar-gold-latte` | 15000 | outlet + keliling |
| NON-022 | `matcha-latte` | 12000 | outlet + keliling |

Daftarnya statis (keputusan Ferdi). Nama, harga, dan status habis tetap dibaca dari katalog menurut slug, supaya tidak berbohong.

Preseden yang diikuti: `docs/design/pembuka-cangkir.md` (gambar AI, potong, peta kedalaman, logo ditempel per piksel, panggung shader, mode statis) dan revisi F-01 di dalamnya (§7 "Kriteria yang berubah"). Karena itu pekerjaan ini **revisi F-03 dan F-04**, bukan fitur PRD baru. Taste profile: L-05 (produk besar miring di diagonal, bahan dari ceritanya di kedalaman berbeda), S-26 (objek utama tidak tegak), S-27 (HD dulu, 1 sampai 3 MB boleh dengan strategi muat), S-47 (optimasi, bukan pengurangan).

## 1. Nilai mesin

| Kunci | Nilai |
| --- | --- |
| Tempat | Seksi baru di antara `<HomeReveal />` dan papan menu, kedua tab (`MenuPage.tsx` L53/54 dan L78/79) |
| Bentuk | `data-form="showcase"`, `data-motion-mode="interactive"`, `data-motion="scene"` |
| Tinggi | desktop `min(88vh, 860px)`, ponsel `auto` (panggung 112vw) |
| Kemiringan gelas | sumbu 16° ke kanan dari tegak di 1440, 12° di ponsel; kamera generator dari atas ±20° (bibir terlihat sebagai elips terbuka) |
| Logo | `jangkar-coffee-reference/logo.png` (597 px, jangkar-daun); `thetaC` −18° (sedikit ke kiri, sisi kanan gelas ikut terlihat) |
| Tinta logo | kopi susu dan matcha `#1F1A18` opasitas 0,92; gold latte `#C9A227` dengan sorot logam `#F6DC7A` |
| Pita cairan | busur 290° dengan ekor meruncing, elips mengelilingi sumbu gelas, bidang miring **35°**, jari-jari 0,62 × tinggi gelas, lebar 0,075 × tinggi gelas (bergelombang ±30%); satu putaran **9 s**, ×4 saat transisi |
| Warna pita (dasar / dalam / sorot) | kopi susu `#A0703F` / `#5A3520` / `#F3E6D0`; gold latte `#B8843C` / `#7A4E1E` / `#F2CF6A` plus kilau serpih; matcha `#A9C47F` / `#6F8F47` / `#E4EFCB` |
| Transisi | 900 ms: 0 sampai 450 masuk puncak, ganti tekstur di 450, 450 sampai 900 kembali dengan pegas (overshoot 4%) |
| Puncak transisi | kemiringan +10°, skala 0,94, pipih horizontal 0,82 (yaw palsu), blur arah tangensial 28 px, kilat cahaya menyapu |
| Kamera | parallax kedalaman `HUB.parallax` 0,06, halus 0,05 (pola `hub-machine/motion.ts`); ponsel ayun 14 s dan 19 s |
| Melayang | naik-turun 6 px, periode 5,2 s; rotasi ±0,8° |
| Latar | tetap: lantai cahaya plester ke `--aa-void`, kolam cahaya di belakang gelas, garis horizon samar, tiga lapis bahan kabur di kedalaman berbeda (dekat 60 px, tengah 30 px, jauh 15 px geser parallax) |
| Bahan per minuman | kopi susu: biji (atlas `biji-hd`) + es; gold latte: serpih emas (prosedural) + biji; matcha: debu matcha (prosedural) + es |
| Anggaran | 60 fps di CPU 4x; tier DPR 2 → 1,5 → 1 bila rata-rata 60 bingkai > 22 ms (desktop) atau > 24 ms (ponsel); LCP halaman tetap kepala (gambar grinder atau logo) |
| Aset per minuman | warna 2000 dan 1200 WebP alfa (≤ 300 KB dan ≤ 150 KB), kedalaman 1024 (≤ 15 KB), still statis 1440 dan ponsel |

## 2. Komposisi

### 2.1 Desktop (≥ 1024 px), susunan templat Soda

```
| - BEST SELLER                     [pita]   gelas besar miring 16°   [◻][◻][◻] |
| TIGA YANG PALING                 ╱ bahan dekat                      thumbnail |
| sering dipesan.               ( pita 35° melingkari gelas )      [←][→] [❚❚]  |
|                                                                               |
| Jangkar Gold Latte  (nama besar, Archivo 800, topeng baris)                   |
| Rp15k · Ada di outlet dan Jangkar Keliling        01 / 03                     |
```

- Kolom teks kiri 4fr, panggung 8fr yang meluber ke kanan layar. Gelas di sepertiga kanan, condong di diagonal (S-26). Bahan di diagonal yang sama pada tiga kedalaman (L-05).
- Pemilih di kanan atas: tiga thumbnail gelas (potongan still 160 px) dalam `role="radiogroup"`, tombol sebelumnya dan berikutnya, serta tombol jeda gerak.
- Nama minuman adalah h3 di `aria-live="polite"`. Harga memakai `shortPrice` dari `modules/menu/lib/menu.ts`. Status habis (R-078): nama dicoret dan berlabel `menus.soldOut`.

### 2.2 Ponsel (< 1024 px)

Susunan dari atas ke bawah:
1. Label dan h2.
2. Panggung selebar layar (gelas 12°, pita lebih kecil).
3. Nama dan harga.
4. Baris pemilih: thumbnail 56 px, panah 44 px, tombol jeda.

Usap horizontal di panggung berganti minuman (ambang 48 px, kecepatan 0,3 px/ms). Bahan dekat dikurangi menjadi 6 butir, tanpa membuang lapisannya (S-47).

### 2.3 Lapisan, dari belakang ke depan

1. CSS: lantai dan kolam cahaya.
2. Bahan jauh (blur 14).
3. Separuh belakang pita.
4. Gelas: bidang parallax kedalaman, menulis kedalaman dengan alphaTest 0,5.
5. Bahan tengah.
6. Separuh depan pita: uji kedalaman, jadi bagian di belakang gelas tertutup gelas.
7. Tetes yang terlempar dari ekor pita.
8. Bahan dekat (blur 5).
9. Teks dan kontrol DOM.

## 3. Gerak

- **Idle (hanya saat seksi terlihat dan tab aktif, pola `useAmbient`):** gelas melayang; pita berputar 9 s per putaran dengan arus di permukaannya (UV bergeser, dua garis sorot spekular, tepi tembus cahaya lebih terang). Ekor pita menebar 18 tetes yang jatuh dengan gravitasi lalu pudar. Bahan hanyut pelan. Kamera mengikuti mouse lewat parallax kedalaman (ponsel: ayun sinus).
- **Transisi (klik thumbnail, panah, tombol ←/→ di radiogroup, atau usap):**

  | Waktu | Yang terjadi |
  | --- | --- |
  | 0 sampai 450 ms | Gelas berputar ke puncak: kemiringan +10°, pipih 0,82, blur arah naik sampai 28 px, kilat menyapu. Pita berputar ×4 dan warnanya mulai berpindah (lerp 0,3 sampai 0,8 dari total waktu). Bahan lama terlempar keluar searah putaran sambil mengabur. Nama lama keluar ke atas dari balik topeng. |
  | 450 ms | Tekstur warna dan kedalaman ditukar saat kabur maksimum, jadi pergantiannya tidak terlihat. |
  | 450 sampai 900 ms | Kembali dengan pegas. Bahan baru masuk dari sisi berlawanan. Nama baru naik masuk. |

  Klik ketika transisi berjalan: diantre, paling banyak satu. Latar tidak pernah berubah.
- **Gerak dikurangi, Save-Data, tanpa WebGL2, atau `?static=1`:** tanpa kanvas dan tanpa three.js. Still per minuman (gelas + pita + bahan, ditangkap dari kanvas, pola `cangkir-biji-still`) berganti dengan pudar silang 200 ms. Tombol jeda disembunyikan.
- **Jeda:** tombol jeda menghentikan idle loop (WCAG 2.2.2). Transisi klik tetap jalan.

## 4. Aset

### 4.1 Kandidat dari generator

Satu templat prompt; hanya `<CAIRAN>` yang berganti. Seed sama untuk ketiga minuman supaya geometrinya serupa.

```
Studio product photograph of a tall clear transparent PET plastic cup with no lid and no straw, tilted about 16 degrees to the right, camera slightly above looking down about 20 degrees so the open rim and the drink surface with ice cubes are visible, filled with <CAIRAN>, several clear ice cubes inside, condensation droplets on the outside. The front of the cup is smooth blank plastic with no print. Centered with generous empty space, isolated on a plain seamless very light warm off-white background, soft daylight from the upper left, crisp reflections on the plastic, high detail, sharp focus, photorealistic, no text, no logo, no people
```

| Minuman | `<CAIRAN>` |
| --- | --- |
| kopi-susu | `iced milk coffee: creamy off-white milk with dark espresso streaks marbling down from the top` |
| gold-latte | `iced caramel latte: golden caramel coffee marbled with milk, tiny edible gold flakes suspended and sparkling inside` |
| matcha | `iced matcha latte: smooth pale green milky matcha, slightly lighter near the top` |

Perintah untuk tiap minuman, satu per satu di latar (satu GPU), seed 3101 sampai 3106:

```
node .workbench/skills/creative-mode/scripts/generate-image.mjs --prompt "<prompt>" --out tools/assets-raw/best/<minuman>/kandidat-<seed>.png --width 1536 --height 1536 --seed <seed>
```

- Lembar kontak: `python tools/web/revisi_assets.py sheet --in tools/assets-raw/best/<minuman> --out .screenshots/best-<minuman>.png --row 360`.
- Syarat daftar pendek: gelas utuh, tanpa tutup dan sedotan; es terlihat; depan gelas minimal 40% lebarnya polos (tempat logo); tanpa teks atau logo (Q-028: dibuang, tidak disunting); latar rata.
- Gagal semua: batch kedua seed 3111 sampai 3116. Gagal lagi: berhenti dan lapor.

Es batu untuk bahan (generik, bukan produk Jangkar), seed 3201 sampai 3204:

```
Studio photograph of one clear ice cube with soft rounded edges and tiny bubbles, isolated on a plain light grey background, soft light, photorealistic, no text
```

### 4.2 Gate kecil: Ferdi memilih

Kirim ketiga lembar kontak, lalu **satu AskUserQuestion dengan tiga pertanyaan** (satu per minuman). Tiap pertanyaan berisi dua atau tiga seed pendek plus satu opsi "Buat ulang". Utamakan seed yang sama di ketiga minuman bila lolos, supaya bentuknya seragam. Catat pilihan di `docs/gate-log.md`.

### 4.3 Pascaproses per minuman (M)

Memakai `tools/web/cangkir_assets.py` (spesifikasi di `pembuka-cangkir.md` §4.4) ditambah skrip baru `tools/web/best_assets.py`. Skrip baru mengimpor fungsi dari `cangkir_assets.py` dan memakai Pillow dan numpy saja.

| Langkah | Perintah | Lolos bila |
| --- | --- | --- |
| Perbesar | `image-tools.mjs upscale .../kandidat-S.png --out tools/assets-raw/best/M/M-3072.png --width 3072` | Tanpa tekstur karangan yang mengganggu |
| Potong | `image-tools.mjs cutout ... --out .../M-cut.png` (tanpa `--trim`) | 3072², tepi gelas bersih, es di dalam ikut |
| Kedalaman | `image-tools.mjs depth .../M-3072.png --out .../M-depth.png` | Dekat putih |
| Kisi dan ukur | `cangkir_assets.py grid`, lalu tulis `tools/assets-raw/best/M/fit.json` | Elips bibir, sumbu, panjang, dan taper tercatat |
| Seragamkan | `best_assets.py align --in M-cut.png --depth M-depth.png --fit fit.json --target tools/assets-raw/best/target.json --out M-aligned.png --out-depth M-depth-aligned.png` | Transformasi afin membuat pusat bibir, sudut sumbu (16°), dan panjang sama di ketiga gelas, selisih paling banyak 1%. Target diambil dari gelas kopi susu. Pergantian di puncak transisi tidak meloncat. |
| Logo | `cangkir_assets.py logo --in M-aligned.png --logo jangkar-coffee-reference/logo.png --fit fit-aligned.json --out M-logo.png --ink-mask M-ink.png --debug .screenshots/best-M-fit.png` dengan `ink` dan `inkOpacity` dari §1. Khusus gold latte: `best_assets.py gold --in M-logo.png --ink-mask M-ink.png --out M-gold.png` (gradien logam `#8A6C10` ke `#F6DC7A` mengikuti `lightDeg`, kilau tipis di tepi atas) | Logo tegak menurut sumbu gelas, melengkung dan memudar ke tepi, sisi kanan gelas terlihat |
| Berkas web | `best_assets.py web --in <M-logo atau M-gold> --depth M-depth-aligned.png --out apps/web/public/menu/best --name M` | `M-2000.webp` (kualitas 90), `M-1200.webp` (88), `M-depth.webp` (1024, 92), `M-thumb.webp` (160, potongan gelas), plus `best.json` berisi `crop`, `aspect`, `rim` (pusat dan elips, koordinat 0..1), `axisDeg`, `height` (untuk pita) |
| Atlas es | `best_assets.py ice --in tools/assets-raw/best/es --out apps/web/public/menu/best/es.webp` | 4x2 sel 256, baris kabur 0 dan 6 dengan blur premultiplied |

Manifest: `docs/design/asset-manifest.md`, bagian baru "Panggung best seller 2026-12". Isinya satu baris per berkas (prompt lengkap, model, seed, lisensi alat) dan catatan pengecualian Q-028 yang sama dengan cangkir beranda.

**Referensi yang perlu Ferdi taruh di disk sebelum sesi:** tiga foto menu (matcha, gold latte, kopi susu) ke `jangkar-coffee-reference/menu-best/`. Foto itu hanya acuan warna, tidak dipakai di situs. Bila belum ada, pakai warna di §1.

## 5. Kode

### 5.1 Berkas (`apps/web/modules/menu/best/`)

| Berkas | Isi |
| --- | --- |
| `lib/best-sellers.ts` + test | Murni. `BEST_SLUGS = ["kopi-susu-jangkar", "jangkar-gold-latte", "matcha-latte"]` dan `pickBestSellers(items, fallback)`: nama, harga, dan habis dari katalog menurut slug; slug yang hilang jatuh ke konstanta `menu-data.ts` dengan `console.warn` `[best]`; urutan tetap. |
| `motion.ts` + test | Murni. `transition(t)` (kemiringan, skala, pipih, blur, kilat, lerp warna, fase ganti; kurva masuk `easeInCubic`, keluar pegas), `ribbonPhase(time, boost)`, `cupFloat(time)`, `swipeIntent(dx, dt)`. Dipakai shader dan DOM. |
| `stage/ribbon.ts` + test | Murni. Geometri pita: titik pusat elips miring 35°, 256 segmen, lebar bergelombang, ekor meruncing, UV (u sepanjang busur, v melintang), dan atribut sisi depan atau belakang. |
| `stage/shaders.ts` | Gelas: `parallaxUv` dari `modules/home/lib/depth-parallax.ts` + blur arah 12 sampel + pipih + kilat. Pita: warna dasar/dalam/sorot, fresnel, dua sorot bergerak, tepi tembus, kilau serpih untuk gold latte (hash noise berkedip). Tetes dan bahan: titik bertekstur. |
| `stage/BestStage.ts` | three.js polos (pola `hub-machine/MachineDepthStage.tsx`). Kamera ortografis, renderer premultiplied, keluaran `LinearSRGBColorSpace`. Handle: `setDrink(i)`, `setPointer`, `play`, `pause`, `dispose`. Tangani context loss; `forceContextLoss` saat dilepas. Tekstur minuman aktif dimuat dulu, dua lainnya saat senggang. Shader dipanaskan sebelum transisi pertama (`renderer.compile`). |
| `BestSellerStage.tsx` | Klien. Seksi, poster `<picture>` minuman pertama (lazy, bukan LCP), teks, pemilih, live region. Kanvas dibuat saat seksi 200 px dari layar dan dilepas bila lebih dari satu layar jauhnya (pola `HubMachine.tsx`). Mode statis lewat `prefersStaticMotion()` dari `modules/home/lib/static-mode.ts`. Tier performa pola `pembuka-cangkir.md` §5. |
| `best-seller.css` | Tata letak, lantai dan kolam cahaya, topeng teks, pemilih, ponsel. Hanya token `--z-*`. |
| `files.ts` | URL aset tanpa impor three. |

Diubah juga:
- `modules/menu/MenuPage.tsx`: seksi disisipkan di kedua tab; `data-motion-plan` menjadi `interactive`.
- Kamus `i18n/dictionaries/id.ts` dan `en.ts`: kunci `menus.best.*`.

### 5.2 Isi (migrasi `supabase/migrations/20261204_0100_menus_best.sql`)

Pola `20261203_0300_menus_content.sql`: seksi `menus`, `sort_order` mulai 33, `on conflict do nothing`. SQL ditunjukkan ke Ferdi sebelum dijalankan lewat MCP `supabase`.

| Kunci | id | en |
| --- | --- | --- |
| `best.place` | Best seller | Best sellers |
| `best.strong` | Tiga yang paling sering dipesan, | The three most ordered, |
| `best.light` | di outlet dan keliling. | at the outlet and on the fleet. |
| `best.available` | Ada di outlet dan Jangkar Keliling | At the outlet and Jangkar Keliling |
| `best.pick` | Pilih minuman | Choose a drink |
| `best.prev` / `best.next` | Sebelumnya / Berikutnya | Previous / Next |
| `best.pause` / `best.play` | Jeda gerak / Putar gerak | Pause motion / Play motion |
| `best.alt.kopiSusu` | Kopi Susu Jangkar dalam gelas plastik bening berlogo jangkar hitam, susu dengan guratan kopi dan es | Kopi Susu Jangkar in a clear plastic cup with a black anchor logo, milk streaked with coffee and ice |
| `best.alt.goldLatte` | Jangkar Gold Latte dalam gelas plastik bening berlogo jangkar emas, karamel keemasan dengan serpih emas dan es | Jangkar Gold Latte in a clear plastic cup with a gold anchor logo, golden caramel with gold flakes and ice |
| `best.alt.matcha` | Matcha Latte dalam gelas plastik bening berlogo jangkar hitam, matcha hijau pucat dengan es | Matcha Latte in a clear plastic cup with a black anchor logo, pale green matcha with ice |

Sumber klaim "best seller": Ferdi, 2026-12-04. Catat di `docs/design/copy.md` (R-085).

### 5.3 Aksesibilitas

- h2 seksi; pemilih `role="radiogroup"` berlabel `best.pick`, tiap thumbnail `role="radio"` dengan nama minuman.
- ←/→ berpindah; fokus terlihat `--signal`; target 44 px.
- Kanvas `aria-hidden`; gambar poster dan still memakai alt dari `best.alt.*`.
- Status habis dicoret dan berlabel (bukan warna saja).
- Tombol jeda selalu ada di mode gerak.

## 6. Kriteria yang berubah (`docs/features/03-menu.md`, tulis sebagai bagian "Revisi 2026-12-04")

| K | Maka |
| --- | --- |
| KB1 | Di kedua tab, seksi best seller tampil di antara kepala dan papan menu. Ada tiga minuman dengan nama, harga, dan status habis dari katalog. |
| KB2 | Gelas tampil 2.5D miring, bibir terlihat, logo hitam (kopi susu dan matcha) atau emas (gold latte) di depan-samping. |
| KB3 | Ganti minuman memakai transisi 900 ms (putar, kabur, tukar, pegas) tanpa loncatan geometri dan tanpa perubahan latar. |
| KB4 | Pita cairan sewarna minuman berputar 35° mengelilingi gelas, lewat di belakang dan di depan gelas dengan urutan kedalaman benar. |
| KB5 | Idle loop berhenti di luar layar, di tab tersembunyi, dan dengan tombol jeda. 60 fps di CPU 4x (rata-rata waktu bingkai di bawah 16,7 ms; tier turun bila tidak). |
| KB6 | Mode statis tanpa three.js dan tanpa kanvas: still berganti dengan pudar silang. |
| KB7 | LCP halaman Menu tidak memburuk lebih dari 0,1 s dari angka gate F-03 dan elemen LCP tetap kepala; CLS di bawah 0,1. |
| KB8 | Ponsel 360: tanpa gulir samping, usap berfungsi, target 44 px. |
| KB9 | API mati saat build: kamus dan konstanta cadangan dipakai. |

## 7. Langkah eksekusi

0. Catat gate visual F-06 lulus di `docs/gate-log.md`: "oke sudah setuju" (2026-12-04) menyetujui urutan tanya jawab, ubin 1x di DPR 1, dan bayang daun desktop. Commit F-06 (kode lalu dokumen dan migrasi, dua commit, pola F-05) di `revamp-situs`. Perbarui memori pipeline.
1. Salin blueprint ini ke `docs/design/panggung-best-seller.md`, lalu tambah bagian revisi di `03-menu.md` (§6).
2. Aset §4.1, lalu gate kecil §4.2 (berhenti untuk pilihan Ferdi), lalu pascaproses §4.3.
3. Migrasi §5.2: tunjukkan SQL, jalankan sesudah disetujui, hitung medannya.
4. Kode §5.1, dimulai dari fungsi murni dan ujinya (TDD).
5. Still statis: `tools/web/capture-best.mjs --stills` menangkap kanvas tiap minuman ke `apps/web/public/menu/best/still-M.webp` dan `still-M-ponsel.webp`.
6. Verifikasi §8, lalu `implementation-reviewer`, lalu gate visual Ferdi (tangkapan 1440 dan 390 per minuman, plus satu GIF transisi).

## 8. Verifikasi

- `npm run typecheck`, `npm run lint`, `npx turbo run test`; uji baru untuk `best-sellers`, `motion`, `ribbon`.
- Build produksi lalu `next start -p 3301`. Jangan memakai dev server 3300 lama: watcher-nya pernah macet, lihat ringkasan F-06.
- `tools/web/capture-best.mjs` (baru, pola `capture-kontak.mjs`), memeriksa:
  - tiga minuman tampil;
  - transisi 900 ms (diukur dari `data-phase`);
  - nol pemuatan three.js di mode statis dan `prefers-reduced-motion`;
  - kanvas tidak dibuat sebelum seksi mendekat;
  - jeda menghentikan rAF;
  - usap di 390;
  - trace waktu bingkai di CPU 4x;
  - tangkapan dan GIF ke `.screenshots/best/`.
- `check-layout.mjs` untuk `/id/menu`, `/en/menu`, `/id/menu/keliling` di 1440 dan 390.
- `tools/web/measure-lcp.mjs --path /id/menu` dan `--path /id/menu/keliling`, gerak menyala dan dikurangi.

## 9. Syarat berhenti

- Generator gagal dua batch untuk satu minuman.
- `align` tidak bisa menyamakan geometri di bawah 1%.
- Logo gagal pas setelah tiga putaran ukur.
- LCP Menu memburuk lebih dari 0,1 s.
- Waktu bingkai di atas 22 ms di tier terendah.

Bila salah satu terjadi: lapor dan berhenti, jangan menurunkan kualitas diam-diam (S-47).

## 10. Prompt sesi berikutnya

```
Lanjut revamp Jangkar di branch revamp-situs. Baca C:\Users\User\.claude\plans\oke-sudah-setuju-sesi-snoopy-walrus-of-e9d85559-9c03-4f19-a8af-4837bfcaac06.md (blueprint panggung best seller) dan ikuti §7 berurutan:
0) Gate visual F-06 Kontak sudah saya setujui ("oke sudah setuju", 2026-12-04, termasuk urutan tanya jawab di atas form, ubin peta 1x di DPR 1, dan bayang daun hanya desktop). Catat di gate-log lalu commit F-06 (kode, lalu dokumen dan migrasi).
1) Kerjakan panggung best seller di halaman Menu (Outlet dan Keliling) sesuai blueprint: aset AI + potong dengan gate pilihan kandidat, migrasi isi menus.best (tunjukkan SQL dulu), kode, verifikasi, review, lalu gate visual saya.
Sesudah gate best seller lulus, lanjut F-07 + F-08 (/wb-feature) lalu tahap 8.
Tiga foto menu acuan warna ada di jangkar-coffee-reference/menu-best/.
```
