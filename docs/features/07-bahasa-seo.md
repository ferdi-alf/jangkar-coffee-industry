# Fitur: Dua bahasa, mesin pencari, dan data terstruktur

| | |
| --- | --- |
| Status | Dibangun 2026-12-09; gate visual 404 lulus (Ferdi: "Setujui"). Gate spec lulus 2026-12-09 (tanpa usulan tingkat 2; Q-084 tidak dibangun; Q-085 host `www`). Belum di-commit |
| Fitur PRD | F-07, F-08 |
| Tanggal | 2026-12-09 |

Model dan tier: Opus 5.5, strong. Rute orchestration: fitur situs publik tanpa form, jadi `feature-gap-analysis`. Satu-satunya tampilan baru adalah halaman tidak ditemukan; sisanya kepala dokumen, berkas mesin (peta situs, aturan robot), dan data terstruktur yang tidak terlihat. Sesi ini berhenti di gate spec.

## Ringkasan

F-07 dan F-08 adalah fitur terakhir situs sebelum tahap 8. Sebagian besar sudah ada: pengalihan `/` menurut bahasa peramban (`proxy.ts`), pengalih bahasa berpasangan (`pairOf`), `lang` per locale, judul dan deskripsi per halaman dari seksi isi (`products.meta`, `menus.meta`, `menus.kelilingMeta`, `company.meta`, `contacts.meta`) dan dari `site_seo` untuk beranda, kanonik dan `hreflang` id dan en. Spec ini menutup yang hilang dan membetulkan yang salah.

**Diukur di build produksi lokal (`:3301`, 2026-12-09), bukan diperkirakan.**

| Temuan | Bukti | Akibat |
| --- | --- | --- |
| `og:image` tidak keluar di halaman mana pun | grep kepala `/id`, `/id/produk`, `/en/menu/keliling`, `/id/kontak` | Tautan yang dibagikan di WhatsApp dan Instagram tampil tanpa gambar. Komentar di `layout.tsx` mengklaim `app/opengraph-image.jpg` jadi cadangan; berkas itu tidak terpasang karena tidak ada layout akar di `app/` |
| Twitter di halaman selain beranda memakai judul dan deskripsi BERANDA | `/id/kontak`: `twitter:title` "Jangkar Coffee Industry \| Multi-Origin ..." | Kartu berbagi salah halaman |
| `og:site_name` hilang dan `og:title` hanya "Produk" di halaman selain beranda | sama | Metadata halaman menimpa objek `openGraph` layout seutuhnya |
| `/id/xyz` menjawab 404 bawaan Next: `<html>` tanpa `lang`, teks Inggris "This page could not be found", tanpa header dan footer | curl | Pengunjung tersesat tanpa jalan kembali; pembaca layar memakai suara yang salah |
| `/en/produk` menjawab 404 dengan dokumen galat Next | curl | Sama |
| `/robots.txt` dan `/sitemap.xml` 404 | curl | Mesin pencari menebak sendiri halaman mana yang ada |
| Nol data terstruktur (`application/ld+json`) | grep kode | Organisasi, lokasi, menu, produk, dan tanya jawab tidak terbaca mesin pencari dan mesin jawaban |
| `hreflang` tanpa `x-default` | kepala halaman | Kecil; pengunjung berbahasa lain tidak diarahkan |
| `pickLocale` tidak teruji, dan `q=0` ("tidak diterima") tidak dibuang | `proxy.ts` | `Accept-Language: en;q=0, id` bisa memilih en |
| `ContactBand` beranda menautkan Instagram tanpa memeriksa `https:` | catatan F-06 baris 245 | Tautan `javascript:` dari basis data akan dirender |

**Intent.**

| Field | Isi |
| --- | --- |
| Target | Kepala dokumen 12 halaman situs (6 halaman x 2 bahasa), `robots.txt`, `sitemap.xml`, data terstruktur, halaman tidak ditemukan dua bahasa, negosiasi bahasa di `proxy.ts` |
| Goals | Pengunjung membaca situs di bahasanya dan tidak pernah buntu di 404. Mesin pencari mengenal satu nama "Jangkar Coffee Industry", lokasi HQ Sako, menu, produk, dan tanya jawab, dengan pasangan bahasa yang benar. Tautan yang dibagikan tampil dengan gambar dan judul halaman yang benar |
| Constraints | Arah A dan halaman yang lulus gate tidak diubah tampilannya; `CLAUDE.md` (isi dari basis data dengan cadangan kamus, build tidak boleh gagal karena API mati, nol JavaScript tambahan untuk pengunjung bila bisa); R-083 (koordinat perkiraan); R-085 (hanya fakta terkonfirmasi); Q-021 (satu nama resmi); Q-081 (jam id dan en berbeda); branch `revamp-situs` |
| Unknowns | Q-084 (tabel `page_seo` di desain sistem), Q-085 (host kanonik `www` atau tanpa); dua usulan tingkat 2; sisanya di "Keputusan kelas C" |
| Agent decides | Bentuk graf data terstruktur, isi `robots.txt`, komposisi halaman 404 di dalam arah A, copy 404 dan terjemahannya, nama berkas dan fungsi |
| Needs a source | Host kanonik (Q-085), profil Google Business (Q-037, terbuka, tidak memblokir), harga kemasan dan biji (Q-074, Q-075, tugas owner) |

**Data hari ini (API lokal ke basis data produksi, dibaca 2026-12-09, baca saja).**

- `site_seo`: judul "Jangkar Coffee Industry \| Multi-Origin Coffee & Roastery Palembang"; **deskripsi beranda adalah slogan** ("Jangkar Tidak Dibuat untuk Menahanmu Berhenti, ..."), bukan uraian usaha; `site_url` `https://www.kopijangkar.com`; `logo_url`, `og_image_url`, `twitter_handle` kosong; `robots_index` menyala.
- `site_contact`: telepon `tel:+628999993030`, WhatsApp terisi, surel kosong, alamat "Jln Siaran No 745B, Sako, Palembang".
- `site_social_link`: Instagram dan TikTok (`https:`); Shopee dan Tokopedia kosong.
- `outlet`: satu HQ "Sako", `coords_approximate` menyala; jam teks bebas id "Buka Setiap Hari, 08.00 sampai 20.00" dan en "Open Everyday, 07.00 to 20.00" (Q-081).
- `product` terbit: 40. Menu outlet dan keliling: 30 berharga. Kemasan: 4, bergambar, **tanpa harga**. Biji Roastery Corner: 6, tanpa harga (hanya `price_note` "37k / 100gr"), tanpa gambar.

