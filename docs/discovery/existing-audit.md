# Audit kondisi existing: Jangkar Coffee Industry

| | |
| --- | --- |
| Status | Draf, bagian dari Project Discovery and Assessment |
| Tanggal | 2026-11-25 |
| Cakupan | Repositori `main` @ `8d76f24`, situs produksi `www.kopijangkar.com`, isi basis data lewat endpoint publik API lokal |
| Laporan induk | [`assessment-report.md`](assessment-report.md) |

Semua pernyataan di bawah berasal dari berkas repositori, perintah yang dijalankan di sesi ini, atau respons HTTP yang diamati hari ini. Yang belum bisa diperiksa ditulis di bagian 14.

## 1. Temuan utama

1. **Situs publik masih satu halaman.** Hanya `/[locale]` yang ada. `/id/about` dan `/en/menu` menjawab 404 di produksi. Rute dalam (M5 di `MILESTONE.md`) belum pernah dibangun.
2. **Teks yang tayang sudah berbeda dari kode.** Pemilik sudah menyunting isi lewat `/content`. Headline hero produksi berbunyi "Caffein Supply and Micro Roastery" (ejaan "Caffein"), lede hero 561 karakter, isi About 942 karakter. Kamus di kode masih versi lama yang berpusat pada Semendo dan kini hanya cadangan.
3. **Katalog sudah multi-origin.** Basis data memuat 40 produk, termasuk enam biji sangrai per origin (Toraja Sapan, Papua Wamena, Gayo, Kerinci, Sidikalang, Bengkulu). `CLAUDE.md` masih mencatat 34 produk.
4. **SEO teknis paling dasar belum ada.** `sitemap.xml` dan `robots.txt` menjawab 404 di produksi. Tidak ada satu pun blok JSON-LD. Deskripsi meta di basis data berisi slogan, bukan deskripsi bisnis.
5. **Tidak ada data transaksi sama sekali.** Nol tabel order, pembayaran, settlement, atau modal. `CLAUDE.md` bahkan melarang grafik penjualan karena tidak ada datanya. Business Intelligence dibangun dari nol di atas fondasi yang ada.
6. **Harga biji kopi disimpan sebagai teks.** Sepuluh produk Roastery Corner memakai `price_note` seperti "37k / 100gr" dengan `base_price` kosong. Angka itu tidak bisa dihitung, diurutkan, atau dipakai di structured data.
7. **Tidak ada satu pun tes otomatis** di `apps/web` maupun `apps/api`. Mesin perhitungan finansial tidak boleh lahir tanpa tes.
8. **`npm run lint` merah, typecheck hijau.** 407 dari 409 berkas bermasalah ada di folder vendor `components/reactbits` dan `components/lightswind`, dua sisanya hook vendor dengan `@ts-nocheck`. Kode proyek sendiri bersih.
9. **Fondasi backend layak dipertahankan.** Lapisan modul Express, RLS tanpa policy, proksi `/api` lewat origin situs, CSRF, audit log, dan uang sebagai integer rupiah semuanya sudah benar dan cocok untuk BI.
10. **Tanggal kunjungan tersimpan dalam hari UTC.** `site_visit.day` memakai `default current_date` di server basis data, sehingga kunjungan pukul 00.00 sampai 06.59 WIB tercatat pada hari sebelumnya. Kecil untuk statistik kunjungan, tapi pola yang sama akan merusak laporan harian BI kalau ditiru.

## 2. Arsitektur dan stack

```
peramban ──> apps/web (Next.js 16, Vercel) ──/api/* rewrite──> apps/api (Express 5, satu Vercel Function)
                 │  situs publik /id /en                              │ kunci rahasia
                 │  panel admin /dashboard ...                        v
                 └── middleware.ts mencatat kunjungan ──POST /track──> Supabase (Postgres + Auth + Storage)
```

