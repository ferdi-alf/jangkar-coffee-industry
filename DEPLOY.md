# Deploy ke Vercel

Panduan operasional untuk menaikkan Jangkar Coffee Industry ke Vercel. Ditulis untuk dijalankan
berurutan, dan setiap langkah punya cara memeriksanya sendiri.

Baca sekali sampai habis sebelum mulai. Ada dua hal di bagian **Keterbatasan yang diketahui** yang
lebih baik Anda tahu sekarang daripada saat sudah tayang.

---

## Ringkasan arsitektur

**Dua proyek Vercel dari satu repositori.**

```
                    peramban pengunjung
                            |
                            |  hanya pernah bicara ke SATU host
                            v
        ┌───────────────────────────────────────┐
        │  Proyek WEB        apps/web           │
        │  Next.js 16, situs publik + panel     │
        │                                       │
        │  /id  /en          halaman publik     │
        │  /dashboard ...    panel admin        │
        │  /api/*            diteruskan  ───────┼──┐
        └───────────────────────────────────────┘  │
                                                   │ server ke server
                                                   v
        ┌───────────────────────────────────────┐
        │  Proyek API        apps/api           │
        │  Express 5 sebagai satu function      │
        └───────────────────────┬───────────────┘
                                │ kunci rahasia
                                v
                          Supabase (Postgres + Auth + Storage)
```

**Peramban tidak pernah memanggil proyek API secara langsung.** Ia memanggil `/api/...` pada origin
situs, dan Next meneruskannya. Ini bukan kerapian, ini yang membuat deploy-nya bisa jalan sama
sekali:

- **Cookie sesi.** Panel memakai cookie httpOnly `SameSite=Lax`. Dua proyek Vercel mendapat domain
  `a.vercel.app` dan `b.vercel.app`, dan `vercel.app` **ada di Public Suffix List**, jadi keduanya
  LINTAS SITE. Peramban tidak akan pernah mengirim cookie Lax ke sana dan panel mustahil dimasuki.
  Dengan proksi ini cookienya selalu first-party, dan itu berlaku juga di preview deployment.
- **CORS.** Tidak ada permintaan lintas origin dari peramban, jadi tidak ada preflight dan tidak ada
  allowlist yang bisa salah diisi.

Diverifikasi di lokal: sepanjang alur masuk sampai menyimpan perubahan, peramban hanya menghubungi
satu host. Kodenya ada di `apps/web/next.config.ts`.

---

## Sebelum mulai

- Repositori sudah di GitHub, GitLab, atau Bitbucket.
- Supabase project `fylxkwqwuaidbfpmdwhu` **sudah bermigrasi dan terisi**. Kalau ini basis data
  baru, jalankan seluruh berkas di `supabase/migrations/` berurutan menurut namanya lebih dulu.
- Nilai dari `secrets/ACCESS.md` ada di tangan. Folder itu di luar git dan memang harus begitu.

Node 24 adalah default di Vercel dan `package.json` sudah memakunya di `engines.node: "24.x"`.
`.nvmrc` hanya untuk nvm di mesin Anda, Vercel tidak membacanya.

---

## Langkah 1, proyek API

Buat proyek Vercel baru dari repositori ini.

| Pengaturan                           | Nilai                                     |
| ------------------------------------ | ----------------------------------------- |
| Project Name                         | `jangkar-api`                             |
| Root Directory                       | `apps/api`                                |
| Include files outside Root Directory | **nyalakan**, ini monorepo npm workspaces |
| Framework Preset                     | Other                                     |
| Build Command                        | `npm run build`                           |
| Output Directory                     | kosongkan                                 |
| Install Command                      | otomatis dari `apps/api/vercel.json`      |

Build Command sengaja diisi meski Vercel mengkompilasi `api/index.ts` sendiri. `tsc` yang dijalankan
di sana membuat galat tipe menggagalkan deploy, bukan menunggu sampai ada yang menemukannya di
produksi. `apps/api/vercel.json` memaksa `npm install --include=dev` karena compiler dan declaration
files TypeScript berada di `devDependencies`; tanpa itu, environment `NODE_ENV=production` Vercel
membuang tipe Node, Express, dan middleware sebelum build.

### Environment Variables proyek API

Isi untuk **Production** dan **Preview**.

