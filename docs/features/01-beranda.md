# Fitur: Beranda produksi (arah A, Lantai sangrai)

| | |
| --- | --- |
| Status | Disetujui Ferdi di gate F-01, 2026-12-01 |
| Fitur PRD | F-01 |
| Tanggal | 2026-12-01 |

Model dan tier: Opus 5.5, strong. Rute orchestration: halaman landing, jadi `build-landing-page` dengan `creative-mode` di langkah 6. Arah desain sudah dipilih di tahap 5 (A, Lantai sangrai) dan rasanya lulus gate tahap 6, jadi langkah 1 sampai 3 creative-mode tidak diulang. Perintah `/wb-feature` melarang kode aplikasi, jadi sesi ini berhenti di gate perencanaan; gate visual build-landing-page (tangkapan layar dan persetujuan) terjadi sesudah `/wb-build`.

## Ringkasan

Mengganti beranda Arus yang berjalan (`app/(site)/[locale]/page.tsx`) dengan beranda arah A yang dilipat dari slice `/arah/a`, dalam dua bahasa, dengan seluruh isinya dari basis data dan kamus sebagai cadangan.

**Intent.**

| Field | Isi |
| --- | --- |
| Target | Beranda `/id` dan `/en`, beserta header dan footer situs publik yang dipakai semua halaman |
| Goals | Pengunjung paham dalam lima detik bahwa Jangkar adalah roastery di Sako yang menyangrai sendiri, lalu menuju Produk. Setiap halaman lain punya pratinjau dan tautan dari beranda |
| Constraints | Arah A dan koreksi Ferdi tahap 6 (`direction.md`, `tahap-6-perbaikan.md`); `CLAUDE.md` (performa, reduced motion, isi dari basis data, kamus tetap cadangan); R-078, R-079, R-085; Vercel Hobby dan Supabase Free; situs lama sedang tayang |
| Unknowns | Q-070 sampai Q-073 di bawah; sisanya diputuskan di "Keputusan kelas C" |
| Agent decides | Tata letak tiap seksi di dalam arah A, kunci isi, nama komponen, susunan CSS, copy Inggris |
| Needs a source | Klaim bisnis (Q-022, sudah), daftar asal kopi (owner, sudah), fakta yang dibaca dari foto (Q-073), waktu rilis (Q-070) |

**Tujuan dan aksi utama.** Pengunjung: pembeli biji dan bubuk, pelanggan outlet dan armada, calon mitra grosir; mayoritas dari ponsel Android kelas menengah. Yang harus dipercaya: Jangkar menyangrai sendiri di Sako, dari sepuluh kopi sembilan daerah. Satu aksi utama: **Lihat produk** (`/id/produk`). Aksi kedua, sengaja lebih tenang: Lihat menu outlet.

**Urutan seksi** (pola company profile, model halaman `sections`, rencana gerak `mixed`). Spesifikasi per seksi di `docs/design/sections/beranda.md`, gerak di `docs/design/motion-spec.md`, copy di `docs/design/copy.md`.

| # | Seksi | Pertanyaan pengunjung | Bentuk (`data-form`) | Mode gerak | Menaut ke |
| --- | --- | --- | --- | --- | --- |
| 1 | Pembuka | Ini tempat apa, apa yang bisa saya dapat? | `split` panggung mesin | `interactive` | Produk, Menu |
| 2 | Proses sangrai | Bagaimana kopinya disangrai? | `annotated` | `sequence` | - |
| 3 | Produk | Apa yang bisa dibawa pulang, berapa harganya? | `bento` | `regular` | Produk |
| 4 | Menu outlet | Apa yang bisa dipesan di outlet? | `stage` grinder | `regular` | Menu |
| 5 | Coffee Industry | Di mana saja kopi Jangkar bisa didapat, bisa beli banyak? | `graph` hub | `regular` | Menu keliling, WhatsApp, Produk (cara membeli) |
| 6 | Tentang | Siapa Jangkar, bisa dipercaya? | `timeline` (rantai slice, Ferdi 2026-12-01) | `regular` | Tentang |
| 7 | Kontak | Di mana, kapan buka, bagaimana menghubungi? | `band` | `regular` | Kontak, telepon, Instagram |

Enam seksi isi selain pembuka, header, dan footer; satu grid kartu (produk) dari enam. Tidak ada pita, marquee, atau label di tepi pembuka dan seksi berikutnya (marquee lama dicabut).

**Perubahan dari slice dan arah tahap 5.** Seksi "rantai" slice dipecah menjadi Coffee Industry (outlet, keliling, grosir, marketplace, permintaan F-01) dan pratinjau Tentang. Tautan "Lihat produk kemasan" di kartu akhir proses dicabut karena seksi produk datang tepat sesudahnya. Seluruh isi yang di slice berupa konstanta kini dari basis data.

**Resep dan treatment.** `minimalism` dengan satu treatment, `grain` (`docs/design/tokens.json`, disinkronkan tahap 5). Alasan: arah A memakai permukaan datar, garis rambut, dan satu aksen emas; butiran halus memberi tekstur plester pada ruang kosong bercahaya tanpa menambah benda. Kaca atau clay tidak menambah makna pada katalog teknik yang tenang. Akar halaman membawa `data-style="minimalism" data-treatment="grain"`.

## Kriteria penerimaan

