# Tahap 8: audit produksi rilis revamp

Tanggal 2026-12-09. Branch `revamp-situs` pada `4f9383e`, 28 commit di depan `main` (418 berkas, +46.027 / -12.964).
Cakupan rilis: situs publik F-01 sampai F-09 dan panel F-10 sampai F-24. BI (F-30 sampai F-52) di luar rilis pertama
(PRD, "Batas rilis pertama"). Dikerjakan Opus 5.5, tier kuat, dengan `.workbench/skills/production-audit/SKILL.md`.

**Sesudah perbaikan P1 sampai P7: 79/100, bisa rilis dengan catatan** (lihat "Skor"). Ringkasan audit awal di bawah
dibiarkan sebagai catatan.

**Audit produksi awal: 74/100, bisa rilis dengan catatan.** Tidak ada temuan keamanan terkonfirmasi dan gerbang mutu hijau.
Dua risiko utama: `npm audit` masih mencatat satu `critical` (cross-spawn, hanya alat pengembangan di Windows), dan tiga
keputusan owner atau Ferdi belum diambil (Q-069 paket Vercel, batas laju per instance, perlindungan kata sandi bocor).

## Apa yang ikut rilis

| Bagian | Isi |
| --- | --- |
| Web (`apps/web`) | Situs arah A tujuh halaman dua bahasa, 404 berstatus 404, SEO dan JSON-LD, panel 13 halaman F-10 |
| API (`apps/api`) | Tambahan saja: honeypot form kontak, pemisahan `stores` dari `social` di setelan, statistik; 9 berkas |
| Basis data | 11 migrasi di branch, **semuanya sudah diterapkan** di produksi saat fitur dibangun. Tidak ada migrasi yang tertunda |
| Hari rilis | Satu migrasi data baru: arsipkan lalu hapus 9 seksi isi lama (lihat langkah 4) |

## Verifikasi (verification-loop)

Sesudah P1 sampai P7 (kode akhir, termasuk perbaikan nit reviewer):

```
Verifikasi: jangkar monorepo, f1e7b26 plus diff perbaikan P1 sampai P7

Build       LULUS    npx turbo run build --force (2 tugas, 0 dari cache, 41 halaman)
Tipe        LULUS    npm run typecheck (2 tugas)
Lint        LULUS    npm run lint (2 tugas, 0 masalah)
Tes         LULUS    npx turbo run test --force: api 43/43 (9 berkas), web 271/271 (30 berkas), 0 dilewati
Dependensi  LULUS    npm audit --omit=dev: 0 temuan; npm audit (dengan dev): 0 temuan
Rahasia     LULUS    git diff HEAD dan 3 berkas baru: nol kunci, nol .env
SEO         LULUS    node tools/web/check-seo.mjs terhadap next start :3301: 374/374
Header      LULUS    curl -sI /id dan /login: keempat header; /arah/b 404
Review      LULUS    implementation-reviewer: siap, nol blocker, 4 nit (3 dikerjakan, 1 diterima)

Status: SIAP MERGE menurut gerbang mutu; keputusan merge di gate Ferdi
```

Audit awal pada `4f9383e`:

```
Verifikasi: jangkar monorepo pada 4f9383e

Build       LULUS    npx turbo run build --force (2 tugas, 0 dari cache, 41 halaman)
Tipe        LULUS    npm run typecheck
Lint        LULUS    npm run lint
Tes         LULUS    npx turbo run test --force: api 35/35 (7 berkas), web 271/271 (30 berkas), 0 dilewati
Dependensi  GAGAL    npm audit --omit=dev: 5 temuan (1 critical cross-spawn, 4 moderate minimatch lewat shadcn/ts-morph)
            CATATAN  check-deps: 15 upgrade minor atau patch, 7 tunggu (next 16.5.1 baru dari 2026-12-14); @eslint/js 10 mayor
Rahasia     LULUS    diff main...HEAD: nol kunci, nol .env, nol console.log baru; apps/api/.env dan secrets/ diabaikan git
Database    LULUS    list_migrations (MCP supabase, baca saja): 25 baris riwayat; 0300_home_hero_title dan 0100_seed
                     dijalankan lewat execute_sql (efeknya terverifikasi: hero.strong longtext dua bahasa)
Diff        SEBAGIAN gate fitur F-01 sampai F-24 masing-masing ditinjau saat build; audit ini membaca ulang lapisan
                     keamanan dan operasi, bukan 418 berkas satu per satu

Status: BELUM SIAP sampai temuan audit dependensi ditutup atau diterima Ferdi
```

