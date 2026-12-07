# Fitur: Halaman Menu (tab Outlet dan tab Keliling)

| | |
| --- | --- |
| Status | Gate visual lulus 2026-12-03 (Ferdi: "Lulus"; tanpa tombol berisi, penyimpangan "Tombol utama ditandai" diterima). Gate spec lulus 2026-12-03. Commit 17bf0ef (kode), efe2a00 (dokumen dan migrasi) |
| Fitur PRD | F-03, F-04 |
| Tanggal | 2026-12-03 |

Model dan tier: Opus 5.5, strong. Rute orchestration: halaman fitur situs publik, jadi `feature-gap-analysis` (rencana sesi C), sama dengan F-02. Arah A "Lantai sangrai" dan beranda F-01 sudah lulus gate, F-02 Produk lulus gate visual 2026-12-03; halaman ini memakai token, kerangka seksi, header, footer, dan pola modul F-02 (`modules/products`). Komposisi tiap seksi diputuskan di T5 lewat `design-composition` sebelum kode. Sesi ini berhenti di gate spec.

## Ringkasan

Membangun halaman Menu dengan dua tab yang masing-masing punya alamat: tab Outlet di `/id/menu` dan `/en/menu` (F-03), tab Keliling di `/id/menu/keliling` dan `/en/menu/keliling` (F-04, Q-027). Tab Outlet menampilkan menu lengkap HQ Sako per kategori sungguhan (R-079). Tab Keliling menampilkan menu armada dalam dua kelompok Coffee dan Non-Coffee menurut slug `non-coffee` (R-080), logo sub-brand, dan satu baris "Jadwal titik henti menyusul", tanpa jumlah armada, titik henti, atau jadwal. Item habis dicoret DAN dilabeli di kedua tab (R-078). Seluruh isi dari basis data, dengan kamus dan konstanta sebagai cadangan.

**Intent.**

| Field | Isi |
| --- | --- |
| Target | Halaman Menu dua tab dua bahasa; tautan beranda "Lihat menu outlet" (pembuka dan seksi menu), "Lihat menu keliling" (Coffee Industry), dan Menu di header yang sekarang 404 |
| Goals | Pelanggan outlet melihat semua yang bisa dipesan beserta harganya dan mana yang sedang habis. Pelanggan armada melihat menu keliling dan tahu jadwal titik henti belum ada. Pembeli biji diarahkan ke Produk, bukan ke daftar kedua |
| Constraints | Arah A, beranda dan Produk yang lulus gate; `CLAUDE.md` (isi dari basis data, kamus dan konstanta cadangan, Keliling menu saja, performa, reduced motion, 360 px); R-078 sampai R-081, R-085, R-086; Q-027 (tab), Q-035 (Americano); branch `revamp-situs` (Q-070) |
| Unknowns | Q-077 di "Butuh konfirmasi"; dua usulan tingkat 2; sisanya diputuskan di "Keputusan kelas C" |
| Agent decides | Komposisi tiap seksi di dalam arah A (T5), nama komponen, susunan CSS, copy Inggris |
| Needs a source | Nasib seksi isi lama (Q-077), penggabungan Americano (Q-035, owner di panel), URL akun Instagram armada bila usulannya dipilih |

**Data hari ini (API lokal, 2026-12-03).** Kanal outlet: 38 produk terbit di lima kategori berisi, urut Signature Series (4), Black & White Coffee (13), Non-Coffee (8), Snacks (4), Roastery Corner (9: tiga kemasan tanpa harga dan enam biji berharga per 100 gram). Kategori keenam `coffee` kosong di kanal outlet. Tanpa produk yatim, tanpa item habis. Tiga favorit: Kopi Susu Jangkar, Jangkar Gold Latte, Matcha Latte. Kanal keliling: 10 produk, enam Coffee (termasuk "Americano" tanpa kategori, Q-035) dan empat Non-Coffee, cocok dengan poster armada. Harga seluruhnya `basePrice` kelipatan seribu, tampil "8k" lewat `shortPrice`. Medan owner `menu.notes` berisi "Gratis extra shot"; `keliling.today` berisi klaim "Pelopor Kopi Keliling Kekinian di Kota Palembang" (Q-077, tidak dipakai).

**Urutan seksi** (model halaman `sections`, rencana gerak `none`, mode gerak `regular`; tanpa sinematik).

| Tab | # | Seksi | Pertanyaan pengunjung | Bentuk (`data-form`) | Menaut ke |
| --- | --- | --- | --- | --- | --- |
| keduanya | 1 | Kepala dan tab | Menu siapa ini, bagaimana pindah ke menu lain? | `split` judul, lede, panggung (grinder still di Outlet, logo Jangkar Keliling di Keliling), tab tautan | tab lain |
| Outlet | 2 | Menu outlet (`#menu-outlet`) | Apa yang bisa saya pesan, berapa harganya, apa yang habis? | `list` papan harga per kategori, bergaris rambut, harga sejajar kanan; catatan tambahan di ujung | - |
| Outlet | 3 | Roastery Corner dan kunjungan | Bisakah saya beli biji di sini, di mana outletnya? | `band` dua jalan bergaris rambut | `/id/produk#biji`, `/id/kontak` |
| Keliling | 2 | Menu armada (`#menu-keliling`) | Apa yang dibawa armada, berapa harganya? | `list` dua kelompok Coffee dan Non-Coffee | - |
| Keliling | 3 | Jadwal | Di mana armadanya? | `band` satu baris | - |

Satu grid kartu di halaman pun tidak ada: semua isi daftar berharga. Header dan footer dari layout situs, tidak diubah (header sudah menandai Menu aktif di kedua tab, `SiteHeader.tsx:86`).

## Kriteria penerimaan

