# Fitur: Halaman Produk (roastery)

| | |
| --- | --- |
| Status | Gate visual lulus 2026-12-03 (Ferdi: "Approve"; tombol toko arah A). Commit 2c4e40f (kode), b52176f (dokumen dan migrasi) |
| Fitur PRD | F-02 |
| Tanggal | 2026-12-03 |

Model dan tier: Opus 5.5, strong. Rute orchestration: halaman fitur situs publik, jadi `feature-gap-analysis` (rencana sesi A). Arah desain A "Lantai sangrai" sudah dipilih dan beranda F-01 lulus gate visual 2026-12-03, jadi halaman ini memakai token, kerangka seksi, header, dan footer yang sudah ada. Komposisi tiap seksi diputuskan di T5 lewat `design-composition` sebelum kode, lalu gate visual sesudah `/wb-build` (sesi B). Sesi ini tidak menulis kode aplikasi.

## Ringkasan

Membangun `/id/produk` dan `/en/products`: semua produk roastery dalam satu halaman, dengan bagian sendiri dan tautan langsung per produk (Q-062), harga bila ada, dan tiga cara membeli (toko daring, Roastery Corner di outlet Sako, grosir lewat WhatsApp). Seluruh isi dari basis data, dengan kamus dan konstanta sebagai cadangan.

**Intent.**

| Field | Isi |
| --- | --- |
| Target | Halaman Produk dua bahasa; tautan beranda "Lihat semua produk" dan "Lihat cara membeli" (`#cara-membeli`) yang sekarang 404 |
| Goals | Pengunjung melihat apa yang bisa dibeli untuk dibawa pulang, berapa harganya, dan menuju toko daring dalam satu ketukan. Pembeli besar menemukan jalan grosir. Setiap produk bisa ditautkan langsung |
| Constraints | Arah A dan beranda yang lulus gate; `CLAUDE.md` (isi dari basis data, kamus dan konstanta tetap cadangan, performa, reduced motion, 360 px); R-078, R-081, R-082, R-085; Q-062 (tanpa halaman per produk); Q-028 (gambar AI tidak menggambarkan produk Jangkar); branch `revamp-situs` (Q-070) |
| Unknowns | Q-074 sampai Q-076 di "Butuh konfirmasi"; sisanya diputuskan di "Keputusan kelas C" |
| Agent decides | Komposisi tiap seksi di dalam arah A (T5), nama komponen, susunan CSS, copy Inggris |
| Needs a source | Harga kemasan (Q-075), empat asal yang belum ada di katalog (Q-074), nasib seksi isi lama (Q-076), deskripsi per produk (medan `description`, tampil bila owner mengisinya) |

**Data hari ini (API lokal, 2026-12-03).** Kategori `roastery-corner` memuat sepuluh produk terbit. Empat kopi kemasan (`is_ecommerce`): Kopi Bubuk 80gr, Kopi Bubuk 200gr, Robusta Gold Series 250gr, Single Origin Arabika - Robusta; keempatnya punya tautan Shopee dan Tokopedia, tidak satu pun punya harga, deskripsi, atau varian. Enam biji per asal (bukan `is_ecommerce`, kanal outlet) dengan catatan harga per 100 gram: Arabika Toraja Sapan dan Papua Wamena 37k, Arabika Gayo 34k, Robusta Kerinci dan Sidikalang 19k, Robusta Bengkulu 15k (slug `robusta-roasted-beans`, dikunci R-081 sebelum judulnya diganti).

**Urutan seksi** (model halaman `sections`, rencana gerak `none`, mode gerak `regular` per seksi; tanpa sinematik, sesuai arahan Ferdi tahap 5 bahwa tidak semua halaman sinematik).

| # | Seksi | Pertanyaan pengunjung | Bentuk (`data-form`) | Menaut ke |
| --- | --- | --- | --- | --- |
| 1 | Kepala | Halaman apa ini, apa yang ada di sini? | `split` judul dan lede, tiga tautan lompat | `#kemasan`, `#biji`, `#cara-membeli` |
| 2 | Kopi kemasan (`#kemasan`) | Apa yang bisa dibeli daring, berapa harganya? | `bento` satu unggulan, sisanya lebih kecil; tiap produk `id` = slug | Shopee, Tokopedia |
| 3 | Biji per asal (`#biji`) | Asal mana saja, berapa per 100 gram? | `list` daftar berharga dua kelompok (Robusta, Arabika); tiap baris `id` = slug | - |
| 4 | Cara membeli (`#cara-membeli`) | Di mana dan bagaimana membelinya? | `band` tiga jalan bergaris rambut | `#kemasan`, Kontak, WhatsApp |

Tiga seksi isi selain kepala, satu grid kartu (kemasan). Header dan footer dari layout situs (F-01/U2, F-01/U19), tidak diubah.

## Kriteria penerimaan