## Kriteria penerimaan

| K | Diberikan | Ketika | Maka | Jalur |
| --- | --- | --- | --- | --- |
| K1 | `Accept-Language: en-US,en;q=0.9` | Pengunjung membuka `/` | 307 ke `/en`; kunjungan tidak dicatat di cabang pengalihan | utama |
| K2 | Header kosong, rusak, bahasa lain saja, atau `en;q=0, id` | Pengunjung membuka `/` atau `/menu` | 307 ke `/id` atau `/id/menu`; bahasa ber-`q=0` tidak pernah dipilih | gagal |
| K3 | Pengunjung di salah satu dari 12 halaman | Ia memakai pengalih bahasa | Tiba di pasangan halaman yang sama (`/id/produk` ke `/en/products`, `/id/menu/keliling` ke `/en/menu/keliling`); bahasa aktif `aria-current`; di halaman 404 pengalih menuju beranda bahasa lain | utama |
| K4 | Build dengan API hidup | Kepala tiap halaman dibaca | Satu `<title>` dan deskripsi milik halaman itu; kanonik ke dirinya sendiri; `hreflang` id, en, dan `x-default` (ke versi id); semua URL mutlak pada host kanonik | utama |
| K5 | Halaman mana pun | Kepala dibaca | `og:title`, `og:description`, `twitter:title`, `twitter:description` milik halaman itu; `og:site_name` "Jangkar Coffee Industry"; `og:locale` dan `og:locale:alternate`; `og:image` mutlak (dari `site_seo.og_image_url`, kalau kosong gambar cadangan 1200x630) | utama |
| K6 | `site_seo.robots_index` menyala | `GET /robots.txt` dan `GET /sitemap.xml` | 200. robots mengizinkan semua, menolak `/api/`, menyebut alamat peta situs. Peta situs memuat 12 URL halaman dengan pasangan `xhtml:link` id dan en; tanpa rute panel, `/arah`, atau 404 | utama |
| K7 | `site_seo.robots_index` dimatikan di `/seo` | Halaman, robots, dan peta situs dibaca sesudah ISR | Semua halaman `noindex, nofollow`; robots `Disallow: /` tanpa baris peta situs | gagal |
| K8 | Halaman mana pun | `application/ld+json` dibaca | Satu `@graph` valid JSON berisi `Organization` (`#organization`: nama "Jangkar Coffee Industry", `url`, `logo` mutlak, `sameAs` hanya tautan `https:`) dan `WebSite` (`inLanguage` locale halaman); halaman selain beranda juga `BreadcrumbList` (Beranda ke halaman; Keliling: Beranda, Menu, Keliling) dengan nama dari label navigasi | utama |
| K9 | Beranda dan Kontak, koordinat HQ perkiraan | Graf dibaca | `CafeOrCoffeeShop` HQ Sako: `address` `PostalAddress` (alamat teks, Palembang, Sumatera Selatan, ID), `telephone`, `image`, `parentOrganization` ke `#organization`, `hasMenu` ke halaman Menu bahasa itu; TANPA `geo` (R-083); tanpa jam buka, rating, atau rentang harga | utama |
| K10 | Koordinat HQ tidak lagi perkiraan | Graf dibaca | `geo` `GeoCoordinates` dengan lat dan lng dari `/outlet` | utama |
| K11 | Menu outlet dan Keliling | Graf tab dibaca | `Menu` dengan `MenuSection` per kelompok yang tampil (sama urutan dan nama dengan halaman; Roastery Corner tidak ikut) dan `MenuItem` berharga dengan `offers` IDR; item habis `availability` `SoldOut` | utama |
| K12 | Produk tanpa harga (keadaan hari ini) | Graf Produk dibaca | Tidak ada simpul `Product`; tidak ada galat build. Begitu owner mengisi harga, produk itu tampil sebagai `Product` dengan `offers` IDR, `url` jangkar `#slug`, dan `image` bila `https:` | gagal |
| K13 | Kontak | Graf dibaca | `FAQPage` dari `faqItems` yang sama dengan teks yang tampil; tanya jawab kosong berarti tanpa simpul | utama |
| K14 | Teks basis data berisi `</script>`, `<!--`, atau ` ` | Halaman dirender | Skrip JSON-LD tidak bocor ke HTML (karakter `<` dan pemisah baris di-escape); halaman utuh | gagal |
| K15 | API mati saat build | Build web | Build lulus; kepala dan graf dari cadangan (kamus, konstanta HQ, host dari `NEXT_PUBLIC_SITE_URL`); peringatan tercatat; tidak ada judul kosong | gagal |
| K16 | Pengunjung membuka `/id/xyz` atau `/en/xyz` | Halaman dirender | Status 404; `<html lang>` sesuai; header dan footer situs; satu h1, satu kalimat, tautan ke lima halaman; `noindex` | utama |
| K17 | `/en/produk`, `/id/products`, `/xyz` | Pengunjung membuka | Dua pertama 404 halaman yang sama dalam bahasa prefiksnya; `/xyz` 307 ke `/id/xyz` lalu 404 | gagal |
| K18 | 12 halaman dan 404 | `check-layout`, LCP, CLS diukur di 360 dan 1440 | Lulus; LCP dan CLS tidak memburuk dari angka gate tiap halaman; JSON-LD dirender server tanpa JavaScript klien tambahan | utama |
| K19 | Tautan Instagram di basis data bukan `https:` | Beranda dirender | `ContactBand` tidak menautkannya | gagal |
| K20 | Panel dan `/arah` | Kepala dibaca | Tetap `noindex`; tidak ada di peta situs | utama |

## Aturan bisnis terkait