| K | Diberikan | Ketika | Maka | Jalur |
| --- | --- | --- | --- | --- |
| K1 | API hidup dan seksi isi `menus` terisi | Pengunjung membuka `/id/menu` di 1440 dan 360 px | Satu h1 dua bobot ("Dipesan di bar," / "diseduh dari biji kami."), lede dengan jumlah item, still grinder, dan navigasi tab berlabel dengan "Outlet HQ Sako" sebagai `aria-current="page"` dan "Jangkar Keliling" sebagai tautan ke `/id/menu/keliling`; semua teks dari basis data | utama |
| K2 | Kanal outlet punya produk terbit berkategori | Seksi menu outlet tampil | Kelompok mengikuti urutan kategori di `/category`, judulnya nama kategori, item mengikuti `sort_order` dengan harga pendek ("8k"); kategori tanpa item tidak dirender; Roastery Corner tidak tampil sebagai daftar | utama |
| K3 | Sebuah item ditandai habis di panel | Menu outlet atau keliling tampil | Item tetap tampil, namanya dicoret DAN berlabel teks "Habis" (R-078), harga tetap terbaca | gagal |
| K4 | Produk kanal outlet tanpa kategori | Halaman dibangun | Produk itu tidak tampil (R-079) dan log build memuat `console.warn("[menu] ...")` yang menyebut SKU-nya | gagal |
| K5 | Kategori `roastery-corner` punya item kanal outlet | Tab Outlet tampil | Jalan "Biji dan kopi kemasan" tampil dengan tautan ke `/id/produk#biji`; bila kategori itu kosong, jalannya tidak tampil; jumlah item di lede tidak menghitung Roastery Corner | utama |
| K6 | Kanal keliling punya produk terbit | Pengunjung membuka `/id/menu/keliling` | Logo Jangkar Keliling, tab Keliling sebagai `aria-current`, dua kelompok berlabel dari isi: berkategori `non-coffee` di Non-Coffee, sisanya (termasuk tanpa kategori) di Coffee; urutan `sort_order`; hari ini enam dan empat | utama |
| K7 | Item ditandai favorit | Menu keliling tampil | Item berlabel teks "Favorit" dengan glif `aria-hidden`, bukan glif atau warna saja | utama |
| K8 | Tab Keliling tampil | Pengunjung menggulir sampai habis | Satu baris "Jadwal titik henti menyusul." tampil; tidak ada jumlah armada, titik henti, peta, atau jadwal di halaman | utama |
| K9 | Semua item salah satu kelompok keliling dimatikan di panel | Tab Keliling tampil | Kelompok itu tidak dirender, tanpa judul menggantung | gagal |
| K10 | API mati saat build | Halaman dibangun dan dibuka | Build lolos; tab Outlet dari `OUTLET_MENU`, tab Keliling dari `KELILING_MENU`, kunjungan dari konstanta `HQ`, teks dari kamus `menus`; log build memuat peringatan `[menu]` dan `[keliling]` | gagal |
| K11 | Pengunjung di `/en/menu` atau `/en/menu/keliling` | Halaman dimuat | Teks antarmuka berbahasa Inggris, nama produk dan kategori apa adanya, `<html lang="en">`, pengalih bahasa menuju pasangan `/id/...` tab yang sama, tab dan tautan Produk dan Kontak menuju alamat Inggris | utama |
| K12 | Owner mengubah harga, status habis, atau favorit di `/menu`, nama kategori di `/category`, atau teks `menus.*` di `/content` | Lewat paling lama 300 detik dan halaman dimuat ulang | Halaman menampilkan nilai baru tanpa deploy | utama |
| K13 | Jam buka HQ kosong, atau catatan tambahan kosong | Tab Outlet tampil | Kalimat jam tidak tampil (alamat tetap); blok Tambahan tidak dirender | gagal |
| K14 | Lebar 360 px, gerak menyala dan `prefers-reduced-motion: reduce` | Pengunjung menggulir kedua tab | Tanpa gulir samping; nama panjang ("Kopi Susu Gula Aren 1 Liter") membungkus tanpa mendorong harga keluar; target sentuh tab dan tautan minimal 44 px; gerak dikurangi menampilkan semua isi tanpa animasi masuk | utama |
| K15 | Halaman selesai dibangun | `check-layout.mjs` 1440 dan 390, profil 4G | Tanpa `gagal`; satu h1, heading berurutan, landmark lengkap, setiap gambar beralt, `data-form` dan `data-motion-mode` di setiap seksi; LCP di bawah 2,5 s, CLS di bawah 0,1 | utama |
| K16 | Pengunjung di beranda | Mengetuk "Lihat menu outlet" (pembuka dan seksi menu), "Lihat menu keliling", dan Menu di header | Masing-masing mendarat di `/id/menu` dan `/id/menu/keliling`, tidak lagi 404; jumlah item di lede seksi menu beranda sama dengan lede tab Outlet | utama |

## Aturan bisnis terkait

| Aturan | Status | Cara diterapkan |
| --- | --- | --- |
| R-078 | terkonfirmasi | Item habis dicoret dan berlabel "Habis" di kedua tab (K3); komponen baris yang sama dipakai kedua tab, jadi tidak ada tab yang lupa (menu keliling lama tidak menampilkan status habis sama sekali) |
| R-079 | terkonfirmasi | Kelompok tab Outlet = kategori terbit menurut urutannya, judul = nama kategori; produk tanpa kategori dilewati dengan `console.warn` ber-SKU (K2, K4); lencana panel "Tanpa kategori, tidak tampil" tidak diubah |
| R-080 | terkonfirmasi | Kelompok tab Keliling dari slug `non-coffee`, sisanya Coffee (K6); label kelompok dari isi, jadi owner bisa mengubah label tanpa memindahkan item |
| R-081 | terkonfirmasi | Slug dikunci, jadi `non-coffee` dan `roastery-corner` aman sebagai pembeda (K5, K6) |
| R-085 | terkonfirmasi | Copy tanpa "pertama", "pelopor", "terbaik", tahun, atau jumlah karangan; "harga sama dengan outlet" benar menurut skema (satu harga per produk); `keliling.today` tidak dibawa (Q-077) |
| R-086 | terkonfirmasi | `proxy.ts` tidak disentuh; kedua tab tercatat sekali per muat halaman seperti halaman lain |

## Data dan endpoint

Tidak ada tabel, kolom, atau endpoint baru. Satu migrasi data menambah seksi isi `menus` (32 medan, copy deck `docs/design/copy.md` bagian "Halaman Menu") dengan pola seksi `products`: idempoten, tidak menimpa suntingan owner. Dua medan disalin dari suntingan owner di seksi lama bila ada (`menu.notes` ke `outlet.notes`, `keliling.logo` ke `keliling.logo`), selain itu dari copy deck. Kunci kamus `menus` belum dipakai di tingkat atas, jadi tidak bertabrakan dengan kamus lama `menu` dan `keliling` atau dengan `home.menu`.

Logika pengelompokan yang sekarang tertanam di dalam `getOutletMenu` dan `getKelilingMenu` (tanpa uji) dipindah ke fungsi murni yang teruji di `modules/menu/lib/menu.ts`; kedua loader tetap di tempatnya karena beranda memakai `getOutletMenu`, dan tetap mengembalikan `MenuCategory[]` dengan cadangan konstanta yang sama.

### Proyeksi data

| D | Sumber | Kolom | Scope per role | Pagination | Endpoint | Dipakai oleh |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | `page_section` (key `menus`), `page_content`, `page_content_translation`, ditimpakan ke kamus `menus` oleh `getSiteDictionary` | jalur bertitik dan nilai per locale; medan kosong jatuh ke kamus | publik, seksi `published` | tidak, satu seksi 32 medan | A1 | U1, U2, U3, U4, U5, U6, U7, U8, U9, U10, U11 |
| D2 | `product` kanal outlet dan `category` lewat `getOutletMenu` lalu `groupOutletMenu` dan `splitRoasteryCorner` | per kelompok: `id` (slug kategori), `name`; per item: `name`, `price` pendek, `favourite`, `soldOut`; ditambah jumlah item Roastery Corner | publik, `status=published`, kategori `published` | `perPage=100` (38 produk), semua ditampilkan | A2, A3 | U2, U4, U5, U6, U8, U9 |
| D3 | `product` kanal keliling lewat `getKelilingMenu` lalu `groupKelilingMenu` | dua kelompok `coffee` dan `non-coffee`; per item: `name`, `price`, `favourite`, `soldOut` | publik, `status=published`, kanal `available` | `perPage=100` (10 produk) | A4 | U2, U5, U6, U10 |
| D4 | `outlet` HQ lewat `getHeadquarters` | `address`, `hours` | publik | `perPage=20`, baris HQ | A5 | U8, U9 |
| D5 | `SITE_ROUTES` dan `pathFor` | alamat tab, Produk, Kontak, pasangan bahasa | publik | tidak | props halaman | U1, U3, U9 |

