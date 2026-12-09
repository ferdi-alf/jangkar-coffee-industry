# Jangkar Coffee Industry

Monorepo untuk situs Jangkar Coffee Industry. Ditulis untuk sesi mendatang yang belum punya
konteks, baca ini sebelum menulis kode.

> ## Status proyek: hidup, basis data terisi, panel bisa dimasuki
>
> **Revamp arah A TAYANG sejak 2026-12-09** (`revamp-situs` fast-forward ke `main`, tahap 8 selesai). Jejak rilis,
> titik rollback, dan sisa tugas owner ada di `docs/release-checklist.md` bagian "Hari rilis".
>
> Situs publik dua bahasa, Express bermodul lengkap, panel admin di `/dashboard` dan seterusnya,
> Supabase `fylxkwqwuaidbfpmdwhu` sudah bermigrasi dan terisi. Semuanya sudah diuji ujung ke ujung
> dengan login sungguhan pada 2026-09-03.
>
> **Isi basis data:** 34 produk (68 terjemahan, 68 penanda kanal, 33 aktif di kanal outlet dan 10
> di kanal keliling), 6 kategori, 1 outlet, 5 seksi isi aktif dengan 259 medan dua bahasa (sesudah hari rilis 2026-12-09),
> 3 tonggak timeline (ditulis ulang owner 2026-09-26), 1 baris setelan SEO, 1 baris kontak, 1 tautan sosial, 1 akun owner.
>
> **Situs membaca hampir seluruh isinya dari basis data sejak 2026-09-04.** Yang tersisa di kode
> hanyalah label navigasi, teks footer, kata marquee, foto hero, dan brand mark. Konstanta dan
> kamus TETAP ADA sebagai cadangan saat API mati ketika build, dan tidak boleh dihapus.
>
> **Bucket storage `public-media` SUDAH DIBUAT** (migrasi `20260903_0200`). Sebelum itu ia tidak
> pernah ada, dan itulah sebab tunggal kenapa unggah media selalu gagal: kodenya benar, buketnya
> yang belum ada.
>
> **`apps/api/.env` sudah terisi** dari `secrets/ACCESS.md` dan diblokir git. Jalankan
> `npm run dev` dari akar untuk web dan api sekaligus.
>
> **Yang tersisa untuk pemilik proyek, semuanya data bisnis bukan kode:**
>
> 1. **Ganti kata sandi owner**, sekarang bisa lewat `/profil` di panel. Setelah itu hapus
>    `ADMIN_BOOTSTRAP_PASSWORD` dari `apps/api/.env`.
> 2. **Isi tautan Shopee dan Tokopedia** di `/ecommerce`. Sudah terbukti: begitu terisi, tombol di
>    situs berubah dari `<span>` mati jadi `<a href>` sungguhan tanpa menyentuh kode.
> 3. **Koordinat HQ yang tepat** di `/outlet`. Selama `coords_approximate` masih menyala, tombol
>    navigasi memakai alamat teks, bukan koordinatnya. Situs sekarang BENAR-BENAR membaca tabel
>    outlet, jadi perubahan di halaman itu akhirnya terlihat.
> 4. **Tonggak di `/timeline` sudah ditulis ulang owner** (2026-09-26): tiga tonggak bertahun 2023, 2025,
>    2024 menurut urutan owner, bukan lagi lima tonggak karangan. Halaman Tentang mengurutkannya menurut
>    tahun (Q-078) dan menampilkan teksnya apa adanya, termasuk klaim "pelopor" (Q-079).
> 5. **Tautan sosial media lain** di `/kontak`. Delapan platform didukung; Instagram dan TikTok
>    punya data nyata (dibaca 2026-12-03), sisanya sengaja dibiarkan kosong daripada dikarang.
> 6. **Alamat surel resmi** di `/kontak`, dibiarkan kosong karena memang belum pernah diberikan.
>
> Satu ambiguitas data menunggu keputusan Anda: "Americano" dan "Americano / Long Black" masuk
> sebagai DUA produk karena menu outlet dan poster keliling menuliskannya berbeda. Kalau memang
> satu minuman, hapus salah satunya di `/management-product` lalu nyalakan kedua kanal pada yang
> tersisa.
>
> Dua peringatan advisor Supabase yang tersisa, keduanya setelan dashboard bukan kode:
> perlindungan kata sandi bocor (HaveIBeenPwned) masih mati, dan 19 temuan INFO
> `rls_enabled_no_policy` yang memang DISENGAJA, lihat migrasi RLS.
>
> **Cara deploy ada di [`DEPLOY.md`](DEPLOY.md)**, lengkap dengan variabel environment per proyek,
> perintah verifikasi, dan keterbatasan yang sudah diketahui. Baca sebelum menyentuh Vercel.
>
> MCP **Higgsfield** dan **21st.dev** sudah terhubung meski `.mcp.json` hanya memuat `supabase`.
> Jangan memakai `cat .mcp.json` sebagai penentu, periksa daftar tool yang tersedia.

---

## Bisnisnya bukan kedai kopi

Ini **industri kopi terintegrasi vertikal** di Palembang, Sumatera Selatan:

```
kebun Semendo  →  roastery Sako  →  produk kemasan  →  outlet  →  armada keliling
  (sourcing)      (produksi)        (retail)          (gerai)    (distribusi)
```

Kata "Industry" pada namanya harfiah. Tiga dari delapan aset brand adalah **barang kemasan**,
bukan minuman. Ini alasan struktur informasinya memisahkan `/menu` (yang dipesan di gerai) dari
`/roastery` (yang dibeli dan dibawa pulang), pemisahan itu rekomendasi IA yang paling substantif,
dan sisanya mengikuti dari situ.

Jangan pernah membuat situs ini terlihat seperti template kedai kopi. Itu kegagalan utama yang
dihindari seluruh fase desain.

---

## Struktur

```
apps/
  web/    Next.js 16 · situs publik + panel admin   :3000
  api/    Express 5  · REST API                     :4000
packages/ (belum ada, dibuat di M2)
docs/design/  dokumentasi fase 1–7, sumber kebenaran desain
```

**Panel admin ada di dalam `apps/web`, bukan app terpisah.** Sudah dibangun, sebagai route group:

```
app/(site)/[locale]/   publik, layout akar dengan <html lang={locale}>
app/(admin)/           panel, layout akar dengan <html lang="id">, tanpa prefiks locale
app/globals.css        gaya situs publik
app/admin.css          gaya dasar panel, diimpor (admin)/layout.tsx; CSS per komponen panel diimpor komponennya
```

**DUA LAYOUT AKAR, dan keduanya wajib berada di route group tingkat atas.** Itu aturan Next, bukan
selera: panel tanpa prefiks locale butuh `lang` tetap, situs publik butuh `lang` yang mengikuti
locale, dan satu layout akar tidak bisa melayani keduanya. Karena itu `[locale]` ada DI DALAM
`(site)`, bukan di akar `app/`. Group tidak muncul di URL, jadi `/id` tetap `/id`.

**`admin.css` terpisah karena alasan performa, jangan digabung ke `globals.css`.** Terukur: gaya
panel 4.031 byte setelah gzip, dan pemisahan ini membuat nol byte di antaranya diunduh pengunjung
halaman publik. Sejak F-10 gaya komponen panel yang besar ada di berkas sendiri yang diimpor komponennya
(`shared/components/list-board.css`, `save-bar.css`, `modules/content/components/content-editor.css`,
`modules/outlet/components/outlet-form.css`). Tujuannya tetap: nol aturan `.adm-` di CSS halaman publik (K28),
jadi berkas itu tidak boleh diimpor dari modul situs. Rute admin: `/login`, `/dashboard`, `/category`, `/menu`, `/keliling`,
`/ecommerce`, `/outlet`, `/content`, `/timeline`, `/seo`, `/kontak`, `/profil`, `/pengguna`,
`/pesan`. Menambah satu berarti menambah satu entri di `shared/constants/routes.ts`, karena daftar
itulah yang dipakai middleware untuk tahu bahwa segmen tersebut bukan kode bahasa.