| Nama                    | Nilai                                      | Catatan                                                        |
| ----------------------- | ------------------------------------------ | -------------------------------------------------------------- |
| `SUPABASE_URL`          | `https://fylxkwqwuaidbfpmdwhu.supabase.co` |                                                                |
| `SUPABASE_SECRET_KEY`   | dari `secrets/ACCESS.md`                   | **rahasia**, jangan pernah berprefiks `NEXT_PUBLIC_`           |
| `SUPABASE_MEDIA_BUCKET` | `public-media`                             |                                                                |
| `NODE_ENV`              | `production`                               | menyalakan cookie `Secure` dan menyembunyikan pesan galat asli |
| `CONTACT_IP_SALT`       | string acak panjang, baru                  | jangan pakai yang di `.env` lokal                              |
| `TRACK_SECRET`          | string acak panjang, baru                  | **HARUS SAMA PERSIS** dengan yang di proyek web                |
| `CORS_ORIGINS`          | URL proyek web                             | pagar cadangan, peramban tidak memakainya                      |
| `COOKIE_DOMAIN`         | **kosongkan**                              | lihat peringatan di bawah                                      |

> **`COOKIE_DOMAIN` harus kosong.** Cookie dipasang lewat proksi, jadi peramban sudah menyimpannya
> untuk origin situs tanpa perlu diberi tahu. Mengisinya justru menyebarkan cookie sesi admin ke
> setiap subdomain, termasuk yang tidak ada hubungannya dengan panel.

`ADMIN_BOOTSTRAP_*` **tidak perlu** di Vercel. Skrip bootstrap dijalankan dari mesin Anda.

### Periksa sebelum lanjut

Deploy, lalu jalankan ini. **Jangan lanjut kalau salah satunya gagal.**

```bash
API=https://jangkar-api.vercel.app     # ganti dengan URL Anda

curl -s $API/health
# harus: {"success":true,"data":{"service":"@jangkar/api","env":"production"},"meta":{...}}

curl -s "$API/products?perPage=1" | head -c 200
# harus amplop success dengan meta.total = 34

curl -s $API/stats/overview
# harus: UNAUTHENTICATED, bukan 404 dan bukan halaman galat Vercel
```

`/health` yang menjawab **404** berarti routing Express tidak menerima path aslinya. Lihat
**Pemecahan masalah** di bawah.

---

## Langkah 2, akun admin pertama

Lewati kalau akun owner sudah ada, dan untuk basis data ini memang sudah ada.

Dijalankan dari mesin Anda, bukan di Vercel, karena kata sandinya tidak boleh melewati log build:

```bash
# apps/api/.env harus berisi SUPABASE_URL, SUPABASE_SECRET_KEY,
# ADMIN_BOOTSTRAP_EMAIL, ADMIN_BOOTSTRAP_PASSWORD (minimal 12 karakter)
npm run bootstrap:admin -w apps/api
```

Setelah berhasil masuk, **ganti kata sandinya lalu hapus `ADMIN_BOOTSTRAP_PASSWORD` dari `.env`.**

---

## Langkah 3, proyek Web

Buat proyek Vercel kedua dari repositori yang sama.

| Pengaturan                           | Nilai                     |
| ------------------------------------ | ------------------------- |
| Project Name                         | `jangkar-web`             |
| Root Directory                       | `apps/web`                |
| Include files outside Root Directory | **nyalakan**              |
| Framework Preset                     | Next.js                   |
| Build Command                        | kosongkan, bawaan Next.js |
| Output Directory                     | kosongkan                 |

### Environment Variables proyek Web

| Nama                   | Nilai                                                     | Catatan                                                           |
| ---------------------- | --------------------------------------------------------- | ----------------------------------------------------------------- |
| `API_ORIGIN`           | URL proyek API, misalnya `https://jangkar-api.vercel.app` | **tanpa** garis miring di akhir, **tanpa** prefiks `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_SITE_URL` | URL publik situs                                          | cadangan `metadataBase` bila SEO belum diisi di panel              |
| `TRACK_SECRET`         | string acak panjang, baru                                 | **HARUS SAMA PERSIS** dengan yang di proyek API                    |

Hanya tiga. Proyek web **tidak boleh** punya satu pun kredensial Supabase: ia tidak pernah
menyentuh basis data secara langsung.