| Lapisan | Teknologi dan versi (dari `package.json`) | Catatan |
| --- | --- | --- |
| Monorepo | npm workspaces, Turborepo `^2.10.12`, Node `24.x`, npm `11.17.0` | `packages/` belum ada |
| Web | Next.js `16.3.3`, React `19.2.8`, Tailwind 4, TypeScript 5 | App Router tanpa `src/`, dua layout akar (`(site)` dan `(admin)`) |
| Data di panel | TanStack Query `^5.102.8`, react-hook-form, sonner, recharts `^3.10.1`, react-svg-worldmap | |
| Animasi situs | GSAP + ScrollTrigger (hero), framer-motion (timeline), CSS (aurora) | Dua runtime animasi, sesuai catatan `PROJECT-SPEC.md` |
| API | Express `^5.2.1`, zod `^4.5.4`, helmet, express-rate-limit, multer, cookie-parser | Modul `routes/controller/service/repository/schema/contract` |
| Basis data | Supabase Postgres, project `fylxkwqwuaidbfpmdwhu`, 14 berkas migrasi | RLS menyala di semua tabel, tanpa policy |
| Auth | Supabase Auth, token di cookie httpOnly `SameSite=Lax`, peran di `admin_user` | |
| Hosting | Vercel, dua proyek dari satu repo | Produksi aktif, header `X-Vercel-Id: sin1::...` |

## 3. Peta rute

### Situs publik

| Rute | Isi | Status produksi |
| --- | --- | --- |
| `/` | Dialihkan ke `/id` atau `/en` menurut `Accept-Language` | 307 ke `/id` |
| `/id`, `/en` | Beranda satu halaman, sembilan seksi berurutan: hero (film GSAP), rantai, About + timeline, Menu outlet, Roastery (ecommerce), Outlet + peta, Keliling, Origin, Kontak + form | 200 |
| `/id/about`, `/en/menu`, dan rute dalam lain | Tidak ada | 404 |
| `/sitemap.xml`, `/robots.txt` | Tidak ada | 404 |

Navigasi publik (`modules/navigation/constants/nav-items.ts`) berupa tautan anchor ke seksi: Industri, Menu, Roastery, Outlet, Keliling, Kontak.

### Panel admin (tanpa prefiks locale, daftar di `shared/constants/routes.ts`)

| Grup sidebar | Rute | Peran yang melihat menu |
| --- | --- | --- |
| Ringkasan | `/dashboard` | owner, staff |
| Navigasi menu (satu-satunya grup lipat) | `/category`, `/menu`, `/keliling` | owner, staff |
| Katalog | `/ecommerce` | owner, staff |
| Isi situs | `/content`, `/timeline`, `/seo`, `/kontak` | owner saja |
| Isi situs | `/outlet` | owner, staff (staff baca saja) |
| Akun | `/profil`, `/pesan` | owner, staff |
| Akun | `/pengguna` | owner saja |
| Publik | `/login` | tanpa sesi |

### API Express

| Prefiks | Baca publik | Butuh sesi | Owner saja |
| --- | --- | --- | --- |
| `/health`, `/csrf` | ya | | |
| `/auth` | | `GET /me` | |
| `/products` | `GET /`, `GET /:id` | `PATCH /:id/sold-out`, `PATCH /:id/channels` (owner, staff) | `POST`, `PATCH /:id`, `DELETE` |
| `/categories`, `/outlets` | `GET` | | `POST`, `PATCH`, `DELETE` |
| `/content` | `GET /public` | `GET /`, `GET /:key` | `PATCH /:key` |
| `/settings` | `GET /public` | `GET /seo`, `/contact`, `/social` | semua mutasi |
| `/timeline` | `GET /` | `GET /:id` | mutasi |
| `/media` | | `GET`, unggah (owner, staff) | `DELETE` |
| `/contact` | kirim pesan (rate limited) | `GET /messages` | `DELETE /messages/:id` |
| `/stats` | | `GET /overview` | |
| `/users` | | `GET /me` | daftar, ubah, hapus |
| `/track` | `POST /visit` dengan header `TRACK_SECRET` | | |

## 4. Autentikasi dan otorisasi