| K | Diberikan | Ketika | Maka | Jalur |
| --- | --- | --- | --- | --- |
| K1 | API hidup dan seksi isi `products` terisi | Pengunjung membuka `/id/produk` di 1440 dan 360 px | Satu h1 dua bobot ("Kopi untuk dibawa pulang," / "dari mesin sangrai kami."), lede, dan tiga tautan lompat ke `#kemasan`, `#biji`, `#cara-membeli` tampil; semua teks dari basis data | utama |
| K2 | Katalog punya produk kemasan terbit | Seksi kemasan tampil | Setiap produk `is_ecommerce` terbit tampil menurut `sort_order` dengan gambar, nama, dan harga bila ada; elemennya ber-`id` slug produk, jadi `/id/produk#robusta-gold-series-250gr` mendarat di produk itu tidak tertutup header; unggulan adalah harga dasar tertinggi, seri jatuh ke yang pertama | utama |
| K3 | Produk tanpa harga dasar dan tanpa catatan harga | Kartunya dirender | Tidak ada baris harga dan tidak ada "Rp 0"; bila punya minimal satu tautan toko, tampil "Harga tertera di toko daring." | gagal |
| K4 | Produk punya tautan Shopee dan Tokopedia (https) | Pengunjung mengetuk tombolnya | Tombol adalah `<a>` ke tautan itu, membuka tab baru dengan `rel="noopener noreferrer"`, nama aksesibelnya memuat nama produk dan toko ("Beli Kopi Bubuk 80gr di Shopee"), target sentuh minimal 44 px | utama |
| K5 | Tautan salah satu toko kosong, atau bukan `https:` | Kartu dirender | Tombol toko itu tampil tidak aktif dengan teks "Belum ada di Tokopedia", bukan tautan dan tidak bisa difokus sebagai tautan (R-082); toko lain tetap aktif | gagal |
| K6 | Kategori `roastery-corner` punya produk terbit bukan `is_ecommerce` | Seksi biji tampil | Biji dikelompokkan Robusta dan Arabika menurut awalan slug (`robusta-`, `arabika-`); nama tampil tanpa kata jenisnya ("Kerinci", "Papua Wamena"); catatan harga tampil apa adanya ("19k / 100gr"); tiap baris ber-`id` slug | utama |
| K7 | Sebuah biji ditandai habis, atau slugnya tanpa awalan jenis | Seksi biji tampil | Yang habis dicoret DAN berlabel "Habis" (R-078); yang tanpa awalan tampil di kelompok "Biji lain" sesudah dua kelompok itu, dan build mencatat `console.warn` yang menyebut SKU-nya | gagal |
| K8 | Setelan kontak punya WhatsApp dan outlet HQ punya alamat dan jam | Seksi cara membeli tampil | Tiga jalan tampil: toko daring dengan tautan `#kemasan`; Roastery Corner dengan alamat, jam, dan tautan ke `/id/kontak`; grosir dengan `https://wa.me/<nomor>?text=<pesan>` berpesan terisi | utama |
| K9 | WhatsApp kosong, atau jam buka kosong | Seksi cara membeli tampil | Grosir menaut telepon HQ (`tel:`) dengan label nomornya, atau tanpa tautan bila keduanya kosong; kalimat jam tidak tampil; tidak ada tautan ke alamat kosong | gagal |
| K10 | API mati saat build | Halaman dibangun dan dibuka | Build lolos; kemasan dari `ECOMMERCE_PRODUCTS`; biji dari daftar kamus `home.products.robusta` dan `.arabika` (nama saja, tanpa harga dan tanpa `id` slug); outlet dan kontak dari konstanta `HQ`; log build memuat peringatan `[produk]` | gagal |
| K11 | Pengunjung di `/en/products` | Halaman dimuat | Semua teks berbahasa Inggris, `<html lang="en">`, pengalih bahasa menuju `/id/produk`, tautan Kontak menuju `/en/contact`; `/en/produk` dan `/id/products` 404 | utama |
| K12 | Owner mengubah judul atau tautan toko produk di `/menu`, atau teks `products.*` di `/content` | Lewat paling lama 300 detik dan halaman dimuat ulang | Halaman menampilkan nilai baru tanpa deploy | utama |
| K13 | Lebar 360 px, gerak menyala dan `prefers-reduced-motion: reduce` | Pengunjung menggulir seluruh halaman | Tanpa gulir samping; target sentuh minimal 44 px; gerak dikurangi menampilkan semua isi tanpa animasi masuk | utama |
| K14 | Halaman selesai dibangun | `check-layout.mjs` 1440 dan 390, dan profil 4G | Tanpa `gagal`; satu h1, heading berurutan, landmark `header`, `main`, `footer`, setiap gambar beralt, `data-form` dan `data-motion-mode` di setiap seksi; LCP di bawah 2,5 s, CLS di bawah 0,1 | utama |
| K15 | Pengunjung di beranda | Mengetuk "Lihat semua produk" dan "Lihat cara membeli" | Masing-masing mendarat di `/id/produk` dan di bagian Cara membeli, tidak lagi 404 | utama |
| K16 | Owner mengisi URL toko Shopee dan atau Tokopedia di `/kontak` (platform baru `shopee`, `tokopedia`) | Seksi cara membeli dan footer tampil | Jalan Toko daring menampilkan "Kunjungi toko Shopee" untuk setiap toko yang terisi (tab baru, `https:` saja) dan tautan lompat `#kemasan` tetap ada; toko kosong tidak tampil; kedua toko tidak muncul di daftar sosial footer dan Kontak | utama |

## Aturan bisnis terkait

| Aturan | Status | Cara diterapkan |
| --- | --- | --- |
| R-078 | terkonfirmasi | Biji habis dicoret dan berlabel "Habis" (K7); kemasan habis juga mendapat label yang sama di kartunya |
| R-081 | terkonfirmasi | Slug dikunci, jadi aman sebagai `id` tautan langsung (Q-062) dan sebagai pembeda kelompok Robusta dan Arabika (K6): mengganti judul di panel tidak memindahkan kelompok atau mematahkan tautan yang sudah dibagikan |
| R-082 | terkonfirmasi | Tombol toko aktif hanya bila tautannya terisi dan `https:`; kosong tampil tidak aktif (K4, K5) |
| R-085 | terkonfirmasi | Copy hanya memakai klaim Q-022 (kemasan berkatup satu arah); harga dan nama dari katalog; tanpa "terbaik", tahun, atau angka. Seksi isi lama `origin` yang memuat klaim belum dikonfirmasi tidak dipakai (Q-076) |
| R-086 | terkonfirmasi | `proxy.ts` tidak disentuh; halaman baru tercatat sekali per muat halaman seperti halaman lain |

## Data dan endpoint

Tidak ada tabel, kolom, atau endpoint baru. Satu migrasi data menambah seksi isi `products` (baris `page_section`, `page_content`, `page_content_translation`) dari copy deck `docs/design/copy.md` bagian "Halaman Produk", dengan pola yang sama dengan seksi `home` (kunci bersarang, idempoten). Kunci kamus `products` belum dipakai di tingkat atas, jadi tidak bertabrakan dengan `home.products` atau seksi lama `roastery`.

Pemisahan katalog: kemasan = `isEcommerce` terbit; biji = kategori `roastery-corner` terbit dan bukan `isEcommerce`. Produk kategori lain yang `isEcommerce` tetap tampil sebagai kemasan.

### Proyeksi data

| D | Sumber | Kolom | Scope per role | Pagination | Endpoint | Dipakai oleh |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | `page_section` (key `products`), `page_content`, `page_content_translation`, ditimpakan ke kamus `products` oleh `getSiteDictionary` | jalur bertitik dan nilai per locale; medan kosong jatuh ke kamus | publik, seksi `published` | tidak, satu seksi 30 medan | A1 | U1, U2, U3, U4, U5, U6, U7, U8, U9, U10, U11 |
| D2 | `product`, `product_translation`, `product_marketplace_link`, `product_channel`, kategori lewat `categorySlug`, dibaca loader baru `getRoasteryCatalog` | `sku`, `slug`, `title`, `description`, `basePrice`, `priceNote`, `image`, `isSoldOut`, `isEcommerce`, `categorySlug`, `marketplaceLinks`, `channels`; dipisah jadi kemasan dan biji (Robusta, Arabika, lain) | publik, `status=published` | `perPage=100` (40 produk terbit hari ini), semua ditampilkan | A2 | U4, U5, U6, U7, U8, U9 |
| D3 | `outlet` HQ dan `outlet_translation` lewat `getHeadquarters` | `address`, `hours` | publik | `perPage=20`, dipakai baris HQ | A3 | U10, U11 |
| D4 | `site_contact` dan `site_social_link` lewat `getSiteSettings` | `whatsapp`, `phone`, `phoneHref`; `stores` (baris `shopee` dan `tokopedia`, dipisah dari `social`) | publik | tidak | A4 | U10, U11, U13 |
| D5 | `SITE_ROUTES` dan `pathFor` (`shared/constants/site-routes.ts`) | alamat Kontak dan pasangan bahasa | publik | tidak | props halaman | U1, U3, U11 |