| K | Diberikan | Ketika | Maka | Jalur |
| --- | --- | --- | --- | --- |
| K1 | API hidup dan seksi `home` terisi | Pengunjung membuka `/id` di 1440 dan 360 px | Layar pertama memuat h1 "Disangrai di Sako, dari Gayo sampai Wamena.", label tempat, lede, dan tombol "Lihat produk" ke `/id/produk`; semua teks berasal dari basis data | utama |
| K2 | Owner mengubah `home.hero.lede` di `/content` | Lewat paling lama 300 detik dan halaman dimuat ulang | Beranda menampilkan teks baru tanpa deploy | utama |
| K3 | Sebuah medan `home.*` kosong, atau API mati saat build | Halaman dibangun dan dibuka | Teks kamus cadangan tampil di tempatnya, build tidak gagal, dan log build memuat peringatan `[content]` | gagal |
| K4 | Pengunjung membuka `/en` | Halaman dimuat | Semua teks beranda berbahasa Inggris, tautan menuju pasangan Inggrisnya (`/en/products`, `/en/menu`, `/en/about`, `/en/contact`, `/en/menu/keliling`), dan `<html lang="en">` | utama |
| K5 | Katalog punya produk kemasan terbit | Seksi produk tampil | Tiga produk kemasan pertama menurut urutan panel tampil dengan nama, harga, dan gambar; yang berharga dasar tertinggi menjadi kartu besar; daftar enam robusta dan empat arabika tampil; "Lihat semua produk" menuju `/id/produk` | utama |
| K6 | API produk mati saat build | Seksi produk dibangun | Kartu memakai konstanta cadangan `ECOMMERCE_PRODUCTS`; tidak ada kartu kosong atau harga "Rp 0" | gagal |
| K7 | Menu outlet berisi item habis di kategori pertama | Seksi menu tampil | Paling banyak enam item kategori pertama tampil berharga; item habis dicoret DAN berlabel "Habis"; `{count}` sama dengan jumlah item kanal outlet yang berkategori (produk tanpa kategori tidak dihitung) | utama |
| K8 | Menu outlet kosong atau API mati | Seksi menu tampil | Daftar minuman tidak tampil, kalimat jumlah tidak tampil, grinder dan tautan "Lihat menu outlet" tetap ada | gagal |
| K9 | Setelan kontak punya nomor WhatsApp dan outlet punya jam buka | Seksi Coffee Industry tampil | Empat jalan tampil: outlet dengan jam buka, keliling dengan "jadwal titik henti menyusul" dan tautan ke `/id/menu/keliling`, grosir dengan tautan `https://wa.me/<nomor>?text=<pesan>` yang membuka WhatsApp dengan pesan terisi, marketplace dengan tautan ke `/id/produk#cara-membeli` | utama |
| K10 | Nomor WhatsApp kosong di setelan, atau jam buka kosong | Seksi Coffee Industry tampil | Simpul grosir menautkan telepon HQ (`tel:`) dengan label nomornya; kalimat jam buka tidak tampil; tidak ada tautan yang mengarah ke alamat kosong | gagal |
| K11 | Seksi Tentang dan Kontak tampil | Pengunjung membacanya | Tentang memuat tiga klaim Q-022 dan "Kenali Jangkar" ke `/id/tentang`; Kontak memuat alamat, jam, telepon, dan Instagram dari data, dengan "Hubungi kami" ke `/id/kontak` | utama |
| K12 | Desktop, gerak menyala, WebGL tersedia | Pengunjung menggulir di dalam proses sangrai, pelan maupun cepat | Satu gerakan gulir memutar tepat satu babak dengan durasi tetap (1,7 s desktop, 1,35 s ponsel), mesin tidak diurai, babak terakhir berhenti di pijakan akhir lalu gulir dilepas ke seksi produk tanpa mesin lenyap tiba-tiba | utama |
| K13 | `prefers-reduced-motion: reduce`, Save-Data, atau WebGL gagal dibuat | Beranda dibuka | Poster diam tampil di tempat kanvas, semua kartu proses tampil sebagai teks biasa berurutan, gulir tidak pernah dikunci, dan tidak ada galat konsol | gagal |
| K14 | Lebar 360 px | Pengunjung menggulir seluruh halaman | Tidak ada gulir samping; selama mesin beranimasi hanya keterangan pendek di kanan bawah, tidak ada teks atau tombol di atas mesin; menu ponsel `overlay` terbuka dari tombol "Navigasi", tertutup dengan Escape, dan tertutup setelah memilih tautan | utama |
| K15 | Halaman mana pun di situs publik | Header tampil | Header menaut Produk, Menu, Tentang, Kontak, dan pengalih bahasa berbendera; logo kembali ke beranda; tidak ada tombol aksi di header | utama |
| K16 | Halaman selesai dibangun | Pemeriksaan tata letak dan aksesibilitas dijalankan | `check-layout.mjs` tanpa `gagal` di 1440 dan 390 px; satu h1; heading tidak melompat; landmark `header`, `main`, `footer`; setiap gambar beralt; `data-form` dan `data-motion-mode` di setiap seksi | utama |
| K17 | Profil 4G dan ponsel kelas menengah di 360 px | Beranda dimuat dingin | LCP di bawah 2,5 detik, apa pun elemen LCP-nya, teks pembuka termasuk (diubah di gate visual 2026-12-01; semula poster atau h1), CLS di bawah 0,1, dan three.js serta GLB baru diminta setelah paint pertama | utama |

## Aturan bisnis terkait

| Aturan | Status | Cara diterapkan |
| --- | --- | --- |
| R-078 | terkonfirmasi | Item habis di pratinjau menu dicoret dan berlabel "Habis" (K7) |
| R-079 | terkonfirmasi | Produk tanpa kategori tidak tampil dan tidak dihitung di `{count}` (K7); dipakai lewat `getOutletMenu` yang sudah ada |
| R-082 | terkonfirmasi | Beranda tidak menampilkan tombol marketplace per produk; simpul marketplace menaut ke bagian cara membeli di Produk, tempat tombol aktif hanya bila tautannya terisi (F-02) |
| R-083 | terkonfirmasi | Tidak berlaku di beranda: beranda tidak menampilkan tombol navigasi peta; alamat tampil sebagai teks. Tombol arah tetap di Kontak (F-06) |
| R-085 | terkonfirmasi | Hanya klaim Q-022 (batch kecil, katup satu arah, pelopor kopi keliling di Palembang); tanpa halal, tahun, "specialty", ulasan, atau angka karangan. Fakta dari foto menunggu Q-073 |
| R-086 | terkonfirmasi | Pencatat kunjungan di `proxy.ts` tidak disentuh; beranda baru tetap tercatat sekali per muat halaman |

## Data dan endpoint

Tidak ada tabel atau endpoint baru. Satu migrasi data menambah seksi isi `home` (baris di `page_section`, `page_content`, `page_content_translation`), sesuai rencana system design ("baris seksi baru ... lewat migrasi data saat fitur situs dibangun"). Seksi isi lama tidak disentuh di fitur ini (Q-072).

Isi `home` memakai satu seksi dengan kunci bersarang (`hero.place`, `process.steps.drum.body`), sehingga jalur penimpaannya `home.hero.place` dan tidak bertabrakan dengan kunci kamus lama (`hero`, `menu`, `about`, `contact`) yang masih dipakai komponen lama sampai halamannya dibangun ulang. Daftar kunci lengkap ada di `docs/design/copy.md`.

### Proyeksi data

| D | Sumber | Kolom | Scope per role | Pagination | Endpoint | Dipakai oleh |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | `page_section` (key `home`), `page_content`, `page_content_translation`, ditimpakan ke kamus `home` oleh `getSiteDictionary` | jalur bertitik dan nilai per locale; medan kosong jatuh ke kamus | publik, seksi berstatus `published` | tidak, satu seksi sekitar 75 medan | A1 | U5, U6, U8, U9, U11, U12, U14, U15, U16, U17, U18 |
| D2 | `product` (`is_ecommerce`, `published`), `product_translation`, `product_marketplace_link` lewat `getEcommerceProducts` | `sku`, `title`, `basePrice`, `priceNote`, `image`; tiga pertama menurut `sort_order`, kartu besar = harga dasar tertinggi | publik | `perPage=12`, tampil 3 | A2 | U9, U10 |
| D3 | `product` kanal outlet dan `category` lewat `getOutletMenu` | nama, harga, `soldOut`, kategori dan urutannya; minuman kategori pertama paling banyak 6, jumlah item berkategori | publik | `perPage=100` produk dan kategori | A3, A4 | U12, U13 |
| D4 | `outlet` HQ dan `outlet_translation` lewat `getHeadquarters` | `name`, `address`, `hours` | publik | `perPage=20`, dipakai baris HQ | A5 | U15, U16, U18 |
| D5 | `site_contact`, `site_social_link` lewat `getSiteSettings` | `phone`, `phoneHref`, `whatsapp`, Instagram dari `social` | publik | tidak | A6 | U15, U16, U18, U19 |
| D6 | Kamus kode `nav` dan `footer` (`i18n/dictionaries/{id,en}.ts`) dan `site-routes.ts` | label navigasi, teks footer, pasangan alamat Indonesia dan Inggris | publik | tidak | props halaman | U2, U3, U4, U19 |