### Endpoint

Semua rute sudah berjalan dan tidak diubah. Pengambilan di server saat build dan ISR (`revalidate: 300`), `API_ORIGIN` absolut.

| A | Method dan path | Policy | Bentuk respons | Dipakai oleh |
| --- | --- | --- | --- | --- |
| A1 | GET `/content/public?locale=` | publik | `{ "<seksi>.<medan>": nilai }` datar | D1 |
| A2 | GET `/products?channel=outlet&status=published&perPage=100&sort=sort_order&order=asc&locale=` | publik | daftar produk dengan `categorySlug`, `isFavourite`, `isSoldOut`, `basePrice`, `priceNote` | D2 |
| A3 | GET `/categories?perPage=100&sort=sort_order&order=asc&locale=` | publik; saring `status` di loader (endpoint tidak mengenal saring status) | daftar kategori dengan `slug`, `name`, `sortOrder`, `status` | D2 |
| A4 | GET `/products?channel=keliling&status=published&perPage=100&sort=sort_order&order=asc&locale=` | publik; hanya kanal `available` | daftar produk | D3 |
| A5 | GET `/outlets?status=published&perPage=20&sort=sort_order&order=asc&locale=` | publik | daftar outlet | D4 |

**Permukaan sensitif keamanan:** tidak ada. Tanpa form, unggahan, autentikasi, atau URL keluar baru; semua tautan internal. Gambar logo Keliling dari medan gambar isi (URL Storage proyek atau jalur lokal, pola `keliling.logo` yang sudah berjalan).

## UI

### Pohon UI

| U | Induk | Jenis | Komponen | Data | State |
| --- | --- | --- | --- | --- | --- |
| U1 | - | halaman | baru: MenuPage (props: locale, tab `outlet` atau `keliling`), dipakai `app/(site)/[locale]/menu/page.tsx` (tab outlet) dan `app/(site)/[locale]/menu/keliling/page.tsx` (tab keliling), keduanya untuk `id` dan `en`; akar `data-page="menu" data-page-model="sections" data-motion-plan="none" data-style="minimalism" data-treatment="grain"`; metadata dari `menus.meta` atau `menus.kelilingMeta`, canonical dan hreflang per tab | D1, D2, D3, D4, D5 | loading: tidak ada state klien, halaman statis ISR; kosong: per seksi (U4, U10); error: API mati jatuh ke kamus dan konstanta (K10); tanpa akses: tidak berlaku, publik |
| U2 | U1 | container | baru: MenuHead (props: copy, tab, count, stage), `data-form="split"`; panggung still grinder `/arah/grinder-kanan.webp` di Outlet, logo `menus.keliling.logo` di Keliling (merah sub-brand hanya di sini) | D1, D2, D3 | loading: tidak berlaku, render server; kosong: `count` 0 membuang kalimat jumlah; error: kamus |
| U3 | U2 | komponen | baru: MenuTabs (props: label, tabs, current): `nav` berlabel, dua tautan, yang aktif `aria-current="page"`, target 44 px | D1, D5 | - |
| U4 | U1 | container | baru: OutletBoard (props: copy, groups, notes), `id="menu-outlet"`, `data-form="list"` | D1, D2 | loading: tidak berlaku; kosong: tanpa kelompok seksi tidak dirender; error: `OUTLET_MENU` (K10) |
| U5 | U4 | komponen | baru: MenuGroup (props: title, items, copy), `<h3>` dan `<dl>` pasangan nama dan harga; dipakai U4 dan U10 | D1, D2, D3 | - |
| U6 | U5 | komponen | baru: MenuRow (props: item, copy): nama, label "Favorit" dengan glif `aria-hidden`, coret dan label "Habis", harga sejajar kanan | D1, D2, D3 | - |
| U7 | U4 | komponen | baru: MenuNotes (props: title, notes), satu baris per catatan; tidak dirender bila kosong | D1 | - |
| U8 | U1 | container | baru: OutletBand (props: copy, roasteryCount, outlet, routes), `data-form="band"` | D1, D2, D4 | loading: tidak berlaku; kosong: Roastery Corner kosong membuang jalannya (K5), jam kosong membuang kalimat jam (K13); error: konstanta `HQ` |
| U9 | U8 | komponen | `BuyWay` dari `modules/products/sections/BuyWays.tsx` diekspor tanpa mengubah tampilannya (props: title, body, children); dua instans: Biji dan kopi kemasan (`/id/produk#biji`), Datang ke outlet (`/id/kontak`, `hoursSentence`, `fillTemplate`) | D1, D2, D4, D5 | - |
| U10 | U1 | container | baru: KelilingBoard (props: copy, groups), `id="menu-keliling"`, `data-form="list"`; label kelompok dari `menus.keliling.coffeeLabel` dan `nonCoffeeLabel` menurut `id` kelompok; memakai U5 | D1, D3 | loading: tidak berlaku; kosong: kelompok kosong tidak dirender (K9); error: `KELILING_MENU` (K10) |
| U11 | U1 | container | baru: ScheduleNote (props: copy), `data-form="band"`, judul dan satu kalimat | D1 | loading, kosong, error: tidak berlaku, teks kamus selalu ada |
| U12 | U1 | komponen | `HomeReveal` yang sudah ada, perlakuan masuk seksi 2 dan 3, mati saat reduced motion | tanpa data | - |

## Keputusan kelas C