### Endpoint

Semua rute sudah berjalan dan tidak diubah. Pengambilan di server saat build dan ISR (`revalidate: 300`), memakai `API_ORIGIN` absolut seperti beranda.

| A | Method dan path | Policy | Bentuk respons | Dipakai oleh |
| --- | --- | --- | --- | --- |
| A1 | GET `/content/public?locale=` | publik | `{ "<seksi>.<medan>": nilai }` datar | D1 |
| A2 | GET `/products?status=published&perPage=100&sort=sort_order&order=asc&locale=` | publik | daftar produk berpaginasi dengan `marketplaceLinks`, `channels`, `categorySlug` | D2 |
| A3 | GET `/outlets?status=published&perPage=20&sort=sort_order&order=asc&locale=` | publik | daftar outlet | D3 |
| A4 | GET `/settings/public?locale=` | publik | `{ seo, contact, social }`; `social` kini bisa memuat `shopee` dan `tokopedia` | D4 |
| A5 | PUT tautan sosial yang dipakai panel `/kontak` (rute yang ada, tidak diubah) | owner (`settings.manage`) | daftar tautan; validasi platform kini menerima `shopee` dan `tokopedia` | U13 |

**Permukaan sensitif keamanan:** URL keluar (termasuk URL toko yang diisi owner di `/kontak`; constraint basis data dan validasi API tetap mewajibkan `https://`) (tautan marketplace dari basis data dan `wa.me`). Tautan toko dirender hanya bila protokolnya `https:`, selalu dengan `rel="noopener noreferrer"`; WhatsApp lewat `wholesaleHref` yang sudah membatasi host ke `wa.me` dan `api.whatsapp.com`. Tidak ada form, unggahan, atau autentikasi baru.

## UI

### Pohon UI

| U | Induk | Jenis | Komponen | Data | State |
| --- | --- | --- | --- | --- | --- |
| U1 | - | halaman | baru: ProductsPage (props: locale), dipakai `app/(site)/[locale]/produk/page.tsx` (hanya `id`) dan `app/(site)/[locale]/products/page.tsx` (hanya `en`); akar `data-page="catalog" data-page-model="sections" data-motion-plan="none" data-style="minimalism" data-treatment="grain"`; `generateMetadata` dari `products.meta` | D1, D2, D3, D4, D5 | loading: tidak ada state klien, halaman statis ISR; kosong: per seksi (U4, U7); error: API mati jatuh ke kamus dan konstanta (K10); tanpa akses: tidak berlaku, publik |
| U2 | U1 | container | baru: ProductsHead (props: copy, jumps), `data-form="split"` | D1 | loading: tidak berlaku, render server; kosong: tidak berlaku, kamus selalu ada; error: kamus |
| U3 | U2 | komponen | baru: JumpLinks (props: links), tiga tautan lompat sebagai `nav` berlabel | D1, D5 | - |
| U4 | U1 | container | baru: PackShelf (props: copy, packs), `id="kemasan"`, `data-form="bento"` | D1, D2 | loading: tidak berlaku; kosong: tanpa kemasan seksi tidak dirender dan tautan lompatnya hilang; error: `ECOMMERCE_PRODUCTS` (K10) |
| U5 | U4 | komponen | baru: PackItem (props: pack, featured, copy) dengan `next/image`, `id` = slug, `scroll-margin-top` setinggi header, label "Habis" bila `isSoldOut`, kalimat outlet bila kanal outlet tersedia, deskripsi bila terisi | D1, D2 | - |
| U6 | U5 | komponen | baru: StoreButtons (props: productName, buttons, copy): Shopee lalu Tokopedia, aktif `<a>` atau tidak aktif `<span aria-disabled>`; glif dari `components/ui/social-icons.tsx` atau glif Shopee yang ada, `aria-hidden` | D1, D2 | - |
| U7 | U1 | container | baru: BeanList (props: copy, beans), `id="biji"`, `data-form="list"` | D1, D2 | loading: tidak berlaku; kosong: tanpa biji seksi tidak dirender dan tautan lompatnya hilang; error: nama dari kamus tanpa harga (K10) |
| U8 | U7 | komponen | baru: BeanGroup (props: label, rows, soldOutLabel), satu per kelompok; kelompok kosong tidak dirender | D1, D2 | - |
| U9 | U8 | komponen | baru: BeanRow (props: id, name, price, soldOut, soldOutLabel), harga sejajar kanan, coret dan label "Habis" | D2 | - |
| U10 | U1 | container | baru: BuyWays (props: copy, outlet, contact, routes), `id="cara-membeli"`, `data-form="band"` | D1, D3, D4 | loading: tidak berlaku; kosong: jam atau WhatsApp kosong (K9); error: konstanta `HQ` dan setelan cadangan |
| U11 | U10 | komponen | baru: BuyWay (props: title, body, action), aksi opsional; tiga instans: toko daring, Roastery Corner, grosir | D1, D3, D4, D5 | - |
| U13 | - | halaman | panel `/kontak` yang sudah ada (`app/(admin)/kontak/page.tsx`): dua baris platform baru "Toko Shopee" dan "Toko Tokopedia" dengan glifnya; perilaku simpan tidak berubah | D4 | loading, kosong, error, tanpa akses: perilaku halaman yang ada, tidak berubah |
| U12 | U1 | komponen | `HomeReveal` yang sudah ada (`modules/home/sections/HomeReveal.tsx`), perlakuan masuk seksi 2 sampai 4, mati saat reduced motion | tanpa data | - |

## Keputusan kelas C