### Endpoint

Semua rute sudah berjalan dan tidak diubah. Pengambilan terjadi di server saat build dan ISR (`revalidate: 300`), memakai `API_ORIGIN` absolut seperti sekarang.

| A | Method dan path | Policy | Bentuk respons | Dipakai oleh |
| --- | --- | --- | --- | --- |
| A1 | GET `/content/public?locale=` | publik | `{ "<seksi>.<medan>": nilai }` datar | D1 |
| A2 | GET `/products?ecommerce=true&status=published&perPage=12&sort=sort_order&order=asc&locale=` | publik | daftar produk berpaginasi | D2 |
| A3 | GET `/products?channel=outlet&status=published&perPage=100&sort=sort_order&order=asc&locale=` | publik | daftar produk berpaginasi | D3 |
| A4 | GET `/categories?perPage=100&sort=sort_order&order=asc&locale=` | publik | daftar kategori | D3 |
| A5 | GET `/outlets?status=published&perPage=20&sort=sort_order&order=asc&locale=` | publik | daftar outlet | D4 |
| A6 | GET `/settings/public?locale=` | publik | `{ seo, contact, social }` | D5 |

## UI

### Pohon UI

| U | Induk | Jenis | Komponen | Data | State |
| --- | --- | --- | --- | --- | --- |
| U1 | - | halaman | `app/(site)/[locale]/page.tsx`, akar `data-page="landing" data-page-model="sections" data-motion-plan="mixed"` | D1, D2, D3, D4, D5 | loading: tidak ada state klien, halaman statis ISR dan poster tampil sebelum kanvas; kosong: per seksi (U9, U12, U15); error: API mati jatuh ke kamus dan konstanta (K3, K6); tanpa akses: tidak berlaku, publik |
| U2 | U1 | container | baru: SiteHeader (props: locale, nav, routes, pathname), `data-nav-bar="autohide"` | D6 | loading: tidak berlaku, render server; error: tidak berlaku, kamus kode; tanpa akses: tidak berlaku |
| U3 | U2 | komponen | baru: PhoneMenu (props: links, openLabel, closeLabel, locale), `data-nav-pattern="overlay"` | D6 | - |
| U4 | U2 | komponen | baru: LanguageSwitch (props: locale, pairs, pathname), bendera `flag-emoji` dengan kode bahasa | D6 | - |
| U5 | U1 | container | baru: HomeJourney (props: hero, process, locale), klien, memuat pembuka dan proses | D1 | loading: poster `a-pembuka.webp` sampai kanvas siap; error: WebGL gagal atau reduced motion jadi mode poster (K13); kosong: tidak berlaku, kamus selalu ada |
| U6 | U5 | komponen | baru: HeroCopy (props: hero, routes), h1 dua bobot, dua aksi, tiga fakta | D1 | - |
| U7 | U5 | komponen | MachineStage dari `modules/machine/` (dipindah dari `modules/arah/shared/machine/`) dengan stage dan timeline dari slice A | tanpa data | - |
| U8 | U5 | komponen | baru: ProcessChapters (props: process), kartu per babak, rel babak, label bagian | D1 | - |
| U9 | U1 | container | baru: ProductsPreview (props: copy, products, routes), `data-form="bento"` | D1, D2 | loading: tidak berlaku, render server; kosong: tanpa produk, sel daftar asal dan tombol tetap; error: konstanta cadangan (K6) |
| U10 | U9 | komponen | baru: ProductTile (props: product, featured, sizes) dengan `next/image` | D2 | - |
| U11 | U9 | komponen | baru: OriginList (props: title, robusta, arabika, labels, cta) | D1 | - |
| U12 | U1 | container | baru: MenuPreview (props: copy, drinks, count, routes), `data-form="stage"` | D1, D3 | loading: tidak berlaku; kosong: daftar dan kalimat jumlah tidak tampil (K8); error: konstanta `OUTLET_MENU` lewat `getOutletMenu` |
| U13 | U12 | komponen | baru: DrinkRow (props: name, price, soldOut, soldOutLabel), coret dan label "Habis" | D3 | - |
| U14 | U12 | komponen | baru: GrinderStill (props: alt, tag), `next/image` `/arah/grinder-kanan.webp` | D1 | - |
| U15 | U1 | container | baru: IndustryHub (props: copy, outlet, contact, routes), `data-form="graph"` | D1, D4, D5 | loading: tidak berlaku; kosong: jam atau WhatsApp kosong (K10); error: cadangan `HQ` dan setelan cadangan |
| U16 | U15 | komponen | baru: HubNode (props: title, body, action) untuk empat jalan dan simpul pusat | D1, D4, D5 | - |
| U17 | U1 | container | baru: AboutPreview (props: copy, routes), `data-form="timeline"`, rantai slice `/arah/a` (Ferdi 2026-12-01) | D1 | loading: tidak berlaku; kosong: titik tanpa judul tidak dirender, medan kosong jatuh ke kamus; error: kamus |
| U18 | U1 | container | baru: ContactBand (props: copy, outlet, contact, routes), `data-form="band"` | D1, D4, D5 | loading: tidak berlaku; kosong: fakta yang kosong tidak tampil barisnya; error: cadangan `HQ` |
| U19 | U1 | container | baru: SiteFooter (props: footer, nav, contact, social, locale) | D5, D6 | loading: tidak berlaku; kosong: sosial kosong tidak tampil; error: setelan cadangan |
| U20 | U1 | komponen | baru: HomeReveal (props: tanpa), satu IntersectionObserver untuk perlakuan masuk seksi 3 sampai 7, mati saat reduced motion | tanpa data | - |

## Keputusan kelas C