| Keputusan | Pilihan | Alasan |
| --- | --- | --- |
| Tab sebagai halaman | Dua rute statis (`/menu`, `/menu/keliling`) dengan navigasi tab berupa tautan `aria-current`, bukan `role="tablist"` di satu halaman | Alamat sudah ditetapkan `site-routes.ts` dan beranda menaut langsung ke Keliling; tiap tab bisa dibagikan, dicache, dan diindeks; pola tablist ARIA untuk panel di halaman yang sama, bukan untuk navigasi antarhalaman |
| Rute | Satu folder `menu` (dan `menu/keliling`) untuk kedua locale, `generateStaticParams` `id` dan `en` | Slug sama di kedua bahasa, beda dengan Produk; tidak perlu dua folder tipis |
| Roastery Corner di tab Outlet | Satu jalan bertaut ke `/id/produk#biji`, bukan daftar kesembilan itemnya | Daftar lengkap dengan harga, kelompok, dan tombol toko sudah ada di Produk; daftar kedua berarti tiga kemasan tanpa harga di papan menu dan dua tempat yang bisa berbeda. Pembedanya slug `roastery-corner` (dikunci, R-081), pola yang sama dengan `non-coffee`. **Disetujui Ferdi di gate spec 2026-12-03** (pilihan lain: daftar penuh) |
| Jumlah item | Tanpa Roastery Corner, dihitung fungsi yang sama untuk lede beranda dan tab Outlet | Hari ini beranda menulis 38 item; papan menu yang tampil berisi 29. Angka yang sama di dua tempat |
| Bentuk tampilan menu | Papan harga: kelompok berjudul, baris bergaris rambut, nama kiri harga kanan, tanpa kartu; dua kolom di desktop, satu di ponsel | Dibaca seperti menu cetak di bar; 29 baris pendek tidak butuh kartu; `<dl>` mengumumkan pasangan nama dan harga |
| Panggung kepala | Still grinder yang sama dengan seksi menu beranda di tab Outlet; logo Jangkar Keliling di tab Keliling | Arah A untuk Menu ("panggung grinder 2.5D dan daftar minuman berharga", `direction.md`); tanpa aset baru (Q-028); logo sub-brand hanya hidup di Keliling (`brand-analysis.md` §3) |
| Label kelompok keliling | Medan isi `coffeeLabel` dan `nonCoffeeLabel`, dipilih menurut `id` kelompok di halaman, bukan nama yang ditulis loader | Loader tetap mengembalikan "Coffee" dan "Non-Coffee" untuk cadangan; owner bisa mengganti label tanpa kode dan tanpa memindahkan item |
| Tempat kode | `modules/menu/` (halaman, seksi, `lib/menu.ts` murni); loader tetap di `modules/home/lib/`; `BuyWay`, `HomeReveal`, `hoursSentence`, `fillTemplate` dipakai ulang | Pola F-02; beranda tetap memakai loader yang sama |
| Komponen lama | `MenuSection.tsx` dan `KelilingSection.tsx` dihapus (T9) beserta CSS yang hanya mereka pakai | Tidak diimpor halaman mana pun sejak F-01; aturan hapus komponen tak terpakai |
| Pengujian browser | Sekali jalan lewat Playwright dan `check-layout.mjs` | Cara review Ferdi; sama dengan F-02 |

## Gap analysis

### Hasil checklist

<details>
<summary>Checklist (47 item)</summary>

| Checklist | Item | Jawaban | Tingkat |
| --- | --- | --- | --- |
| Halaman daftar | Search | Tidak relevan: 29 item outlet dan 10 item keliling dalam kelompok berjudul; dipindai lebih cepat daripada dicari | - |
| Halaman daftar | Filter dan index | Tidak relevan: tab dan kelompok adalah susunan halaman | - |
| Halaman daftar | Sort | Urutan kategori dan `sort_order` pilihan owner | 1 |
| Halaman daftar | Kelas volume | Daftar biasa, sekitar 40 item, tumbuh pelan lewat panel | 1 |
| Halaman daftar | Bentuk tampilan | Papan harga berkelompok, pita untuk Roastery Corner dan kunjungan (Keputusan kelas C) | 1 |
| Halaman daftar | Jenis pagination | Tanpa pagination, `perPage=100` | 1 |
| Halaman daftar | Filter dan sort dari allowlist | Tidak relevan: query tetap di loader, tanpa masukan pengunjung | - |
| Halaman daftar | State | Kosong per seksi (U4, U10), kelompok kosong tidak dirender (K9); error: cadangan (K10); loading dan tanpa akses tidak berlaku | 1 |
| Halaman daftar | Tombol buat | Tidak relevan: baca saja | - |
| Halaman daftar | Aksi baris | Tidak relevan: menu tanpa aksi per item; pemesanan tetap di bar | - |
| Halaman daftar | Konfirmasi hapus | Tidak relevan: tanpa hapus | - |
| Halaman daftar | Klik baris membuka detail | Tidak relevan: tanpa halaman per minuman | - |
| Halaman daftar | Tampilan ponsel | Satu kolom di 360 px, nama membungkus, harga tetap di kanan (K14) | 1 |
| Halaman daftar | Aksi menjaga halaman dan filter | Tidak relevan: tanpa mutasi | - |
| Halaman daftar | State daftar di komponen, bukan URL | Tab adalah URL (dua halaman); tanpa state daftar lain | 1 |
| Halaman daftar | Tanggal dan uang lewat helper | Harga lewat `shortPrice` yang sama untuk beranda dan kedua tab ("8k", catatan harga apa adanya, kosong bila tak ada) | 1 |
| Halaman daftar | Query: N+1, kolom, index | Tiga GET yang sudah berjalan, tanpa N+1, di-cache 300 detik | 1 |
| Halaman daftar | Catatan yang tidak boleh diubah | Tidak relevan: tanpa catatan keuangan | - |
| Komposisi halaman | Rute menamai sumber daya, tanpa role | `/id/menu`, `/id/menu/keliling`, `/en/...`; tanpa role | 1 |
| Komposisi halaman | Group horizontal memakai `SectionRow` | Tidak relevan: komponen panel; situs memakai grid CSS seperti beranda dan Produk | - |
| Komposisi halaman | Panel data yang bisa bertambah memakai `DataPanel` | Tidak relevan: halaman statis | - |
| Komposisi halaman | Media di samping medan memakai `MediaFieldGroup` | Tidak relevan: tanpa form | - |
| Komposisi halaman | Select orang memakai `entity="user"` | Tidak relevan: tanpa select | - |
| Komposisi halaman | Input satu baris berikon | Tidak relevan: tanpa input | - |
| Komposisi halaman | Container dari tabel ui-behavior | Tanpa drawer atau dialog; tab adalah navigasi tautan | 1 |
| Komposisi halaman | Tanpa angka z-index manual | Hanya token `--z-*` bila ada lapisan | 1 |
| Komposisi halaman | Dashboard punya peta per role | Tidak relevan: bukan dashboard | - |
| Permintaan fitur | Izin atau persetujuan | Tanpa izin peramban dan tanpa cookie baru | 1 |
| Permintaan fitur | Cadangan saat layanan gagal | `OUTLET_MENU`, `KELILING_MENU`, `HQ`, kamus `menus` (K10) | 1 |
| Permintaan fitur | Indikator di UI | "Habis" (R-078), "Favorit", tab aktif `aria-current` | 1 |
| Permintaan fitur | State kosong dan error | Per container di Pohon UI (U2, U4, U8, U10, U11) | 1 |
| Permintaan fitur | Dampak ke kueri dan index; volume | GET yang sudah berjalan, di-cache 300 detik | 1 |
| Permintaan fitur | Dampak ke aturan, role, atau data yang ada | Data: migrasi tambah seksi `menus` ke basis data produksi (pola Q-071, SQL ditunjukkan ke Ferdi); seksi lama `menu` dan `keliling` yatim (Q-077); lede beranda berubah dari 38 ke 29 item | 3 |
| Permintaan fitur | Biaya | Tanpa layanan berbayar dan tanpa aset baru | 1 |
| Layar atau alur ponsel | Titik masuk | Header, pembuka dan seksi menu beranda, Coffee Industry (Keliling), mesin pencari, tautan dibagikan | 1 |
| Layar atau alur ponsel | Kebijakan kembali | Riwayat peramban biasa; pindah tab menambah satu entri riwayat seperti tautan biasa | 1 |
| Layar atau alur ponsel | Overlay tertutup dengan kembali | Hanya menu ponsel F-01, tidak berubah | 1 |
| Layar atau alur ponsel | Alur selesai membersihkan tumpukan | Tidak relevan: tanpa alur bertahap | - |
| Layar atau alur ponsel | Input belum disimpan | Tidak relevan: tanpa input | - |
| Layar atau alur ponsel | State yang disimpan saat kembali | Posisi gulir dipulihkan peramban | 1 |
| Layar atau alur ponsel | State yang sengaja tidak disimpan | Tidak ada state klien | 1 |
| Layar atau alur ponsel | Suntingan di tumpukan lebih dalam | Tidak relevan: baca saja | - |
| Layar atau alur ponsel | Offline, lambat, gagal | Halaman statis; still grinder lazy bila di luar layar pertama ponsel | 1 |
| Layar atau alur ponsel | Izin perangkat | Tidak relevan | - |
| Layar atau alur ponsel | Parameter deep link | Locale divalidasi `generateStaticParams`; hash `#menu-outlet` dan `#menu-keliling` ada untuk tautan langsung | 1 |
| Layar atau alur ponsel | Tata letak ponsel, area aman, teks besar | Satu kolom di 360 px, teks dalam rem, target 44 px | 1 |
| Layar atau alur ponsel | Kontrak navigasi dan uji alur | Tidak perlu kontrak (dua halaman sejajar); uji alur V8, V11 | 1 |