- Masuk dengan email dan kata sandi lewat Supabase Auth. Token akses disimpan di cookie httpOnly, dikirim first-party berkat proksi `/api`.
- `requireAuth` memeriksa cookie lebih dulu, lalu `supabase.auth.getUser(token)`, lalu baris `admin_user` yang aktif. Akun tanpa baris atau nonaktif ditolak 403.
- Dua peran tetap (`owner`, `staff`), satu peran per pengguna, disimpan sebagai kolom teks dengan check constraint. Ini model peran tingkat 1 menurut workbench.
- Mutasi dijaga `requireCsrf`. Penghapusan owner aktif terakhir dicegah di `user.service.ts`.
- Pagar sesungguhnya ada di router Express. Sidebar menyembunyikan menu yang pasti ditolak, tapi itu kenyamanan, bukan keamanan.
- Batas laju memakai memori proses. Di serverless artinya per instance (sudah dicatat di `DEPLOY.md`).

Akibat untuk BI: model ini cukup untuk memisahkan data keuangan sebagai halaman owner saja, tanpa mengubah alur login. Pertanyaan siapa yang boleh melihat angka keuangan ada di Q-001.

## 5. Basis data

### Tabel yang hidup

| Kelompok | Tabel | Catatan penting |
| --- | --- | --- |
| Katalog | `category`, `category_translation`, `product`, `product_translation`, `product_variant`, `product_channel`, `product_marketplace_link` | UUID, `sku` unik, `base_price` integer rupiah, `price_note` teks, kanal `outlet` dan `keliling`, marketplace hanya `shopee` dan `tokopedia` |
| Tempat | `outlet`, `outlet_translation` | `coords_approximate`, jam buka sebagai teks per bahasa |
| Konten | `page_section`, `page_content`, `page_content_translation` | Jenis medan `text`, `longtext`, `list`, `image` |
| Media | `media`, `media_translation` | Alt wajib di constraint. Tabelnya masih kosong menurut `CLAUDE.md` |
| Setelan | `site_seo`, `site_seo_translation`, `site_contact`, `site_social_link` | Singleton |
| Riwayat | `timeline_entry`, `timeline_entry_translation` | Tahun masih placeholder menurut `CLAUDE.md` |
| Panel | `admin_user`, `audit_log` | `audit_log.action` hanya `create`, `update`, `delete`, `login` |
| Masuk | `contact_message`, `site_visit` | IP tidak pernah disimpan mentah |
| Dihapus | `keliling_unit`, `keliling_schedule` | Dibuang migrasi `20260903_0110` |

Konvensi yang sudah ada dan cocok dipakai BI: UUID sebagai kunci, uang sebagai integer rupiah tanpa float, `updated_at` lewat satu trigger, `locale_code` sebagai domain, agregasi di Postgres (`visits_by_day`) bukan di Node, fungsi `security definer` dengan `execute` dicabut dari `anon` dan `authenticated`.

### Isi data hari ini (dibaca lewat `GET /products`, `/categories`, `/settings/public`, `/content/public`)

| Hal | Nilai |
| --- | --- |
| Produk | 40, semuanya `published` |
| Per kategori | Signature Series 4, Black & White Coffee 13, Non-Coffee 8, Snacks 4, Roastery Corner 10, tanpa kategori 1 (`KEL-034` Americano kanal keliling) |
| Kategori | 6. Kategori "Coffee" tidak berisi produk |
| Produk ecommerce | 4 (`RST-001`, `RST-G250`, `RST-200`, `RST-080`), keempatnya sudah punya tautan Shopee dan Tokopedia. Tautan Tokopedia memakai pemendek `vt.tokopedia.com` |
| Biji per origin | 6 (`ROA-033` sampai `ROA-038`), harga di `price_note` per 100 gr, Rp15k sampai Rp37k |
| Varian produk | 0 baris |
| Sosial | Instagram `@jangkarcoffeeindustry`, TikTok `@kupijangkar` |
| Surel resmi | Masih kosong |
| Judul SEO (id) | "Jangkar Coffee Industry \| Multi-Origin Coffee & Roastery Palembang" |
| Deskripsi SEO (id) | "Jangkar Tidak Dibuat untuk Menahanmu Berhenti, Tapi untuk Memberimu Titik Pijak Saat Angin Bertiup Kencang." |