| Keputusan | Pilihan | Alasan |
| --- | --- | --- |
| Jenis pagination | Tidak berlaku | Pratinjau membatasi jumlahnya sendiri (3 produk, 6 minuman) |
| Pola form | Tidak berlaku | Beranda tanpa form; form pesan tetap di Kontak (F-06) |
| Bentuk tampilan: produk | Bento, satu kartu besar dan dua kecil, sel daftar asal | Kemasan nyata dan harga adalah bukti; satu-satunya grid kartu di halaman |
| Bentuk tampilan: minuman | Daftar berharga bergaris titik di samping still grinder | Dibaca seperti menu cetak; harga sejajar kanan |
| Bentuk tampilan: Coffee Industry | Graph hub, roastery di pusat dan empat jalan di sekelilingnya | Isinya relasi satu sumber ke empat kanal; kartu sejajar akan menyembunyikan bahwa semuanya berasal dari satu mesin |
| Bentuk tampilan: Tentang | Editorial dengan baris bukti bergaris | Sedikit kalimat dan tiga klaim; bentuk tenang sebelum pita kontak |
| Bentuk tampilan: Kontak | Pita fakta dengan satu aksi | Empat fakta pendek dibaca sekilas |
| Kunci isi beranda | Satu seksi `home`, kunci bersarang per seksi halaman | Tidak bertabrakan dengan kunci lama yang masih dipakai; satu seksi per halaman cocok dengan F-20 ("per halaman") |
| Sumber daftar asal kopi | Medan isi bertipe `list` (`home.products.robusta`, `home.products.arabika`) | Katalog belum memuat empat asal (Q-024) dan tidak punya kolom asal; model asal per produk diputuskan F-02 |
| Kartu besar produk | Produk berharga dasar tertinggi | Sama dengan slice yang lulus gate (Robusta Gold Series) tanpa mengubah urutan data owner |
| Minuman di pratinjau | Kategori pertama menurut urutan kategori, paling banyak 6 | Hari ini Signature Series; owner mengubahnya dengan mengurutkan kategori, tanpa medan baru |
| Grosir tanpa WhatsApp | Jatuh ke tautan telepon HQ | Pengunjung grosir tetap punya jalan; tidak ada tautan kosong |
| Tautan kartu akhir proses | Dicabut | Seksi produk tepat sesudahnya; mengulang aksi utama tanpa alasan dari alur (S-54) |
| Tempat kode | Header dan footer baru menimpa `modules/navigation/components/`; seksi baru di `modules/home/sections/` dan `modules/home/journey/`; mesin di `modules/machine/` | Layout akar tidak perlu ganti impor; komponen seksi lama tetap untuk F-02 sampai F-06; `/arah/b` tetap jalan karena memakai mesin yang sama |
| CSS | Satu berkas CSS per seksi, diimpor komponennya; dasar bersama (tombol, tautan, display, label mono) di `modules/navigation/site-shell.css` | Tugas paralel tidak berbagi berkas; `arah-a.css` 1.983 baris tidak ikut ke situs |
| Komponen beranda lama | `modules/hero/` dan CSS marquee dihapus saat halaman diganti (T13); seksi lama di `modules/home/components/` dibiarkan untuk F-02 sampai F-06 | Hanya beranda lama yang memakai `modules/hero`; aturan hapus komponen tak terpakai (`CLAUDE.md`) |
| Pengujian browser | Satu kali jalan lewat Playwright MCP dan `check-layout.mjs`, dicatat di spec | Repo belum punya runner Playwright; menambahnya usulan tingkat 2 |

## Gap analysis

### Hasil checklist

<details>
<summary>Checklist (31 item)</summary>

| Checklist | Item | Jawaban | Tingkat |
| --- | --- | --- | --- |
| Komposisi halaman | Rute menamai sumber daya, tanpa role | `/id`, `/en`; tanpa segmen role dan tanpa `/dashboard/` | 1 |
| Komposisi halaman | Group horizontal memakai `SectionRow` | Tidak relevan: `SectionRow` milik panel ui-react; seksi landing memakai bentuk per seksi (build-landing-page langkah 7), tinggi sejajar diatur grid CSS per seksi | - |
| Komposisi halaman | Panel data yang bisa bertambah memakai `DataPanel` | Tidak relevan: pratinjau dibatasi jumlahnya (3 produk, 6 minuman), tidak tumbuh saat halaman terbuka | - |
| Komposisi halaman | Media di samping medan memakai `MediaFieldGroup` | Tidak relevan: tanpa form | - |
| Komposisi halaman | Select orang memakai `entity="user"` | Tidak relevan: tanpa select | - |
| Komposisi halaman | Input satu baris berikon | Tidak relevan: tanpa input | - |
| Komposisi halaman | Container dari tabel ui-behavior | Menu ponsel `overlay` layar penuh (arah A); tanpa drawer atau dialog lain | 1 |
| Komposisi halaman | Tanpa angka z-index manual | Situs publik belum punya token lapisan, dan slice memakai angka. T5 menambah `--z-stage`, `--z-labels`, `--z-header`, `--z-menu` di `site-shell.css`, dan T7 serta seksi lain hanya memakai token itu | 1 |
| Komposisi halaman | Dashboard punya peta per role | Tidak relevan: bukan dashboard | - |
| Permintaan fitur | Izin atau persetujuan | Tidak ada izin peramban; tanpa cookie baru; pencatat kunjungan tetap seperti sekarang (R-086) | 1 |
| Permintaan fitur | Cadangan saat izin ditolak atau layanan gagal | API mati: kamus dan konstanta (K3, K6, K8); WebGL gagal: poster (K13) | 1 |
| Permintaan fitur | Indikator di UI | Label "Habis" (R-078); "jadwal titik henti menyusul" di Keliling; tidak ada angka perkiraan | 1 |
| Permintaan fitur | State kosong dan error | Per container di Pohon UI (U9, U12, U15, U17, U18, U19) | 1 |
| Permintaan fitur | Dampak ke kueri dan index; volume | Enam GET yang sudah berjalan, di-cache 300 detik; tanpa kueri baru | 1 |
| Permintaan fitur | Dampak ke aturan, role, atau data yang ada | Data: migrasi tambah seksi `home` di basis data produksi (Q-071); seksi lama `hero` dan `chain` jadi yatim setelah rilis (Q-072); rilis menggantikan beranda yang sedang tayang (Q-070) | 3 |
| Permintaan fitur | Biaya | Tanpa layanan berbayar; GLB 1,7 MB dan three.js dari aset sendiri di Vercel, dimuat setelah paint pertama dan dilewati saat Save-Data | 1 |
| Layar atau alur ponsel | Titik masuk | Tautan langsung, mesin pencari, berbagi, pengalihan dari `/` menurut bahasa peramban | 1 |
| Layar atau alur ponsel | Kebijakan kembali | Riwayat peramban biasa; pemutar babak tidak menambah entri riwayat | 1 |
| Layar atau alur ponsel | Overlay tertutup dengan kembali | Menu ponsel tertutup dengan Escape, tautan, dan tombol tutup; tombol kembali peramban tidak dicegat (web) | 1 |
| Layar atau alur ponsel | Alur selesai membersihkan tumpukan | Tidak relevan: tanpa alur bertahap | - |
| Layar atau alur ponsel | Input belum disimpan | Tidak relevan: tanpa input | - |
| Layar atau alur ponsel | State yang disimpan saat kembali | Posisi gulir dipulihkan peramban; pemutar menyejajarkan ke babak terdekat saat kembali ke tengah proses (perilaku slice) | 1 |
| Layar atau alur ponsel | State yang sengaja tidak disimpan | Babak aktif tidak disimpan; dihitung ulang dari posisi gulir | 1 |
| Layar atau alur ponsel | Suntingan di tumpukan lebih dalam | Tidak relevan: halaman baca saja | - |
| Layar atau alur ponsel | Offline, lambat, gagal | Halaman statis; GLB lambat berarti poster lebih lama, tanpa pemblokiran | 1 |
| Layar atau alur ponsel | Izin perangkat | Tidak relevan | - |
| Layar atau alur ponsel | Parameter deep link | Hanya locale, divalidasi `isLocale`; locale lain 404 | 1 |
| Layar atau alur ponsel | Tata letak ponsel, area aman, teks besar | Panggung `100lvh`; keterangan di kanan bawah memakai `env(safe-area-inset-bottom)`; teks dalam rem sehingga ikut perbesaran | 1 |
| Layar atau alur ponsel | Kontrak navigasi alur kompleks | Tidak relevan: satu halaman tanpa level | - |
| Layar atau alur ponsel | Uji alur | V9 (menu ponsel, Escape), V10 (reduced motion), V11 (360 px) | 1 |
| Landing (build-landing-page) | Tautan menuju halaman yang belum dibangun | Produk, Menu, Tentang, Kontak, dan Menu keliling baru ada di F-02 sampai F-06; beranda baru tidak boleh tayang sebelum itu (Q-070) | 3 |