</details>

### Rencana

- Migrasi data seksi isi `menus` dari copy deck, menyalin dua suntingan owner dari seksi lama, dijalankan lewat MCP `supabase` sesudah Ferdi membaca SQL-nya (T1); kamus cadangan `menus` id dan en (T2).
- Fungsi murni menu dengan uji unit: `shortPrice`, `groupOutletMenu` (kategori terbit menurut urutan, yatim dicatat, favorit dan habis dibawa), `groupKelilingMenu` (dua kelompok menurut slug), `splitRoasteryCorner`, `countMenuItems` tanpa Roastery Corner (T3); kedua loader memakai fungsi itu tanpa mengubah cadangannya (T4).
- Komposisi kedua tab lewat `design-composition` (T5), lalu seksi menu outlet, pita, dan catatan (T7), menu keliling dan jadwal (T8), rute, halaman, kepala, dan tab (T6).
- Hapus `MenuSection` dan `KelilingSection` yang tak terpakai beserta CSS-nya (T9).
- Buka blokir prefetch `/menu` di pembungkus `check-layout`, pemeriksaan tata letak, LCP dan CLS, gerak dikurangi, 360 px, tautan dari beranda, visual QA sekali jalan, gate visual (T10); dokumen (T11).

### Usulan tambahan (centang yang disetujui)

- [ ] (Tidak dipilih 2026-12-03.) Label "Favorit" juga di tab Outlet. Datanya sudah ada (`isFavourite`, tiga item hari ini) dan baris U6 sudah mendukungnya; menu outlet lama tidak menampilkannya karena poster outlet tidak menandainya. Butuh: satu kriteria tambahan dan pemeriksaan bahwa tanda itu memang dimaksud owner untuk outlet juga. Tanpa ini, favorit hanya tampil di tab Keliling, sesuai poster armada.
- [ ] (Tidak dipilih 2026-12-03.) Tautan Instagram armada (@jangkarkeliling.id, `direction.md` inventaris CTA) di seksi jadwal Keliling, sebagai tempat pengunjung melihat posisi armada sampai jadwal ada. Butuh: URL akun dari owner dan tempatnya (medan isi baru `menus.keliling.instagram`, atau baris sosial kedua di `/kontak`). Hari ini `site_social_link` hanya punya satu Instagram.

### Butuh konfirmasi

Ditulis juga di `docs/questions-for-client.md`.

- **Q-077, Ferdi. Seksi isi lama `menu` dan `keliling`.** **Dijawab 2026-12-03: arsip lalu hapus saat rilis**, bersama Q-072 dan Q-076; klaim "Pelopor ..." di `keliling.today` tidak dibawa. Tugas hari rilis, bukan build F-03.
- **Roastery Corner sebagai tautan ke Produk** (Keputusan kelas C di atas), Ferdi. **Dijawab 2026-12-03: tautan ke Produk.**
- **Migrasi isi `menus` ke basis data produksi** mengikuti jawaban Q-071 (tambah saja, SQL ditunjukkan ke Ferdi sebelum dijalankan). T1 berhenti untuk persetujuan SQL.
- **Q-035 Americano, owner.** Sudah dijawab "satu produk", penggabungannya oleh owner di panel `/menu`. Sampai itu terjadi, tab Outlet menampilkan "Americano / Long Black" dan tab Keliling "Americano". Tidak memblokir build.

### Konflik yang dilaporkan

- **`keliling.today` di basis data berisi "Pelopor Kopi Keliling Kekinian di Kota Palembang"**, padahal klaim "pertama di Palembang" dicabut atas jawaban owner (`brand-analysis.md` §6, `CLAUDE.md`) dan R-085 melarang klaim tanpa bukti. Halaman baru tidak membacanya; nasibnya di Q-077.
- **Lede seksi menu beranda (`home.menu.lede`, "{count} item di menu outlet")** hari ini menghitung 38 termasuk Roastery Corner. Spec mengubah hitungan beranda menjadi 29 supaya sama dengan papan menu (K16). Teks copy deck tidak berubah, hanya angkanya.
- **Copy deck beranda `industry.keliling.body`** ("Menu inti kami dibawa armada ke titik-titik kota") dan kamus lama `keliling.lede` ("Harga sama dengan outlet") sejalan dengan copy baru; tidak ada perubahan.

## Rencana tugas