| Aturan | Status | Cara diterapkan |
| --- | --- | --- |
| R-083 | terkonfirmasi | `geo` hanya bila `coords_approximate` mati (K9, K10) |
| R-085 | terkonfirmasi | Data terstruktur hanya memuat fakta yang ada di basis data dan tampil di halaman: tanpa tahun berdiri, rating, rentang harga, jam buka (Q-081), atau klaim |
| R-082 | terkonfirmasi | Harga kosong tidak pernah menjadi `price: 0` (K12) |
| Q-021 | dijawab | Nama resmi satu-satunya "Jangkar Coffee Industry" di `Organization`, `og:site_name`, dan templat judul; "Kopi Jangkar" hanya `alternateName` (alias, bukan teks) |
| Q-037 | terbuka, tidak memblokir | Nama, alamat, dan telepon di `CafeOrCoffeeShop` harus sama persis dengan profil Google Business bila owner membuatnya |

## Data dan endpoint

Tidak ada tabel, kolom, atau endpoint baru (bila Q-084 dijawab sesuai usulan). Semua data dibaca lewat loader server yang sudah ada, dengan cadangannya.

### Proyeksi data

| D | Sumber | Kolom | Scope per role | Pagination | Endpoint | Dipakai oleh |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | `site_seo`, `site_contact`, `site_social_link` lewat `getSiteSettings` | judul, deskripsi, kata kunci, og, `site_url`, `logo_url`, `robots_index`, telepon, alamat, sosial dan toko | publik | tidak | A1 | U2, U4, U5, U9, U12 |
| D2 | `outlet` HQ lewat `getHeadquarters` | nama, alamat, lat, lng, `coords_approximate` | publik | tidak | A2 | U5, U8 |
| D3 | menu outlet dan keliling lewat `getOutletMenu`, `getKelilingMenu`, dikelompokkan `groupOutletMenu`, `groupKelilingMenu` | kelompok, judul, harga, habis | publik | tidak, paling banyak 100 | A3, A4 | U6 |
| D4 | katalog lewat `getCatalog` | slug, judul, `basePrice`, gambar, kemasan atau biji | publik | tidak | A3 | U7 |
| D5 | kamus situs lewat `getSiteDictionary` | `*.meta`, `nav.*`, `contacts.faq.*` | publik | tidak | A5 | U2, U4, U8 |
| D6 | kamus statis `notFound.*` (baru, tanpa basis data) | judul, kalimat, label tautan | publik | tidak | props halaman | U10 |

### Endpoint

| A | Method dan path | Policy | Bentuk respons | Dipakai oleh |
| --- | --- | --- | --- | --- |
| A1 | GET `/settings/public` (tetap) | publik | `{ seo, contact, social }` | D1 |
| A2 | GET `/outlets` (tetap) | publik | daftar outlet terbit | D2 |
| A3 | GET `/products` (tetap) | publik | daftar produk dengan kanal | D3, D4 |
| A4 | GET `/categories` (tetap) | publik | kategori berurut | D3 |
| A5 | GET `/content/public` (tetap) | publik | medan isi per seksi | D5 |

## UI

### Pohon UI

| U | Induk | Jenis | Komponen | Data | State |
| --- | --- | --- | --- | --- | --- |
| U1 | - | halaman | Kepala dokumen semua halaman situs (`generateMetadata` di layout dan lima modul halaman) | D1, D5 | loading: tidak berlaku (server, build); kosong: judul jatuh ke kamus; error: API mati jatuh ke cadangan (K15); tanpa akses: tidak berlaku, publik |
| U2 | U1 | komponen | baru: `pageMetadata` (props: page, locale, title, description, settings) | D1, D5 | - |
| U3 | U1 | container | baru: `JsonLd` (props: graph); `<script type="application/ld+json">` server, tanpa JS klien | tanpa data | loading: tidak berlaku; kosong: graf kosong tidak dirender; error: tidak berlaku, data sudah tervalidasi builder; tanpa akses: tidak berlaku |
| U4 | U3 | komponen | baru: `organizationNode`, `websiteNode`, `breadcrumbNode` (props: settings, origin, locale, page, labels); layout dan tiap halaman | D1, D5 | - |
| U5 | U3 | komponen | baru: `hqNode` (props: outlet, contact, settings, origin, locale); Beranda, Kontak | D1, D2 | - |
| U6 | U3 | komponen | baru: `menuNode` (props: groups, title, locale); tab Outlet, tab Keliling | D3 | - |
| U7 | U3 | komponen | baru: `productNodes` (props: catalog, origin, locale); Produk, hanya yang berharga | D4 | - |
| U8 | U3 | komponen | baru: `faqNode` (props: items); Kontak | D2, D5 | - |
| U9 | - | halaman | `app/robots.ts` dan `app/sitemap.ts` (rute berkas Next) | D1 | loading: tidak berlaku; kosong: tidak berlaku, daftar dari `SITE_ROUTES`; error: API mati memakai cadangan host; tanpa akses: tidak berlaku |
| U10 | - | halaman | baru: `NotFoundPage` (props: locale, copy) di `app/(site)/[locale]/not-found.tsx`, dipicu `[...rest]/page.tsx` dan `notFound()`; kerangka seksi arah A, h1, satu kalimat, daftar tautan lima halaman | D6 | loading: tidak berlaku, statis; kosong: tidak berlaku; error: tidak berlaku; tanpa akses: tidak berlaku |
| U11 | - | halaman | `proxy.ts`: pengalihan `/` dan alamat tanpa locale lewat `pickLocale` | tanpa data | loading: tidak berlaku; kosong: header kosong jatuh ke id (K2); error: header rusak jatuh ke id; tanpa akses: tidak berlaku |
| U12 | - | komponen | `ContactBand` beranda (tetap), tautan Instagram lewat `safeSocial` | D1 | - |

### Bentuk graf

Diikuti builder T3, tanpa pilihan lain. Satu `@graph` per halaman; simpul bersama memakai `@id` mutlak `{origin}/#organization`, `{origin}/#website`, `{origin}/#hq`.