</details>

### Rencana

- Migrasi data seksi isi `home`, id dan en, dari copy deck (T1); kamus cadangan `home`, `nav`, `footer` (T2).
- `shared/constants/site-routes.ts`: pasangan alamat Indonesia dan Inggris untuk lima halaman dan tab Keliling, dipakai header, pengalih bahasa, dan tautan beranda (T3). F-07 dan F-08 memakai daftar yang sama.
- Panggung mesin dipindah ke `modules/machine/` tanpa mengubah perilakunya; `/arah/b` ikut memakainya (T4).
- Header dan footer arah A menggantikan dock Arus untuk seluruh situs publik (T5).
- Pemetaan data pratinjau sebagai fungsi murni dengan uji unit (T6).
- Tujuh seksi beranda (T7 sampai T12) dan penyusunan halaman beserta perlakuan masuk, noscript, dan penghapusan `modules/hero` (T13).
- Uji penimpaan kamus untuk kunci `home` (T14), pemeriksaan tata letak, checklist kualitas landing, dan visual QA sekali jalan (T15).
- Pembaruan dokumen: `CLAUDE.md` (desain terpilih kini arah A, struktur beranda), `direction.md` (inventaris CTA), `docs/design/before-after.md` (T16).

### Usulan tambahan (centang yang disetujui)

- [x] Hapus slice `/arah/a` (`app/(arah)/arah/a/` dan `modules/arah/a/`) setelah beranda produksi lulus gate visual. `/arah/b` tetap sebagai bahan evaluasi. Butuh: satu tugas hapus dan memastikan `/arah/b` masih build.
- [ ] Tambah `@playwright/test` (tidak dipilih di gate 2026-12-01; uji browser tetap sekali jalan lewat Playwright MCP) dan satu berkas uji alur beranda yang bisa diulang di setiap fitur situs (360 px tanpa gulir samping, menu ponsel, reduced motion, tautan header). Butuh: dependency dev baru, skrip `test:e2e`, dan API lokal saat uji jalan.

### Butuh konfirmasi

Ditulis juga di `docs/questions-for-client.md`.

- **Q-070, Ferdi. Kapan beranda baru boleh tayang.** Situs lama sedang tayang. Beranda baru menaut ke Produk, Menu, Tentang, Kontak, dan Menu keliling yang baru dibangun di F-02 sampai F-06. Usulan: kerjakan F-01 sampai F-09 di branch `revamp-situs`, lalu gabung ke `main` sekaligus setelah F-06 lulus. **Dijawab Ferdi 2026-12-01: setuju.** Build F-01 dimulai di branch `revamp-situs`.
- **Q-071, Ferdi. Menjalankan migrasi isi `home` ke basis data produksi.** Proyek hanya punya satu basis data Supabase. Migrasinya hanya menambah baris; seksi dan teks yang sedang tayang tidak disentuh. Usulan: jalankan saat T1, setelah Ferdi membaca SQL-nya. **Dijawab Ferdi 2026-12-01: setuju.** T1 menunjukkan SQL ke Ferdi sebelum dijalankan.
- **Q-072, Ferdi. Seksi isi lama `hero` dan `chain`.** Setelah beranda baru tayang, tidak ada komponen yang membacanya, jadi panel `/content` akan menyunting teks yang tidak terlihat (kegagalan yang sudah dua kali diperbaiki di proyek ini). Teks `hero` di basis data adalah suntingan owner yang sedang tayang. Usulan: simpan nilai keduanya ke `docs/discovery/isi-lama.md`, lalu hapus kedua seksi dengan migrasi yang dijalankan pada hari rilis. **Dijawab Ferdi 2026-12-01: setuju.** Menjadi tugas hari rilis, bukan tugas F-01.
- **Q-073, owner lewat Ferdi. Fakta yang dibaca dari foto.** "Kaca intip dan sonde suhu" di drum, "kipas bermotor biru di puncak siklon", dan "grinder di bar outlet Sako". Usulan: tetap dipakai. Memblokir: hanya ketiga kalimat itu, yang tetap tayang dengan usulan sampai dijawab.

### Konflik yang dilaporkan

- **`/wb-feature` melarang kode, build-landing-page membangun halaman.** Diterapkan aturan perintah (tugas saat ini lebih kuat): sesi ini berhenti di gate perencanaan, gate visual sesudah `/wb-build`.
- **`CLAUDE.md` bagian "Desain terpilih" masih Arus**, sedangkan arah A dipilih di tahap 5 dan tokennya terpasang di tahap 6. Keputusan Ferdi lebih kuat; `CLAUDE.md` diperbarui di T16.
- **Urutan beranda di `direction.md`** (rantai Jangkar sebagai satu seksi) lebih sempit dari F-01 di PRD (Coffee Industry dan pratinjau Tentang terpisah). PRD lebih kuat; `direction.md` sudah diperbarui di sesi ini.

### Checklist kualitas landing

Diisi di T15 (2026-12-01): `docs/design/slices/beranda-layout.md`, bagian "Checklist kualitas landing". Tiga butir gagal tersisa: check-layout (penyimpangan untuk gate visual), elemen LCP lede, dan tiga keluarga font. Yang sudah ditetapkan rancangan: satu aksi utama di pembuka dan diulang di akhir seksi produk; header tanpa aksi (arah A, S-54) sehingga butir "aksi utama terlihat di header" diganti penekanan tautan Produk, dicatat sebagai penyimpangan beralasan; tanpa testimoni, logo, angka, atau sertifikat karangan.

## Rencana tugas