**Dua rute DIHAPUS pada 2026-09-04, jangan dihidupkan lagi tanpa alasan baru.** `/product`, kartu
katalog baca-saja, hilang karena tiap tabel kini punya halamannya sendiri. `/media`, pustaka
gambar, hilang karena ia berdiri sendiri tanpa pernah dipakai satu form pun: nol baris di tabelnya
dan nol foreign key yang menunjuk kepadanya. Gambar sekarang diunggah langsung di form yang
membutuhkannya lewat `shared/components/MediaUploadField.tsx`. Modul API `media` TETAP ADA dan
justru dipakai komponen itu.

**Sidebar punya satu grup dropdown, dan hanya satu.** `Navigasi menu` (kategori, menu utama, menu
keliling) bisa dibuka-tutup dan keadaannya disimpan di localStorage lewat `useSyncExternalStore`,
bukan useState di dalam effect. Grup yang memuat halaman aktif selalu dipaksa terbuka. Grup lain
tetap judul biasa.

`apps/web` memakai **struktur default Next.js: App Router, tanpa folder `src/`.** Route ada di
`apps/web/app/`, dan alias `@/*` menunjuk ke akar app (`./*`), bukan `./src/*`. Jangan
memperkenalkan `src/` atau `pages/`.

### Perintah

```bash
npm run dev          # web + api bersamaan lewat turbo
npm run build        # keduanya; run kedua harus FULL TURBO (cache)
npm run lint
npm run typecheck
npm i <pkg> -w apps/web      # tambah dependency ke satu workspace
```

npm workspaces + Turborepo. Semua dependency dipasang sekali dari root; `node_modules` hanya ada
di root. Node 24 (`.nvmrc`).

> **Dependency hantu.** npm workspaces melakukan hoisting longgar, jadi `import` dari paket yang
> tidak dideklarasikan bisa lolos di lokal lalu gagal di CI. Selalu deklarasikan apa yang dipakai
> di `package.json` workspace-nya sendiri.


### Komponen vendor berada di luar gerbang tipe

`components/lightswind` dan `components/reactbits` dikeluarkan dari `exclude` pada
`apps/web/tsconfig.json`. Alasannya, saat dipasang keduanya membawa **100 galat TypeScript** yang
membuat `next build` gagal total, dan tidak satu pun berasal dari kode kita.

Konsekuensi yang harus diingat: galat itu akan muncul kembali begitu sebuah komponen benar benar
diimpor, karena TypeScript tetap memeriksa berkas yang tersentuh rantai impor. Perbaiki per
komponen saat komponen itu diadopsi, jangan sekaligus. Ini berpasangan wajar dengan aturan
menghapus komponen yang tidak terpakai di akhir proyek: yang tidak pernah diimpor tidak pernah
perlu diperbaiki.

Jangan mengganti ini dengan `typescript.ignoreBuildErrors`. Opsi itu mematikan pemeriksaan untuk
seluruh proyek, termasuk kode kita sendiri.

---

## Desain terpilih

**Sejak revamp (tahap 5, 2026-11-27) arah terpilih adalah A "Lantai sangrai"**, palet tetap
**Cap Jangkar 999** (`crest`) dengan strategi `neutral`: tinta netral hangat `#1F1A18` untuk teks,
maroon hanya di lambang dan teks di atas emas, Archivo lebar untuk display. Sumber kebenarannya
`docs/design/direction.md`, `tokens.json`, dan `docs/tahap-6-perbaikan.md` (ruang kosong cahaya dan
bayangan, kamera saja tanpa uraian mesin, pemutar babak berkecepatan tetap). Konsep 06 Arus di
bawah ini adalah SEJARAH; komponennya dicabut dari beranda di F-01.

### Beranda arah A (F-01, branch `revamp-situs`)

- `app/(site)/[locale]/page.tsx` menyusun tujuh seksi (revisi owner 2026-12-01): pembuka cangkir kaca
  2.5D (`modules/home/opening/`, `docs/design/pembuka-cangkir.md`), lalu produk, roda asal biji
  (`OriginWheel`), menu outlet, Coffee Industry (peta jalur H2), Tentang, Kontak
  (`modules/home/sections/`, satu berkas CSS per seksi). Proses sangrai panjang PINDAH ke halaman
  Tentang (F-05) beserta medannya (`company.process.*`, migrasi `20261203_0400`).
- **Model 3D mesin (GLB) tidak tampil di beranda.** three.js di beranda dipakai dua tempat: biji dan
  cairan pembuka cangkir, dan mesin 2.5D di stasiun peta jalur (`hub-machine/`, still Cycles plus
  peta kedalaman, kamera mengikuti mouse; keputusan Ferdi 2026-12-02, gate-log). Poster
  `/kopi/roaster-hub.webp` tampil lebih dulu dan menjadi mode statis. Model 3D-nya tampil di proses
  halaman Tentang (F-05). Login memakai meja sampel L1 tanpa mesin dan tanpa WebGL.
- **Judul hero `home.hero.strong` boleh berisi baris baru** ("Jangkar" lalu "Coffee Industry",
  medan `longtext`); `HeroCopy` memecahnya, satu topeng per baris.
- **Roda asal membaca `products.robusta` dan `products.arabika`**, daftar yang sama dengan sel asal
  bento Produk. Jangan menambah daftar kedua. Gerak dikurangi menampilkan daftar dua kolom diam. Tanpa tombol jeda: penyimpangan WCAG 2.2.2 disetujui Ferdi 2026-12-02.
- Loop latar (titik berjalan hub, bayang daun Kontak) memakai `shared/hooks/useAmbient.ts`:
  berhenti di luar layar dan di tab tersembunyi. Loop baru wajib memakainya, `check-layout` memeriksanya.
- Aset revisi (biji, daun, kertas, uap, tumpuk) ada di `public/kopi/`, tercatat di
  `docs/design/asset-manifest.md`.
- Header, menu ponsel, pengalih bahasa, dan footer arah A ada di `modules/navigation/`, dengan CSS
  dasar situs (token `--aa-*`, `--z-*`, `.aa-btn`, `.aa-link`, kerangka seksi) di
  `modules/navigation/site-shell.css`. `<body class="aa">` membawa tokennya. Awalan `aa-` berarti
  arah A, dibawa dari slice supaya kode lipatan tidak perlu diganti nama.
- Alamat publik dua bahasa ada di `shared/constants/site-routes.ts` (`pathFor`, `pairOf`). Slug
  Indonesia dan Inggris sengaja berbeda (`/id/produk`, `/en/products`).
- Teks beranda dari seksi isi `home` (migrasi `20261201_0100_home_content.sql`, kunci bersarang
  `home.hero.lede`), cadangannya kamus `home`. Seksi lama `hero` dan `chain` diarsipkan lalu dihapus
  pada hari rilis 2026-12-09 (Q-072; migrasi `20261209_0100`, arsip `docs/discovery/isi-lama.md`).
- Panggung mesin bersama ada di `modules/machine/` (dipakai proses Tentang di `modules/about/process/`
  dan `/arah/b`).
- **Halaman `/arah/*` hanya hidup di lokal** (P7, keputusan Ferdi 2026-12-09): di produksi `proxy.ts`
  menulis ulangnya ke halaman tidak ditemukan dengan status 404. Aset `public/arah/` (poster, GLB, draco,
  lantai) tetap dilayani karena matcher proxy melewati setiap jalur berekstensi; jangan mempersempit
  aturan itu tanpa memindahkan asetnya.
- **Mode statis pembuka**: gerak dikurangi, Save-Data, atau WebGL gagal menampilkan poster cangkir
  dan lapisan biji diam, tanpa kanvas dan tanpa three.js diminta (K13).
- **Jangan jalankan `next start` lama berdampingan dengan build baru di folder `.next` yang sama.**
  Server lama menulis ulang HTML ISR dengan kode lamanya (terjadi 2026-12-01: `/en` kembali ke
  beranda Arus).