Catatan `npm audit`: cross-spawn 7.0.6 datang dari `eslint`, `cross-env` (lewat `@react-three/drei`), dan `shadcn`.
Ketiga celahnya injeksi perintah **di Windows**; Vercel berjalan di Linux dan tidak ada kode runtime yang memanggil
`spawn`, jadi tidak terjangkau di produksi. Tetap ditutup karena aturan gerbang: `npm audit fix` (perbaikan tersedia,
non-mayor) dan `shadcn` dipindah ke `devDependencies` (ia CLI, bukan pustaka runtime).

## Keputusan gate (Ferdi, 2026-12-09)

- Rilis: **perbaiki dulu.** P1 sampai P7 dikerjakan dan gerbang mutu dijalankan ulang sebelum merge.
- Q-069: **tetap Hobby, risiko diterima.** Batas laju dan kata sandi bocor: **diterima di ADR.** Ketiganya di
  `docs/decisions/0011-risiko-diterima-rilis-pertama.md`. Butir di bawah ini sudah diputuskan; syaratnya tetap langkah 6
  (kata sandi owner diganti, `ADMIN_BOOTSTRAP_PASSWORD` dihapus).

## Pemblokir

Tidak ada pemblokir kode. Tiga keputusan harus diambil sebelum merge (diputuskan, lihat di atas):

1. **Q-069, paket Vercel Hobby untuk usaha (keputusan owner).** Syarat Vercel membatasi Hobby untuk pemakaian pribadi
   atau non-komersial; Jangkar adalah usaha. Risikonya akun dibatasi Vercel, bukan kerusakan teknis. Pilihan: Pro
   (US$20 per anggota per bulan, rekomendasi bila situs ini kanal penjualan), atau tetap Hobby dengan risiko diterima
   tertulis. Rancangan tidak berubah oleh jawabannya (ADR-0001).
2. **Batas laju per instance di serverless.** `express-rate-limit` di memori: "5 percobaan masuk per menit" berarti per
   instance. Pilihan: (a) terima untuk rilis pertama dengan ADR, karena hanya satu akun owner dan kata sandinya kuat
   (rekomendasi); (b) store bersama Upstash Redis (layanan dan akun baru, tingkat gratis ada).
3. **Perlindungan kata sandi bocor (HaveIBeenPwned) masih mati** (advisor Supabase, WARN, dibaca 2026-12-09).
   *Perlu validasi oleh Ferdi:* menurut dokumentasi Supabase fitur ini hanya ada di paket Pro ke atas; buka
   Authentication, Policies di dashboard. Kalau terkunci di Free: terima risiko di ADR yang sama dengan butir 2, dengan
   syarat kata sandi owner diganti ke kata sandi unik yang panjang (langkah 6).

## Perbaikan bernilai tinggi (kecil, sebelum merge)