| Keputusan | Pilihan | Alasan |
| --- | --- | --- |
| Jenis pagination | Tanpa pagination, `perPage=100` | Katalog roastery sepuluh produk; satu halaman statis lebih cepat dan bisa ditautkan per bagian |
| Pola form | Tidak berlaku | Halaman tanpa form; pertanyaan grosir lewat WhatsApp |
| Bentuk tampilan: kopi kemasan | Bento, satu unggulan besar dan sisanya lebih kecil, foto kemasan nyata | Arah A untuk Produk ("bento produk dengan satu produk unggulan", `direction.md`); kemasan nyata adalah bukti; satu-satunya grid kartu di halaman |
| Bentuk tampilan: biji per asal | Daftar berharga dua kolom (Robusta, Arabika), bergaris rambut, harga sejajar kanan | Dibaca seperti papan harga roastery; enam sampai sepuluh baris pendek tidak butuh kartu |
| Bentuk tampilan: cara membeli | Pita tiga jalan bergaris rambut, satu aksi per jalan | Tiga fakta pendek yang dibandingkan sekilas; peta jalur beranda sudah memakai bentuk graf, jadi tidak diulang |
| Unggulan kemasan | Harga dasar tertinggi, seri jatuh ke yang pertama (`pickProducts` beranda) | Sama dengan beranda; begitu harga diisi (Q-075) Gold Series menjadi unggulan seperti slice yang lulus gate. Hari ini semua harga kosong, jadi Kopi Bubuk 80gr |
| Pengelompokan biji | Awalan slug `robusta-` dan `arabika-`; sisanya "Biji lain" | Katalog tidak punya kolom jenis. Slug dikunci (R-081), jadi mengganti judul tidak memindahkan kelompok tanpa pesan galat; pola yang sama dengan `non-coffee` di menu keliling. Terbukti perlu: Bengkulu tersimpan sebagai `robusta-roasted-beans` |
| Nama biji di dalam kelompok | Judul tanpa kata jenis di depannya ("Robusta ", "Arabika ", "Arabica ") | Judul kelompok sudah menyebut jenisnya |
| Rute dua slug | Dua folder tipis `produk` dan `products` di bawah `[locale]`, masing-masing hanya untuk satu locale (lainnya `notFound`), merender `ProductsPage` yang sama | Slug Indonesia dan Inggris berbeda (`site-routes.ts`); folder statis lebih sederhana dan lebih mudah di-cache daripada rewrite di `proxy.ts` |
| Cadangan biji saat API mati | Nama dari daftar kamus `home.products.robusta` dan `.arabika`, tanpa harga | Tidak menambah konstanta harga yang bisa basi; daftar itu sudah cadangan beranda |
| Tempat kode | `modules/products/` (komponen, `lib/catalog.ts` murni, `lib/get-catalog.ts` server); CSS satu berkas per seksi; `HomeReveal`, `wholesaleHref`, `hoursSentence`, `fillTemplate` dipakai ulang dari `modules/home` | Pola modul beranda; tanpa salinan fungsi yang sudah diuji |
| Komponen lama | `modules/home/components/RoasterySection.tsx` dan `OriginSection.tsx` dihapus (T10) | Tidak diimpor halaman mana pun sejak F-01; aturan hapus komponen tak terpakai (`CLAUDE.md`). Seksi isi lamanya menunggu Q-076 |
| Gambar | Foto kemasan yang ada (`/roastery/*.webp`, gambar Storage untuk Single Origin), `next/image` dengan `sizes`; unggulan `priority` hanya bila berada di layar pertama | Q-028: tanpa gambar AI produk; LCP biasanya h1 karena kepala tanpa gambar besar |
| Pengujian browser | Sekali jalan lewat Playwright MCP dan `check-layout.mjs`, dicatat di spec | Cara review Ferdi (sekali jalan); `@playwright/test` tidak dipilih di gate F-01 |

## Gap analysis

### Hasil checklist

<details>
<summary>Checklist (47 item)</summary>

| Checklist | Item | Jawaban | Tingkat |
| --- | --- | --- | --- |
| Halaman daftar | Search | Tidak relevan: sepuluh produk dalam tiga seksi yang bisa dilompati; mencari tidak lebih cepat dari melihat | - |
| Halaman daftar | Filter dan index | Tidak relevan: tanpa filter; pemisahan kemasan dan biji adalah susunan halaman | - |
| Halaman daftar | Sort | Urutan `sort_order` pilihan owner; tanpa kolom yang bisa diurutkan | 1 |
| Halaman daftar | Kelas volume | Daftar biasa, katalog roastery sekitar sepuluh produk dan tumbuh pelan lewat panel | 1 |
| Halaman daftar | Bentuk tampilan | Bento untuk kemasan, daftar berharga untuk biji, pita untuk cara membeli (Keputusan kelas C) | 1 |
| Halaman daftar | Jenis pagination | Tanpa pagination, `perPage=100` (Keputusan kelas C) | 1 |
| Halaman daftar | Filter dan sort dari allowlist | Tidak relevan: halaman tidak mengirim filter dari pengunjung; query tetap di loader | - |
| Halaman daftar | State | Kosong per seksi (U4, U7: seksi dan tautan lompatnya tidak dirender); error: cadangan (K10); loading dan tanpa akses tidak berlaku di halaman statis publik | 1 |
| Halaman daftar | Tombol buat | Tidak relevan: halaman publik baca saja | - |
| Halaman daftar | Aksi baris | Tombol toko per kemasan (K4, K5); biji tanpa aksi | 1 |
| Halaman daftar | Konfirmasi hapus | Tidak relevan: tanpa hapus | - |
| Halaman daftar | Klik baris membuka detail | Tidak relevan: Q-062, tanpa halaman per produk; tiap produk punya bagian dengan tautan langsung | - |
| Halaman daftar | Tampilan ponsel | Kartu dan daftar satu kolom di 360 px, tanpa gulir samping (K13) | 1 |
| Halaman daftar | Aksi menjaga halaman dan filter | Tidak relevan: tanpa mutasi | - |
| Halaman daftar | State daftar di komponen, bukan URL | Tidak relevan: tanpa state daftar; hash `#slug` hanya penanda bagian | - |
| Halaman daftar | Tanggal dan uang lewat helper | Harga dasar lewat format rupiah yang sama dengan beranda (`Rp 9.000`, tidak pernah "Rp 0"); catatan harga tampil apa adanya karena teks owner | 1 |
| Halaman daftar | Query: N+1, kolom, index | Satu GET produk dengan embed tautan dan kanal (tanpa N+1); di-cache 300 detik | 1 |
| Halaman daftar | Catatan yang tidak boleh diubah | Tidak relevan: tanpa catatan keuangan | - |
| Komposisi halaman | Rute menamai sumber daya, tanpa role | `/id/produk`, `/en/products`; tanpa segmen role dan tanpa `/dashboard/` | 1 |
| Komposisi halaman | Group horizontal memakai `SectionRow` | Tidak relevan: `SectionRow` milik panel ui-react; seksi situs memakai bentuk per seksi dan grid CSS, seperti beranda | - |
| Komposisi halaman | Panel data yang bisa bertambah memakai `DataPanel` | Tidak relevan: halaman statis, isi tidak tumbuh saat terbuka | - |
| Komposisi halaman | Media di samping medan memakai `MediaFieldGroup` | Tidak relevan: tanpa form | - |
| Komposisi halaman | Select orang memakai `entity="user"` | Tidak relevan: tanpa select | - |
| Komposisi halaman | Input satu baris berikon | Tidak relevan: tanpa input | - |
| Komposisi halaman | Container dari tabel ui-behavior | Tanpa drawer atau dialog; menu ponsel tetap `overlay` dari header F-01 | 1 |
| Komposisi halaman | Tanpa angka z-index manual | Hanya token `--z-*` dari `site-shell.css` bila ada lapisan | 1 |
| Komposisi halaman | Dashboard punya peta per role | Tidak relevan: bukan dashboard | - |
| Permintaan fitur | Izin atau persetujuan | Tanpa izin peramban dan tanpa cookie baru | 1 |
| Permintaan fitur | Cadangan saat layanan gagal | API mati: kamus, `ECOMMERCE_PRODUCTS`, daftar asal kamus, `HQ` (K10); tautan toko kosong: tombol tidak aktif (K5) | 1 |
| Permintaan fitur | Indikator di UI | Label "Habis" (R-078); "Belum ada di {toko}"; "Harga tertera di toko daring." saat harga kosong | 1 |
| Permintaan fitur | State kosong dan error | Per container di Pohon UI (U2, U4, U7, U10) | 1 |
| Permintaan fitur | Dampak ke kueri dan index; volume | Empat GET yang sudah berjalan, di-cache 300 detik; tanpa kueri baru | 1 |
| Permintaan fitur | Dampak ke aturan, role, atau data yang ada | Data: migrasi tambah seksi `products` ke basis data produksi (pola Q-071, SQL ditunjukkan ke Ferdi); seksi lama `roastery` dan `origin` yatim (Q-076); katalog belum lengkap dan tanpa harga kemasan (Q-074, Q-075) | 3 |
| Permintaan fitur | Biaya | Tanpa layanan berbayar dan tanpa aset baru | 1 |
| Layar atau alur ponsel | Titik masuk | Header, beranda (tiga tautan), tautan langsung `#slug` yang dibagikan, mesin pencari | 1 |
| Layar atau alur ponsel | Kebijakan kembali | Riwayat peramban biasa; tautan lompat menambah entri hash seperti biasa | 1 |
| Layar atau alur ponsel | Overlay tertutup dengan kembali | Hanya menu ponsel F-01, perilakunya tidak berubah | 1 |
| Layar atau alur ponsel | Alur selesai membersihkan tumpukan | Tidak relevan: tanpa alur bertahap | - |
| Layar atau alur ponsel | Input belum disimpan | Tidak relevan: tanpa input | - |
| Layar atau alur ponsel | State yang disimpan saat kembali | Posisi gulir dipulihkan peramban; toko daring dibuka di tab baru sehingga halaman tetap di tempatnya | 1 |
| Layar atau alur ponsel | State yang sengaja tidak disimpan | Tidak ada state klien | 1 |
| Layar atau alur ponsel | Suntingan di tumpukan lebih dalam | Tidak relevan: baca saja | - |
| Layar atau alur ponsel | Offline, lambat, gagal | Halaman statis; gambar lazy di luar layar pertama | 1 |
| Layar atau alur ponsel | Izin perangkat | Tidak relevan | - |
| Layar atau alur ponsel | Parameter deep link | Locale divalidasi per folder (K11); hash tak dikenal hanya membuka puncak halaman | 1 |
| Layar atau alur ponsel | Tata letak ponsel, area aman, teks besar | Satu kolom di 360 px, teks dalam rem, target 44 px, `scroll-margin-top` untuk header `autohide` | 1 |
| Layar atau alur ponsel | Kontrak navigasi dan uji alur | Tidak perlu kontrak (satu halaman tanpa level); uji alur V8, V11, V12 | 1 |