| T | Tugas | Bergantung pada | File | Pelaksana | Bukti |
| --- | --- | --- | --- | --- | --- |
| T1 | Migrasi data seksi `menus` untuk D1: satu baris `page_section`, 32 medan `page_content` dengan jenisnya, terjemahan id dan en dari copy deck; `outlet.notes` dan `keliling.logo` diambil dari nilai seksi lama `menu.notes` dan `keliling.logo` per locale bila ada; idempoten (`on conflict do nothing`); ditunjukkan ke Ferdi lalu dijalankan lewat MCP `supabase` proyek | - | `supabase/migrations/20261203_0300_menus_content.sql` | utama | V9 |
| T2 | Kamus cadangan `menus` (semua kunci copy deck) id dan en; tipe `Dictionary` mengikuti; uji penimpaan kunci `menus.*` termasuk `outlet.notes` sebagai array | - | `apps/web/i18n/dictionaries/id.ts`, `apps/web/i18n/dictionaries/en.ts`, `apps/web/i18n/site-dictionary.test.ts` | utama | V1, V10 |
| T3 | Fungsi murni untuk D2 dan D3 (dipakai U2, U4 sampai U10): `shortPrice` (catatan harga apa adanya, kelipatan seribu jadi "8k", lainnya `Rp 8.500`, kosong bila tidak ada), `groupOutletMenu(products, categories)` mengembalikan `{ groups, orphans }` (kategori `published` menurut `sortOrder`, item menurut urutan masukan, `favourite` dan `soldOut` dibawa, kelompok kosong dibuang, produk tanpa kategori atau berkategori tak terbit masuk `orphans` sebagai SKU), `groupKelilingMenu(products)` (kelompok `coffee` lalu `non-coffee` menurut `categorySlug === "non-coffee"`, kosong dibuang), `splitRoasteryCorner(groups)` mengembalikan `{ menu, roasteryCount }`, `countMenuItems(groups)` tanpa kelompok `roastery-corner`; uji unit dengan data hari ini | - | `apps/web/modules/menu/lib/menu.ts`, `apps/web/modules/menu/lib/menu.test.ts` | builder | V2, V3, V4, V5 |
| T4 | Loader D2 (A2, A3) dan D3 (A4): `getOutletMenu` dan `getKelilingMenu` memakai fungsi T3 tanpa mengubah tanda tangan, kueri, peringatan `[menu]` dan `[keliling]`, maupun cadangan konstanta; `getOutletMenu` kini membawa `favourite`; `countMenuItems` di `home-preview.ts` mendelegasikan ke versi T3 dan ujinya diperbarui (Roastery Corner tidak dihitung) | T3 | `apps/web/modules/home/lib/outlet-menu.ts`, `apps/web/modules/home/lib/keliling-menu.ts`, `apps/web/modules/home/lib/home-preview.ts`, `apps/web/modules/home/lib/home-preview.test.ts` | builder | V5, V6 |
| T5 | Komposisi kedua tab lewat `design-composition` (langkah 1 sampai 4): arah dari isi nyata untuk kepala dan tab, papan menu outlet, pita, papan keliling, jadwal; cetak biru dengan penempatan ponsel; tanpa aset baru (Q-028) | - | `docs/design/sections/menu.md` | utama | tidak perlu: dokumen, diperiksa di gate visual |
| T7 | Seksi tab Outlet U4 sampai U9 menurut cetak biru T5: papan harga per kategori, baris dengan coret dan label habis serta label favorit, catatan tambahan, pita dua jalan dengan `BuyWay` yang diekspor | T2, T3, T5 | `apps/web/modules/menu/sections/OutletBoard.tsx`, `apps/web/modules/menu/sections/MenuGroup.tsx`, `apps/web/modules/menu/sections/MenuRow.tsx`, `apps/web/modules/menu/sections/OutletBand.tsx`, `apps/web/modules/menu/sections/menu-board.css`, `apps/web/modules/menu/sections/outlet-band.css`, `apps/web/modules/products/sections/BuyWays.tsx` | utama | V7, V12 |
| T8 | Seksi tab Keliling U10 dan U11: dua kelompok dengan label dari isi memakai `MenuGroup`, jadwal satu baris | T2, T5, T7 | `apps/web/modules/menu/sections/KelilingBoard.tsx`, `apps/web/modules/menu/sections/ScheduleNote.tsx`, `apps/web/modules/menu/sections/keliling-board.css` | utama | V7, V12 |
| T6 | Rute dan halaman U1 sampai U3: `menu/page.tsx` dan `menu/keliling/page.tsx` untuk `id` dan `en` (`generateStaticParams`, locale lain `notFound`), metadata per tab dengan canonical dan hreflang; `MenuPage` mengambil D1 sampai D4 bersamaan, menyusun kepala, tab, seksi tab, dan U12 | T2, T4, T5, T7, T8 | `apps/web/app/(site)/[locale]/menu/page.tsx`, `apps/web/app/(site)/[locale]/menu/keliling/page.tsx`, `apps/web/modules/menu/MenuPage.tsx`, `apps/web/modules/menu/sections/MenuHead.tsx`, `apps/web/modules/menu/sections/MenuTabs.tsx`, `apps/web/modules/menu/sections/menu-head.css` | utama | V1, V8, V11 |
| T9 | Hapus `MenuSection.tsx` dan `KelilingSection.tsx` sesudah grep pemakai nol, beserta selektor CSS yang hanya mereka pakai; konstanta `OUTLET_MENU` dan `KELILING_MENU` TETAP | T6 | `apps/web/modules/home/components/MenuSection.tsx`, `apps/web/modules/home/components/KelilingSection.tsx`, `apps/web/app/globals.css` | utama | V13 |
| T10 | Pemeriksaan: buka blokir `/menu` di pembungkus `check-layout`; `check-layout.mjs` 1440 dan 390 untuk keempat alamat; LCP dan CLS (`tools/web/measure-lcp.mjs`); gerak dikurangi; 360 px; tautan dari beranda; tangkapan (`tools/web/capture-menu.mjs` dari `capture-produk.mjs`); visual QA sekali jalan; gate visual Ferdi | T6, T7, T8, T9 | `tools/web/check-layout-noprefetch.mjs`, `tools/web/capture-menu.mjs`, `docs/features/03-menu.md` | utama | V8, V11, V12, V14 |
| T11 | Dokumen: `CLAUDE.md` (halaman Menu, `modules/menu`, tab sebagai rute, Roastery Corner sebagai tautan, hitungan item), `direction.md` (inventaris CTA halaman Menu), cetak biru menu bila berubah saat QA | T10 | `CLAUDE.md`, `docs/design/direction.md` | utama | tidak perlu: dokumen, diperiksa di gate |

## Test

| V | Kriteria | Skenario | Jenis | Hasil yang diharapkan |
| --- | --- | --- | --- | --- |
| V1 | K1, K6, K11 | Bangun web dengan API lokal, buka `/id/menu`, `/id/menu/keliling`, `/en/menu`, `/en/menu/keliling`, `/fr/menu` | browser | h1, lede, tab per bahasa dengan `aria-current` di tab yang benar; `lang` benar; pengalih bahasa ke tab yang sama; `/fr/menu` 404 |
| V2 | K2, K4 | `groupOutletMenu` dengan data hari ini, kategori draf, dan produk tanpa kategori | unit | Lima kelompok urut kategori (`coffee` kosong dibuang); item urut masukan; produk tanpa kategori dan berkategori draf masuk `orphans` sebagai SKU |
| V3 | K3, K7 | Item habis dan favorit lewat `groupOutletMenu` dan `groupKelilingMenu`; `shortPrice` dengan 8000, 8500, null, catatan harga | unit | `soldOut` dan `favourite` dibawa; "8k", "Rp 8.500", string kosong, catatan apa adanya |
| V4 | K6, K9 | `groupKelilingMenu` dengan data hari ini, produk tanpa kategori, dan semua non-kopi dimatikan | unit | Enam Coffee (termasuk Americano) dan empat Non-Coffee; tanpa non-kopi hanya kelompok `coffee` |
| V5 | K5, K16 | `splitRoasteryCorner` dan `countMenuItems` dengan data hari ini dan tanpa Roastery Corner; uji `home-preview` yang ada | unit | 29 item, `roasteryCount` 9; tanpa kelompok itu `roasteryCount` 0; uji beranda lulus dengan angka baru |
| V6 | K10 | Matikan API lalu `npx turbo run build --force` | browser | Build lolos dengan peringatan `[menu]` dan `[keliling]`; tab Outlet dari konstanta, tab Keliling dari konstanta, alamat dari `HQ` |
| V7 | K2, K3, K5, K6, K7, K8 | Halaman dengan data lokal: periksa kelompok, harga, favorit, pita, jadwal; satu item ditandai habis lewat data uji lokal (tanpa menulis basis data produksi) | browser | Kelompok dan harga sesuai data; "Favorit" bertulisan; item habis tercoret dan berlabel; tautan ke `/id/produk#biji`; satu baris jadwal, tanpa armada atau lokasi |
| V8 | K11, K16 | Dari `/id` ketuk Menu di header, "Lihat menu outlet" di pembuka dan seksi menu, "Lihat menu keliling"; dari `/en` hal yang sama | browser | Mendarat di tab yang benar per bahasa, tidak ada 404 |
| V9 | K1, K12 | Jalankan migrasi T1; periksa `outlet.notes` berisi "Gratis extra shot"; ubah `menus.outlet.lede` lewat `/content`, hapus cache fetch, bangun ulang | feature | 32 medan, 64 terjemahan; catatan owner tersalin; halaman memuat lede baru |
| V10 | K1, K11, K13 | Uji penimpaan kamus `menus.*` di `site-dictionary.test.ts`: kunci menimpa, medan kosong jatuh ke kamus, `outlet.notes` dipecah per baris | unit | Lulus bersama uji yang ada |
| V11 | K14, K15 | 360 px dengan gerak dan `prefers-reduced-motion`; ukur `scrollWidth`, target sentuh, baris nama terpanjang | browser | `scrollWidth` 360; tab dan tautan minimal 44 px; harga tidak terdorong keluar; semua isi tampil tanpa animasi masuk |
| V12 | K5, K13, K15 | `check-layout.mjs` 1440 dan 390 untuk keempat alamat; render dengan jam HQ kosong dan catatan kosong lewat uji komponen atau data uji | browser | Tanpa `gagal`; satu h1; heading berurutan; `data-form` dan `data-motion-mode` di setiap seksi; jam kosong tanpa kalimat jam; catatan kosong tanpa blok Tambahan |
| V13 | K10 | Sesudah T9: grep `MenuSection`, `KelilingSection`; typecheck, lint, vitest, build | unit | Grep nol di sumber; keempatnya hijau |
| V14 | K15 | Profil 4G, CPU 4x, build produksi, 360 dan 1440 (`tools/web/measure-lcp.mjs`) | browser | LCP di bawah 2,5 s; CLS di bawah 0,1 |