| # | Perbaikan | Lensa | Bukti |
| --- | --- | --- | --- |
| P1 | `npm audit fix` dan `shadcn` ke `devDependencies`, lalu gerbang mutu ulang | Keamanan | `npm audit --omit=dev`, `apps/web/package.json:50` |
| P2 | Header keamanan di halaman web: `X-Frame-Options: DENY` atau `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`. Hari ini hanya respons `/api` yang membawa header helmet; `/login` bisa dibingkai situs lain. Penyimpangan baseline, bukan kerentanan | Keamanan | `apps/web/next.config.ts` tanpa `headers()` |
| P3 | Persempit `images.remotePatterns` dari `**.supabase.co` ke `fylxkwqwuaidbfpmdwhu.supabase.co`. Pola sekarang membuat pengoptimal gambar Vercel mau memproses gambar dari bucket publik Supabase milik siapa pun, dan kuota optimasi gambar Hobby terbatas | Operasi | `apps/web/next.config.ts` |
| P4 | Galat 500 di produksi tidak dicatat sama sekali (`errorHandler` hanya `console.error` di luar produksi). Catat `requestId`, metode, jalur, dan nama galat, tanpa badan permintaan | Operasi | `apps/api/src/shared/middleware/errorHandler.ts` |
| P5 | `/health` tidak menyentuh basis data. Tambah `/health/ready` yang menjalankan satu `select` ringan, untuk pemeriksaan hari rilis | Operasi | `apps/api/src/modules/health/health.routes.ts` |
| P6 | `DEPLOY.md` usang di beberapa baris: toast "kiri atas" (sekarang kanan atas), rute `/management-product` (tidak ada lagi), "Seksi Roastery dan Keliling" dan prefiks log `[roastery]` (sekarang `[produk]`, halaman Menu), langkah peramban di Langkah 4 | Operasi | `DEPLOY.md` baris 214 sampai 216, 305, 375 sampai 381 |
| P7 | Putuskan `/arah/b` dan `/arah/b/login` (slice arah B tahap 5) ikut ke produksi atau tidak. Keduanya `noindex`, tetapi halaman login kedua yang tidak berfungsi di domain publik membingungkan | UX | build: `○ /arah/b`, `○ /arah/b/login`; `apps/web/proxy.ts:109` |

### Status perbaikan (2026-12-09, sesi perbaikan)

Semua selesai. Dokumen tahap 8 di-commit lebih dulu (`f1e7b26`) supaya diff perbaikan bersih.

| # | Yang dikerjakan | Bukti |
| --- | --- | --- |
| P1 | `npm audit fix` tanpa `--force` (40 paket berubah, `package-lock.json`); `shadcn` ke `devDependencies` (dipakai hanya `@import "shadcn/tailwind.css"` saat build, dan Vercel memasang devDependencies saat build) | `npm audit --omit=dev` dan `npm audit`: `found 0 vulnerabilities` |
| P2 | `headers()` di `apps/web/next.config.ts`: `X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`. Sumber `/:path((?!api(?:/|$)).*)`: `/api` dikecualikan supaya tidak ada dua `X-Frame-Options` yang bertentangan dengan helmet | `curl -sI` ke `next start` lokal: `/id` dan `/login` 200 dengan keempat header; `/api/health` hanya membawa header helmet. Reviewer menguji polanya dengan pencocok jalur Next: `/apiary`, `/api-docs`, `/id/api` kena; `/api`, `/api/x` tidak |
| P3 | `remotePatterns` ke `fylxkwqwuaidbfpmdwhu.supabase.co`, jalur tetap `/storage/v1/object/public/**` | `/_next/image?url=https://abc.supabase.co/...` menjawab 400 |
| P4 | `errorHandler` mencatat satu baris JSON di semua lingkungan: `requestId`, metode, jalur tanpa query, nama galat, pesan (maks. 500 karakter). Nilai bukan `Error` tidak dicetak. Respons ke klien tidak berubah | `errorHandler.test.ts` 3 uji; dua gagal di kode lama, semua lulus di kode baru. Uji memastikan query, cookie, badan, dan IP tidak masuk log |
| P5 | `GET /health/ready`: `select id` `head` `limit 1` ke `site_seo` lewat `health.repository.ts`, batas tunggu 3 detik; 200 `database: "ok"`, 503 `DB_UNAVAILABLE` bila klien null atau kueri gagal (pesan basis data tidak dikirim). Batas laju sendiri 30 per menit (`readyLimiter`, temuan reviewer: tanpa itu endpoint di atas `generalLimiter` bisa menggandakan kueri). `/health` tidak berubah. `curl $WEB/api/health/ready` di `DEPLOY.md` Langkah 4 | `health.routes.test.ts` 5 uji (200, 503 tanpa klien, 503 kueri gagal, 429 pada permintaan ke-31, `/health` tanpa basis data). API kode baru lokal: `/health/ready` 200 dengan basis data (satu select baca), 503 tanpa kredensial |
| P6 | `DEPLOY.md`: toast kanan atas, `/ecommerce`, halaman Produk dan Menu, prefiks log `[produk]` `[menu]` `[keliling]` `[roastery]` `[tentang]` `[outlet]` `[settings]` (dicocokkan dengan `console.warn` di loader), rujukan ADR-0011 di "Keterbatasan yang diketahui" | reviewer mencocokkan setiap prefiks dengan kodenya |
| P7 | Ferdi: keluarkan dari produksi. `proxy.ts` menulis ulang halaman `/arah/*` ke halaman tidak ditemukan dengan status 404 saat `NODE_ENV=production`; slice tetap jalan di `npm run dev`. CLAUDE.md diperbarui | `next start` lokal: `/arah/b` dan `/arah/b/login` 404 dengan halaman 404 situs; `/arah/tentang-proses.webp`, `/arah/roaster.glb`, `/arah/lantai-bayangan.webp` tetap 200 (matcher melewati jalur berekstensi) |