| Simpul | Medan | Sumber | Bila kosong |
| --- | --- | --- | --- |
| `Organization` | `name`, `alternateName: ["Kopi Jangkar"]`, `url` `{origin}/{locale}`, `logo` (`logo_url` atau `{origin}/icon.png` 512x512), `sameAs` (sosial dan toko `https:`), `contactPoint` (`telephone` E.164 dari `phoneHref`, `contactType: "customer service"`, `availableLanguage: ["id","en"]`) | D1 | `sameAs` dan `contactPoint` dihilangkan |
| `WebSite` | `name`, `url`, `inLanguage`, `publisher` ke `#organization` | D1 | - |
| `BreadcrumbList` | `itemListElement` berurut, `name` dari `nav.*`, `item` URL mutlak | `SITE_ROUTES`, D5 | beranda tanpa simpul |
| `CafeOrCoffeeShop` | `@id #hq`, `name` = nama organisasi, `address` (`streetAddress` alamat teks, `addressLocality` "Palembang", `addressRegion` "Sumatera Selatan", `addressCountry` "ID"), `telephone`, `image` (gambar berbagi mutlak), `url` halaman Kontak, `hasMenu` halaman Menu, `servesCuisine: "Coffee"`, `parentOrganization`, `geo` hanya bila koordinat pasti | D1, D2 | alamat kosong: simpul tidak dibuat |
| `Menu` | `name` judul tab, `inLanguage`, `hasMenuSection[]` (`name`, `hasMenuItem[]` dengan `name`, `offers: { price, priceCurrency: "IDR", availability }`) | D3 | kelompok kosong dibuang; item tanpa harga tanpa `offers` |
| `Product` | `name`, `url` `{halaman}#slug`, `image` bila `https:`, `brand` ke `#organization`, `offers: { price, priceCurrency: "IDR", availability, url }` | D4 | tanpa `basePrice`: tidak dibuat |
| `FAQPage` | `mainEntity[]` `Question` dengan `acceptedAnswer` `Answer` | D2, D5 | nol pasangan: tidak dibuat |

## Keputusan kelas C

| Keputusan | Pilihan | Alasan |
| --- | --- | --- |
| Jenis pagination | tidak berlaku | Tidak ada daftar |
| Pola form | tidak berlaku | Tidak ada form |
| Bentuk tampilan: halaman 404 | Satu seksi kerangka arah A: h1, kalimat, daftar tautan teks lima halaman, tanpa ilustrasi baru | Pengunjung butuh jalan kembali, bukan dekorasi; aset baru tidak sebanding untuk halaman yang jarang dilihat |
| Copy 404 | Kamus statis `notFound` id dan en, tanpa seksi isi basis data | Sejajar dengan label navigasi dan footer yang juga di kode; menghindari migrasi untuk tiga kalimat |
| 404 untuk alamat tak dikenal | **Diubah saat build (2026-12-09):** `proxy.ts` menulis ulang alamat berprefiks locale yang bukan halaman situs (`isSitePath`) ke `/{locale}/tidak-ditemukan` dengan `NextResponse.rewrite(url, { status: 404 })`; halamannya `app/(site)/[locale]/tidak-ditemukan/page.tsx` dengan `NotFoundPage`. Rancangan awal (`[...rest]` memanggil `notFound()`, `[locale]/not-found.tsx`) dibuang | Terukur di dev dan produksi: di susunan dua layout akar ini galat `notFound()` lolos dari batas `not-found` saat render HTML (juga dengan batas di segmen halaman dan di grup ber-layout), dan Next mengirim `<html id="__next_error__">` tanpa `lang`, header, dan footer. Rewrite merender halaman statis di dalam layout situs; alamat yang diketik tetap di bilah alamat. Akibat: halaman baru di `[locale]` 404 sampai masuk `SITE_ROUTES`. Alamat bertitik di luar matcher (`/x.php`) tetap 404 bawaan, diterima |
| `x-default` | Versi id tiap halaman | Bahasa bawaan (`DEFAULT_LOCALE`); tidak ada versi netral bahasa selain `/` yang hanya mengalihkan |
| `og:title` | Judul halaman plus " · Jangkar Coffee Industry", beranda judul `site_seo` apa adanya | Sama dengan `<title>`; kartu berbagi membawa nama merek |
| Gambar berbagi cadangan | `app/opengraph-image.jpg` dipindah ke `public/og/jangkar.jpg` dan dirujuk mutlak oleh `pageMetadata` | Berkas konvensi di `app/` tidak terpasang karena tidak ada layout akar di sana (terukur); rujukan eksplisit tidak bergantung pada aturan itu |
| Robots | Izinkan semua, tolak `/api/` saja; panel dan `/arah` TIDAK ditolak di robots | Keduanya sudah `noindex`; menolaknya di robots justru membuat perayap tidak pernah membaca `noindex` itu |
| Peta situs | 12 URL dengan `alternates.languages`, tanpa `lastModified` | Tidak ada tanggal ubah per halaman yang jujur; tanggal build palsu lebih buruk daripada kosong |
| Host kanonik | Satu fungsi `siteOrigin(settings)`: `site_seo.site_url`, lalu `NEXT_PUBLIC_SITE_URL`, lalu `http://localhost:3000`, tanpa garis miring penutup | Satu sumber untuk `metadataBase`, peta situs, robots, dan graf (Q-085 menentukan nilainya) |
| Jam buka di data terstruktur | Tidak dimuat | Jam di `/outlet` teks bebas dan id dan en berbeda (Q-081); mengurai teks bebas bisa menerbitkan jam yang salah ke Google Maps. Jam tetap tampil di halaman dan tanya jawab |
| Produk tanpa harga | Tidak menjadi `Product` | Google menandai `Product` tanpa `offers` sebagai galat; harga 0 melanggar R-082 |
| Tempat graf | `Organization` dan `WebSite` di layout situs; simpul halaman di modul halamannya; tiap `JsonLd` satu skrip | Simpul bersama ditulis sekali; halaman tetap memiliki datanya sendiri |
| Negosiasi bahasa | `pickLocale` dipindah ke `i18n/negotiate.ts` (murni, teruji), membuang `q=0` dan nilai `q` tak sah | `proxy.ts` sulit diuji; fungsi murni bisa |

## Gap analysis

### Hasil checklist

<details>
<summary>Checklist (16 item)</summary>