Yang tidak ada dan dibutuhkan BI: modal per produk (bahan baku, kemasan), harga per kanal, harga numerik untuk biji, pemetaan SKU internal ke SKU platform, dan seluruh tabel transaksi.

## 6. Fitur existing yang wajib dipertahankan

| Fitur | Di mana | Kenapa penting |
| --- | --- | --- |
| Situs dua bahasa dengan prefiks locale dan pengalihan `Accept-Language` | `middleware.ts`, `i18n/` | Fondasi SEO multibahasa (hreflang sudah ada) |
| Isi situs dari basis data dengan kamus sebagai cadangan | `i18n/site-dictionary.ts`, `modules/home/lib/*` | Pemilik sudah memakainya, dan build tidak gagal saat API mati |
| Menu outlet dan menu keliling dari satu katalog dengan penanda kanal | `product_channel`, `/menu`, `/keliling` | Aturan dua ember Coffee dan Non-Coffee di `keliling-menu.ts` |
| Slug dibuat server lalu dikunci | `apps/api/src/shared/utils/slug.ts` | Mencegah kegagalan diam pada kategori `non-coffee` |
| Penanda habis oleh staff | `PATCH /products/:id/sold-out` | Operasi harian staff |
| Produk ecommerce dengan tautan marketplace | `/ecommerce`, `product_marketplace_link` | Tombol situs berubah jadi tautan sungguhan |
| Unggah gambar langsung di form, batas 4 MB | `MediaUploadField`, modul `media` | Batas body Vercel 4,5 MB |
| Kotak masuk pesan kontak | `/pesan`, modul `contact` | Data pribadi pengunjung, IP di-hash |
| Pencatat kunjungan dan peta choropleth | `middleware.ts`, `/track`, `VisitorMap.tsx` | `trackingConfigured` membedakan situs sepi dari pencatat mati |
| Kelola pengguna dan profil sendiri | `/pengguna`, `/profil` | Termasuk ganti kata sandi owner |
| Pola overlay tanpa bug fokus | `FormDrawer`, `FormDialog`, `ConfirmDialog`, `DetailDrawer` | `onClose` lewat ref, jangan dibalik |
| Aturan bentuk input pemilik | `PROJECT-SPEC.md` bagian "Input di admin" | Drawer kanan untuk form panjang, modal sampai 3 medan, toast kanan atas |

## 7. Situs publik: evaluasi

### Struktur

- Sembilan seksi dalam satu dokumen panjang. Inilah yang diminta brief untuk diubah: beranda menjadi pratinjau, isi lengkap pindah ke halaman sendiri.
- Urutan sekarang (rantai produksi lebih dulu, baru menu) lahir dari positioning "industri kopi terintegrasi vertikal". Positioning baru (80 persen Roastery) mengubah titik beratnya: roastery dan produknya harus muncul lebih awal dari armada keliling.
- Marquee kata kunci duduk tepat di batas hero dan seksi berikutnya. Kalau workbench dipakai, ini melanggar aturan visual nomor 12 (tidak ada pita di tepi hero).
- `components/ui/mobile-nav.tsx` sudah ada. Catatan "Navigasi mobile belum ada" di `CLAUDE.md` perlu dicek ulang secara visual sebelum dianggap masih berlaku.

### Audit teks yang tayang (versi id dari basis data)