Nit reviewer yang tidak dikerjakan: `/API/x` huruf besar tidak membawa keempat header (pencocok tidak peka huruf); jalur itu
hanya halaman 404 Next, dampaknya nol.

## Lima lensa

**Keamanan dan akses.** Rute publik, panel, dan API terpisah; panel dijaga `proxy.ts` (cookie) dan setiap aksi tulis
diperiksa server (`requireAuth`, `permissions.ts`, uji `auth.test.ts`, `permissions.test.ts`). CSRF sebelum multer,
`loginLimiter` dengan `ipKeyGenerator`, helmet dan `trust proxy 1` di API (`apps/api/src/app.ts`). Kunci Supabase hanya
di proyek API Vercel (nama env dibaca lewat MCP Vercel, nilai tidak didekripsi); proyek web tanpa kredensial Supabase.
RLS menyala di 24 tabel tanpa policy, disengaja (advisor INFO). Tidak ada temuan terkonfirmasi. Perlu validasi: nilai
`TRACK_SECRET` sama di kedua proyek (Ferdi, dashboard). Penyimpangan baseline: P2. Audit keamanan penuh belum dijalankan.

**Integritas data.** Semua migrasi sudah di produksi dan bersifat menambah; satu-satunya perubahan destruktif adalah
penghapusan 9 seksi isi lama di hari rilis, yang didahului arsip ke `docs/discovery/isi-lama.md` (belum ada, dibuat di
langkah 4). Form kontak: honeypot menjawab 201 tanpa menyimpan (`contact.routes.test.ts`). Tidak ada uang atau stok.

**Pembayaran dan webhook.** Tidak ada di rilis ini.

**Operasi.** Build bersih dari checkout (`turbo --force`). Env kedua proyek terdokumentasi di `DEPLOY.md` dan cocok dengan
nama env di Vercel (web: `API_ORIGIN`, `NEXT_PUBLIC_SITE_URL`, `TRACK_SECRET`; API: delapan nama sesuai tabel).
Catatan: `SUPABASE_SECRET_KEY` dan `CONTACT_IP_SALT` API hanya di Production, jadi preview API tanpa basis data. API tidak
gagal cepat saat env hilang (disengaja, `shared/db/supabase.ts`). Log membawa `requestId` di amplop, tetapi galat
produksi tidak tercatat (P4). Health tanpa basis data (P5). Cadangan: tidak ada bukti cadangan atau uji pulih; paket
Free Supabase tidak menyediakan cadangan yang bisa diunduh, jadi langkah 4 membuat arsip sendiri. Rollback web: Promote
deployment produksi sekarang `dpl_2Sbc15VkrS3nc72k3wMDaxjcafEJ` (situs lama, READY). Deployment produksi API terakhir
`dpl_92qJzm6NF9yAZRKoaEZCeaKDUHVq` berstatus CANCELED; yang melayani adalah deployment sebelumnya, catat id-nya di
dashboard sebelum merge.