</details>

### Rencana

- Migrasi data seksi isi `products` dari copy deck, dijalankan lewat MCP `supabase` sesudah Ferdi membaca SQL-nya (T1); kamus cadangan `products` id dan en (T2).
- Fungsi murni katalog dengan uji unit: pisah kemasan dan biji, kelompok menurut awalan slug, nama tanpa kata jenis, harga tanpa "Rp 0", tombol toko aktif hanya untuk `https:`, cadangan biji dari kamus (T3); loader server dengan cadangan dan peringatan build (T4).
- Komposisi tiap seksi lewat `design-composition` (T5), lalu rute dua slug, metadata, dan halaman (T6), seksi kepala dan kemasan (T7), biji (T8), cara membeli (T9).
- Hapus `RoasterySection` dan `OriginSection` yang tak terpakai beserta CSS yang hanya mereka pakai (T10).
- Pemeriksaan tata letak, LCP dan CLS, mode gerak dikurangi, 360 px, tautan dari beranda, visual QA sekali jalan, gate visual (T11); dokumen (T12).
- Tautan halaman toko Shopee dan Tokopedia (usulan disetujui di gate): migrasi constraint platform (T13), API, kontrak web, dan pemisahan `stores` dari `social` (T14), dua baris baru di panel `/kontak` (T15), tampil di jalan Toko daring (T9).
- Deskripsi produk tampil bila owner mengisinya di panel; hari ini kosong, jadi tidak ada teks karangan sebagai pengganti.

### Usulan tambahan (centang yang disetujui)

- [x] Tautan toko tingkat toko (halaman toko Jangkar di Shopee dan Tokopedia) di jalan "Toko daring". **Disetujui 2026-12-03; menjadi T13 sampai T15 dan K16.** Ternyata juga butuh migrasi skema kecil: kolom `site_social_link.platform` dibatasi `check (platform in (...))`. Butuh: `shopee` dan `tokopedia` di `SOCIAL_PLATFORMS` (API dan panel `/kontak`, F-22), dua URL toko dari owner, dan ikonnya. Tanpa ini, jalan toko daring menaut ke `#kemasan`, tempat tombol per produk berada.
- [ ] (Tidak dipilih 2026-12-03, tetap di F-08.) Data terstruktur `Product` (JSON-LD) per produk. Q-062 mengusulkannya bersama bagian per produk, tetapi F-08 sudah memuat data terstruktur seluruh situs dari `SITE_ROUTES`. Usulan: dikerjakan di F-08 (sesi F) agar satu pembangkit; dicentang di sini hanya bila Ferdi ingin lebih awal. Butuh: harga terisi (Q-075), karena `Offer` tanpa harga tidak valid untuk hasil kaya.

### Butuh konfirmasi

Ditulis juga di `docs/questions-for-client.md`.

- **Q-074, owner lewat Ferdi. Empat asal biji yang belum ada di katalog** (Robusta Pagar Alam, Gayo, Temanggung; Arabika Semendo). Usulan: owner menambahnya di panel `/menu` (Roastery Corner, kanal outlet, judul diawali jenisnya, harga per 100 gram di catatan harga). Memblokir: tidak untuk build; ya sebelum rilis, karena beranda menulis "Sepuluh kopi" sedangkan halaman Produk menampilkan enam.
- **Q-075, owner lewat Ferdi. Harga kopi kemasan kosong di katalog.** Poster menu outlet dan konstanta cadangan memuat 9k, 18k, 35k; Single Origin tanpa harga di mana pun. Usulan: owner mengisi harga dasar di `/menu`; selama kosong halaman menampilkan "Harga tertera di toko daring." Memblokir: tidak untuk build; ya sebelum rilis.
- **Q-076, Ferdi. Seksi isi lama `roastery` dan `origin`.** Usulan: sama dengan Q-072, arsipkan ke `docs/discovery/isi-lama.md` lalu hapus pada hari rilis. Memblokir: tugas hari rilis, bukan tugas F-02.
- **Migrasi isi `products` ke basis data produksi** mengikuti jawaban Q-071 (tambah saja, SQL ditunjukkan ke Ferdi sebelum dijalankan). Tidak butuh pertanyaan baru, tetapi T1 berhenti untuk persetujuan SQL.

### Konflik yang dilaporkan