### Hasil tes

| V | Jaminan | Tes | Jenis | Merah | Hijau |
| --- | --- | --- | --- | --- | --- |
| V1 | K1, K6, K11 | dev 3300: keempat alamat 200; `<html lang>` benar; tab aktif `aria-current` di tab yang benar; judul "Menu" dan "Jangkar Keliling menu"; canonical dan hreflang berpasangan per tab; `/fr/menu` dialihkan proxy ke `/id/fr/menu` lalu 404 | browser | tidak dibuktikan merah (halaman baru) | 2026-12-03 |
| V2, V3, V4, V5 | K2 sampai K7, K9, K16 | `apps/web/modules/menu/lib/menu.test.ts` (16 uji, builder) dan `home-preview.test.ts` (uji Roastery Corner tidak dihitung) | unit | uji `countMenuItems` beranda gagal dulu (38 bukan 29), lalu hijau | 16 dan 20 lulus |
| V6 | K10 | `API_ORIGIN=http://localhost:4999 next build`: lolos dengan peringatan `[menu]` dan `[keliling]`; tab Outlet 29 baris dari `OUTLET_MENU`, tab Keliling 10 baris dari `KELILING_MENU` | browser | - | 2026-12-03 |
| V7 | K2, K3, K5 sampai K8 | Data lokal: empat kelompok outlet urut kategori, 29 baris, jalan ke `/id/produk#biji`; Keliling enam dan empat, tiga "Favorit" bertulisan, satu baris jadwal tanpa armada. Habis dibuktikan di build cadangan (konstanta menandai Americano / Long Black habis): nama dan harga dicoret, label "Habis" (`.screenshots/f03/soldout-1440-r1.png`); basis data produksi tidak ditulis | browser | - | 2026-12-03 |
| V8 | K11, K16 | Header Menu aktif di kedua tab (`SiteHeader.tsx:86`); beranda menaut `/id/menu` dan `/id/menu/keliling`, keduanya kini 200 | browser | - | 2026-12-03 |
| V9 | K1, K12 | Migrasi T1 diterapkan sekali lewat MCP sesudah Ferdi menyetujui SQL-nya: 32 medan, 64 terjemahan, `outlet.notes` "Gratis extra shot" / "Free extra shot" dan logo tersalin. Jalan kedua tidak dijalankan (tulis ulang ke produksi tanpa diminta); idempoten lewat `on conflict do nothing` | feature | - | sebagian |
| V10 | K1, K11, K13 | `site-dictionary.test.ts` uji `menus.*` (timpa, catatan dipecah per baris, kosong jatuh ke kamus) | unit | - | 10 lulus |
| V11 | K14 | `tools/web/capture-menu.mjs` 360, 768, 1440, gerak menyala dan dikurangi: `scrollWidth` sama dengan lebar layar, nol target di bawah 44 px, nol harga terdorong keluar, nol galat konsol | browser | - | 2026-12-03 |
| V12 | K5, K13, K15 | `check-layout` 1440 dan 390 untuk keempat alamat: tersisa 1 butir gagal per lebar, "Tombol utama ditandai" (halaman baca tanpa tombol berisi warna, dibawa ke gate). Jam dan catatan kosong ditangani `hoursSentence` dan penyaring catatan, tidak diuji terpisah di halaman | browser | putaran 1: 4 gagal 2 peringatan (h2 tersembunyi terbaca menimpa, tab aktif 2,27:1, tanpa aksi utama) | sebagian |
| V13 | K10 | grep `MenuSection`, `KelilingSection` di sumber: hanya dua komentar sejarah; typecheck, lint, vitest (84), `turbo run build --force` hijau | unit | - | 2026-12-03 |
| V14 | K15 | `tools/web/measure-lcp.mjs` build produksi 3301, median 3 kali: `/id/menu` 1,02 s (360) dan 1,00 s (1440); `/id/menu/keliling` 1,39 s dan 1,39 s; `/en/menu` gerak dikurangi 0,98 s dan 0,97 s; CLS 0 di semua. Elemen LCP adalah gambar panggung, bukan h1 | browser | sebelum `loading="eager"` dan `fetchPriority="high"`: 1,60 s, 1,74 s, 2,10 s, 2,10 s | 2026-12-03 |

### Catatan build (sesi C, 2026-12-03)