| Medan | Panjang | Masalah |
| --- | --- | --- |
| `hero.headline` | 31 karakter | "Caffein Supply and Micro Roastery": bahasa Inggris di situs Indonesia, ejaan "Caffein", dan versi `en` identik. Belum jelas apakah ini tagline resmi (Q-020) |
| `hero.lede` | 561 karakter | Tiga gagasan sekaligus, ada em dash, salah ketik "riuknya", dua spasi beruntun |
| `about.heading` | 116 karakter dalam dua baris | Kalimat filosofis yang terlalu panjang untuk judul |
| `about.body` | 942 karakter | Istilah teknis roasting (RoR, airflow, development time) di teks umum, isinya mengulang kartu rantai |
| `chain.cards.*.body` | 275 sampai 350 karakter | Kartu jadi paragraf. Isi kartu "Roastery Presisi Sako" dan About tumpang tindih |
| `origin.body` | 622 karakter | Em dash, klaim "guarantees zero off-flavors" di versi `en` |
| `origin.eyebrow` | 41 karakter | Eyebrow dengan tanda kurung |
| `roastery.heading` | | "dimana aja" ditulis serangkai (bakunya "di mana") |
| `keliling.today` | | "Pelopor Kopi Keliling Kekinian di Kota Palembang": klaim pencapaian yang belum terverifikasi. Versi `en` "First Coffee Mobile cart" juga klaim, dan ejaannya berbeda gaya |
| `meta.description` (SEO) | 108 karakter | Slogan tentang jangkar, tidak menyebut kopi, roastery, atau Palembang |

### Klaim yang perlu dikonfirmasi pemilik sebelum dipakai lagi

Dari teks tayang dan kamus: sertifikat "Halal Indonesia" (kata marquee di kode), "small batch", kemasan "one-way valve", metode pascapanen Natural, Wash, Honey, Anaerobic, "dibeli langsung dari petani", "pelopor kopi keliling di Palembang", "specialty green beans", dan "zero off-flavors". Brief melarang klaim yang belum dikonfirmasi, jadi semuanya masuk Q-022.

### Jejak Semendo yang masih ada

- Di basis data: satu kalimat di `hero.lede`, gambar `origin.image` (`/rantai/kebun-semendo.webp`) beserta alt-nya, entri timeline 2024 "Sampai ke kebun Semendo" (nilai seed, nilai tayang belum dibaca).
- Di kode yang masih tampil karena belum punya baris di basis data: tagline footer "dari kebun Semendo sampai armada keliling", baris "Kebun: Semendo, Muara Enim", kata marquee "Semendo".
- Di kamus cadangan: hampir seluruh seksi. Kamus ini tayang lagi bila API mati saat build, jadi ia ikut ditulis ulang, bukan dibiarkan.
- Di produk: nama listing Shopee masih "Kopi Bubuk Robusta Semendo 999 Cap Jangkar". Itu nama produk sungguhan, tidak dihapus, hanya tidak lagi jadi identitas merek.

### SEO dan GEO

| Hal | Kondisi |
| --- | --- |
| Metadata | Satu set judul dan deskripsi untuk seluruh situs (dari `/seo`), template judul `%s · Jangkar Coffee Industry` siap dipakai halaman dalam |
| Canonical dan hreflang | Ada untuk `/id` dan `/en` |
| Open Graph dan Twitter | Ada, gambar jatuh ke `app/opengraph-image.jpg` karena `og_image_url` kosong |
| Heading | Satu `h1` per halaman, isinya headline hero |
| Sitemap dan robots | Tidak ada (404) |
| Structured data | Tidak ada. Belum ada `Organization`, `LocalBusiness` atau `CafeOrCoffeeShop`, `Product`, `Menu`, `BreadcrumbList` |
| Konten untuk mesin jawaban | Belum ada halaman yang menjawab pertanyaan faktual (alamat, jam buka, origin yang dijual, cara beli, apakah melayani grosir) secara terstruktur |
| Konsistensi entitas | Nama tampil sebagai "Jangkar Coffee Industry", "Kopi Jangkar", "Jangkar Keliling", handle TikTok `kupijangkar`. Perlu satu nama resmi dan daftar alias (Q-021) |

## 8. Panel admin: evaluasi

### Halaman dan operasi