> **`TRACK_SECRET` yang berbeda antara kedua proyek berarti NOL kunjungan tercatat, diam-diam.**
> Middleware situs mengirimkannya sebagai header ke `POST /track/visit`, dan API menolak dengan
> 403 kalau tidak cocok. Penolakan itu ditelan supaya tidak pernah menghalangi halaman, jadi
> satu-satunya gejalanya adalah grafik kunjungan yang rata nol. Kalau salah satunya kosong,
> endpointnya mati sama sekali, dan itu memang disengaja: gagal tertutup, bukan gagal terbuka.

> **`API_ORIGIN` dibaca saat BUILD, bukan hanya saat runtime.** Beranda, halaman Produk, dan
> halaman Menu (tab Outlet dan Keliling) mengambil datanya saat build. Karena itu **proyek API harus sudah hidup sebelum proyek web
> dibangun.** Kalau tidak, situs tetap terbangun tapi memakai konstanta cadangan di
> `modules/home/constants/menu-data.ts`, dan tombol marketplace tidak akan menavigasi ke mana pun.
> Kalau itu terjadi, cukup Redeploy proyek web setelah API hidup.

---

## Langkah 4, verifikasi setelah tayang

```bash
WEB=https://jangkar-web.vercel.app     # ganti dengan URL Anda

# 1. Situs publik dua bahasa
curl -s -o /dev/null -w "%{http_code}\n" $WEB/id
curl -s -o /dev/null -w "%{http_code}\n" $WEB/en          # keduanya 200

# 2. Pengunjung baru dialihkan menurut Accept-Language
curl -s -o /dev/null -w "%{redirect_url}\n" -H "Accept-Language: en-GB,en;q=0.9" $WEB/
# harus berakhir di /en

# 3. Proksi API hidup di origin situs
curl -s $WEB/api/health                                    # amplop success
curl -s $WEB/api/health/ready                              # database "ok"; 503 DB_UNAVAILABLE = basis data tak terjangkau
curl -s $WEB/api/stats/overview                            # UNAUTHENTICATED, bukan 404

# 4. Panel terkunci
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" $WEB/dashboard
# harus 307 ke /login?next=%2Fdashboard

# 5. Mutasi tanpa token CSRF ditolak
curl -s -X POST $WEB/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"a@b.com","password":"panjangsekali"}'
# harus CSRF_INVALID
```

Lalu dengan peramban:

1. Buka `/login`, masuk. Harus mendarat di `/dashboard` dengan angka yang benar.
2. Buka `/keliling`, matikan satu item, pastikan toast muncul di **kanan atas**.
3. Buka `/id/produk`. Tombol Shopee dan Tokopedia harus tampil pada kemasan yang tautannya terisi.
4. Kirim satu pesan dari form kontak, pastikan muncul di `/pesan`.

Kalau langkah 1 gagal dengan galat sesi, itu hampir pasti `API_ORIGIN` salah atau `COOKIE_DOMAIN`
terisi.

---

## Domain sendiri

Tambahkan domain **hanya ke proyek WEB**. Proyek API tidak perlu domain sendiri: ia tidak pernah dibuka
langsung oleh peramban.

**Host kanonik `https://www.kopijangkar.com` (Q-085).** Tambahkan `www.kopijangkar.com` sebagai domain utama
dan `kopijangkar.com` sebagai pengalihan 308 ke `www` di Vercel. Kanonik, `hreflang`, peta situs, robots, dan
data terstruktur memakai satu host dari `siteOrigin` (`apps/web/shared/seo/page-metadata.ts`): `site_url` di
`/seo`, lalu `NEXT_PUBLIC_SITE_URL`, lalu localhost. Variabel itu cadangan saat API mati ketika build, jadi
nilainya HARUS sama dengan `site_url`; host yang berbeda menerbitkan kanonik ke host yang salah.

Setelah domain aktif, perbarui:

- proyek web: `NEXT_PUBLIC_SITE_URL=https://www.kopijangkar.com`
- proyek API: `CORS_ORIGINS=https://www.kopijangkar.com`

`COOKIE_DOMAIN` tetap kosong. Redeploy keduanya.

### Mesin pencari sesudah domain aktif (F-08)

1. Periksa dari luar: `curl -sI https://kopijangkar.com/` menjawab 308 ke `www`; `/robots.txt` dan
   `/sitemap.xml` 200; `/id/xyz` 404 dengan halaman situs.
2. Jalankan `node tools/web/check-seo.mjs --base https://www.kopijangkar.com`: semua butir harus lolos.
3. Rich Results Test (search.google.com/test/rich-results) untuk `/id`, `/id/menu`, `/id/kontak`:
   `Organization`, `CafeOrCoffeeShop`, `Menu`, `FAQPage`, dan `BreadcrumbList` terbaca tanpa galat.