- Sejak F-06 semua halaman di `SITE_ROUTES` ada, jadi `check-layout.mjs` dijalankan langsung untuk
  semua halaman situs. Pembungkus `check-layout-noprefetch.mjs` sudah dihapus.

### Halaman Produk (F-02, `/id/produk` dan `/en/products`)

- **Dua folder tipis, satu komponen.** `app/(site)/[locale]/produk/page.tsx` hanya melayani `id`,
  `products/page.tsx` hanya `en`, yang lain `notFound()`; keduanya merender
  `modules/products/ProductsPage.tsx`. Slug berbeda per bahasa adalah aturan `site-routes.ts`, jangan
  diganti rewrite di `proxy.ts`.
- **Katalog lewat `modules/products/lib/`**: `catalog.ts` murni dan teruji (`splitCatalog`, `groupBeans`,
  `priceLabel`, `storeButtons`, `pickFeatured`), `get-catalog.ts` mengambil dan jatuh ke cadangan
  (`ECOMMERCE_PRODUCTS` dan daftar asal kamus `home.products`) dengan peringatan `[produk]`.
  Kemasan = `isEcommerce`; biji = kategori `roastery-corner` yang bukan `isEcommerce`.
- **Kelompok biji dari AWALAN SLUG, bukan judul**: `robusta-`, `arabika-`, sisanya "Biji lain" plus
  `console.warn` ber-SKU saat build. Pola yang sama dengan `non-coffee` di menu keliling: slug dikunci,
  jadi mengganti judul tidak memindahkan kelompok. Bengkulu tersimpan sebagai `robusta-roasted-beans`.
- **Tiap produk ber-`id` slug** (tautan langsung, Q-062) dengan `scroll-margin-top` 96 px. Tombol toko
  aktif hanya untuk `https:` (R-082); harga kosong tidak pernah "Rp 0".
- **Halaman toko Shopee dan Tokopedia** tersimpan di `site_social_link` (platform `shopee`, `tokopedia`,
  migrasi `20261203_0200`) dan DIPISAH oleh `getSiteSettings` ke `stores`, supaya footer dan Kontak
  yang membaca `social` tidak menampilkannya sebagai sosial media.
- **Bahasa aktif di pengalih adalah `<span aria-current>`, bukan tautan**: di halaman selain beranda
  tautannya menuju tujuan yang sama dengan menu aktif (check-layout, ADR-0057).
- Komposisi: `docs/design/sections/produk.md`. Tangkapan: `node tools/web/capture-produk.mjs`.

### Halaman Menu (F-03 tab Outlet, F-04 tab Keliling)

- **Tab adalah dua halaman**: `app/(site)/[locale]/menu/page.tsx` (`/id/menu`, `/en/menu`) dan
  `menu/keliling/page.tsx`; slug sama di kedua bahasa, jadi satu folder untuk keduanya. Navigasi tab
  berupa tautan `aria-current`, bukan `role="tablist"`. Keduanya merender `modules/menu/MenuPage.tsx`.
- **Pengelompokan di `modules/menu/lib/menu.ts`, murni dan teruji** (`groupOutletMenu`,
  `groupKelilingMenu`, `splitRoasteryCorner`, `countMenuItems`, `shortPrice`). Loader
  `getOutletMenu` dan `getKelilingMenu` TETAP di `modules/home/lib/` karena beranda memakainya,
  lengkap dengan cadangan konstantanya.
- **Roastery Corner tidak tampil sebagai daftar di tab Outlet** (gate spec 2026-12-03): kategori slug
  `roastery-corner` dipisah dan menjadi satu jalan ke `/id/produk#biji`. `countMenuItems` tidak
  menghitungnya, jadi lede beranda dan tab Outlet sama-sama menulis 29, bukan 38.
- **Favorit hanya di tab Keliling** (poster armada); baris `MenuRow` dipakai kedua tab, jadi status
  habis (R-078) tampil di keduanya. Label Coffee dan Non-Coffee dari isi `menus.keliling.*Label`,
  dipilih menurut `id` kelompok.
- Teks dari seksi isi `menus` (migrasi `20261203_0300`, 32 medan; `outlet.notes` dan
  `keliling.logo` disalin dari suntingan owner di seksi lama). Seksi lama `menu` dan `keliling`
  diarsipkan lalu dihapus pada hari rilis 2026-12-09 (Q-077); `keliling.today` memuat klaim "Pelopor" yang
  tidak dibawa.
- Komposisi: `docs/design/sections/menu.md`. Tangkapan: `node tools/web/capture-menu.mjs`.
- **Panggung best seller** di kedua tab (`modules/menu/best/`, cetak biru `docs/design/panggung-best-seller.md`, revisi Ferdi
  2026-12-07): tiga gelas 2.5D (Kopi Susu, Gold Latte, Matcha) dipilih menurut SLUG dari katalog, tata letak templat Soda. Cipratan
  bagian dari gambar AI dan "mengalir" lewat peta aliran (`<minuman>-data.png`), bukan pita prosedural. Ketiga gelas disejajarkan
  ke satu bibir dan sumbu (`best_assets.py align --stretch`), jadi pergantian tidak meloncat; aset baru harus lewat langkah yang sama.
  Panggung selalu menuju pilihan TERAKHIR (`wanted`/`pump` di `BestStage.ts`), dibandingkan dengan tujuan, bukan `current`. Still
  dirender hanya untuk minuman yang pernah tampil dan saat panggung terlihat 35 %: still yang tiba belakangan merebut LCP dari kepala
  Keliling 1440 (4,5 s). Teks dari isi `menus.best.*` (migrasi `20261204_0100`). Pemeriksaan `node tools/web/capture-best.mjs`
  (`--shots`, `--gif`, `--stills`).

### Halaman Tentang (F-05, `/id/tentang` dan `/en/about`)

- **Dua folder tipis, satu komponen**, pola Produk: `tentang/page.tsx` hanya `id`, `about/page.tsx` hanya `en`;
  keduanya merender `modules/about/AboutPage.tsx`. Seksi: kepala, prinsip owner (`#prinsip`), proses sangrai
  (`#proses`), perjalanan (`#perjalanan`), rantai enam mata (`#rantai`), penutup. Cetak biru
  `docs/design/sections/tentang.md`; tangkapan `node tools/web/capture-tentang.mjs`.
- **Teks dari seksi isi `company`** (migrasi `20261203_0400`, 59 medan): 18 medan `process.*` DIPINDAH dari
  `home` (bukan disalin), `craft.*` disalin dari teks owner di seksi lama `about`. Kunci `about` sendiri milik
  seksi lama yang dihapus pada hari rilis 2026-12-09 (Q-080). Kamus `company` cadangannya.
- **Tonggak dari `/timeline` lewat `modules/about/lib/get-journey.ts`**, diurut `orderJourney` mode `year`;
  `yearEnd` null berarti SATU tahun, bukan "sampai kini". Cadangan saat API mati adalah salinan tiga tonggak owner
  (`modules/about/constants/journey-fallback.ts`), dengan peringatan `[tentang]`. Lima tonggak karangan lama dan
  `AboutSection`/`AboutTimeline` sudah dihapus.
- **Proses sangrai di tengah halaman** (`modules/about/process/AboutProcess.tsx`): empat babak berkecepatan tetap
  (uraian dengan corong, drum, bak dengan siklon, utuh). Pemutar hanya aktif saat seksi menempel; gerakan menuju seksi
  ditangkap sebelum menyeberang, ke babak pertama atau terakhir, lepas di kedua ujung, lompatan yang mendarat di luar
  seksi tidak ditangkap. Tautan "Lewati proses sangrai" sebelum seksi.