- **`information-architecture.md` menulis `/roastery` dan `/roastery/[slug]`.** Q-026 (nama Produk, `/id/produk`) dan Q-062 (tanpa halaman per produk) lebih baru dan dijawab Ferdi; spec mengikuti keduanya. Dokumen IA itu sejarah (bahasa Inggris, sebelum tahap 3) dan tidak diubah.
- **Copy deck menyebut "Sepuluh kopi, sembilan daerah" di beranda**, sedangkan katalog berisi enam biji per asal. Tidak diubah di F-02; dicatat sebagai Q-074.

## Rencana tugas

| T | Tugas | Bergantung pada | File | Pelaksana | Bukti |
| --- | --- | --- | --- | --- | --- |
| T1 | Migrasi data seksi `products` untuk D1: satu baris `page_section`, 30 medan `page_content` dengan jenisnya, terjemahan id dan en dari `docs/design/copy.md` bagian "Halaman Produk"; idempoten (`on conflict`); ditunjukkan ke Ferdi lalu dijalankan lewat MCP `supabase` proyek | - | `supabase/migrations/20261203_0100_products_content.sql` | utama | V9 |
| T2 | Kamus cadangan `products` (semua kunci copy deck) id dan en; tipe `Dictionary` mengikuti; uji penimpaan kunci `products.*` | - | `apps/web/i18n/dictionaries/id.ts`, `apps/web/i18n/dictionaries/en.ts`, `apps/web/i18n/site-dictionary.test.ts` | utama | V1, V10 |
| T3 | Fungsi murni katalog untuk D2 (dipakai U4 sampai U9): `splitCatalog` (kemasan `isEcommerce`, biji `roastery-corner` bukan `isEcommerce`, urutan dipertahankan), `groupBeans` (awalan slug `robusta-`, `arabika-`, sisanya lain, nama tanpa kata jenis), `priceLabel` (harga dasar ke `Rp 9.000`, catatan harga apa adanya, kosong bila tidak ada, tidak pernah "Rp 0"), `storeButtons` (Shopee lalu Tokopedia, aktif hanya `https:`), `beansFromLists` (cadangan dari daftar kamus, tanpa `id`); uji unit | - | `apps/web/modules/products/lib/catalog.ts`, `apps/web/modules/products/lib/catalog.test.ts` | builder | V2, V3, V4, V5 |
| T4 | Loader server `getRoasteryCatalog(locale)` untuk D2 lewat A2: `revalidate: 300`, `API_ORIGIN`, hasil lewat `splitCatalog`; API gagal atau kosong jatuh ke `ECOMMERCE_PRODUCTS` dan `beansFromLists` dengan `console.warn("[produk] ...")`; biji tanpa awalan jenis dicatat dengan SKU-nya | T3 | `apps/web/modules/products/lib/get-catalog.ts` | builder | V6 |
| T5 | Komposisi halaman lewat `design-composition` (langkah 1 sampai 4): arah dari isi nyata untuk kepala, kemasan, biji, cara membeli; cetak biru dengan penempatan ponsel; tanpa aset AI produk (Q-028) | - | `docs/design/sections/produk.md` | utama | tidak perlu: dokumen, diperiksa di gate visual |
| T6 | Rute dua slug dan halaman U1: `produk` hanya `id`, `products` hanya `en` (lainnya `notFound`), `generateStaticParams`, `generateMetadata` dari `products.meta`; `ProductsPage` mengambil D1 sampai D4 bersamaan, menyusun seksi dan U12 | T2, T4, T5 | `apps/web/app/(site)/[locale]/produk/page.tsx`, `apps/web/app/(site)/[locale]/products/page.tsx`, `apps/web/modules/products/ProductsPage.tsx` | utama | V1, V8, V11 |
| T7 | Seksi kepala dan kemasan U2 sampai U6 menurut cetak biru T5: tautan lompat, bento, `id` slug dengan `scroll-margin-top`, tombol toko R-082, label habis, kalimat outlet, catatan harga kosong | T2, T3, T5 | `apps/web/modules/products/sections/ProductsHead.tsx`, `apps/web/modules/products/sections/PackShelf.tsx`, `apps/web/modules/products/sections/StoreButtons.tsx`, `apps/web/modules/products/sections/products-head.css`, `apps/web/modules/products/sections/pack-shelf.css` | utama | V7, V12 |
| T8 | Seksi biji U7 sampai U9: dua kelompok dan "Biji lain", harga sejajar kanan, coret dan label habis, `id` slug | T2, T3, T5 | `apps/web/modules/products/sections/BeanList.tsx`, `apps/web/modules/products/sections/bean-list.css` | utama | V7, V12 |
| T9 | Seksi cara membeli U10 dan U11: tiga jalan, `hoursSentence`, `fillTemplate`, `wholesaleHref` dari `modules/home/lib/home-preview.ts`, tautan Kontak dari D5, tautan toko dari `stores` D4 (K16) | T2, T5, T14 | `apps/web/modules/products/sections/BuyWays.tsx`, `apps/web/modules/products/sections/buy-ways.css` | utama | V5, V12, V16 |
| T10 | Hapus `RoasterySection.tsx` dan `OriginSection.tsx` sesudah grep pemakai nol, beserta selektor CSS yang hanya mereka pakai | T6 | `apps/web/modules/home/components/RoasterySection.tsx`, `apps/web/modules/home/components/OriginSection.tsx`, `apps/web/app/globals.css` | utama | V13 |
| T11 | Pemeriksaan: `check-layout.mjs` 1440 dan 390 untuk `/id/produk` dan `/en/products`, LCP dan CLS (`tools/web/measure-lcp.mjs`), gerak dikurangi, 360 px, tautan dari beranda, tangkapan (`tools/web/capture-e2c.mjs` diadaptasi), visual QA sekali jalan, gate visual Ferdi | T6, T7, T8, T9, T10, T15 | `docs/features/02-produk.md`, `docs/design/sections/produk.md` | utama | V8, V11, V12, V14 |
| T13 | Migrasi skema: ganti constraint platform `site_social_link` agar menerima `shopee` dan `tokopedia` (nama constraint dibaca dulu dari katalog, drop lalu add); tanpa baris data; ditunjukkan ke Ferdi lalu dijalankan lewat MCP `supabase` proyek | - | `supabase/migrations/20261203_0200_social_store_platforms.sql` | utama | V15 |
| T14 | Platform `shopee` dan `tokopedia` untuk A4 dan A5: kontrak dan validasi API dengan uji; kontrak web; `getSiteSettings` memisahkan `stores` dari `social` supaya footer dan Kontak (D4) tidak berubah | T13 | `apps/api/src/modules/settings/settings.contract.ts`, `apps/api/src/modules/settings/settings.schema.ts`, `apps/api/src/modules/settings/settings.test.ts`, `apps/web/modules/settings/contracts/settings.ts`, `apps/web/modules/home/lib/site-settings.ts` | utama | V15 |
| T15 | Panel `/kontak` U13: dua baris platform baru dengan label dan glif (simple-icons CC0 atau glif Shopee yang ada, `aria-hidden`, nama lewat `aria-label`) | T14 | `apps/web/app/(admin)/kontak/page.tsx`, `apps/web/components/ui/social-icons.tsx` | utama | V16 |
| T12 | Dokumen: `CLAUDE.md` (halaman Produk, `modules/products`, rute dua slug, aturan kelompok biji), `direction.md` (inventaris CTA halaman Produk), `asset-manifest.md` bila ada aset baru | T11 | `CLAUDE.md`, `docs/design/direction.md` | utama | tidak perlu: dokumen, diperiksa di gate |