4. Owner mendaftarkan properti domain di Google Search Console (gratis) dan mengirim
   `https://www.kopijangkar.com/sitemap.xml`. Catat tanggalnya di `docs/features/07-bahasa-seo.md`.
5. Halaman tidak ditemukan dilayani `proxy.ts` sebagai rewrite berstatus 404 ke `/{locale}/tidak-ditemukan`.
   Periksa sekali di Vercel bahwa statusnya tetap 404 (lokal sudah terbukti di `next start`).

---

## Pengaturan Supabase yang masih perlu dinyalakan

**Bucket storage `public-media` sudah dibuat lewat migrasi** `20260903_0200_storage_bucket.sql`,
jadi tidak perlu dibuat tangan. Sebelum migrasi itu ada, `storage.buckets` benar-benar KOSONG, dan
itulah sebab tunggal kenapa unggah media selalu gagal: kodenya benar sejak awal, buketnya yang
belum pernah ada. Kalau suatu saat unggah gagal lagi, periksa dulu bucketnya ada:

```sql
select id, public, file_size_limit from storage.buckets;
-- harus memulangkan public-media, public = true, 4194304
```

Satu temuan advisor yang masih terbuka, dan ia setelan dashboard bukan kode:

**Authentication, Policies, Leaked password protection.** Nyalakan. Supabase akan memeriksa kata
sandi terhadap HaveIBeenPwned saat akun dibuat atau diubah. Ini penting justru karena batas laju
login melemah di serverless, lihat bagian berikutnya.

Sembilan belas temuan `rls_enabled_no_policy` bertingkat INFO **memang disengaja** dan tidak perlu
diapa-apakan. RLS menyala tanpa policy adalah intinya: hanya kunci rahasia di server yang bisa
menembus, dan tidak ada satu pun jalur dari peramban ke basis data. Alasannya tertulis di
`supabase/migrations/20260902_0150_rls.sql`.

---

## Keterbatasan yang diketahui

Empat hal yang sudah terukur dan sebaiknya Anda tahu, bukan ditemukan sendiri nanti.

Tiga risiko untuk rilis pertama sudah diterima secara tertulis di
[`docs/decisions/0011-risiko-diterima-rilis-pertama.md`](docs/decisions/0011-risiko-diterima-rilis-pertama.md):
Vercel Hobby untuk situs usaha (Q-069), batas laju per instance (butir 1 di bawah), dan
perlindungan kata sandi bocor yang masih mati. ADR itu juga mencatat kapan masing-masing harus
ditinjau ulang.

### 1. Batas laju melemah di serverless

`express-rate-limit` memakai penyimpanan di memori proses. Di serverless setiap instance punya
memorinya sendiri dan instance-nya berlipat mengikuti trafik, jadi "5 per menit" sebenarnya berarti
**5 per menit per instance**. Penyerang yang paralel mendapat kelipatan dari angka yang tertulis.

Ini tidak bisa diperbaiki dengan mengubah angkanya. Perbaikannya adalah store bersama seperti
`rate-limit-redis` dengan Upstash, dan itu menambah satu layanan sehingga menunggu keputusan Anda.
Sampai itu ada, pagar sesungguhnya untuk akun admin adalah kata sandi yang kuat dan perlindungan
kata sandi bocor di atas. API mencetak peringatan sekali saat start di produksi supaya ini tidak
terlupakan.

### 2. Unggahan berkas dibatasi 4 MB, bukan 5

Batas body permintaan Vercel Functions adalah **4,5 MB**. Berkas di atas itu ditolak Vercel dengan
413 sebelum kode kita jalan, jadi penggunanya melihat halaman galat Vercel alih-alih pesan kita.
Batasnya sudah diturunkan ke 4 MB di kedua sisi supaya penolakannya terjadi di form, dengan pesan
yang benar dan dua bahasa.

### 3. Keluaran build bergantung data API

Beranda, halaman Produk, dan halaman Menu mengambil datanya saat build. Akibatnya di lokal ada dua lapis cache
yang bisa membuat verifikasi menyesatkan:

```bash
rm -rf apps/web/.next/cache/fetch-cache   # cache fetch Next, umur 300 detik
npx turbo run build --force               # cache Turborepo tidak tahu data berubah
```