- **Pemutar tidak pernah berbalik arah** (revisi gate 1, T14): gerakan menuju seksi ditangkap di zona dekat 0,6 layar
  SEBELUM menyeberang; sejajar dihitung dari posisi (toleransi 0,05 layar), bukan dari indeks yang diingat; gerakan baru
  = arah berbalik, delta membesar 1,5 kali, jeda di atas 300 ms, atau jeda di atas 120 ms dengan delta tidak mengecil,
  diukur dengan `e.timeStamp` (ekor inersia ditelan, juga bila event-nya tertahan bingkai berat); perubahan tinggi halaman hanya
  menghitung ulang tanda, lompat ke babak hanya saat lebar berubah; roda pelan dijumlahkan per gerakan (babak mulai di
  6 px); momentum sentuh dihentikan dengan `overflow: hidden` di akar selama babak berputar sesudah sentuhan, hanya bila
  bilah gulir melayang, dan pemutar hanya melepas kunci yang ia pasang sendiri (kunci menu ponsel tidak tersentuh). Cap waktu rAF bisa lebih awal dari `t0`: `t` dijepit ke 0, kalau tidak
  bingkai pertama mundur; gulir sentuh asli yang tiba terlambat dan sudah lebih maju dari kurva memindah kurvanya,
  jadi halaman tidak ditarik ke belakang jari. Buktinya `node tools/web/capture-tentang.mjs --trace` (nol pembalikan, satu babak per gerakan,
  lepas di gerakan pertama); jalankan ulang setiap kali pemutar disentuh. Tempo 1,25 s desktop, 1,05 s ponsel.
- **Lantai studio** (T16, varian A pilihan Ferdi): mangkuk cyclorama di `stage/studio-floor.ts`, warna dihitung shader
  dalam sRGB apa adanya (jangan lewat `THREE.Color`, ia mengubah hex ke linear dan lantai jadi cokelat gelap), memudar
  ke alfa 0 di keempat tepi layar. Bayangan dan AO dipanggang `tools/blender/roaster_floor.py` ke
  `/arah/lantai-bayangan.webp`; konstanta `BAKE` harus sama dengan keluaran `FLOOR {...}` skrip itu. Lampu kunci web
  58 derajat searah matahari panggang; menggeser salah satunya berarti memanggang ulang. Tanpa ContactShadows dan tanpa
  peta bayangan waktu nyata. Bidikan diukur dengan `capture-tentang.mjs --shots` (kotak mesin dari piksel gelap).
- **GLB dimuat malas**: pengamat dipasang sesudah gulir pertama (di 1440 seksi ini kurang dari satu layar di bawah
  kepala), lalu `IntersectionObserver` satu layar. Poster `/arah/tentang-proses*.webp` rapat 2x dari
  `capture-poster.mjs --set tentang` (DPR 1,5 dan 1,75; ukurannya di `POSTERS` harus ikut). Mode statis seperti beranda: gerak dikurangi, Save-Data, tanpa WebGL.
- **GLB mesin membawa AO verteks** (`COLOR_0`, T12): hanya bagian non-logam selebar 150 mm ke atas. Logam sengaja
  tanpa AO: warna dasar logam adalah warna pantulannya, jadi AO di sana meredupkan seluruh stainless.
- **Lambang Cap Jangkar 999** di seksi prinsip: `/brand/cap-jangkar-999.webp`, dipotong dari `logo-3.PNG`.

### Halaman Kontak (F-06 dan F-09, `/id/kontak` dan `/en/contact`)

- **Dua folder tipis, satu komponen**, pola Produk: `kontak/page.tsx` hanya `id`, `contact/page.tsx` hanya `en`;
  keduanya merender `modules/contact/ContactPage.tsx`. Seksi: kepala dengan plakat nomor, kunjungi HQ (`#lokasi`),
  tanya jawab (`#tanya`), kirim pesan (`#pesan`), kanal lain (`#kanal`). Tanya jawab SEBELUM form (judulnya
  "Sebelum bertanya"). Cetak biru `docs/design/sections/kontak.md`; pemeriksaan dan tangkapan
  `node tools/web/capture-kontak.mjs --shots` (build produksi di 3301; respons form ditiru, tidak menulis ke kotak
  masuk produksi).
- **Teks dari seksi isi `contacts`** (migrasi `20261203_0500`, 56 medan): 21 medan `form.*` DIPINDAH dari seksi lama
  `contact`, `visit.directions/mapLabel/mapPending` disalin dari seksi lama `outlet`. Seksi lama `contact` (4 medan)
  dan `outlet` (6 medan) dihapus pada hari rilis 2026-12-09 (Q-082), begitu pula kamus lamanya. Kamus `contacts`
  cadangannya; `contacts.form.website` hanya di kamus (label honeypot).
- **Fungsi murni di `modules/contact/lib/contact-page.ts`** (teruji): `headActions` (WhatsApp lewat `wholesaleHref`,
  jatuh ke telepon, lalu tanpa aksi), `faqItems` (jawaban alamat dan jam DIRANGKAI dari data outlet, bukan teks kedua;
  F-08 memakainya untuk `FAQPage`), `safeSocial` (hanya `https:`), `directionsHref` (R-083).
- **Jam buka tampil apa adanya dari `/outlet`** (Q-081): id 08.00 dan en 07.00 berbeda; owner membetulkan sebelum rilis.
- **Peta**: `OutletMap` (Leaflet polos, `keyboard: false`, `role="region"`, `detectRetina`) dipasang `LazyMap`:
  observer dipasang sesudah `load` dan waktu senggang, layar penuh sebelum gulir pertama, satu layar sesudahnya. Kotak
  `.ct-map` bertinggi tetap dengan `isolation: isolate`, jadi z-index Leaflet terkurung dan header tetap di atasnya.
  `check-layout` di DPR 1 mencatat ubin 1x; di DPR 2 ubin 2x (diukur `capture-kontak.mjs`).
- **Form** (`modules/contact/components/ContactForm.tsx`): kode 422 dari server dipetakan ke kamus dan ditaruh di
  medannya, pesan server tidak pernah tampil mentah, isian tidak hilang saat gagal. Honeypot `website`: API menjawab
  201 yang sama tanpa menyimpan, diperiksa sebelum validasi (`contact.routes.test.ts`).
- **Bayang daun plakat hanya di desktop**: di ponsel gambar itu menjadi elemen LCP (2,4 s di 360).

### Dua bahasa, SEO, dan data terstruktur (F-07, F-08)

- **Kepala dokumen lewat `shared/seo/page-metadata.ts` (`pageMetadata`), SETIAP halaman termasuk beranda** (`page.tsx`).
  Layout situs hanya memasang dasar (`metadataBase`, templat judul, kata kunci, ikon, `noindex` saat indeks mati). Alasannya
  aturan gabung Next: `openGraph` halaman menimpa milik layout seutuhnya. Halaman baru wajib memanggil `pageMetadata`.
- **Satu host kanonik dari `siteOrigin`**: `site_url` di `/seo`, lalu `NEXT_PUBLIC_SITE_URL`, lalu localhost. Host Q-085
  `https://www.kopijangkar.com`. Gambar berbagi cadangan `public/og/jangkar.jpg` (berkas konvensi di `app/` tidak terpasang
  karena tidak ada layout akar di sana).
- **Data terstruktur**: pembangun murni di `shared/seo/structured-data.ts`, dirender `JsonLd` (server, escape `<`, `>`, `&`,
  U+2028, U+2029). `Organization` dan `WebSite` di layout; `CafeOrCoffeeShop` di beranda dan Kontak (tanpa `geo` selama
  koordinat perkiraan, tanpa jam buka); `Menu` per tab dengan nama kelompok sama dengan papan; `Product` HANYA yang berharga;
  `FAQPage` dari `faqItems` yang sama dengan halaman. Tidak ada klaim, rating, atau rentang harga (R-085).
- **`robots.txt` dan `sitemap.xml`** dari `SITE_ROUTES` (`shared/seo/crawl.ts`): 12 URL berpasangan dengan `x-default`, tanpa
  `lastmod`. Panel dan `/arah` TIDAK ditolak di robots: keduanya `noindex`, dan menolaknya membuat `noindex` tak terbaca.