- Gelombang 1 sampai 7 selesai. T3 dan T4 oleh agen `feature-builder`, sisanya di sesi utama. T1 diterapkan lewat MCP `supabase` proyek sesudah Ferdi membaca SQL-nya ("Jalankan").
- `menu.notes` di basis data berjenis `list`, jadi `menus.outlet.notes` juga `list` (copy deck diperbarui).
- Di luar rencana, dari `check-layout`: judul kelompok papan menjadi h2 sungguhan dan seksi papan diberi `aria-label` (h2 tersembunyi terbaca menimpa teks dan menggandakan nama); pita outlet tanpa h2 sendiri; tab aktif bergaris bawah `border` 3 px tinta, bukan `box-shadow` (pemeriksa hanya mengukur border).
- Sengaja tidak diperbaiki: "Tombol utama ditandai". Halaman Menu hanya baca. Menandai tab tidak aktif atau tautan Kontak sebagai aksi utama menuntut isi warna (kontras isi lawan latar), yang berarti tab tidak aktif tampak lebih kuat dari yang aktif, atau tombol karangan. Dibawa ke gate visual.
- `shortPrice` kini mengembalikan string kosong untuk harga dasar 0 (dulu "0k"), sama dengan aturan "tidak pernah Rp 0" Produk.
- Penghapusan CSS lama di `globals.css` memakai pengurai kurung kurawal: 45 aturan `.menu-*` dan `.keliling*` beserta tiga `@media` yang menjadi kosong, tanpa selektor campuran yang terpotong.
- Review independen (`implementation-reviewer`): tanpa blocker. Diperbaiki: jalan pita outlet kini ber-h2 (prop `level` di `BuyWay`), jadi tidak terbaca sebagai anak kelompok terakhir papan; kunci daftar catatan memakai indeks; dua komentar yang masih menyebut komponen lama; gambar panggung dimuat segera (elemen LCP terukur). Q-077 di `questions-for-client.md`: penggantian teks sesi ini sempat menandai pertanyaan lain di baris 276 sebagai dijawab. Sudah dikembalikan, dan jawaban dipindah ke Q-077.
- Tangkapan: `.screenshots/f03/*-r1.png`.

## Revisi 2026-12-04: panggung best seller

Permintaan Ferdi sesudah gate F-06 (2026-12-04). Cetak biru lengkap: `docs/design/panggung-best-seller.md` (nilai mesin, komposisi, gerak, aset, kode, verifikasi, syarat berhenti). Di kedua tab, di antara kepala dan papan menu, tampil panggung tiga best seller (Kopi Susu Jangkar, Jangkar Gold Latte, Matcha Latte): gelas plastik bening 2.5D tanpa tutup berisi es, dari gambar AI lalu dipotong dengan logo asli ditempel (pengecualian Q-028 seperti cangkir beranda), pita cairan berputar 35 derajat, transisi gaya templat Soda. Sumber klaim "best seller": Ferdi, 2026-12-04 (R-085 di `copy.md`). Daftar statis; nama, harga, dan status habis dibaca dari katalog menurut slug.

**Revisi Ferdi 2026-12-07 (menggantikan bagian blueprint yang bertentangan):** (1) tata letak templat Soda: label, judul, dan lede di kiri atas, pemilih di kanan atas, nama minuman besar di kanan bawah menimpa tepi panggung, panggung di tengah di belakang teks; di ponsel kelompok nama, harga, dan tombol naik menimpa dasar gelas. (2) Pita prosedural (`stage/ribbon.ts`) DIHAPUS: cairan adalah cipratan HD di gambar AI yang "seolah" bergerak lewat peta aliran (`<minuman>-data.png`, pola pembuka cangkir): aliran dua fase, kilau berjalan, tetes dari ujung cipratan. Urutan kedalaman benar karena cipratan bagian dari gambar. (3) Kandidat maksimal tiga per minuman. (4) Still hanya dirender untuk minuman yang pernah tampil dan baru saat panggung terlihat 35 % (LCP Keliling 1440 sempat 4,5 s). Bukti 2026-12-07 (build produksi 3301): `capture-best.mjs` 15 lolos (transisi 908 ms, 16,7 ms per bingkai di CPU 4x, jeda 0 rAF, mode statis dan gerak dikurangi tanpa aset panggung, usap, target 44 sampai 56 px, 360 tanpa gulir samping); `check-layout` keempat alamat hanya "Tombol utama ditandai" (penyimpangan gate F-03); LCP /id/menu 1,05 dan 1,03 s, Keliling 1,40 dan 1,36 s (360, 1440), CLS 0. Review `implementation-reviewer`: dua cacat mayor (kanvas tidak cocok dengan nama saat kembali di tengah transisi atau memilih sebelum siap) diperbaiki dan diuji ulang di peramban; minor diperbaiki (gagal muat, kode sisa pita, wilayah hidup mencakup harga, label habis di pemilih, Home dan End). Keputusan Ferdi 2026-12-07: best seller yang tidak ada di menu tab dari API disembunyikan; konstanta hanya saat API mati.

Foto menu acuan warna belum ada di `jangkar-coffee-reference/menu-best/` saat build dimulai (2026-12-07), jadi warna memakai nilai cetak biru §1.

| K | Maka |
| --- | --- |
| KB1 | Di kedua tab, seksi best seller tampil di antara kepala dan papan menu. Ada tiga minuman dengan nama, harga, dan status habis dari katalog. |
| KB2 | Gelas tampil 2.5D miring, bibir terlihat, logo hitam (kopi susu dan matcha) atau emas (gold latte) di depan-samping. |
| KB3 | Ganti minuman memakai transisi 900 ms (putar, kabur, tukar, pegas) tanpa loncatan geometri dan tanpa perubahan latar. |
| KB4 | Cipratan cairan sewarna minuman melingkari gelas dan "seolah" bergerak (peta aliran, kilau, tetes), lewat di belakang dan di depan gelas dengan urutan kedalaman benar (revisi 2026-12-07; semula pita berputar 35 derajat). |
| KB5 | Idle loop berhenti di luar layar, di tab tersembunyi, dan dengan tombol jeda. 60 fps di CPU 4x (rata-rata waktu bingkai di bawah 16,7 ms; tier turun bila tidak). |
| KB6 | Mode statis tanpa three.js dan tanpa kanvas: still berganti dengan pudar silang. |
| KB7 | LCP halaman Menu tidak memburuk lebih dari 0,1 s dari angka gate F-03 dan elemen LCP tetap kepala; CLS di bawah 0,1. |
| KB8 | Ponsel 360: tanpa gulir samping, usap berfungsi, target 44 px. |
| KB9 | API mati saat build: kamus dan konstanta cadangan dipakai. |

## Definition of Done

- [x] Sesuai feature spec dan kriteria penerimaan; usulan tingkat 2 yang disetujui sudah dikerjakan.
- [ ] Otorisasi dicek di server, query diberi scope pemilik, serta tombol dan menu mengikuti `can`.
- [ ] Validasi server lengkap, dan error tampil di tempat yang benar sesuai tabel pemetaan error.
- [ ] Semua state ada: loading (skeleton), kosong, kosong hasil filter, error, dan tanpa akses.
- [ ] Aturan layout form, drawer, dan tombol dipatuhi; tampilan mobile sudah dicek.
- [x] Halaman utama (dashboard per role, list utama, detail utama) sudah melewati visual QA dan satu putaran polish (`skills/visual-qa/SKILL.md`), dan Ferdi menyetujui tampilannya lewat screenshot desktop dan mobile. Catat tanggal dan catatannya di sini. **2026-12-03, "Lulus"; check-layout "Tombol utama ditandai" gagal di kedua tab dan diterima sebagai penyimpangan: halaman baca-saja tanpa tombol berisi.**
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
- [x] Item habis dicoret dan dilabeli di kedua tab (R-078); Keliling tanpa armada, titik henti, atau jadwal (`CLAUDE.md`).
- [x] Visual QA mengikuti cara review Ferdi: sekali jalan, Ferdi yang menilai besar (`tahap-6-perbaikan.md`).