Di produksi keduanya tidak berbahaya: halaman memakai ISR `revalidate: 300`, jadi ia menyegarkan
dirinya sendiri dalam lima menit tanpa perlu deploy ulang. Yang tersesat hanya pemeriksaan lokal.

### 4. Nav, footer, dan marquee masih dari kode

Sejak 2026-09-04 hampir seluruh isi situs dibaca dari basis data: menu outlet, menu keliling,
produk ecommerce, teks sembilan seksi, timeline, outlet, kontak, sosial media, dan SEO. Konstanta
di `modules/home/constants/menu-data.ts` dan kamus `i18n/dictionaries/` **tetap ada sebagai
cadangan** kalau API tidak bisa dihubungi saat build, dan tidak boleh dihapus.

Yang MASIH hanya bisa diubah lewat deploy, atas keputusan pemilik proyek:

- **Label navigasi, teks footer, dan kata marquee.** Ketiganya belum punya baris di `page_content`.
  Menambahkannya berarti tiga seksi baru di basis data dan nol perubahan kode komponen.
- **Foto hero dan brand mark.** Sengaja: foto hero adalah elemen LCP, dan impor statis Next yang
  memberi ukuran serta blur placeholder saat build. Foto kebun Semendo dan logo keliling sudah
  bisa diganti dari `/content`.

---

## Deploy ulang dan rollback

**Deploy ulang.** Push ke branch produksi. Kalau hanya data yang berubah dan bukan kode, situs
menyegarkan dirinya sendiri dalam lima menit lewat ISR; deploy ulang hanya mempercepatnya.

**Rollback.** Vercel menyimpan setiap deployment. Buka Deployments, pilih yang sebelumnya, lalu
Promote to Production. Ini **tidak** membalikkan basis data. Kalau masalahnya ada di migrasi, tulis
migrasi baru yang membatalkannya, jangan mengandalkan rollback deployment.

**Urutan saat mengubah keduanya.** API lebih dulu, web belakangan. Web membaca API saat build, jadi
membalik urutannya berarti web dibangun terhadap API versi lama.

---

## Pemecahan masalah

**`/health` di proyek API menjawab 404.**
Berarti rewrite `"/(.*)"` ke `"/api"` di `apps/api/vercel.json` tidak meneruskan path aslinya ke
Express, jadi Express melihat `/api` untuk setiap permintaan. Periksa Runtime Logs proyek API:
kalau setiap baris menunjukkan path `/api`, itu penyebabnya. Gantikan isi `vercel.json` dengan:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [{ "source": "/(.*)", "destination": "/api/index" }]
}
```

lalu deploy ulang dan ulangi `curl $API/health`.

**Panel bisa dibuka tapi selalu terlempar ke `/login`.**
Cookie tidak sampai. Periksa berurutan: `API_ORIGIN` menunjuk proyek API yang benar dan tanpa garis
miring di akhir; `COOKIE_DOMAIN` **kosong**; `NODE_ENV=production` terisi di proyek API. Buka DevTools
Network, panggilan `/api/auth/login` harus ke origin situs, bukan ke `*.vercel.app` yang lain.

**Seluruh daftar kosong padahal login berhasil.**
Ini gejala klien Supabase yang konteks auth-nya tertimpa. Seharusnya sudah tidak mungkin terjadi
karena alur masuk memakai klien sekali pakai, tapi kalau muncul, periksa `createAuthClient` di
`apps/api/src/shared/db/supabase.ts` masih dipakai oleh `signIn` dan `refresh`. Alasannya ada di
komentar berkas itu.

**Tombol marketplace tidak menavigasi.**
Bukan kerusakan. Tautan tokonya belum diisi. Buka `/ecommerce` di panel, isi URL Shopee dan
Tokopedia pada produk yang dijual (hanya alamat `https:` yang menjadi tautan), lalu tunggu lima menit atau Redeploy proyek web.

**Build web gagal dengan galat fetch.**
Tidak seharusnya terjadi: setiap pengambilan data saat build punya cadangan dan menangkap galatnya.
Kalau tetap terjadi, baca Build Logs dan cari baris berawalan `[produk]` (halaman Produk), `[menu]`
atau `[keliling]` (halaman Menu dan beranda), `[roastery]` (seksi produk beranda), `[tentang]`
(perjalanan di halaman Tentang), `[outlet]`, atau `[settings]` (kontak dan setelan situs); semuanya
mencetak sebab kegagalannya.