| Checklist | Item | Jawaban | Tingkat |
| --- | --- | --- | --- |
| Komposisi halaman | Rute menamai sumber daya | `/{locale}/...` tetap; 404 tidak punya rute sendiri; tanpa segmen peran | 1 |
| Komposisi halaman | Grup horizontal `SectionRow` | Tidak relevan: situs publik arah A memakai kerangka seksi `site-shell.css`, bukan komponen panel; 404 satu kolom | - |
| Komposisi halaman | `DataPanel` | Tidak relevan: tidak ada panel data yang tumbuh | - |
| Komposisi halaman | `MediaFieldGroup` | Tidak relevan: tidak ada form | - |
| Komposisi halaman | Select orang | Tidak relevan | - |
| Komposisi halaman | Input berikon | Tidak relevan: tidak ada input | - |
| Komposisi halaman | Container dari tabel ui-behavior | Tidak relevan: tidak ada drawer atau dialog | - |
| Komposisi halaman | Tanpa angka z-index | 404 memakai header dan footer yang sudah ada, tanpa lapisan baru | 1 |
| Komposisi halaman | Peta dashboard | Tidak relevan: bukan dashboard | - |
| Permintaan fitur | Izin atau persetujuan | Tanpa izin peramban; tanpa cookie (kecuali usulan tingkat 2 ingat bahasa) | 1 |
| Permintaan fitur | Cadangan bila layanan gagal | API mati saat build: kamus, konstanta HQ, host dari env (K15) | 1 |
| Permintaan fitur | Penanda di UI | Tidak relevan: metadata tidak terlihat; 404 menyatakan dirinya dengan teks | - |
| Permintaan fitur | Keadaan kosong dan galat | Simpul tanpa data tidak dibuat (K12, K13); 404 adalah keadaan galat itu sendiri | 1 |
| Permintaan fitur | Dampak kueri dan volume | Nol permintaan API tambahan: loader yang sama, cache fetch 300 detik; peta situs statis | 1 |
| Permintaan fitur | Dampak pada aturan, peran, atau data | Desain sistem merencanakan tabel `page_seo` yang tidak dibuat (Q-084); host kanonik berbeda antara basis data dan `DEPLOY.md` (Q-085) | 3 |
| Permintaan fitur | Biaya | Nol: tanpa layanan berbayar. Search Console gratis, didaftarkan owner saat rilis (tahap 8) | 1 |

</details>

### Rencana

- Negosiasi bahasa teruji dan `q=0` dibuang (K1, K2); pengalih bahasa diuji di 12 halaman dan 404 (K3).
- `pageMetadata` bersama untuk 12 halaman: kanonik, `hreflang` dengan `x-default`, og dan twitter milik halaman, `og:site_name`, `og:locale:alternate`, gambar berbagi mutlak (K4, K5). Empat salinan fungsi metadata di modul halaman diganti.
- `robots.txt` dan `sitemap.xml` dari `SITE_ROUTES` dan `robots_index` (K6, K7, K20).
- Data terstruktur `@graph` per halaman dengan escape aman (K8 sampai K14).
- Halaman tidak ditemukan dua bahasa di dalam layout situs (K16, K17).
- `ContactBand` memakai `safeSocial` (K19).
- Pemeriksaan: build dengan API hidup dan mati, kepala dan graf 12 halaman, `check-layout`, LCP, CLS, visual QA 404 sekali jalan, gate visual Ferdi untuk 404 saja.
- Dokumen: `CLAUDE.md`, desain sistem (`page_seo`), `DEPLOY.md` (Search Console dan Rich Results Test sesudah domain aktif), `commands.log`.

### Usulan tambahan (centang yang disetujui)

- [ ] (Tidak dipilih 2026-12-09.) **Ingat pilihan bahasa.** Pengalih bahasa menyimpan cookie fungsional `NEXT_LOCALE` (setahun, `SameSite=Lax`, tanpa data pribadi); `proxy.ts` membacanya sebelum `Accept-Language` saat membuka `/`. Tanpa ini pengunjung berperamban Indonesia yang memilih English kembali ke `/id` setiap membuka alamat utama. Butuh: tulis cookie di `LanguageSwitch` (klien kecil, tautan tetap tautan), satu cabang di `proxy.ts`, uji unit. Tambah satu tugas, tanpa dependensi.
- [ ] (Tidak dipilih 2026-12-09.) **Gambar berbagi arah A per bahasa.** Gambar sekarang (ranting, biji, bubuk di latar putih) generik dan terbaca seperti templat kedai kopi, yang dihindari seluruh fase desain; tanpa nama atau lambang. Usulan: `app/(site)/[locale]/opengraph-image.tsx` dengan `ImageResponse` bawaan Next (tanpa dependensi baru), dirender saat build: nama "Jangkar Coffee Industry" Archivo lebar, satu baris positioning dari kamus, lambang Cap Jangkar 999 dan foto poster yang sudah ada, palet crest. Butuh: berkas TTF Archivo (OFL) di repo, satu tugas, gate visual kecil. Gambar di `site_seo.og_image_url` tetap menang bila owner mengisinya.

### Butuh konfirmasi

- **Q-084 (Ferdi): tabel `page_seo` tidak dibuat.** Dijawab 2026-12-09: setuju, tidak dibangun; desain sistem sudah diperbarui; T2 dan T5 tidak lagi tertahan. Desain sistem (`_0100_site_pages.sql`) merencanakan `page_seo` dan `page_seo_translation` untuk judul, deskripsi, gambar berbagi, dan izin indeks per halaman, dengan tiga rute API dan form panel. Sejak F-02 sampai F-06 judul dan deskripsi per halaman sudah tersimpan di seksi isi (`products.meta.*`, `menus.meta.*`, `menus.kelilingMeta.*`, `company.meta.*`, `contacts.meta.*`) dan disunting owner di `/content`; beranda di `/seo`. Membangun `page_seo` sekarang berarti dua tempat untuk judul yang sama. Usulan: tidak dibuat; desain sistem diperbarui; gambar berbagi dan izin indeks tetap satu untuk seluruh situs di `/seo`. Pilihan lain: bangun `page_seo` (migrasi, modul API, form panel, pemindahan 10 medan `meta`), kira-kira satu fitur panel penuh. **Memblokir T2 dan T5.**
- **Q-085 (owner lewat Ferdi): host kanonik.** Basis data menulis `https://www.kopijangkar.com`, `DEPLOY.md` mencontohkan `https://kopijangkar.com`. Kanonik, `hreflang`, peta situs, dan graf memakai satu host; host lain harus mengalihkan 308 ke sana di Vercel. Apakah domain itu milik Jangkar dan sudah aktif, dan mana yang utama? Usulan: dengan `www` seperti yang owner isi, apex dialihkan. **Tidak memblokir build** (nilai dibaca dari `/seo`), memblokir rilis. Dijawab 2026-12-09 (Ferdi): `https://www.kopijangkar.com`, apex dialihkan 308; kepemilikan dan aktifnya domain diperiksa di tahap 8.
- **Catatan untuk owner, bukan pertanyaan:** deskripsi beranda di `/seo` adalah slogan, sehingga hasil pencarian beranda tidak menjelaskan usaha. Usulan teks (owner yang memutuskan, R-085): "Roastery dan industri kopi di Palembang: biji per asal, kopi kemasan, outlet HQ Sako, dan armada Jangkar Keliling." Masuk daftar tugas owner hari rilis.