- **Halaman tidak ditemukan dilayani `proxy.ts`, bukan `notFound()`.** Alamat berprefiks locale yang bukan halaman situs
  (`isSitePath`) ditulis ulang ke `/{locale}/tidak-ditemukan` dengan status 404. `notFound()` di rute tangkap-semua terbukti
  gagal di susunan dua layout akar ini: galatnya lolos dari batas saat render HTML dan Next mengirim `<html id="__next_error__">`
  tanpa `lang`, header, dan footer. **Akibatnya halaman baru di `[locale]` 404 sampai ditambahkan ke `SITE_ROUTES`.**
- **Negosiasi bahasa** `i18n/negotiate.ts` (murni, teruji): `q=0` dan `q` tak sah dibuang.
- Pemeriksaan: `node tools/web/check-seo.mjs` (kepala, graf, robots, peta situs, 404, negosiasi) terhadap build produksi.

### Konsep 06 Arus (sejarah)

Prototipe sumber: `prototypes/06-arus.html`, **di luar git repo ini** (repositori sendiri, lihat
di bawah). Homepage berupa satu halaman anchor-scroll dengan sembilan seksi; produksi memecahnya
jadi tujuh rute.

Arus adalah konsep **motion-first**: aurora, dock nav mengambang, split-text reveal, spotlight
bento, tilt card, magnet button, click spark. Semuanya dibangun dari `./reactbits` dan
`./lightswind` yang ditambahkan pemilik proyek.

### Palet crest: token ada di `apps/web/app/globals.css`

Nilai diambil dari piksel `jangkar-coffee-reference/logo-3.PNG`.
**Token ini adalah peran, bukan warna harfiah**, di palet terang ini `--ink-900` justru warna
paling terang, dan `--red` berisi **gold**, bukan merah.

| Token | Nilai | Peran |
|---|---|---|
| `--ink-900` | `#FBFAF8` | ground halaman |
| `--ink-800` | `#FCFAF9` | permukaan / kartu |
| `--ink-500` | `#CFBDB8` | hairline |
| `--ink-300` | `#7A4E44` | teks sekunder |
| `--ink-200` | `#5A2E24` | teks muted |
| `--paper` | `#320505` | teks utama (maroon crest) |
| `--red` | `#B08A16` | **aksen**, fill, rule, band |
| `--red-lift` | `#8A6C10` | aksen teks kecil |
| `--red-deep` | `#E8C244` | fill hover (lebih terang) |
| `--on-red` | `#320505` | fg di atas panel aksen |
| `--signal` | `#6B2218` | merah harfiah, punctuation & focus ring |

Dua hal yang dipaksa oleh warna aslinya, jangan "diperbaiki":

- **Gold crest asli `#F9DA72` hanya 1.4:1 di atas putih**, mustahil untuk fill atau teks. Karena
  itu gold antik `#B08A16` memegang fill/UI (3.10:1), dan gold cerah `#E8C244` jadi `--red-deep`.
- **Putih di atas gold hanya 3.3:1.** Fg di panel aksen adalah maroon `--on-red`, bukan putih.
  Jangan tulis `color: white` di atas `--red`.

---

## Aturan yang tidak boleh dilanggar

### Tipografi

- **Tidak ada font serif.** Inter (sans) + Geist Mono. Konsep Arus aslinya memakai JetBrains Mono,
  tapi font itu punya serif kecil pada beberapa glif, sudah diganti Geist Mono.
- **Ketebalan selalu dinyatakan eksplisit.** Jangan mengandalkan default browser atau default
  komponen. Display Arus = 800 dengan tracking negatif rapat; body = 400.

### Performa: ini menentukan, bukan preferensi

- **Tolak background WebGL dari reactbits.** Sebagian komponennya render lewat OGL/Three.js:
  bundle berat dan beban GPU terus-menerus. Trafik Indonesia didominasi Android kelas menengah,
  artinya baterai terkuras, thermal throttling, dan LCP lambat. Aurora di prototipe sengaja
  **CSS murni**. Pertahankan. Ini risiko nomor satu konsep Arus dan sudah dicatat sejak awal.
- Target: **LCP < 2.5s di 4G, CLS < 0.1, INP < 200ms.** Uji di lebar **360px**.
- Font di-self-host lewat `next/font`, bukan CDN Google. Sudah terpasang.
- Static generation untuk semua halaman konten; **ISR untuk jadwal Keliling.**

### Aksesibilitas

- Body ≥ **4.5:1**, teks besar & UI ≥ **3:1**.
- `prefers-reduced-motion: reduce` **wajib** mendegradasi ke halaman statis bersih. Prototipe
  sudah melakukannya sepenuhnya; ini biasanya hal pertama yang hilang di produksi, jangan.
- **Warna tidak pernah jadi satu-satunya pembawa makna.** Item habis dicoret **dan** dilabeli,
  bukan sekadar diredupkan.
- Focus selalu terlihat: `2px solid var(--signal)`. Jangan `outline: none`.
- Target sentuh ≥ 44px; tombol utama 52px di mobile.

### Penyimpangan sistem yang disengaja

Arus melanggar dua aturan `docs/design/design-system.md`: `radius: 0` (§5) dan budget motion
"dua benda bergerak per layar" (§6). Keduanya **sengaja**, tapi sudah dicatat bahwa sistemnya
harus **diamandemen formal**, bukan diabaikan diam-diam. Kalau menyentuh dokumen itu, perbarui
§5 dan §6 sekalian.

---

## Celah yang sudah diketahui

- **Navigasi mobile belum ada.** Dock nav prototipe memakai
  `@media(max-width:1000px){.dock nav{display:none}}` tanpa pengganti hamburger. Harus dirancang,
  bukan diport apa adanya. Ini mayoritas trafik.
- **Efek pointer tidak terlihat di layar sentuh.** Spotlight, tilt, dan magnet tidak melakukan
  apa pun tanpa mouse. Tidak boleh ada informasi yang hanya disampaikan lewat efek itu.
- **Prototipe tidak punya blok jadwal Keliling** meski IA mewajibkannya. Itu penambahan, bukan port.

---

## Aturan komponen

`./reactbits` dan `./lightswind` ditambahkan **pemilik proyek** ke dalam `apps/web`. Bangun UI
dari komponen-komponen itu.

> **Setelah semuanya selesai, hapus komponen yang tidak terpakai.** Diminta eksplisit.

---

## Backend dan panel admin

Express sudah ditata per modul sesuai spec: `src/modules/<nama>/{routes,controller,service,repository,schema,contract}.ts`
plus `src/shared/{contracts,middleware,db,utils,constants}`. Modul yang ada: `auth`, `user`,
`product`, `category`, `outlet`, `content`, `media`, `settings`, `timeline`, `track`, `stats`,
`contact`, `health`.

**Aturan lapisan ditegakkan, jangan dilanggar diam-diam:** hanya repository yang mengimpor klien
Supabase, dan service tidak pernah melihat objek `Request` Express. Itulah yang membuat aturan
bisnis bisa diuji tanpa menyalakan server.

Tiga hal yang mudah dirusak tanpa sadar:

- **`requireAuth` memeriksa cookie SEBELUM ketersediaan basis data.** Urutan ini disengaja.
  Permintaan tanpa sesi memang tidak terautentikasi apa pun keadaan server, dan pemanggil anonim
  tidak perlu tahu apakah server sudah punya kredensial atau belum.
- **`loginLimiter` memakai `ipKeyGenerator`, bukan `req.ip` mentah.** Satu pelanggan IPv6 memegang
  seluruh blok /64, jadi kunci berdasarkan alamat utuh bisa diputar miliaran kali dan batas per IP
  jadi tidak berarti.
- **`requireCsrf` dipasang SEBELUM multer pada unggahan media.** Token ada di header, jadi bisa
  diperiksa tanpa menyentuh badan permintaan. Kalau dibalik, permintaan tanpa token tetap membuat
  5 MB berkas dibaca ke memori lebih dulu baru ditolak.