| Halaman | Operasi | Peran |
| --- | --- | --- |
| `/dashboard` | Baca: jumlah produk, kategori, outlet, pesan baru, kunjungan per hari dan per negara, kelengkapan terjemahan, jumlah per kanal, audit terbaru | owner, staff |
| `/category` | CRUD kategori dua bahasa | owner (staff baca) |
| `/menu` | CRUD produk menu, penanda habis, lencana "Tanpa kategori, tidak tampil" | owner, staff untuk habis |
| `/keliling` | Atur item kanal keliling, impor dari menu utama | owner, staff |
| `/ecommerce` | CRUD produk ecommerce dan tautan marketplace | owner |
| `/outlet` | CRUD outlet, koordinat, penanda perkiraan | owner (staff baca) |
| `/content` | Sunting 88 medan dua bahasa, termasuk 2 gambar | owner |
| `/timeline` | CRUD tonggak (modal lebar atas permintaan pemilik) | owner |
| `/seo` | Judul, deskripsi, kata kunci, gambar berbagi, indeks | owner |
| `/kontak` | Nomor, surel, alamat, delapan platform sosial | owner |
| `/profil` | Ubah nama dan kata sandi sendiri | semua |
| `/pengguna` | Kelola akun dan peran | owner |
| `/pesan` | Baca dan tandai pesan kontak, hapus | semua baca, owner hapus |

### Komponen dan pola

- Komponen bersama di `shared/components/`: `DataTable` (dengan skeleton dan label kosong), `FormDrawer`, `FormDialog`, `ConfirmDialog`, `DetailDrawer`, `DropzoneField`, `MediaUploadField`, `PasswordField`, `LocaleTabs`, `StatCard`, `ChartCard`.
- Gaya panel terpisah di `app/admin.css` (sekitar 4 KB gzip, nol byte untuk pengunjung situs).
- Halaman terbesar: `/kontak` 494 baris, `/timeline` 411, `/pengguna` 406, `/seo` 373. Logika form masih ditulis per halaman, belum dipecah per fitur.
- Keadaan kosong saat ini berupa teks "Belum ada data.". Aturan workbench meminta ilustrasi untuk empty state; itu bagian redesign.

### Kecocokan dengan BI

- Sidebar sudah berupa grup dengan satu grup lipat. Menambah grup "Bisnis" atau "Keuangan" cocok dengan pola ini.
- `/dashboard` yang sekarang adalah dashboard isi situs. Brief meminta ia tetap di `/dashboard`, dan BI punya rute sendiri. Middleware hanya melihat segmen pertama, jadi rute bersarang `/dashboard/...` tidak butuh entri baru di `ADMIN_ROUTES`.
- `ChartCard` dan `DataTable` menerima tinggi tetap, sesuai aturan dashboard di `PROJECT-SPEC.md`. Keduanya bisa jadi dasar halaman laporan.

## 9. Design system existing

- Konsep terpilih 06 Arus dengan palet Cap Jangkar 999 (`crest`): gold antik `#B08A16` sebagai aksen, maroon `#320505` sebagai teks utama, ground `#FBFAF8`. Token adalah peran, bukan warna harfiah.
- Tanpa serif. Kode memakai Geist dan Geist Mono di kedua layout akar, sementara `CLAUDE.md` menyebut Inter. Kode yang benar, dokumennya usang.
- Pagar WebGL di `PROJECT-SPEC.md`: hanya di hero, mati saat `prefers-reduced-motion`, `saveData`, memori atau CPU rendah, dengan poster statis. Sampai hari ini tidak ada kode proyek yang mengimpor `three`, `ogl`, atau `@react-three/*`.
- Folder vendor berisi 377 entri (166 di `reactbits`, 211 di `lightswind`), dan kode proyek hanya mengimpor satu komponen darinya (`reactbits/Magnet`).

## 10. Deployment dan environment

- Dua proyek Vercel, langkah dan variabel lengkap di `DEPLOY.md`. Region fungsi web teramati `sin1`.
- API berjalan sebagai satu Vercel Function (`apps/api/vercel.json` menulis ulang semua jalur ke `/api`). Tidak ada proses yang tetap hidup, tidak ada antrean, tidak ada cron terkonfigurasi.
- `apps/api/.env` dan `apps/web/.env.local` ada di disk dan diblokir git.
- Hanya ada satu basis data Supabase, yaitu produksi. Tidak ada basis data staging atau lokal.

## 11. Dependensi