### Konflik yang dilaporkan

- `docs/02-system-design.md` merencanakan `page_seo` (Q-084); spec mengikuti keadaan kode sampai dijawab.
- Komentar di `app/(site)/[locale]/layout.tsx` mengklaim `app/opengraph-image.jpg` dipakai sebagai cadangan; terukur tidak. Dibetulkan di T5.
- Polish panel putaran 1 (2026-12-09) masih tanpa baris gate di `docs/gate-log.md` dan belum di-commit. Spec ini tidak menyentuh berkas panel; gate dan commit polish ditanyakan di gate ini.

## Rencana tugas

| T | Tugas | Bergantung pada | File | Pelaksana | Bukti |
| --- | --- | --- | --- | --- | --- |
| T1 | `pickLocale` dipindah ke modul murni: urut menurut `q`, buang `q=0` dan `q` tak sah, cocokkan bahasa dasar, jatuh ke `DEFAULT_LOCALE`; U11 `proxy.ts` mengimpornya, perilaku lain tidak berubah; uji unit | - | `apps/web/i18n/negotiate.ts`, `apps/web/i18n/negotiate.test.ts`, `apps/web/proxy.ts` | builder | V1 |
| T2 | `siteOrigin(settings)` dan `pageMetadata({ page, locale, title, description, settings })` untuk U2: kanonik, `hreflang` id, en, `x-default`, og dan twitter milik halaman, `og:site_name`, `og:locale:alternate`, gambar berbagi (`og_image_url` atau `/og/jangkar.jpg`), `robots` noindex bila `robots_index` mati; pindahkan gambar ke `public/og/jangkar.jpg`; uji unit (Q-084 dijawab: tanpa `page_seo`) | - | `apps/web/shared/seo/page-metadata.ts`, `apps/web/shared/seo/page-metadata.test.ts`, `apps/web/public/og/jangkar.jpg`, `apps/web/app/opengraph-image.jpg` | utama | V3 |
| T3 | Pembangun simpul murni U4 sampai U8 persis menurut tabel "Bentuk graf": `organizationNode`, `websiteNode`, `breadcrumbNode`, `hqNode`, `menuNode`, `productNodes`, `faqNode`, `graph(...)`; uji unit dengan data hari ini dan kasus kosong | - | `apps/web/shared/seo/structured-data.ts`, `apps/web/shared/seo/structured-data.test.ts` | builder | V4 |
| T4 | `JsonLd` U3: komponen server, `JSON.stringify` lalu escape `<`, `>`, `&`, ` `, ` `; graf kosong tidak dirender; uji unit fungsi serialisasi | - | `apps/web/shared/seo/JsonLd.tsx`, `apps/web/shared/seo/json-ld.test.ts` | builder | V5 |
| T5 | Metadata U1: layout situs dan lima modul halaman memakai `pageMetadata`; `metadataBase` dari `siteOrigin`; komentar gambar cadangan dibetulkan | T2 | `apps/web/app/(site)/[locale]/layout.tsx`, `apps/web/modules/products/ProductsPage.tsx`, `apps/web/modules/menu/MenuPage.tsx`, `apps/web/modules/about/AboutPage.tsx`, `apps/web/modules/contact/ContactPage.tsx` | utama | V3, V7 |
| T6 | Graf per halaman: `Organization` dan `WebSite` di layout; `CafeOrCoffeeShop` di beranda dan Kontak; `Menu` di kedua tab; `Product` di Produk; `FAQPage` di Kontak dari `faqItems`; breadcrumb di semua kecuali beranda | T3, T4, T5 | `apps/web/app/(site)/[locale]/layout.tsx`, `apps/web/app/(site)/[locale]/page.tsx`, `apps/web/modules/products/ProductsPage.tsx`, `apps/web/modules/menu/MenuPage.tsx`, `apps/web/modules/about/AboutPage.tsx`, `apps/web/modules/contact/ContactPage.tsx` | utama | V7 |
| T7 | U9 dari D1: `sitemapEntries(origin)` dan `robotsRules(origin, index)` murni dari `SITE_ROUTES`, dengan uji; `app/sitemap.ts` dan `app/robots.ts` memakainya dengan `getSiteSettings` | T2 | `apps/web/shared/seo/crawl.ts`, `apps/web/shared/seo/crawl.test.ts`, `apps/web/app/sitemap.ts`, `apps/web/app/robots.ts` | builder | V6, V7 |
| T8 | Halaman tidak ditemukan U10: kamus `notFound` id dan en (judul, kalimat, label daftar), `[locale]/not-found.tsx` membaca locale dari segmen, `[locale]/[...rest]/page.tsx` memanggil `notFound()`, CSS di `modules/navigation/not-found.css`; pengalih bahasa di 404 ke beranda pasangan | - | `apps/web/i18n/dictionaries/id.ts`, `apps/web/i18n/dictionaries/en.ts`, `apps/web/app/(site)/[locale]/not-found.tsx`, `apps/web/app/(site)/[locale]/[...rest]/page.tsx`, `apps/web/modules/navigation/not-found.css` | utama | V8 |
| T9 | U12 dari D1: `ContactBand` menyaring Instagram lewat `safeSocial` | - | `apps/web/modules/home/sections/ContactBand.tsx` | builder | V10 |
| T10 | Pemeriksaan: lint, typecheck, test; build produksi API hidup lalu mati (hapus `.next/cache/fetch-cache`, `turbo --force`); `tools/web/check-seo.mjs` baru membaca kepala, graf, robots, peta situs 12 halaman dan 404 (V2, V7, V8, V9); `check-layout` semua halaman plus `/id/xyz`; `measure-lcp.mjs` dibanding angka gate; visual QA 404 sekali jalan di 360 dan 1440; gate visual Ferdi | T1, T5, T6, T7, T8, T9 | `tools/web/check-seo.mjs`, `docs/features/07-bahasa-seo.md` | utama | V2, V7, V8, V9, V11 |
| T11 | Dokumen: `CLAUDE.md` (bagian SEO dan bahasa, `shared/seo/`), desain sistem sesuai Q-084, `DEPLOY.md` (host kanonik, Search Console, Rich Results Test pada domain aktif), PRD catatan F-07 dan F-08, `commands.log` | T10 | `CLAUDE.md`, `docs/02-system-design.md`, `DEPLOY.md`, `docs/01-prd.md`, `docs/commands.log` | utama | tidak perlu: dokumen, diperiksa di gate |