Panelnya memakai TanStack Query terhadap Express, sonner untuk toast (posisi **kanan atas**, diubah dari kiri atas atas permintaan pemilik pada 2026-09-04), dan
recharts untuk grafik. Sistem dan pola panel (F-10, arah "Meja pagi") ada di `docs/design/panel.md`. Komponen
bersama ada di `shared/components/`: `ListBoard` (daftar berkelompok untuk semua halaman daftar, plus
`SegmentedFilter`, `SoldOutSwitch`, `RowActions`, `AddButton`, `RowTitle`), `SaveBar` (bilah simpan form halaman,
lengket hanya saat ada perubahan, plus `useUnsavedGuard` dan `useDiscardConfirm`), `States` (`EmptyState`,
`SearchEmptyState`, `ErrorState`, `NoAccessState`: galat tidak pernah tampil sebagai kosong), `Field`, `FormDrawer`
(kanan, panah kiri di kiri atas, berhenti di batas sidebar), `DetailDrawer` (bawah, 85 persen),
`ConfirmDialog` (form sampai 3 medan), `FormDialog` (modal lebih dari 3 medan), `DropzoneField`,
`MediaUploadField`, `PasswordField`, `LocaleTabs` (jumlah galat per bahasa di tab). `DataTable`, `CatalogTable`,
`StatCard`, dan `ChartCard` DIHAPUS di F-10 T27 (nol pemakai). Aturan bentuk input dari pemilik proyek ditegakkan
komponen-komponen itu, bukan diingat manusia tiap halaman.

**Polish panel putaran 1 (2026-12-08, `docs/design/panel.md` bagian 10).** Radius panel SEDANG dan HANYA di panel:
`--a-radius` 14 px, `--a-radius-sm` 10 px, `--a-radius-pill`, `--a-radius-xs` 4 px; jangan menulis radius angka mentah
di CSS panel, dan jangan bawa radius ini ke situs publik (tetap arah A). `AdminShell width="wide"` (1180, bawaan) atau
`"form"` (760): kepala dan badan satu bingkai di tengah, halaman form baru memakai `form`. Keadaan kosong dan galat
memakai `StateIllustration` (port workbench, CSS `adm-ill-`) lewat `EmptyState illustration` atau
`ListBoard empty.illustration`, bukan tumpuk biji. Penanda terpilih yang bergeser (pil sidebar, jempol segmen) hanya
tampil selama berpindah; saat diam elemen terpilih membawa penandanya sendiri, karena `check-layout` mengukur elemen itu.
Pil hitungan sidebar dan dashboard berbagi `modules/admin/hooks/useOverview.ts`. Audit perataan sel:
`node tools/web/capture-panel.mjs --interact tools/web/panel-align.mjs --no-shots`.

**Galat 422 dari API dipetakan lewat `shared/lib/form-errors.ts`** (`fieldErrors` ke medannya, `errorSentence`
untuk kalimat ringkas, `localeOfField` dan `countByLocale` untuk tab bahasa). Pesan server tidak pernah tampil
mentah. Form baru memakainya, bukan memetakan sendiri.

**Staff menerima halaman yang sama dengan aksi tulis TIDAK dirender**, bukan tombol yang lalu dijawab 403. Form
yang hanya boleh dilihat staff (Outlet) dibungkus `fieldset disabled` tanpa bilah simpan; medannya bertepi
putus-putus dan berlatar redup supaya tampak terkunci.

**Tangkapan panel: `node tools/web/capture-panel.mjs`** (web dan API berjalan; bawaan build produksi :3301). API
lokal menulis ke basis data PRODUKSI, jadi alat ini memblokir setiap tulis yang tidak ditiru dan melaporkannya
sebagai `writesBlocked`; laporan harus nol tulis diblokir yang tidak disengaja. Opsi: `--only`, `--widths`,
`--tag`, `--no-shots`, `--state <berkas>` (simpan sesi untuk `check-layout --storage`; berkas itu berisi cookie,
simpan di scratchpad dan hapus di akhir sesi), `--storage <berkas>` (pakai sesi, lewati login), `--role staff`
(tiru peran staff dari `permissions.ts`, karena tidak ada akun staff sungguhan, Q-083; bawaan owner),
`--mock error,empty,soldout-ok,soldout-reject,me-500,me-401`, `--mock-file <js>` (rute tiruan tambahan),
`--interact <js>` (langkah sebelum tangkapan). `check-layout` panel: tambahkan `--storage <berkas>` (penyesuaian
proyek di salinan `.workbench`). API lokal untuk tangkapan panjang: `npx tsx src/server.ts` dari `apps/api`,
karena `tsx watch` pernah mati diam-diam.

**Grafik dashboard hanya memakai data yang benar-benar ada.** Tidak ada pendapatan dan tidak ada
konversi: sistem ini tidak mencatat satu pun transaksi, jadi grafik penjualan hanya akan jadi angka
karangan. Jangan menambahkannya.

**Kunjungan situs SEKARANG ADA**, menggantikan grafik pesan kontak masuk. Angkanya nyata dan
dicatat `apps/web/proxy.ts` (dulu `middleware.ts`, diganti nama oleh Next 16), bukan diperkirakan. Dua batasnya harus tetap tertulis di
keterangan kartunya: ia menghitung MUAT HALAMAN bukan manusia, dan kunjungan tanpa negara adalah
keadaan normal, bukan galat. Lihat bagian Pencatat kunjungan di bawah.

### Keliling: menu saja, tidak ada armada dan tidak ada lokasi

Seksi Keliling di situs **hanya menampilkan menu armada**, logo sub-brand, dan satu baris "jadwal
titik henti menyusul". Tidak ada jumlah armada, tidak ada titik singgah, tidak ada jadwal.

Panel sempat punya halaman yang mengurus unit armada dan jadwal, dan itu salah: ia mengelola data
yang tidak pernah dilihat satu pengunjung pun. Tabel `keliling_unit` dan `keliling_schedule`
beserta modul API-nya **sudah dihapus** lewat migrasi `20260903_0110_drop_keliling.sql`. Jangan
menghidupkannya kembali tanpa lebih dulu menambahkan blok jadwal ke situsnya.

Isi menu Keliling hidup di `product_channel` dengan channel `keliling`, dikelola halaman
`/keliling` di panel, dan dibaca situs lewat `modules/home/lib/keliling-menu.ts`.

**Pengelompokan dua kategori adalah ATURAN TAMPILAN, bukan skema.** Poster aslinya membagi menu
jadi Coffee dan Non-Coffee, sedangkan tiap produk hanya punya satu kategori yang mengikuti menu
outlet: "Kopi Susu Jangkar" ada di Signature Series di sana. Satu kolom tidak bisa melayani dua
menu yang mengelompokkan berbeda, jadi aturannya sederhana: berkategori `non-coffee` masuk
Non-Coffee, sisanya Coffee. Terukur, hasilnya sama persis dengan poster aslinya, enam kopi dan
empat non-kopi.

### Slug dibuat otomatis, lalu DIKUNCI

Form panel tidak punya medan slug lagi. Server membuatnya dari judul Indonesia saat item dibuat
(`apps/api/src/shared/utils/slug.ts`), dan pada UPDATE slug yang dikirim justru DIBUANG.

Alasannya bukan kerapian. `category.slug === "non-coffee"` adalah aturan yang memisahkan kelompok
Coffee dan Non-Coffee di menu keliling, lihat `modules/home/lib/keliling-menu.ts`. Kalau slug ikut
berubah saat nama kategori disunting, mengganti "Non-Coffee" jadi "Tanpa Kopi" akan memindahkan
empat item ke kelompok yang salah TANPA satu pun pesan galat. Kegagalan diam adalah kegagalan
terburuk.

Berlaku untuk produk dan kategori. **Slug outlet tetap manual**, tidak diminta dan isinya satu
baris HQ.

### Pencatat kunjungan ada di middleware situs, bukan di API

`x-vercel-ip-country` hanya BENAR pada permintaan yang langsung dari peramban ke proyek web. API
dipanggil lewat proksi rewrite, jadi kalau API yang membacanya, yang terbaca adalah negara
datacenter Vercel. Karena itu `apps/web/proxy.ts` yang membacanya lalu meneruskannya ke
`POST /track/visit` dengan header rahasia `TRACK_SECRET`, yang harus diisi SAMA PERSIS di kedua
proyek.