| Temuan | Dampak |
| --- | --- |
| `three`, `@react-three/fiber`, `@react-three/drei`, `ogl`, `cobe`, `@tsparticles/*`, `simplex-noise` terpasang tapi tidak diimpor kode proyek | Tidak masuk bundle selama tidak diimpor, tapi memperbesar instalasi dan permukaan audit |
| `ai` dan `@ai-sdk/openai` terpasang di `apps/web` | Tidak dipakai kode proyek. Kemungkinan bawaan komponen vendor. Kandidat dicabut |
| `react-syntax-highlighter`, `react-flip-toolkit`, `react-resizable-panels`, `embla-carousel-react`, `input-otp`, `react-day-picker` | Perlu dicek pemakaiannya di akhir proyek, sesuai aturan hapus komponen tak terpakai |
| `leaflet` | Masih dipakai `OutletMap`, jangan dicabut |
| ESLint memeriksa folder vendor | `npm run lint` gagal dengan 532 galat yang bukan dari kode proyek |

## 12. Keterbatasan teknis, performa, dan keamanan

| Hal | Keadaan | Relevansi untuk revamp |
| --- | --- | --- |
| Batas laju per instance serverless | Sudah tercatat, menunggu keputusan store bersama | Login panel yang kini juga membuka data keuangan menambah alasan memperbaikinya |
| Batas body 4,5 MB Vercel | Unggah dibatasi 4 MB | File ekspor laporan platform bisa lebih besar, perlu unggah langsung ke Storage |
| Tanpa proses latar | Express hanya hidup per permintaan | Sinkronisasi terjadwal butuh pemicu dari luar (Vercel Cron, pg_cron, atau sejenisnya) |
| Durasi fungsi | Tergantung paket Vercel yang belum diketahui | Sinkronisasi besar harus dipecah per halaman data |
| Satu basis data produksi | Tidak ada staging | Data contoh BI tidak boleh pernah menyentuh basis data ini |
| Tanpa tes | Nol berkas tes | Kerangka tes harus masuk sebelum mesin perhitungan |
| Zona waktu | `site_visit.day` memakai hari UTC | BI harus menurunkan tanggal lapor dari `timestamptz` dengan `Asia/Jakarta` secara eksplisit |
| Perlindungan kata sandi bocor Supabase | Masih mati menurut `CLAUDE.md` | Dinyalakan sebelum data keuangan masuk |
| Kredensial platform | Belum ada tempat penyimpanan | Harus terenkripsi dan tidak pernah dikirim ke peramban |

## 13. Dokumen yang sudah usang

- `CLAUDE.md`: jumlah produk (34, kini 40), item "Isi tautan Shopee dan Tokopedia" (sudah terisi), font Inter (kode memakai Geist), rute `/management-product` di satu kalimat (kini `/menu`), "Navigasi mobile belum ada" (komponennya sudah ada).
- `docs/design/information-architecture.md` dan `MILESTONE.md` M5: tujuh rute yang belum pernah dibangun. Revamp ini menggantikan rencana itu.
- `future-scope.md` §9: sudah tercatat menyimpang dari arsitektur nyata.
- Bagian "Bisnisnya bukan kedai kopi" di `CLAUDE.md` menulis rantai berawal dari kebun Semendo. Positioning baru perlu ditulis ulang di sana setelah disetujui.

Tidak ada yang diubah di sesi ini. Perbaikan dokumen masuk rencana setelah gate.

## 14. Yang belum diperiksa di sesi ini

- **Tampilan visual situs dan panel**, termasuk halaman login, belum dilihat lewat tangkapan layar. Izin Chrome tidak dijawab sebelum batas waktu. Evaluasi visual dan uji 360 px dilakukan di tahap design direction.
- **Isi basis data langsung lewat SQL.** Konektor Supabase menolak akses untuk proyek ini. Isi dibaca lewat endpoint publik API, jadi produk berstatus draft, isi timeline, dan tabel panel tidak terbaca.
- **Metrik Core Web Vitals produksi** belum diukur di sesi ini.
- **Advisor keamanan Supabase** belum dibaca ulang. Dua catatan di `CLAUDE.md` dianggap masih berlaku sampai dicek.