Gelombang yang diharapkan: a (T1, T2, T3, T4, T8, T9), b (T5, T7), c (T6), d (T10), e (T11). Kedua usulan tingkat 2 tidak dipilih, jadi tidak ada T12 atau T13.

## Test

| V | Kriteria | Skenario | Jenis | Hasil yang diharapkan |
| --- | --- | --- | --- | --- |
| V1 | K1, K2 | `pickLocale` dengan `en-US,en;q=0.9`, kosong, `fr`, `en;q=0, id`, `en;q=abc`, `ID-id` | unit | en; id; id; id; id; id |
| V2 | K3 | `pairOf` untuk 12 alamat dan alamat tak dikenal (uji yang ada diperluas), lalu `check-seo.mjs` membaca `href` pengalih di 12 halaman dan 404 | unit, browser | Pasangan benar; 404 ke beranda bahasa lain |
| V3 | K4, K5, K7 | `pageMetadata` untuk produk id, keliling en, beranda, dengan `og_image_url` kosong dan terisi, `robots_index` mati | unit | Kanonik dan tiga `hreflang` mutlak; `x-default` = id; og dan twitter sama dengan halaman; gambar cadangan mutlak; noindex hanya saat mati |
| V4 | K8, K9, K10, K11, K12, K13 | Pembangun simpul dengan data hari ini, koordinat pasti, produk berharga dan tidak, menu dengan item habis dan tanpa harga, FAQ kosong, sosial `http:` | unit | Bentuk sesuai tabel; tanpa `geo` saat perkiraan; tanpa `Product` tanpa harga; `SoldOut`; tanpa `FAQPage` kosong; `sameAs` hanya `https:` |
| V5 | K14 | Serialisasi graf dengan `</script><script>alert(1)</script>`, `<!--`, ` ` | unit | Keluaran tanpa `<` mentah dan tanpa pemisah baris mentah; `JSON.parse` mengembalikan teks asli |
| V6 | K6, K7, K20 | `sitemapEntries` dan `robotsRules` dengan indeks menyala dan mati | unit | 12 URL berpasangan, tanpa panel dan `/arah`; `Disallow: /api/` dan baris peta situs; saat mati `Disallow: /` tanpa peta situs |
| V7 | K4, K5, K6, K8, K9, K11, K12, K13, K15, K20 | Build produksi 3301 dengan API hidup, `check-seo.mjs` atas 12 halaman, `/robots.txt`, `/sitemap.xml`, `/login`; lalu build dengan API mati | browser | Semua tag dan graf ada dan `JSON.parse` lulus; panel noindex; build API mati lulus dengan peringatan dan judul tidak kosong |
| V8 | K16, K17 | `check-seo.mjs` atas `/id/xyz`, `/en/xyz`, `/en/produk`, `/id/products`, `/xyz` | browser | 404 (307 lalu 404 untuk `/xyz`); `lang` benar; h1 dan lima tautan; `noindex` |
| V9 | K18 | `check-layout` 12 halaman dan `/id/xyz`; `measure-lcp.mjs` di 360 dan 1440; hitung skrip klien sebelum dan sesudah | browser | Lulus; LCP dan CLS dalam anggaran dan tidak memburuk; jumlah chunk JS klien sama |
| V10 | K19 | Uji unit fungsi penyaring `ContactBand` dengan Instagram `javascript:` dan `https:` | unit | Hanya `https:` ditautkan |
| V11 | K16 | Visual QA 404 di 360 dan 1440, gerak dikurangi | browser | Disetujui Ferdi di gate visual |

### Hasil tes