| T | Tugas | Bergantung pada | File | Pelaksana | Bukti |
| --- | --- | --- | --- | --- | --- |
| T1 | Migrasi data seksi `home`: satu baris `page_section`, medan `page_content` dengan jenisnya, terjemahan id dan en dari `docs/design/copy.md`; idempoten (`on conflict`) seperti seed; dijalankan setelah Q-071 | - | `supabase/migrations/20261201_0100_home_content.sql` | utama | V2 |
| T2 | Kamus cadangan `home` (semua kunci copy deck), `nav`, dan `footer` baru di id dan en; tipe `Dictionary` mengikuti | - | `apps/web/i18n/dictionaries/id.ts`, `apps/web/i18n/dictionaries/en.ts` | utama | V1, V3 |
| T3 | Daftar pasangan alamat situs untuk D6 (dipakai U2 dan U4): beranda, produk, menu, menu keliling, tentang, kontak; fungsi `pathFor(page, locale)` dan `pairOf(pathname)`; uji unit | - | `apps/web/shared/constants/site-routes.ts`, `apps/web/shared/constants/site-routes.test.ts` | builder | V4 |
| T4 | Pindahkan `modules/arah/shared/machine/*` dan `roaster-points.ts` ke `modules/machine/`, perbarui impor slice A dan B, tanpa mengubah perilaku | - | `apps/web/modules/machine/MachineStage.tsx`, `apps/web/modules/machine/scene.ts`, `apps/web/modules/machine/roaster-points.ts`, `apps/web/modules/arah/a/stage/StageA.tsx`, `apps/web/modules/arah/a/JourneyA.tsx`, `apps/web/modules/arah/b/JourneyB.tsx` | utama | V12 |
| T5 | Header arah A (bar `autohide` di ponsel, menu `overlay`, pengalih bahasa berbendera, tanpa aksi) dan footer baru; CSS dasar situs; layout akar memakai keduanya; z-index dari token | T2, T3 | `apps/web/modules/navigation/components/SiteHeader.tsx`, `apps/web/modules/navigation/components/SiteFooter.tsx`, `apps/web/modules/navigation/components/PhoneMenu.tsx`, `apps/web/modules/navigation/components/LanguageSwitch.tsx`, `apps/web/modules/navigation/site-shell.css`, `apps/web/app/(site)/[locale]/layout.tsx` | utama | V9, V15 |
| T6 | Fungsi murni pratinjau: `pickProducts` (3 pertama, kartu besar harga tertinggi), `pickDrinks` (kategori pertama, maks 6, `soldOut`), `countMenuItems`, `wholesaleHref` (wa.me dengan pesan, jatuh ke `tel:`), `hoursSentence`; uji unit U9, U12, U15 dengan D2, D3, D4, D5 | - | `apps/web/modules/home/lib/home-preview.ts`, `apps/web/modules/home/lib/home-preview.test.ts` | builder | V5, V6, V7 |
| T7 | Pembuka dan proses (U5 sampai U8): lipat `JourneyA`, `StageA`, `timeline.ts`, `textures.ts` dari slice ke modul produksi, teks dari D1, tanpa tautan di kartu akhir, z-index dari token, `data-check` dan mark gerak | T2, T4, T5 | `apps/web/modules/home/journey/HomeJourney.tsx`, `apps/web/modules/home/journey/HeroCopy.tsx`, `apps/web/modules/home/journey/ProcessChapters.tsx`, `apps/web/modules/home/journey/stage/HomeStage.tsx`, `apps/web/modules/home/journey/stage/timeline.ts`, `apps/web/modules/home/journey/stage/textures.ts`, `apps/web/modules/home/journey/journey.css` | utama | V8, V10, V11, V13 |
| T8 | Seksi produk U9 sampai U11 dari D1 dan D2 lewat `pickProducts`, bentuk bento sesuai `docs/design/sections/beranda.md` seksi 3 | T2, T5, T6 | `apps/web/modules/home/sections/ProductsPreview.tsx`, `apps/web/modules/home/sections/products-preview.css` | builder | V5, V16 |
| T9 | Seksi menu U12 sampai U14 dari D1 dan D3 lewat `pickDrinks` dan `countMenuItems`, coret dan label habis | T2, T5, T6 | `apps/web/modules/home/sections/MenuPreview.tsx`, `apps/web/modules/home/sections/menu-preview.css` | builder | V6, V16 |
| T10 | Seksi Coffee Industry U15 dan U16: graph hub dengan garis rambut dari pusat ke empat simpul, susunan tegak di ponsel | T2, T5, T6 | `apps/web/modules/home/sections/IndustryHub.tsx`, `apps/web/modules/home/sections/industry-hub.css` | utama | V7, V16 |
| T11 | Seksi Tentang U17 dari D1: editorial dengan baris bukti bergaris dan tautan Tentang | T2, T5 | `apps/web/modules/home/sections/AboutPreview.tsx`, `apps/web/modules/home/sections/about-preview.css` | builder | V16 |
| T12 | Seksi Kontak U18 dari D1, D4, D5: pita fakta, baris kosong tidak tampil, satu aksi | T2, T5 | `apps/web/modules/home/sections/ContactBand.tsx`, `apps/web/modules/home/sections/contact-band.css` | builder | V16 |
| T13 | Susun halaman U1 dan U20: ambil D1 sampai D5 bersamaan, urutan seksi, mark akar, noscript, perlakuan masuk; hapus `modules/hero` dan CSS marquee yang tak terpakai | T7, T8, T9, T10, T11, T12 | `apps/web/app/(site)/[locale]/page.tsx`, `apps/web/modules/home/sections/HomeReveal.tsx`, `apps/web/modules/hero/`, `apps/web/app/globals.css` | utama | V1, V2, V3, V16 |
| T14 | Uji penimpaan kamus untuk D1: kunci `home.*` menimpa, `list` dipecah per baris, jalur tak dikenal diabaikan, medan kosong jatuh ke kamus, tidak bocor antar permintaan | T2 | `apps/web/i18n/site-dictionary.test.ts` | builder | V3 |
| T15 | Pemeriksaan tata letak 1440 dan 390, checklist kualitas landing, ukuran LCP dan CLS, visual QA sekali jalan; hasil ke spec ini | T13 | `docs/design/slices/beranda-layout.md`, `docs/features/01-beranda.md` | utama | V14, V15, V17 |
| T16 | Perbarui `CLAUDE.md` (desain terpilih arah A, struktur beranda, `modules/machine`), `docs/design/before-after.md`, catatan rilis Q-072 | T13 | `CLAUDE.md`, `docs/design/before-after.md` | utama | tidak perlu: dokumen, diperiksa di gate |
| T17 | Hapus slice `/arah/a` (usulan tingkat 2 yang disetujui) setelah Ferdi menyetujui tampilan beranda di T15; `/arah/b` dan `modules/machine/` tetap | T15 | `apps/web/app/(arah)/arah/a/`, `apps/web/modules/arah/a/` | utama | V12 |

## Test