## Test

| V | Kriteria | Skenario | Jenis | Hasil yang diharapkan |
| --- | --- | --- | --- | --- |
| V1 | K1, K11 | Bangun web dengan API lokal hidup, buka `/id/produk`, `/en/products`, `/en/produk`, `/id/products` | browser | h1, lede, tiga tautan lompat per bahasa; `lang` benar; pengalih bahasa berpasangan; dua alamat silang 404 |
| V2 | K2, K6 | `splitCatalog` dan `groupBeans` dengan data hari ini (sepuluh produk roastery dan produk menu lain) | unit | Empat kemasan dan enam biji menurut `sort_order`; Bengkulu (`robusta-roasted-beans`) di Robusta; nama tanpa kata jenis ("Papua Wamena"); produk menu lain tidak masuk |
| V3 | K3 | `priceLabel` dengan harga dasar 9000, 0, null; catatan harga terisi; keduanya kosong | unit | `Rp 9.000`; catatan harga apa adanya; 0 dan kosong menghasilkan string kosong, tidak pernah "Rp 0" |
| V4 | K4, K5 | `storeButtons` dengan dua tautan https, satu kosong, satu `http:`, satu `javascript:` | unit | Urutan Shopee lalu Tokopedia; hanya `https:` yang aktif; sisanya tidak aktif dengan nama tokonya |
| V5 | K7, K9, K10 | `groupBeans` dengan slug tanpa awalan dan item habis; `beansFromLists` dari daftar kamus; `wholesaleHref` dan `hoursSentence` dipanggil dengan data kosong | unit | Kelompok "lain" berisi slug itu; `soldOut` dibawa; cadangan berisi nama tanpa harga dan tanpa `id`; tanpa tautan ke alamat kosong |
| V6 | K10 | Matikan API lalu `npx turbo run build --force` | browser | Build lolos dengan peringatan `[produk]`; halaman memuat tiga kemasan konstanta dan sepuluh nama biji tanpa harga |
| V7 | K2, K3, K4, K5, K6, K7 | Halaman dengan data lokal: buka `/id/produk#robusta-gold-series-250gr`, periksa tombol toko, harga kosong, satu biji ditandai habis sementara di panel lalu dikembalikan | browser | Mendarat di produk itu tidak tertutup header; tombol `<a>` bertab baru dan bernama aksesibel; "Harga tertera di toko daring." tampil; biji habis tercoret dan berlabel |
| V8 | K11, K15 | Dari `/id` ketuk "Lihat semua produk" dan "Lihat cara membeli"; dari `/en` hal yang sama | browser | Mendarat di `/id/produk` dan di bagian Cara membeli; versi Inggris di `/en/products` |
| V9 | K1, K12 | Jalankan migrasi T1 dua kali; ubah `products.head.lede` lewat `/content`; hapus cache fetch dan bangun ulang | feature | Migrasi kedua tanpa galat dan tanpa baris ganda; halaman memuat lede baru |
| V10 | K1, K11 | Uji penimpaan kamus untuk kunci `products.*` (tambahan di `site-dictionary.test.ts`): kunci menimpa, medan kosong jatuh ke kamus | unit | Lulus bersama 8 uji yang ada |
| V11 | K13, K14 | 360 px dengan gerak dan dengan `prefers-reduced-motion`; ukur `scrollWidth` dan target sentuh | browser | `scrollWidth` 360; tombol toko dan tautan minimal 44 px; gerak dikurangi tanpa animasi masuk, semua isi tampil |
| V12 | K8, K9, K14 | `check-layout.mjs` 1440 dan 390 untuk kedua bahasa; periksa tautan WhatsApp dan Kontak | browser | Tanpa `gagal`; satu h1; heading berurutan; `data-form` dan `data-motion-mode` di setiap seksi; WhatsApp berpesan terisi; Kontak ke alamat bahasa yang sama |
| V13 | K10 | Sesudah T10: grep `RoasterySection`, `OriginSection`; typecheck, lint, build | unit | Grep nol; ketiganya hijau |
| V15 | K16 | Migrasi T13 di basis data; uji API simpan tautan sosial dengan `shopee`, `tokopedia`, dan platform tak dikenal | feature | Constraint menerima kedua platform dan menolak yang lain; API menerima keduanya dan menolak yang tak dikenal dengan galat validasi; uji API lama tetap lulus |
| V16 | K16 | Isi URL toko Shopee di `/kontak` (Tokopedia kosong), hapus cache fetch, bangun ulang, buka `/id/produk` dan footer | browser | "Kunjungi toko Shopee" tampil di Toko daring, Tokopedia tidak; footer dan Kontak tanpa kedua toko; panel menampilkan glif dan label |
| V14 | K14 | Profil 4G, CPU 4x, build produksi, 360 dan 1440 (`tools/web/measure-lcp.mjs`) | browser | LCP di bawah 2,5 s; CLS di bawah 0,1 |

### Hasil tes