Tiga hal yang mudah dirusak:

- **Dicatat hanya pada segmen yang sudah berprefiks locale.** Pengunjung yang membuka `/` melewati
  middleware DUA KALI, sekali untuk dialihkan dan sekali untuk halamannya. Mencatat di kedua
  tempat melipatgandakan angkanya.
- **Tanpa `TRACK_SECRET`, endpointnya MATI, bukan terbuka.** Gagal tertutup, bukan gagal terbuka.
- **IP mentah tidak pernah disimpan.** Ia bahan `visitor_hash` bersama user agent, garam, dan
  TANGGAL, lalu dibuang. Tanggal ikut masuk hash supaya jejak seseorang tidak bisa dirangkai antar
  hari. Pola yang sama dengan `contact_message.ip_hash`.

Agregasinya di Postgres (`visits_by_day`, `visits_by_country`), BUKAN di Node, karena satu baris
per muat halaman akan berubah dari lambat menjadi kehabisan memori kalau ditarik semua ke memori.

### Ikon merek TIDAK ADA di lucide v1

Diperiksa langsung terhadap 4.096 berkas ikon yang terpasang: lucide versi 1 sudah mencabut seluruh
ikon merek. Tidak ada Instagram, Facebook, YouTube, maupun LinkedIn. Jadi ikon sosial media memakai
path simple-icons berlisensi CC0 di `components/ui/social-icons.tsx`, pola yang sudah dipakai glif
Shopee. Jangan menghabiskan waktu mencarinya di lucide.

Setiap ikon WAJIB berpasangan dengan nama platform yang terbaca pembaca layar. Glifnya sendiri
`aria-hidden`, jadi namanya dibawa `aria-label` pada tautannya.

### Situs membaca outlet dari basis data, bukan konstanta lagi

Halaman `/outlet` di panel dulu menyunting tabel yang TIDAK PERNAH dibaca situs: `OutletSection`
membaca konstanta `HQ`. Itu persis kegagalan yang sudah diperbaiki untuk Keliling, panel yang
mengelola data tak terlihat. Sejak 2026-09-04 situs membacanya lewat `modules/home/lib/outlet.ts`.

Konstanta `HQ` di `menu-data.ts` MASIH ADA dan masih dipakai, tapi hanya sebagai CADANGAN di dalam
`lib/outlet.ts` dan `lib/site-settings.ts` bila API mati saat build. Jangan menghapusnya.

### Situs membaca isinya dari basis data, bukan dari kode

Sejak 2026-09-04 hampir seluruh isi situs datang dari basis data. Sebelum itu ada tiga lubang yang
bentuknya sama: panel menyunting sesuatu yang tidak pernah dilihat pengunjung.

**Yang terbesar: editor `/content` sama sekali tidak tersambung.** Endpoint `GET /content/public`
sudah ada dan berfungsi sejak awal, tapi NOL pemanggil di `apps/web`. Seluruh teks situs datang
dari `i18n/dictionaries/`, jadi menyunting 86 medan di panel tidak berpengaruh apa pun dan tidak
ada satu pesan galat pun yang memberi tahu. Yang menyambungkannya adalah
`apps/web/i18n/site-dictionary.ts`.

**Cara kerjanya: MENIMPA, bukan mengganti.** Kamus statis dimuat lebih dulu, lalu nilai dari basis
data ditimpakan di atasnya menurut jalur bertitik. Tiga akibat yang membuat pendekatan ini aman:

- Tipe `Dictionary` tidak berubah, jadi **nol komponen situs perlu disentuh**.
- Medan kosong di basis data jatuh ke kamus. Halaman tanpa judul jauh lebih merusak daripada
  halaman berjudul lama.
- API mati saat build berarti situs memakai kamus, persis seperti sebelumnya. Build tidak pernah
  gagal karenanya.

Dua hal yang mudah dirusak di berkas itu:

- **Kamus disalin dalam (`structuredClone`) sebelum ditimpa.** `getDictionary` memakai `import()`
  statis, dan modul Node hanya dievaluasi sekali per proses. Menimpa objeknya langsung membuat
  nilai satu permintaan bocor ke permintaan berikutnya, termasuk ke locale yang lain.
- **Jalur yang tidak ada di kamus DIABAIKAN, tidak dibuat.** Baris basis data yang tidak dikenali
  komponen mana pun memang tidak punya tempat untuk ditampilkan, dan menyuntikkannya hanya membuat
  objeknya berbeda dari tipenya sendiri.

Medan daftar seperti `menus.outlet.notes` adalah ARRAY di kamus tapi satu string dipisah baris baru di basis
data, karena begitulah skrip seed menyimpannya dan begitu pula editor menampilkannya. Penimpaannya
memecah dengan `split("\n")` saat targetnya array.

**Menu outlet juga sudah dari basis data**, lewat `modules/home/lib/outlet-menu.ts`. Berbeda dengan
menu keliling yang mengelompokkan dengan aturan tampilan dua ember, menu outlet memakai kategori
sungguhan beserta urutannya, jadi mengganti nama kategori di `/category` langsung mengubah judul
kartu di situs. Ia mengambil produk DAN kategori sekaligus, karena nama kategori tidak ikut di
respons produk yang hanya membawa `categorySlug`.

**Produk tanpa kategori tidak tampil di menu situs**, karena kartunya adalah kategorinya. Itu
disengaja dan dibuat terlihat di dua tempat: lencana "Tanpa kategori, tidak tampil" di kolom
Kategori pada `/menu`, dan `console.warn` menyebut SKU-nya saat build.

**Konstanta dan kamus TIDAK boleh dihapus.** Keduanya berhenti jadi sumber kebenaran tapi tetap
jadi cadangan saat API tidak bisa dihubungi ketika build.

### Peta pengunjung: choropleth SVG, JANGAN kembalikan ke Leaflet

Peta negara pengunjung di dashboard memakai `react-svg-worldmap`, bukan Leaflet,
dan penggantian itu menyelesaikan dua hal sekaligus.

**Bug di ponsel.** Leaflet memasang z-index 600 sampai 1000 pada pane penanda,
tooltip, dan kontrolnya. Sidebar panel hanya 60 dan scrim-nya 55. Akibatnya
membuka sidebar di layar kecil membuat isi peta tetap tercetak DI ATAS sidebar.
SVG biasa tidak punya satu pun z-index, jadi kelas masalah itu hilang, bukan
ditambal dengan menaikkan angka.

**Bentuk yang diminta pemilik.** Penanda titik tidak menjawab "negara mana yang
datang". Choropleth menjawabnya langsung: negaranya sendiri yang berwarna, dan
makin banyak kunjungan makin pekat.

Warnanya dari palet crest, bukan skala bawaan pustaka: `#E8C244` (`--red-deep`)
untuk paling sedikit sampai `#6B2218` (`--signal`) untuk paling banyak. Skalanya
AKAR bukan linear, karena satu negara yang jauh lebih ramai akan membuat sisanya
tampak seragam.

Leaflet TETAP TERPASANG dan masih dipakai `OutletMap` di situs publik. Jangan
dicabut dari dependensi.

**SELURUH NEGARA DIWARNAI, termasuk yang belum pernah berkunjung.** Yang nol
memakai pasir hangat `#EDE6D6`, sengaja DI LUAR rentang kuning ke merah, bukan
sekadar ujung terpucatnya. Kalau nol memakai warna paling pucat dari rentang
yang sama, ia terbaca sebagai "sedikit kunjungan", dan itu kebohongan yang
paling mudah dipercaya. Ada legenda di bawah peta yang menjelaskan arah
skalanya.

**Grafik kunjungan yang rata nol punya DUA sebab yang terlihat sama**, dan
membedakannya penting: situs memang belum dikunjungi, atau `TRACK_SECRET` belum
diisi sehingga pencatatnya mati total. Karena itu `GET /stats/overview`
mengembalikan `trackingConfigured`, dan dashboard menampilkan peringatan yang
bisa ditindaklanjuti kalau nilainya false. Jangan hapus medan itu: tanpanya,
kegagalan konfigurasi terlihat persis seperti situs yang sepi.