| V | Kriteria | Skenario | Jenis | Hasil yang diharapkan |
| --- | --- | --- | --- | --- |
| V1 | K1, K4 | Bangun web dengan API lokal hidup, buka `/id` dan `/en` | browser | h1, lede, dan tombol sesuai copy deck per bahasa; tautan Inggris memakai alamat Inggris; `lang` benar |
| V2 | K2 | Jalankan migrasi T1 dua kali di basis data lokal, ubah `home.hero.lede` lewat `PUT /content/home`, hapus cache fetch, bangun ulang | feature | Migrasi kedua tanpa galat dan tanpa baris ganda; beranda memuat lede baru |
| V3 | K3 | Matikan API lalu `npx turbo run build --force`; uji unit penimpaan dengan medan kosong | unit | Build lolos dengan peringatan `[content]`; nilai kamus tampil; medan kosong tidak menimpa |
| V4 | K4, K15 | `pathFor` dan `pairOf` untuk keenam halaman di kedua bahasa, termasuk alamat tak dikenal | unit | Pasangan benar (`/id/produk` dan `/en/products`, `/id/menu/keliling` dan `/en/menu/keliling`); tak dikenal jatuh ke beranda locale |
| V5 | K5, K6 | `pickProducts` dengan 4 produk, dengan 1 produk, dengan 0 produk, dan dengan `basePrice` null | unit | 3 pertama menurut urutan; kartu besar harga tertinggi; 0 produk menghasilkan daftar kosong tanpa galat; tanpa harga "Rp 0" |
| V6 | K7, K8 | `pickDrinks` dan `countMenuItems` dengan item habis, kategori kosong, produk tanpa kategori, dan menu kosong | unit | Maks 6 dari kategori pertama; `soldOut` dibawa; produk tanpa kategori tidak dihitung; menu kosong menghasilkan daftar kosong dan jumlah 0 yang tidak ditampilkan |
| V7 | K9, K10 | `wholesaleHref` dengan nomor WhatsApp, tanpa WhatsApp, dan tanpa keduanya; `hoursSentence` dengan dan tanpa jam | unit | `https://wa.me/628...?text=` dengan pesan ter-encode; jatuh ke `tel:`; tanpa keduanya tidak ada tautan; kalimat jam hilang bila kosong |
| V8 | K12 | Desktop 1440 dengan gerak: satu putaran roda pelan dan satu sentakan cepat di tiap babak, lalu gulir terus sampai seksi produk | browser | Setiap gerakan memutar tepat satu babak dalam 1,7 s; babak tidak terlewati saat sentakan; mesin utuh; pijakan akhir bertahan lalu gulir lepas |
| V9 | K14, K15 | 360 px: buka menu ponsel, Tab melewati tautan, Escape, buka lagi, pilih "Produk" | browser | Menu `overlay` terbuka, fokus terkunci di dalam, Escape menutup dan fokus kembali ke tombol, memilih tautan menutup menu |
| V10 | K13 | Emulasi `prefers-reduced-motion: reduce`; lalu Save-Data; lalu WebGL dimatikan | browser | Poster diam, kartu proses berurutan sebagai teks, gulir bebas, tanpa galat konsol, three.js tidak diminta |
| V11 | K14 | 360 px dengan gerak: gulir seluruh halaman, ukur `scrollWidth` | browser | `scrollWidth` sama dengan lebar layar; selama babak hanya keterangan kanan bawah yang tampil di atas panggung |
| V12 | K12 | Buka `/arah/b` dan `/arah/a` setelah pemindahan mesin (T4), dan `/arah/b` lagi setelah `/arah/a` dihapus (T17); typecheck dan build | browser | Slice yang ada tampil dan beranimasi seperti sebelumnya; typecheck dan build hijau |
| V13 | K13 | Hentikan pembuatan konteks WebGL (paksa galat) di desktop | browser | Panggung tetap poster; tidak ada lapisan kosong atau kedipan |
| V14 | K16 | `node .workbench/skills/visual-qa/scripts/check-layout.mjs` di 1440 dan 390 untuk `/id` | browser | Tanpa `gagal`; satu h1; heading berurutan; `data-form` dan `data-motion-mode` di tujuh seksi |
| V15 | K15, K16 | Periksa header dan footer di `/id` dan `/en`: tautan, bendera dengan kode bahasa, landmark | browser | Empat tautan halaman dan pengalih bahasa; logo ke beranda; tanpa tombol aksi; `header`, `main`, `footer` ada |
| V16 | K5, K7, K9, K11 | Seksi 3 sampai 7 di `/id` dengan data lokal: item habis, WhatsApp terisi, tiga klaim, fakta kontak | browser | Isi sesuai data dan copy; item habis tercoret dan berlabel; tautan menuju alamat yang dijanjikan labelnya |
| V17 | K17 | Lighthouse mobile (4G, 4x CPU) di build produksi lokal, 360 px | browser | LCP di bawah 2,5 s apa pun elemennya; CLS di bawah 0,1; permintaan GLB dan chunk three.js sesudah paint pertama |

### Hasil tes

| V | Jaminan | Tes | Jenis | Merah | Hijau |
| --- | --- | --- | --- | --- | --- |
| V1 | K1, K4 | HTML build `/id` dan `/en` (curl) | browser | tidak dijalankan merah | h1, lede, tautan berpasangan, `lang` sesuai bahasa |
| V2 | K2 | Migrasi T1 diterapkan ke Supabase lewat MCP; pola insert dijalankan ulang dengan nilai berbeda | feature | tidak dijalankan merah | 1 seksi, 78 medan, 156 terjemahan sebelum dan sesudah; nilai lama tidak tertimpa. Penyuntingan lewat `/content` belum diuji (butuh login owner) |
| V3 | K3 | `i18n/site-dictionary.test.ts`, 8 uji | unit | tidak dijalankan merah (kode sudah ada) | 8 lulus |
| V4 | K4, K15 | `shared/constants/site-routes.test.ts`, 7 uji | unit | tidak dijalankan merah | 7 lulus |
| V5, V6, V7 | K5 sampai K10 | `modules/home/lib/home-preview.test.ts`, 17 uji | unit | tidak dijalankan merah | 17 lulus |
| V8 | K12 | Playwright headless, roda pelan dan sentakan | browser | - | tidak terukur andal di headless (WebGL perangkat lunak); logika pemutar tidak diubah dari slice tahap 6 |
| V9 | K14, K15 | Playwright 360 px, menu ponsel | browser | - | lolos |
| V10, V13 | K13 | Playwright, gerak dikurangi, Save-Data, tanpa WebGL, desktop dan 360 px | browser | gagal: Save-Data dan tanpa WebGL tetap mengunci gulir; ponsel dengan gerak dikurangi menyembunyikan paragraf | lolos keenam kombinasi sesudah perbaikan |
| V11 | K14 | Playwright 360 px, `scrollWidth` | browser | - | 360 |
| V12 | K12 | Build dengan `/arah/a` dan `/arah/b` setelah pemindahan mesin; build dan buka `/arah/b` sesudah T17 | browser | - | sebelum T17: build hijau, kedua rute terbangun. Sesudah T17: typecheck, lint, 38 uji, dan build hijau; `/arah/a` 404, `/arah/b` 200 dengan kanvas 3D tampil |
| V14 | K16 | `check-layout.mjs` 1440 dan 390 | browser | 12 gagal, 3 peringatan | 3 diperbaiki, sisanya penyimpangan untuk gate visual (`docs/design/slices/beranda-layout.md`) |
| V15 | K15, K16 | Playwright `/id` dan `/en` | browser | - | lolos |
| V16 | K5, K7, K9, K11 | HTML build: harga, WhatsApp berpesan, "HQ Sako", klaim | browser | - | lolos; tidak ada item habis di data hari ini, jadi coretan dan label "Habis" belum terlihat dengan data nyata |
| V17 | K17 | CDP 1,6 Mbps, RTT 150 ms, CPU 4x | browser | - | LCP 1,47 s (360) dan 1,44 s (1440), CLS 0, GLB sesudah paint; elemen LCP lede; K17 diubah di gate visual, jadi lolos |