| V | Jaminan | Tes | Jenis | Merah | Hijau |
| --- | --- | --- | --- | --- | --- |
| V1 | K1, K11 | prod 3301: `/id/produk` dan `/en/products` 200, `/en/produk` dan `/id/products` 404; `<html lang="en">`, judul "Products · Jangkar Coffee Industry", canonical dan hreflang berpasangan | browser | tidak dibuktikan merah (halaman baru) | 2026-12-03 |
| V2, V3, V4, V5 | K2 sampai K7, K9 | `apps/web/modules/products/lib/catalog.test.ts` (8 uji, builder) | unit | tidak dibuktikan merah: kode dan uji ditulis dalam satu putaran | 8 lulus |
| V6 | K10 | `API_ORIGIN=http://localhost:4999 next build`: build lolos dengan peringatan `[produk]`; halaman memuat tiga kemasan konstanta (Gold Series unggulan) dan sepuluh nama biji tanpa harga dan tanpa `id` | browser | - | 2026-12-03 |
| V7 | K2 sampai K5 | `tools/web/capture-produk.mjs`: `#robusta-gold-series-250gr` mendarat di y 96, header berakhir di 64 (360) dan 72 (1440); tombol `<a>` bertab baru bernama "Beli di Shopee, {produk}"; "Harga tertera di toko daring." tampil. Biji habis TIDAK diuji di basis data produksi (menandai habis menulis data owner); ditutup uji unit `groupBeans` | browser | - | sebagian |
| V8 | K11, K15 | HTML `/id` memuat `href="/id/produk"` dan `href="/id/produk#cara-membeli"`; `#cara-membeli` ada di halaman | browser | - | 2026-12-03 |
| V9 | K1, K12 | Migrasi T1 diterapkan sekali: 30 medan, 60 terjemahan. Jalan kedua tidak dijalankan: konfirmasi tulis MCP kedaluwarsa, dan menulis ulang ke produksi tidak diulang tanpa diminta. Idempoten lewat `on conflict do nothing` | feature | - | sebagian |
| V10 | K1, K11 | `site-dictionary.test.ts` uji `products.*` | unit | - | 9 lulus |
| V11 | K13 | 360, 768, 1440, gerak menyala dan dikurangi: `scrollWidth` sama dengan lebar layar, nol target di bawah 44 px | browser | - | 2026-12-03 |
| V12 | K8, K9, K14 | `check-layout` 1440 dan 390 kedua bahasa: tersisa 2 gagal, keduanya prefetch ke Menu, Tentang, Kontak yang belum dibangun (diblokir pembungkus); WhatsApp `wa.me/...?text=Halo+Jangkar...`; Kontak ke `/id/kontak` | browser | putaran 1: 6 gagal 2 peringatan | 2026-12-03 |
| V13 | K10 | grep `RoasterySection`, `OriginSection`, `MarketplaceButtons` di sumber: nol; typecheck, lint, build hijau | unit | - | 2026-12-03 |
| V14 | K14 | `tools/web/measure-lcp.mjs` build produksi: `/id/produk` 1,00 s (360) dan 0,98 s (1440); `/en/products` gerak dikurangi 0,95 s dan 1,74 s; CLS 0 | browser | - | 2026-12-03 |
| V15 | K16 | Constraint basis data menerima `shopee`, `tokopedia` (dibaca dari `pg_constraint`); `apps/api/src/modules/settings/settings.test.ts` (6 uji) dan `site-settings.test.ts` (2 uji, pemisahan `stores`) | feature | uji `shopee` gagal sebelum daftar platform diubah (tidak direkam terpisah) | 8 lulus |
| V16 | K16 | Tidak dijalankan: butuh URL toko Jangkar yang nyata dari owner; mengisi URL contoh ke basis data produksi ditolak. Pemisahan diuji unit, tampilan jalan Toko daring tanpa toko terlihat di tangkapan | browser | - | belum |

### Catatan build (sesi B, 2026-12-03)

- Gelombang 1 sampai 6 selesai. T3 dan T4 oleh agen `feature-builder`, sisanya di sesi utama.
- T1 dan T13 diterapkan lewat MCP `supabase` proyek sesudah Ferdi membaca SQL-nya ("Run both"). T13 sempat bentrok versi di tabel migrasi karena dua panggilan sejajar; percobaan pertama dibatalkan seluruhnya, lalu diulang dan terverifikasi.
- T10 juga menghapus `components/ui/marketplace-buttons.tsx` (hanya dipakai `RoasterySection`) dan token `--mk-*`. `marketplace-icons.tsx` TETAP: `IndustryHub` memakainya.
- Di luar rencana, dua perbaikan dari `check-layout`: bahasa aktif di pengalih menjadi `<span aria-current>` (komponen header F-01, tampilan sama), dan tombol toko unggulan terisi tinta sebagai aksi utama halaman.
- Kunci kamus `products.head.jumpsLabel` hanya di kamus (nama navigasi lompat untuk pembaca layar), tidak di seksi isi.
- Penyimpangan dari keputusan lama owner: tombol marketplace dulu terisi warna merek (Shopee oranye, Tokopedia hijau, teks putih). Di arah A tombolnya tinta dan bergaris dengan glif merek; dibawa ke gate visual.
- Nama aksesibel tombol toko "Beli di Shopee, Kopi Bubuk 80gr", bukan "Beli Kopi Bubuk 80gr di Shopee" seperti K4: teks yang terlihat harus berada di awal nama (WCAG 2.5.3). Isi K4 (produk dan toko) tetap terpenuhi.
- Review independen (`implementation-reviewer`): tanpa temuan blocker. Diperbaiki: rujukan basi di `CLAUDE.md`, peringatan `[produk]` bila `meta.hasNext` (batas `perPage` 100 API). Dibiarkan: `aria-disabled` pada span tidak aktif (diminta U6, makna dibawa teks); blok kamus `roastery` dan `origin` tanpa pembaca dihapus bersama Q-076 pada hari rilis. Keputusan produk terbuka: kemasan habis tetap menampilkan tombol toko aktif.
- Tangkapan: `.screenshots/f02/*-final.png`.

## Definition of Done

- [x] Sesuai feature spec dan kriteria penerimaan; usulan tingkat 2 yang disetujui sudah dikerjakan.
- [ ] Otorisasi dicek di server, query diberi scope pemilik, serta tombol dan menu mengikuti `can`.
- [ ] Validasi server lengkap, dan error tampil di tempat yang benar sesuai tabel pemetaan error.
- [ ] Semua state ada: loading (skeleton), kosong, kosong hasil filter, error, dan tanpa akses.
- [ ] Aturan layout form, drawer, dan tombol dipatuhi; tampilan mobile sudah dicek.
- [x] Halaman utama (dashboard per role, list utama, detail utama) sudah melewati visual QA dan satu putaran polish (`skills/visual-qa/SKILL.md`), dan Ferdi menyetujui tampilannya lewat screenshot desktop dan mobile. Catat tanggal dan catatannya di sini. **2026-12-03, "Approve", tombol toko tetap arah A.**
- [ ] Komposisi memakai komponen penegak: group horizontal dengan `SectionRow`, panel data yang bisa bertambah dengan `DataPanel`, media + field dengan `MediaFieldGroup`, select orang dengan `entity="user"`, input satu baris berikon, container sesuai tabel di `references/frontend/ui-behavior.md`, dan tanpa angka z-index manual.
- [x] Tanggal, uang, dan zona waktu memakai helper.
- [ ] Tidak ada N+1 query, list memakai pagination atau limit, dan index untuk filter dan sort tersedia.
- [ ] Upload mengikuti aturan keamanan dan lifecycle.
- [x] Ada test untuk jalur utama dan minimal satu jalur gagal; lint dan typecheck hijau.
- [x] Keputusan baru dicatat di ADR, dan dokumen yang terdampak sudah diperbarui.

Tambahan proyek:

- [x] `prefers-reduced-motion` menghasilkan halaman statis bersih.
- [x] Diuji di 360 px tanpa gulir samping; LCP di bawah 2,5 s di 4G, CLS di bawah 0,1.
- [x] Kamus dan konstanta cadangan tetap ada dan dipakai saat API mati (`CLAUDE.md`).
- [x] Tidak ada harga "Rp 0", klaim belum dikonfirmasi, atau gambar AI produk (R-085, Q-028).
- [x] Visual QA mengikuti cara review Ferdi: sekali jalan, Ferdi yang menilai besar (`tahap-6-perbaikan.md`).