| V | Jaminan | Tes | Jenis | Merah | Hijau |
| --- | --- | --- | --- | --- | --- |
| V1 | K1, K2 | `apps/web/i18n/negotiate.test.ts` | unit | 2026-12-09: modul `./negotiate` belum ada, 0 tes | 5 lolos (termasuk `en;q=0, id`, `en;q=abc`, `en;q=1.5`, urutan stabil) |
| V2 | K3 | `apps/web/shared/constants/site-routes.test.ts` (`isSitePath`), `tools/web/check-seo.mjs` (pengalih 12 halaman dan 404) | unit, HTTP | `isSitePath` belum ada: 2 gagal | 9 lolos; pengalih ke pasangan di 12 halaman, ke beranda bahasa lain di 404 |
| V3 | K4, K5, K7 | `apps/web/shared/seo/page-metadata.test.ts` | unit | modul belum ada, 0 tes | 9 lolos |
| V4 | K8 sampai K13 | `apps/web/shared/seo/structured-data.test.ts` | unit | modul belum ada, 0 tes | 22 lolos |
| V5 | K14 | `apps/web/shared/seo/json-ld.test.ts` | unit | `JsonLd.tsx` belum ada, 0 tes | 4 lolos; `JSON.parse` mengembalikan teks asli |
| V6 | K6, K7, K20 | `apps/web/shared/seo/crawl.test.ts` | unit | `crawl.ts` belum ada, 0 tes | 6 lolos |
| V7 | K4, K5, K6, K8, K9, K11, K12, K13, K15, K20 | `node tools/web/check-seo.mjs` terhadap build produksi 3301 | HTTP | sebelum build (2026-12-09 pagi, catatan "Diukur"): tanpa `og:image`, twitter salah halaman, robots dan peta situs 404, nol JSON-LD | API hidup: 374/374 lolos, host `https://www.kopijangkar.com`. API mati (`turbo --force`, fetch-cache dihapus): build lulus dengan peringatan `[produk]`, `[menu]`, `[keliling]`, `[outlet]`, `[tentang]`; 374/374 lolos, judul dari kamus, host jatuh ke `http://localhost:3000` karena `NEXT_PUBLIC_SITE_URL` tidak diisi di lokal |
| V8 | K16, K17 | `check-seo.mjs` atas `/id/xyz`, `/en/xyz`, `/en/produk`, `/id/products`, `/id/tidak-ditemukan`, `/xyz` | HTTP | build pertama dengan `notFound()`: status 404 tetapi `<html id="__next_error__">` tanpa `lang`, header, dan footer | 404, `lang` benar, header dan footer, satu h1 dan lima tautan, `noindex`, tanpa kanonik; `/xyz` 307 ke `/id/xyz` |
| V9 | K18 | `check-layout.mjs` 12 halaman dan `/id/xyz` (1440, 360); `measure-lcp.mjs` median tiga kali dari PowerShell; hitung `<script src>` | browser | - | Produk dan Tentang lolos bersih. Butir gagal lain sudah ada di laporan gate sebelumnya dan tidak disentuh diff ini: beranda (sambungan seksi, kontras hero 1440, hero HP, lebar 1920, loop, bayang daun 1,3x; `.screenshots/beranda-cangkir.md`), Menu dan Keliling (`primary-action` tidak ditandai; `.screenshots/best/`), Kontak (ubin peta 1x di DPR 1, dicatat CLAUDE.md). 404: "request gagal" adalah status 404 halaman itu sendiri, dan tanpa tombol utama sesuai keputusan kelas C. LCP (360/1440): beranda 1968/1972 ms (gate 1,96/1,95 s), Produk 920/904, Menu 996/996 (gate 1,05/1,03 s), Keliling 1404/1352 (gate 1,40/1,36 s), Tentang 896/912, Kontak 896/2256 (gate 0,89/2,26 s), 404 832/812; CLS 0 semua. Nol berkas `"use client"` baru; JSON-LD dirender server |
| V10 | K19 | `apps/web/modules/home/lib/contact-band.test.ts` | unit | `./contact-band` belum ada, 0 tes | 5 lolos |
| V11 | K16 | Tangkapan `.screenshots/f07/404-*.png` di 360 (DPR 2) dan 1440, gerak dikurangi | browser | - | Ferdi "Setujui" 2026-12-09 |

Review independen (`implementation-reviewer`, 2026-12-09): siap, nol temuan mayor. Empat minor: nama kelompok Keliling di graf
tetap "Coffee"/"Non-Coffee" padahal papan memakai label isi (dibetulkan di `MenuPage.tsx`), entri `opengraph-image.jpg` mati di
matcher `proxy.ts` (dihapus), contoh host tanpa `www` di `DEPLOY.md` (dibetulkan di T11), dan catatan spec (diisi di sini).
Gerbang: `vitest` web 30 berkas 271 tes, `tsc`, `eslint` hijau.

## Definition of Done

- [x] Sesuai feature spec dan kriteria penerimaan; usulan tingkat 2 yang disetujui sudah dikerjakan. K1 sampai K20 terbukti (V1 sampai V11); tidak ada usulan tingkat 2 yang dipilih; satu penyimpangan T8 tercatat di keputusan kelas C.
- [x] Otorisasi dicek di server, query diberi scope pemilik, serta tombol dan menu mengikuti `can`. Tidak relevan: hanya data publik.
- [x] Validasi server lengkap, dan error tampil di tempat yang benar sesuai tabel pemetaan error. Tidak relevan: tanpa form; URL dari basis data disaring (`https:`, `siteOrigin`).
- [x] Semua state ada: loading (skeleton), kosong, kosong hasil filter, error, dan tanpa akses. Simpul tanpa data tidak dibuat; API mati jatuh ke cadangan (V7); 404 adalah keadaan galat itu sendiri.
- [x] Aturan layout form, drawer, dan tombol dipatuhi; tampilan mobile sudah dicek. 404 di 360 (V11).
- [x] Halaman utama (dashboard per role, list utama, detail utama) sudah melewati visual QA dan satu putaran polish (`skills/visual-qa/SKILL.md`), dan Ferdi menyetujui tampilannya lewat screenshot desktop dan mobile. Catat tanggal dan catatannya di sini. 2026-12-09: halaman 404 "Setujui" apa adanya (360 dan 1440).
- [x] Komposisi memakai komponen penegak: group horizontal dengan `SectionRow`, panel data yang bisa bertambah dengan `DataPanel`, media + field dengan `MediaFieldGroup`, select orang dengan `entity="user"`, input satu baris berikon, container sesuai tabel di `references/frontend/ui-behavior.md`, dan tanpa angka z-index manual.
- [x] Tanggal, uang, dan zona waktu memakai helper. Harga menu dibaca dari label `shortPrice` (`parseDisplayPrice`), tanpa tanggal.
- [x] Tidak ada N+1 query, list memakai pagination atau limit, dan index untuk filter dan sort tersedia. Nol permintaan API baru: loader dan cache fetch yang sama.
- [x] Upload mengikuti aturan keamanan dan lifecycle. Tidak relevan.
- [x] Ada test untuk jalur utama dan minimal satu jalur gagal; lint dan typecheck hijau.
- [x] Keputusan baru dicatat di ADR, dan dokumen yang terdampak sudah diperbarui. Tanpa ADR baru (keputusan kelas C di spec); `CLAUDE.md`, `DEPLOY.md`, PRD, `commands.log`; desain sistem sudah memuat Q-084.

Tambahan proyek:

- [x] `prefers-reduced-motion` menghasilkan halaman statis bersih (404). Tanpa gerak sama sekali.
- [x] Diuji di 360 px tanpa gulir samping; LCP di bawah 2,5 s di 4G, CLS di bawah 0,1.
- [x] Kamus dan cadangan tetap ada dan dipakai saat API mati (`CLAUDE.md`).
- [x] Data terstruktur hanya memuat fakta yang ada di basis data dan tampil di halaman (R-085).
- [x] Visual QA mengikuti cara review Ferdi: sekali jalan, Ferdi yang menilai besar (`tahap-6-perbaikan.md`).
- [ ] Sesudah domain aktif (tahap 8 atau hari rilis): Rich Results Test dan pengiriman peta situs di Search Console dicatat.