**Pengalaman pengguna.** Halaman situs lulus gate visual di 360 dan 1440 dengan gerak dikurangi; panel 13 halaman lulus
dengan keadaan kosong, galat, dan tanpa akses (gate-log 2026-12-09). Form kontak memetakan 422 ke medannya. Yang belum
diuji ujung ke ujung di produksi: kirim pesan sungguhan dan masuk panel pada deployment revamp (langkah 5).

## Skor

**Sesudah perbaikan: 79.** Dasar 80. Audit dependensi hijau (potongan -3 hilang), galat produksi tercatat dan
`/health/ready` menyentuh basis data (potongan -2 hilang), tanpa cadangan teruji tetap (-1). Batas 84 tetap berlaku:
perjalanan kritis (masuk panel, kirim pesan) belum diuji ujung ke ujung di deployment revamp, itu langkah 5 hari rilis.
Pita: **bisa rilis dengan catatan** (70 sampai 84). Tidak ada batas 49 atau 69 yang terpicu.

Skor awal:
Dasar 80 (gerbang hijau, tanpa temuan terkonfirmasi, rollback ada, migrasi aman). Dikurangi: audit dependensi gagal (-3),
galat produksi tak tercatat dan health tanpa basis data (-2), tanpa cadangan teruji (-1). **74.** Batas 84 berlaku
karena gerbang dependensi belum hijau dan perjalanan kritis belum diuji di deployment revamp; tidak ada batas 49 atau 69
yang terpicu.

## Bukti yang dicek

- `git log main..revamp-situs` (28 commit), `git diff --stat main...HEAD`, `git diff main...HEAD -- apps/api`
- Log gerbang mutu di scratchpad sesi: build, typecheck, lint, test (perintah di atas)
- `npm audit --omit=dev --json`, `npm ls cross-spawn shadcn`, `engineering-workbench/scripts/check-deps.mjs --project .`
- MCP supabase (baca saja): `list_migrations`, advisor keamanan dan performa, jumlah medan per seksi, harga katalog,
  outlet, setelan SEO, tautan sosial
- MCP Vercel (baca saja): proyek `jangkar-web` dan `jangkar-api`, nama env, domain (`kopijangkar.com` 308 ke `www`, terverifikasi)
- `curl` baca saja ke produksi: `/id` 200, `/api/health` 200 env production, `/api/products` 200, apex 308
- `apps/api/src/app.ts`, `health.routes.ts`, `errorHandler.ts`, `shared/db/supabase.ts`, `apps/web/next.config.ts`,
  `apps/web/proxy.ts`, `tools/web/check-seo.mjs`, `DEPLOY.md`, PRD, `questions-for-client.md`, gate-log

## Bukti yang belum ada

- Uji pulih cadangan basis data
- Nilai env di Vercel (sengaja tidak didekripsi): `TRACK_SECRET` sama, `NEXT_PUBLIC_SITE_URL` sama dengan `site_url`
- Status 404 dan `check-seo.mjs` di Vercel (hanya terbukti di `next start` lokal)
- Ketersediaan perlindungan kata sandi bocor di paket Free
- Audit keamanan penuh (`security-audit`) belum diminta

## Daftar hari rilis (berurutan, belum dijalankan)

**0. Sebelum merge.** P1 sampai P7 selesai atau ditolak, gerbang mutu hijau ulang, tiga keputusan di "Pemblokir"
tercatat (ADR untuk risiko yang diterima). Catat id deployment produksi web dan API sekarang sebagai titik rollback.
Buat cadangan: `pg_dump` skema `public` oleh Ferdi dari mesinnya (string koneksi dari dashboard, tidak lewat chat).