**Sekitar 40 negara terlalu kecil untuk digambar pustaka ini**, termasuk
Singapura dan Hong Kong. Itu bukan bug: pada skala dunia bentuknya memang tidak
terlihat. Mereka tetap muncul di daftar peringkat bertuliskan angka di bawah
peta, dan komponen menyebut namanya secara eksplisit. Daftar itu juga yang
memenuhi aturan bahwa warna tidak boleh jadi satu-satunya pembawa makna.

### Bug fokus input: jangan taruh `onClose` di dependensi effect

Keempat komponen overlay (`FormDrawer`, `FormDialog`, `ConfirmDialog`, `DetailDrawer`) merebut
fokus di dalam sebuah effect. Effect itu dulu bergantung pada `onClose`, sementara SELURUH pemanggil
mengirimnya sebagai arrow inline yang identitasnya baru pada setiap render induk. Akibatnya setiap
kali induk render ulang, entah karena kueri TanStack selesai atau state lain berubah, effect
berjalan lagi dan MEREBUT FOKUS ke tombol pertama di panel. Pemakai yang sedang mengetik tiba-tiba
mendarat di tombol.

Terukur di peramban sungguhan sebelum diperbaiki: mengetik di medan tahun akhir pada modal Timeline
melompatkan fokus kembali ke medan tahun, dengan tepat satu panggilan `.focus()` dari kode.

Perbaikannya: `onClose` dipegang lewat ref yang selalu mutakhir, dan effect hanya bergantung pada
`open`. Kalau menambah komponen overlay baru, pakai pola yang sama. Jangan pernah memasukkan
callback prop ke dependensi effect yang punya efek samping terlihat.

Pola pasangannya: **`useWatch` jangan dipasang di komponen form yang besar.** Langganannya membuat
seluruh form render ulang pada setiap ketikan. Pisahkan medannya jadi komponen kecil, seperti
`ProductImageField` di `ProductFormDrawer.tsx`.

### API diproksikan lewat origin situs, jangan diubah jadi panggilan langsung

Peramban **tidak pernah** memanggil `apps/api` secara langsung. Ia memanggil `/api/...` pada origin
situs, dan `apps/web/next.config.ts` meneruskannya ke `API_ORIGIN`. Karena itu tidak ada
`NEXT_PUBLIC_API_URL` di kode mana pun.

Alasannya bukan kerapian. Cookie sesi panel adalah httpOnly `SameSite=Lax`, dan dua proyek Vercel
mendapat domain `a.vercel.app` dan `b.vercel.app`. Terverifikasi: **`vercel.app` ada di Public
Suffix List**, jadi kedua subdomain itu LINTAS SITE dan peramban tidak akan pernah mengirim cookie
Lax ke sana. Tanpa proksi ini, panel admin mustahil dimasuki di domain bawaan Vercel maupun di
preview deployment. Sebagai bonus, CORS lenyap sepenuhnya.

Terbukti di lokal: sepanjang alur masuk sampai menyimpan perubahan, peramban hanya menghubungi satu
host. `COOKIE_DOMAIN` karena itu harus **kosong**, termasuk di produksi.

Pengambilan data sisi server tetap memakai `API_ORIGIN` absolut, karena ia terjadi saat build dan
tidak punya origin untuk dijadikan acuan relatif.

### Batas unggah 4 MB ditentukan Vercel, bukan selera

Batas body permintaan Vercel Functions adalah 4,5 MB. Nilai di
`apps/api/src/modules/media/media.contract.ts` dan `apps/web/modules/media/hooks/useMedia.ts` harus
**sama** dan harus tetap di bawah itu, kalau tidak penolakan terjadi di Vercel dengan halaman galat
mereka, bukan di form dengan pesan kita.

### Batas laju melemah di serverless, dan itu belum diperbaiki

`express-rate-limit` memakai memori proses. Di Vercel setiap instance punya memorinya sendiri, jadi
"5 per menit" berarti 5 per menit PER INSTANCE. API mencetak peringatan sekali saat start di
produksi. Perbaikannya store bersama, dan itu menunggu keputusan pemilik proyek. Lihat `DEPLOY.md`.

### Keluaran build bergantung API, dan itu punya dua jebakan

Halaman Produk (`modules/products/lib/get-catalog.ts`) dan halaman Menu (`getOutletMenu`, `getKelilingMenu`) mengambil datanya lewat `fetch` saat build. Akibatnya:

1. **Cache fetch Next** menyimpan respons selama `revalidate` (300 detik), jadi build ulang dalam
   rentang itu memakai data lama. Untuk memverifikasi perubahan data secara lokal:
   `rm -rf apps/web/.next/cache/fetch-cache` lebih dulu.
2. **Cache Turborepo** bisa memutar ulang seluruh keluaran build tanpa menjalankannya, karena ia
   hanya melihat berkas sumber dan tidak tahu data di API sudah berubah. Pakai
   `npx turbo run build --force` kalau perlu memastikan.

Di produksi keduanya tidak berbahaya, ISR menyegarkan halamannya sendiri dalam lima menit. Yang
menyesatkan hanyalah verifikasi lokal.

**Kedua seksi itu selalu punya cadangan konstanta.** Kalau API mati saat build, halaman jatuh ke
`menu-data.ts` alih-alih menggagalkan build. Jangan mencabut cadangannya.

---

## Data & rahasia

**Supabase**, project ref `fylxkwqwuaidbfpmdwhu`. Saat M0 ditulis: kosong total, nol tabel
`public`, nol migrasi, nol bucket.

Aturan dari `secrets/ACCESS.md`:

- Secret **hanya** lewat environment variable. Jangan pernah hardcode.
- Jangan pernah mencetak key ke chat, log, atau commit.
- Prioritaskan read-only; menulis hanya dengan persetujuan eksplisit.
- Jangan membuat migrasi tanpa review.

`sb_secret_…` adalah key **rahasia**, tidak boleh menyentuh browser, tidak boleh diberi prefix
`NEXT_PUBLIC_`. Yang boleh ke browser hanya key *publishable*.

### Tiga folder di luar git

`.gitignore` memblokir ketiganya:

| Folder | Alasan |
|---|---|
| `prototypes/` | repositori git tersendiri dengan remote sendiri, jangan di-commit ke sini |
| `secrets/` | memuat kredensial |
| `jangkar-coffee-reference/` | aset sumber mentah (~9MB) |

Ketiganya tetap ada di disk dan boleh dibaca sebagai referensi, hanya tidak dilacak git.

---

## Dokumen desain

`docs/design/` adalah sumber kebenaran, dan isinya **beropini**, baca alasannya, bukan cuma
kesimpulannya.

| File | Isi |
|---|---|
| `brand-analysis.md` | Analisis aset. Tiga mark, bukan satu. Warna hasil sampling. |
| `design-system.md` | Token, tipografi, spasi, grid, motion, lantai aksesibilitas. §1b memuat keenam palet. |
| `information-architecture.md` | Tujuh rute, urutan homepage, model konten |
| `future-scope.md` | Entitas domain, cakupan admin, SEO, performa |
| `design-comparison.md` | Keenam konsep dibandingkan; §06 memuat peringatan Arus |

Catatan: `future-scope.md` §9 mengusulkan `web` + `admin` sebagai dua app tanpa Express. Repo ini
menyimpang, satu app Next.js (publik + admin) plus API Express. Dokumen belum diperbarui.

<!-- workbench:start -->
## Engineering workbench

@AGENTS.md

Workflow commands (`.claude/skills/wb-*`): `/wb-feature <item>` plans a feature-loop item, `/wb-build <spec>` builds an approved spec wave by wave, `/wb-check` verifies, `/wb-status` reports the stage. `/wb-start` (new project or the next stage) is a personal skill written by the workbench bootstrap.

When the `workbench` plugin is installed, the same skills run as `/workbench:<skill>`. The copies under `.workbench/skills/` are the versions this project is pinned to; prefer them when the two differ.
<!-- workbench:end -->