### Catatan build (2026-12-01)

- **Status tugas.** T1 sampai T17 selesai. T17 (hapus `/arah/a`) dikerjakan sesudah gate visual 2026-12-01; `tools/web/capture-poster.mjs` kini memotret mode poster beranda (`/id?poster=`).
- **Gate visual 2026-12-01** (Ferdi, "setujui dengan catatan"). Sebelum gate, hero ponsel di 360x740 gagal: lede dan judul menimpa mesin. Mesin pembuka ponsel kini dipasang di pita antara bawah judul dan atas teks bawah, diukur dari tata letak (`fitPhoneOpening` di `stage/timeline.ts`), dan tombol serta tautan tetap satu baris di 360 px. Catatan Ferdi yang dikerjakan: baris fakta di bawah CTA dihapus di ponsel dan mesin boleh membesar mengisi ruangnya (paling besar 1,45x, dibatasi lebar layar); tombol Navigasi berwarna emas; render lebih tajam (DPR sampai 2, peta pantulan 512). Lima penyimpangan check-layout diterima, K17 diubah, Geist Mono `preload: false`.
- **Temuan, belum dikerjakan.** Chunk three.js (1,1 MB) memuat dua salinan three (peringatan "Multiple instances of Three.js"); kemungkinan sejak slice tahap 6. Tidak memengaruhi LCP karena 3D dimuat sesudah paint, tapi menambah bobot di ponsel.
- **T1 dijalankan lewat MCP `supabase` proyek** atas pilihan Ferdi; konektor Supabase claude.ai masih ditolak. SQL diringkas menjadi satu tabel nilai sementara dengan perilaku yang sama (hanya menambah, `do nothing`). `do nothing` juga untuk terjemahan, berbeda dengan seed awal, supaya menjalankan ulang tidak menimpa suntingan owner.
- **Di luar daftar berkas tugas.** `menu-data.ts` dan `ecommerce-products.ts` mendapat `basePrice` (kartu besar butuh harga dasar, nilai cadangan sama dengan harga yang tertulis); `home.process.panelLabel` ditambahkan di kamus saja (label hiasan di mesin, `aria-hidden`); `nav-items.ts`, `useActiveSection.ts`, `mobile-nav.tsx`, `hero-cta.tsx`, `locale-switcher.tsx` dihapus karena yatim setelah header lama diganti; 122 aturan CSS mati (dock, film, rantai, marquee) dan tujuh keyframes yang tak dirujuk dibuang dari `globals.css`.
- **Konflik K8 dengan U12, dilaporkan.** K8 meminta daftar minuman tidak tampil bila API mati, U12 dan `CLAUDE.md` meminta cadangan `OUTLET_MENU`. Aturan proyek lebih kuat: API mati menampilkan menu konstanta; daftar hanya hilang bila menu benar-benar kosong.
- **Mode statis diperluas (K13).** Slice hanya menangani gerak dikurangi. Kini Save-Data dan WebGL gagal juga mematikan pemutar babak, dan aturan keterangan kanan bawah di ponsel hanya berlaku saat pemutar jalan.
- **Review independen** (`implementation-reviewer`, putaran kedua; yang pertama macet): 0 blocker di kode. Penting: tautan ke halaman yang belum ada (ditangani Q-070, gabung ke `main` setelah F-06) dan K17 elemen LCP (untuk gate). Tujuh temuan kecil diperbaiki: pemutar tidak bereaksi saat menu ponsel terbuka, pendengar tidak pasif hanya saat pemutar jalan, konteks uji WebGL dilepas, pembatalan idle callback, label bahasa memuat kode terlihat (WCAG 2.5.3), WhatsApp hanya `wa.me` dan `api.whatsapp.com` (uji baru), "HQ" dan alamat footer kosong tidak tampil.
- **Treatment `grain`** ditulis di `site-shell.css` karena folder `treatments/` resep tidak ikut tersinkron ke `.workbench`.

## Definition of Done

- [ ] Sesuai feature spec dan kriteria penerimaan; usulan tingkat 2 yang disetujui sudah dikerjakan.
- [ ] Otorisasi dicek di server, query diberi scope pemilik, serta tombol dan menu mengikuti `can`.
- [ ] Validasi server lengkap, dan error tampil di tempat yang benar sesuai tabel pemetaan error.
- [ ] Semua state ada: loading (skeleton), kosong, kosong hasil filter, error, dan tanpa akses.
- [ ] Aturan layout form, drawer, dan tombol dipatuhi; tampilan mobile sudah dicek.
- [x] Halaman utama (dashboard per role, list utama, detail utama) sudah melewati visual QA dan satu putaran polish (`skills/visual-qa/SKILL.md`), dan Ferdi menyetujui tampilannya lewat screenshot desktop dan mobile. Catat tanggal dan catatannya di sini. 2026-12-01, setujui dengan catatan: 3D hero lebih besar, fakta di bawah CTA dihapus (ponsel), 3D terasa kartun dan tidak HD di Chrome-nya, tombol Navigasi emas.
- [ ] Komposisi memakai komponen penegak: group horizontal dengan `SectionRow`, panel data yang bisa bertambah dengan `DataPanel`, media + field dengan `MediaFieldGroup`, select orang dengan `entity="user"`, input satu baris berikon, container sesuai tabel di `references/frontend/ui-behavior.md`, dan tanpa angka z-index manual.
- [ ] Tanggal, uang, dan zona waktu memakai helper.
- [ ] Tidak ada N+1 query, list memakai pagination atau limit, dan index untuk filter dan sort tersedia.
- [ ] Upload mengikuti aturan keamanan dan lifecycle.
- [ ] Ada test untuk jalur utama dan minimal satu jalur gagal; lint dan typecheck hijau.
- [ ] Keputusan baru dicatat di ADR, dan dokumen yang terdampak sudah diperbarui.

Tambahan proyek:

- [ ] `prefers-reduced-motion`, Save-Data, dan tanpa WebGL menghasilkan halaman statis bersih (K13).
- [ ] Diuji di 360 px tanpa gulir samping; LCP di bawah 2,5 s di 4G, CLS di bawah 0,1 (K17).
- [ ] Kamus dan konstanta cadangan tetap ada dan dipakai saat API mati (`CLAUDE.md`).
- [ ] Beranda baru tidak tayang sebelum halaman tujuannya ada (Q-070).
- [ ] Visual QA mengikuti cara review Ferdi: sekali jalan, Ferdi yang menilai besar (`tahap-6-perbaikan.md`).