**1. Merge ke `main` (Q-070).** `main` adalah branch produksi kedua proyek, jadi push memicu dua deployment sekaligus.
Tunggu deployment API READY dan `curl https://www.kopijangkar.com/api/health` menjawab, lalu **Redeploy proyek web**
supaya build membaca API baru (atau tunggu ISR 5 menit). Kalau deployment API batal lagi seperti `dpl_92qJ...`, baca
build log sebelum lanjut.

**2. Env Vercel.** Web: `NEXT_PUBLIC_SITE_URL=https://www.kopijangkar.com` (sama persis dengan `site_url` di `/seo`,
sudah benar di basis data), `TRACK_SECRET`, `API_ORIGIN`. API: `TRACK_SECRET` **sama persis** dengan web,
`CORS_ORIGINS=https://www.kopijangkar.com`, `COOKIE_DOMAIN` kosong, `NODE_ENV=production`. Nama-nama ini sudah ada;
periksa nilainya. Perubahan env perlu Redeploy.

**3. Domain (Q-085).** Sudah terpasang dan terverifikasi: `www.kopijangkar.com` utama, `kopijangkar.com` 308 ke `www`.
Hari rilis hanya memeriksa: `curl -sI https://kopijangkar.com/` menjawab 308 ke `www`.

**4. Seksi isi lama (Q-072, Q-076, Q-077, Q-080, Q-082).** Sembilan seksi, 67 medan, tidak dibaca komponen mana pun:
`hero` 10, `chain` 11 (Q-072); `roastery` 8, `origin` 5 (Q-076, ikut karena keputusannya sama); `menu` 6,
`keliling` 10 (Q-077); `about` 7 (Q-080); `contact` 4, `outlet` 6 (Q-082). Urutan: (a) kueri baca semua nilai kedua
bahasa ke `docs/discovery/isi-lama.md` dan commit; (b) Claude menulis migrasi `supabase/migrations/2026MMDD_0100_drop_old_sections.sql`
yang menghapus kesembilan kunci dalam satu transaksi dan memeriksa jumlah baris; (c) **Ferdi membaca SQL-nya**; (d)
dijalankan atas persetujuan Ferdi; (e) kamus lama yang hanya melayani seksi itu dihapus di commit terpisah, build ulang.

**5. Periksa di Vercel.** `curl -s -o /dev/null -w "%{http_code}" https://www.kopijangkar.com/id/xyz` harus 404 dengan
halaman situs; `node tools/web/check-seo.mjs --base https://www.kopijangkar.com` semua lolos; langkah curl dan peramban
di `DEPLOY.md` Langkah 4 (masuk panel, kirim satu pesan dan lihat di `/pesan`); Rich Results Test untuk `/id`,
`/id/menu`, `/id/kontak`; owner mendaftarkan properti domain di Search Console dan mengirim `sitemap.xml`, tanggalnya
dicatat di `docs/features/07-bahasa-seo.md`.

**6. Tugas owner (data, bukan kode).**
- Ganti kata sandi owner di `/profil` ke kata sandi unik yang panjang, lalu hapus `ADMIN_BOOTSTRAP_PASSWORD` dari
  `apps/api/.env` (hari ini masih terisi).
- Harga: 10 produk Roastery Corner (6 biji, 4 kemasan) semuanya tanpa harga (Q-075); asal biji yang belum ada (Q-074).
  Selama kosong, `Product` JSON-LD tidak terbit dan halaman menulis "Harga tertera di toko daring".
- Deskripsi beranda di `/seo` (hari ini id 107 karakter, en 89 karakter: periksa isinya, bukan panjangnya).
- Koordinat HQ di `/outlet` (`coords_approximate` masih menyala).
- Jam buka (Q-081): id "08.00 sampai 20.00", en "07.00 to 20.00", berbeda; owner memilih yang benar.
- Tautan halaman toko Shopee dan Tokopedia di `/kontak` (hari ini hanya Instagram dan TikTok yang terisi).

**Rollback.** Web: Promote `dpl_2Sbc15VkrS3nc72k3wMDaxjcafEJ` (READY, `8d76f24`). API: Promote
`dpl_A9RWSsKCzay5AQg26HsnMBQdogqm` (READY, `5865ee6`, yang melayani sebelum rilis; dua deploy API sesudahnya CANCELED karena
commit itu tidak menyentuh `apps/api`). Basis
data tidak ikut mundur; situs lama tidak membaca seksi isi baru, dan seksi lama baru dihapus di langkah 4, jadi rollback
sebelum langkah 4 aman sepenuhnya. Sesudah langkah 4, pulihkan dari arsip `isi-lama.md` dengan migrasi baru.

**7. Bersihkan salinan lokal (permintaan Ferdi 2026-12-09, langkah terakhir sesudah 1 sampai 6 lulus).** Proyek ini akan
diaudit ulang oleh agen engineering workbench, jadi salinan lokal hanya memuat yang perlu dibaca: hapus `apps/web/.next`
dan `node_modules` (pengecualian tertulis dari aturan "jangan hapus node_modules", yang berlaku untuk memperbaiki npm);
susun daftar gambar dan dokumen yang tidak lagi dirujuk (berkas `public/` tanpa rujukan di kode atau
`docs/design/asset-manifest.md`, tangkapan sementara, sisa generasi) beserta ukurannya, tunjukkan ke Ferdi, dan hapus hanya
yang disetujui. `prototypes/`, `secrets/`, dan `jangkar-coffee-reference/` tidak disentuh.

**Langkah berikutnya:** Ferdi memutuskan merge di gate; hari rilis (langkah 0 sampai 7) berjalan di sesi terpisah.

## Hari rilis (2026-12-09, dijalankan)

**Langkah 0.** Titik rollback dicatat di bagian Rollback (MCP Vercel, baca saja). Nama env lengkap di kedua proyek (nilai
tidak didekripsi): web `API_ORIGIN`, `NEXT_PUBLIC_SITE_URL`, `TRACK_SECRET`; API `TRACK_SECRET`, `SUPABASE_URL`,
`SUPABASE_SECRET_KEY`, `SUPABASE_MEDIA_BUCKET`, `NODE_ENV`, `CONTACT_IP_SALT`, `CORS_ORIGINS`, `COOKIE_DOMAIN`. Cadangan:
**tanpa pg_dump, keputusan Ferdi**; seksi lama diarsipkan lebih dulu ke `docs/discovery/isi-lama.md` (9 seksi, 67 medan,
`execute_sql` baca saja), dicatat di ADR-0011.

**Langkah 1.** `git merge --ff-only revamp-situs` ke `main`, push `8d76f24..4093d77`. Deployment produksi: API
`dpl_8SJqq7pNqnykojQFTPoqmxgwFhuE` dan web `dpl_4knipjL5VTFih7poiBqVdhsqQyvx`, keduanya READY. `/api/health/ready`
menjawab `database: "ok"` sekitar 60 detik sesudah push. Web tidak di-Redeploy: halaman ISR menyegarkan datanya sendiri
dalam 5 menit, dan langkah 4 memicu build web kedua dengan API baru.

**Langkah 2 dan 3.** Nama env lengkap (langkah 0). `curl -sI https://kopijangkar.com/` menjawab 308 ke `https://www.kopijangkar.com/`.
Kesamaan nilai `TRACK_SECRET` belum terbukti: lihat butir untuk Ferdi di bawah.

**Langkah 5 (dijalankan sebelum langkah 4, supaya rollback masih aman sepenuhnya).** Blok `curl` DEPLOY.md Langkah 4:
`/id` dan `/en` 200; `Accept-Language: en-GB` dialihkan ke `/en`; `/api/health` `env: production`; `/api/health/ready` ok;
`/api/stats/overview` `UNAUTHENTICATED`; `/dashboard` 307 ke `/login?next=%2Fdashboard`; login tanpa token `CSRF_INVALID`.
Keempat header P2 ada di `/id` dan `/login`; `/id/xyz`, `/arah/b`, `/arah/b/login` 404; `/arah/tentang-proses.webp` 200.
`node tools/web/check-seo.mjs --base https://www.kopijangkar.com`: **374/374**.

**Langkah 4.** Ferdi membaca SQL di dialog lalu menyetujuinya. `supabase/migrations/20261209_0100_drop_old_sections.sql`
dijalankan lewat `apply_migration`: pemeriksaan 9 seksi dan 67 medan lolos, lalu `delete` dengan cascade. Sesudahnya: lima seksi aktif
(home 69, products 30, menus 45, company 59, contacts 56 medan, masing-masing dua terjemahan), nol terjemahan yatim, dan
`/api/content/public` hanya membawa kelima seksi itu. Kode: sembilan cabang kamus lama dibuang, kunci yang tidak dikenal di panel
kini berlabel "Tidak tampil di situs" (`2bb4a3e`). Gerbang mutu: build `--force`, tipe, dan lint hijau; tes api 43 dan web 271;
audit 0. Deployment `6a25b1a` READY (API `dpl_3hKSTdbrv1f4DmsRitSeH4YzHbg1`, web `dpl_D3rwa9NqARJXXsEisMLrNB7Qsaoh`); check-seo
produksi tetap **374/374**, sembilan halaman situs 200.

**Rollback sesudah langkah 4.** Promote web `dpl_2Sbc15VkrS3nc72k3wMDaxjcafEJ` dan API `dpl_A9RWSsKCzay5AQg26HsnMBQdogqm`
memulihkan situs lama, tetapi situs lama membaca seksi isi lama yang kini sudah tidak ada. Jadi teksnya akan jatuh ke kamus
lama di kode situs lama, dan halaman tetap tampil. Untuk memulihkan teks owner, tulis migrasi dari `docs/discovery/isi-lama.md`.

**Belum terbukti, butuh Ferdi atau owner (bukan kode):**
- Langkah peramban: masuk panel di `https://www.kopijangkar.com/login`, matikan satu item di `/keliling` (toast kanan atas),
  kirim satu pesan dari `/id/kontak` lalu lihat di `/pesan`, kartu kunjungan di dashboard bertambah (bukti `TRACK_SECRET` sama).
- Rich Results Test untuk `/id`, `/id/menu`, `/id/kontak`; properti domain di Search Console dan kirim `sitemap.xml`
  (tanggalnya dicatat di `docs/features/07-bahasa-seo.md`).
- Langkah 6 seluruhnya. Sesudah owner mengganti kata sandi, `ADMIN_BOOTSTRAP_PASSWORD` dihapus dari `apps/api/.env`.

**Skor sesudah rilis: 79, tetap.** Batas 84 masih berlaku sampai langkah peramban di atas dijalankan di produksi.

**Langkah 7 (pembersihan lokal, pilihan Ferdi di dialog).** Dihapus: `.screenshots/` (1.062 tangkapan, 435 MB),
`backups/` (14 salinan sumber lama, semuanya ada di git), `.playwright-mcp/`, `apps/api/dist/`, `__pycache__`, dan
`tools/assets-raw/` (289 MB bahan mentah; catatan di `docs/design/asset-manifest.md`). Tiga gambar publik yatim dihapus
lewat commit `ef0da28`. Yang tetap: `tools/blender/out/`, `tools/blender/hdri/`, `jangkar-roaster-grinder/` (sumber 3D dan
foto), `prototypes/`, `secrets/`, `jangkar-coffee-reference/`. `apps/web/.next` dan `.turbo` dihapus. `node_modules`
**belum**: dua proses API lokal lama di :4000 (dijalankan sebelum sesi rilis) masih memakainya, dan menghentikannya
menunggu Ferdi. Sesudah keduanya berhenti: hapus `node_modules`, lalu `npm install` dari akar sebelum perintah berikutnya.
