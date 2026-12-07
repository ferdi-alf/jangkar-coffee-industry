# Fitur: Halaman Tentang

| | |
| --- | --- |
| Status | Gate visual lulus 2026-12-03 putaran 2 (Ferdi: "lulus, sudah saya check"; revisi T14 sampai T17). Gate spec lulus 2026-12-03 (Ferdi: "Padatkan babak"; usulan tingkat 2 keduanya disetujui; Q-078 urut tahun, Q-079 tampil apa adanya, Q-080 arsip lalu hapus saat rilis). Commit 0c56d75 (kode), 8da39a6 (dokumen dan migrasi) |
| Fitur PRD | F-05 |
| Tanggal | 2026-12-03 |

Model dan tier: Opus 5.5, strong. Rute orchestration: halaman fitur situs publik, jadi `feature-gap-analysis` (rencana sesi D), sama dengan F-02 dan F-03. Arah A "Lantai sangrai", beranda F-01, Produk F-02, dan Menu F-03/F-04 sudah lulus gate; halaman ini memakai token, kerangka seksi, header, footer, dan pola modul F-03 (`modules/menu`). Komposisi tiap seksi dan rencana gerak proses diputuskan di T5 lewat `design-composition` sebelum kode. Sesi ini berhenti di gate spec.

## Ringkasan

Membangun halaman Tentang di `/id/tentang` dan `/en/about`: siapa Jangkar Coffee Industry, bagaimana kopinya disangrai, perjalanannya dalam tonggak, dan rantai industrinya dari kebun sampai armada. Proses sangrai panjang yang keluar dari beranda (babak corong, drum, bak pendingin, siklon) hidup di sini dengan mesin 3D sebagai subjeknya, memakai kode yang sudah dipindah ke `modules/about/process/` dan copy `home.process.*` yang dipindah ke seksi isi baru. Tonggak dibaca dari tabel `timeline_entry` yang sudah dikelola owner di panel `/timeline`. Seluruh teks dari basis data, dengan kamus dan cadangan sebagai pengaman.

**Intent.**

| Field | Isi |
| --- | --- |
| Target | Halaman Tentang dua bahasa; tautan beranda "Kenali Jangkar" (seksi Tentang) dan Tentang di header yang sekarang 404 |
| Goals | Pengunjung paham Jangkar adalah industri kopi (sangrai sendiri, outlet, armada, kemasan), bukan kedai. Pembeli biji percaya karena melihat cara kopinya disangrai. Owner melihat suntingannya di `/timeline` dan `/content` akhirnya tampil |
| Constraints | Arah A dan halaman yang lulus gate; `CLAUDE.md` (isi dari basis data, kamus cadangan, performa, reduced motion, 360 px, tolak latar WebGL); keputusan Ferdi untuk mesin (tanpa urai, kamera dan gerak saja, ruang kosong cahaya dan bayangan, pemutar babak berkecepatan tetap, `docs/tahap-6-perbaikan.md`); masukan owner 2026-12-01 (proses panjang pindah ke Tentang); R-085; Q-022, Q-036, Q-073; branch `revamp-situs` (Q-070) |
| Unknowns | Q-078, Q-079, Q-080 dan keputusan material mesin di "Butuh konfirmasi"; dua usulan tingkat 2; sisanya diputuskan di "Keputusan kelas C" |
| Agent decides | Komposisi tiap seksi di dalam arah A (T5), titik masuk dan keluar pemutar babak di tengah halaman, nama komponen, susunan CSS, copy baru dan terjemahan Inggrisnya |
| Needs a source | Tahun tonggak (Q-078), klaim "pelopor" di teks tonggak (Q-079), nasib seksi isi lama `about` (Q-080), material mesin 3D (Ferdi), tiga fakta mesin dari foto (Q-073, owner, tidak memblokir) |

**Data hari ini (basis data produksi, dibaca 2026-12-03).**

- `timeline_entry`: **tiga tonggak terbit, ditulis ulang owner di panel pada 2026-09-26** (bukan lagi lima tonggak karangan yang disebut `CLAUDE.md`). Urutan `sort_order`: "Langkah Pertama" (Roastery, tahun 2023), "Gerai Fisik Pertama Buka" (Jln Siaran, Sako, Palembang, 2025, menyebut pindah dari Jl. RA Abusamah), "Armada Keliling Bergerak" (Kopi Jangkar Keliling, 2024). Ketiganya `year_end` null. Urutan owner tidak sama dengan urutan tahunnya. Teks Indonesia tonggak ketiga dibuka "Sebagai pelopor Kopi Keliling PERTAMA di kota Palembang" (Q-079).
- Seksi isi lama `about` (7 medan) berisi **teks owner sendiri**: judul "Keindahan tidak lahir dari penyeragaman, / melainkan dari keberanian memahami dan mengelola karakter yang berbeda-beda." dan tiga paragraf tentang profil sangrai per asal (densitas, kadar air, pascapanen; airflow, RoR, development time di Roastery Sako). Tidak dibaca komponen mana pun sejak F-01.
- Seksi `home` memuat 18 medan `process.*` (copy deck `docs/design/copy.md` §2) tanpa pembaca sejak beranda F-01.
- Aset: `roaster.glb` 1,83 MB (Draco), `grinder.glb` 1,16 MB, poster `/arah/a-pembuka.webp` dan `-ponsel.webp`, still `roaster-34.webp`, aset S1 di `public/kopi/`. Tidak ada foto outlet, kebun, atau orang (Q-028).

**Urutan seksi** (model halaman `sections`, rencana gerak `sequence` hanya di seksi proses; seksi lain mode `regular`).

| # | Seksi | Pertanyaan pengunjung | Bentuk (`data-form`) | Menaut ke |
| --- | --- | --- | --- | --- |
| 1 | Kepala | Siapa Jangkar? | `split` judul dua bobot, lede, panggung diam dari aset S1 (T5) | - |
| 2 | Cara kami menyangrai (`#prinsip`) | Apa bedanya kopi mereka? | `editorial` judul owner dan tiga paragraf owner | - |
| 3 | Proses sangrai (`#proses`) | Bagaimana biji menjadi kopi sangrai? | `annotated` mesin 3D, babak dipadatkan (usulan empat, T5), pemutar babak berkecepatan tetap | Lewati ke seksi 4 |
| 4 | Perjalanan (`#perjalanan`) | Dari mana mereka mulai? | `timeline` tonggak dari `/timeline` | - |
| 5 | Rantai industri (`#rantai`) | Apa saja yang mereka kerjakan, dan di mana saya bisa membelinya? | `timeline` rantai bergaris penghubung, satu tautan per mata rantai | `/id/produk#biji`, `#proses`, `/id/produk`, `/id/menu`, `/id/menu/keliling`, WhatsApp grosir |
| 6 | Penutup | Di mana saya bisa mampir? | `band` satu kalimat dan satu aksi | `/id/kontak` |

Tanpa grid kartu. Header dan footer dari layout situs, tidak diubah (header sudah punya Tentang, `site-routes.ts` `about`).

## Kriteria penerimaan

| K | Diberikan | Ketika | Maka | Jalur |
| --- | --- | --- | --- | --- |
| K1 | API hidup dan seksi isi `company` terisi | Pengunjung membuka `/id/tentang` di 1440 dan 360 px | Satu h1 dua bobot dan lede di kepala; seksi prinsip memuat judul dan tiga paragraf owner; semua teks dari basis data | utama |
| K2 | Gerak menyala, WebGL tersedia, tanpa Save-Data | Pengunjung menggulir sampai seksi proses | Poster tampil lebih dulu; GLB mulai dimuat ketika seksi berjarak paling jauh satu layar dari viewport, tidak saat halaman dibuka; mesin utuh, tanpa diurai, kamera dan gerak saja di ruang kosong bercahaya | utama |
| K3 | Pengunjung berada di seksi proses dengan gerak menyala | Satu gerakan gulir (roda, usapan, panah, PageDown, spasi) | Tepat satu babak berputar dengan durasi tetap; gulir selama babak berputar ditelan; label bagian mesin menempel di titik 3D; kartu babak tidak melintas di atas mesin yang beranimasi di ponsel | utama |
| K4 | Pengunjung di babak terakhir menggulir turun, atau di babak pertama menggulir naik | Gerakan gulir berikutnya | Gulir dilepas ke gulir biasa dan halaman berlanjut ke seksi berikutnya atau sebelumnya tanpa melompat; mesin berhenti di pose tenang, tidak lenyap | utama |
| K5 | Pengguna papan ketik di atas seksi proses | Menekan Tab | Tautan "Lewati proses sangrai" terlihat saat fokus dan memindah fokus ke seksi perjalanan | utama |
| K6 | `prefers-reduced-motion: reduce`, Save-Data, atau WebGL gagal | Seksi proses tampil | Tanpa kanvas dan tanpa three.js diminta; still mesin dan semua babak tampil sebagai artikel berurutan yang terbaca utuh; gulir biasa | gagal |
| K7 | Tonggak terbit ada di `/timeline` | Seksi perjalanan tampil | Satu butir per tonggak dengan judul, subjudul, dan deskripsi apa adanya dari panel (baris baru dipertahankan); tahun tampil dan tonggak urut tahun lalu `sortOrder` (Q-078) | utama |
| K8 | Semua tonggak diarsipkan di panel | Halaman dibangun | Seksi perjalanan tidak dirender, tanpa judul menggantung | gagal |
| K9 | Tonggak tanpa subjudul atau tanpa deskripsi | Seksi perjalanan tampil | Bagian kosong tidak dirender; judul tetap tampil | gagal |
| K10 | Seksi rantai tampil | Pengunjung mengetuk tiap mata rantai | Kebun ke `/id/produk#biji`, Roastery ke `#proses`, Kemasan ke `/id/produk`, Outlet ke `/id/menu`, Keliling ke `/id/menu/keliling`, Grosir ke WhatsApp yang sama dengan Produk (`wholesaleHref`); mata rantai berjudul kosong di panel tidak dirender | utama |
| K11 | API mati saat build | Halaman dibangun dan dibuka | Build lolos; teks dari kamus `company`; tonggak dari salinan cadangan tiga tonggak owner (bukan lima tonggak karangan lama); log build memuat peringatan `[tentang]` | gagal |
| K12 | Pengunjung di `/en/about` | Halaman dimuat | Teks antarmuka Inggris, teks tonggak dari terjemahan Inggris panel, `<html lang="en">`, pengalih bahasa ke `/id/tentang`, tautan rantai ke alamat Inggris (`/en/products`, `/en/menu`); `/id/about` dan `/en/tentang` 404 | utama |
| K13 | Owner mengubah tonggak di `/timeline` atau teks `company.*` di `/content` | Lewat paling lama 300 detik dan halaman dimuat ulang | Halaman menampilkan nilai baru tanpa deploy | utama |
| K14 | Lebar 360 px, gerak menyala dan dikurangi | Pengunjung menggulir halaman | Tanpa gulir samping; panggung proses `100lvh` tanpa pita bergetar di bawah; target sentuh minimal 44 px; paragraf owner yang panjang terbaca dengan ukuran baris nyaman | utama |
| K15 | Halaman selesai dibangun | `check-layout.mjs` 1440 dan 390, profil 4G | Tanpa `gagal`; satu h1, heading berurutan, landmark lengkap, setiap gambar beralt, `data-form` dan `data-motion-mode` di setiap seksi; LCP di bawah 2,5 s, CLS di bawah 0,1 | utama |
| K17 | Pass Blender selesai (T12) | Seksi proses tampil dengan GLB baru | Tepi panel dan corong memantulkan cahaya tanpa patah, celah dan sambungan lebih gelap dari bidang terbuka (AO verteks); ukuran GLB naik paling banyak 15 persen; tanpa tekstur AO terpisah dan tanpa AO pascaproses | utama |
| K18 | Lambang Cap Jangkar 999 tersedia (T13) | Seksi prinsip tampil | Lambang tampil dari still WebP yang dipotong dari logo asli, beralt dari `company.craft.crestAlt`; tanpa gambar AI; bila medan alt kosong, kamus | utama |
| K16 | Pengunjung di beranda | Mengetuk "Kenali Jangkar" dan Tentang di header | Mendarat di `/id/tentang` (dan `/en/about` dari `/en`), tidak lagi 404 | utama |
| K19 | Pengunjung menggulir masuk, melewati, dan keluar dari seksi proses dengan roda, trackpad, usapan, atau tombol (revisi gate visual 1) | Satu gerakan per babak | Posisi gulir tidak pernah berbalik arah dalam satu gerakan (tidak ada tarikan balik); gerakan biasa pertama sesudah babak tiba selalu diterima tanpa harus "dipaksa"; masuk dan keluar seksi tanpa sentakan | utama |
| K20 | Lebar 360 sampai 412 px, gerak menyala (revisi gate visual 1) | Bidikan pertama (uraian) dan terakhir (utuh) tampil | Mesin utuh mengisi ruang di atas keterangan babak (tinggi mesin sekitar 50 sampai 60 persen tinggi layar), tidak terpotong dan tidak tertimpa keterangan; bidikan akhir desktop juga lebih dekat dan seimbang | utama |
| K21 | Panggung proses tampil di semua bidikan (revisi gate visual 1, terpenting) | Pengunjung melihat mesin | Ruang putih yang tetap kosong tetapi berkedalaman: lantai yang terbaca sebagai lantai sampai cakrawala lembut, dan bayangan nyata mesin di lantai (bukan hanya bayangan kontak), jadi mesin tidak terlihat mengambang; tanpa dinding, jendela, atau beton (koreksi Ferdi 2026-12-01); tepi panggung melebur ke `--aa-void` tanpa garis | utama |

## Aturan bisnis terkait

| Aturan | Status | Cara diterapkan |
| --- | --- | --- |
| R-085 | terkonfirmasi | Copy baru tanpa "pertama", "pelopor", "terbaik", tahun berdiri, atau jumlah karangan. Teks owner (prinsip sangrai, tonggak) dipakai persis sejauh owner menulisnya (Q-022), tidak diperluas. Klaim "pelopor" di tonggak ketiga mengikuti Q-079; tahun mengikuti Q-078; tiga fakta mesin dari foto tetap dengan usulan sampai Q-073 dijawab |
| R-086 | terkonfirmasi | `proxy.ts` tidak disentuh; halaman tercatat sekali per muat seperti halaman lain |

## Data dan endpoint

Tidak ada tabel, kolom, atau endpoint baru. Satu migrasi data (T1, pola seksi `products` dan `menus`, idempoten, tidak menimpa suntingan owner):

1. Menambah seksi isi `company` (kunci `about` dipakai seksi lama, Q-080; nama `company` mengikuti pola `products` dan `menus`).
2. **Memindah** 18 medan `process.*` dari seksi `home` ke `company` dengan mengganti `section_id`; kuncinya tetap `process.*`, jadi suntingan dan terjemahannya ikut tanpa disalin (keputusan PRD 2026-12-01: "pindah `section_id` dan kunci, tidak dibuat ulang"). Seksi `home` turun dari 87 ke 69 medan; beranda tidak membacanya sejak F-01.
3. Menyalin teks owner dari seksi lama `about`: `heading.line1` ke `craft.strong`, `heading.line2` ke `craft.light`, `body` ke `craft.body`, per locale.
4. Medan baru lainnya dari copy deck `docs/design/copy.md` bagian "Halaman Tentang".

Hasil: seksi `company` 59 medan (18 dipindah, 3 disalin, 38 baru). Kamus `home.process` pindah ke kamus `company.process`; tipe `Dictionary` mengikuti.

Loader tonggak yang ada (`modules/home/lib/timeline.ts`) hanya dipakai `AboutSection` dan `AboutTimeline` yang tidak dirender halaman mana pun. Ia pindah ke `modules/about/lib/` dengan cadangan baru: salinan tiga tonggak owner hari ini (id dan en). Konstanta lama `about-timeline.ts` (lima tonggak dengan tahun karangan) dihapus bersama kedua komponen itu; kamus lama `about` tetap sampai hari rilis (Q-080).

### Proyeksi data

| D | Sumber | Kolom | Scope per role | Pagination | Endpoint | Dipakai oleh |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | `page_section` (key `company`), `page_content`, `page_content_translation`, ditimpakan ke kamus `company` oleh `getSiteDictionary` | jalur bertitik dan nilai per locale; medan kosong jatuh ke kamus | publik, seksi `published` | tidak, satu seksi 59 medan | A1 | U1, U2, U3, U4, U5, U6, U7, U8, U9, U10 |
| D2 | `timeline_entry` dan terjemahannya lewat `getJourney`, lalu `orderJourney` | per tonggak: `id`, `year`, `yearEnd`, `title`, `subtitle`, `description` (sudah satu bahasa) | publik, `status=published` | tidak, semua tonggak terbit (tiga hari ini) | A2 | U8 |
| D3 | `SITE_ROUTES`, `pathFor`, `pairOf`, `wholesaleHref` dari `modules/home/lib/home-preview.ts` | alamat Produk, Menu, Keliling, Kontak, pasangan bahasa, tautan WhatsApp grosir | publik | tidak | props halaman | U1, U9, U10 |
| D4 | Aset statis `public/arah/` dan `public/kopi/` | GLB mesin, poster, still, aset S1 | publik | tidak | props halaman (jalur statis) | U2, U3, U5, U6 |

### Endpoint

Semua rute sudah berjalan dan tidak diubah. Pengambilan di server saat build dan ISR (`revalidate: 300`), `API_ORIGIN` absolut.

| A | Method dan path | Policy | Bentuk respons | Dipakai oleh |
| --- | --- | --- | --- | --- |
| A1 | GET `/content/public?locale=` | publik | `{ "<seksi>.<medan>": nilai }` datar | D1 |
| A2 | GET `/timeline?locale=` | publik (`attachUser`; tanpa sesi hanya tonggak `published`) | daftar `TimelineEntry` satu bahasa | D2 |

**Permukaan sensitif keamanan:** tidak ada yang baru. Tanpa form, unggahan, autentikasi, atau ekspor. Satu URL keluar (WhatsApp grosir) memakai `wholesaleHref` yang sudah berjalan di Produk. Teks tonggak dirender sebagai teks React, bukan HTML.

## UI

### Pohon UI

| U | Induk | Jenis | Komponen | Data | State |
| --- | --- | --- | --- | --- | --- |
| U1 | - | halaman | baru: AboutPage (props: locale), dipakai `app/(site)/[locale]/tentang/page.tsx` (hanya `id`) dan `app/(site)/[locale]/about/page.tsx` (hanya `en`), locale lain `notFound()`; akar `data-page="tentang" data-page-model="sections" data-motion-plan="sequence" data-style="minimalism" data-treatment="grain"`; metadata dari `company.meta`, canonical dan hreflang berpasangan | D1, D2, D3 | loading: tidak ada state klien di luar U5; kosong: per seksi; error: API mati jatuh ke kamus dan cadangan tonggak (K11); tanpa akses: tidak berlaku, publik |
| U2 | U1 | container | baru: AboutHead (props: copy, stage), `data-form="split"`: place, h1 `strong`/`light`, lede, panggung diam dari aset S1 menurut cetak biru T5 | D1, D4 | loading: tidak berlaku, render server; kosong: lede kosong tidak dirender; error: kamus |
| U3 | U1 | container | baru: CraftNote (props: copy), `id="prinsip"`, `data-form="editorial"`, h2 dua bobot dari `craft.strong`/`craft.light`, paragraf dari `craft.body` dipecah baris kosong, lambang Cap Jangkar 999 (`/brand/cap-jangkar-999.webp`, alt `craft.crestAlt`) | D1, D4 | loading: tidak berlaku, render server; kosong: tanpa paragraf seksi tetap berjudul; error: judul kosong jatuh ke kamus |
| U4 | U1 | komponen | baru: SkipProcess (props: label, target `#perjalanan`), tautan tersembunyi yang tampil saat fokus | D1 | - |
| U5 | U1 | container | baru: AboutProcess (props: copy, posters), `id="proses"`, `data-form="annotated" data-motion-mode="sequence"`; diturunkan dari `HomeJourney` tanpa hero beranda: pemutar babak berkecepatan tetap yang aktif saat seksi menempel di atas viewport dan melepas di kedua ujung, GLB dimuat lewat `IntersectionObserver` (margin satu layar), mode statis untuk gerak dikurangi, Save-Data, dan tanpa WebGL | D1, D4 | loading: poster sampai kanvas siap (tanpa kedip bayangan); kosong: tidak berlaku, teks kamus selalu ada; error: WebGL gagal jatuh ke mode statis (K6) |
| U6 | U5 | komponen | `HomeStage` yang ada di `modules/about/process/stage/` (props: journey, labels), dengan daftar bidikan `SHOTS` dimulai dari `uraian`; `ProcessChapters` yang ada menerima `company.process` | D1, D4 | - |
| U7 | U1 | container | baru: JourneySection (props: copy, entries, showYears), `id="perjalanan"`, `data-form="timeline"`, `<ol>` bergaris penghubung | D1, D2 | loading: tidak berlaku, render server; kosong: tanpa tonggak seksi tidak dirender (K8); error: cadangan tonggak owner (K11) |
| U8 | U7 | komponen | baru: JourneyItem (props: entry, yearLabel): tahun (Q-078: tampil), h3 judul, subjudul, deskripsi dengan baris baru dipertahankan | D2 | kosong: subjudul atau deskripsi kosong tidak dirender (K9) |
| U9 | U1 | container | baru: IndustryChain (props: copy, routes, wholesaleHref), `id="rantai"`, `data-form="timeline"`, enam mata rantai bergaris penghubung (kebun, roastery, kemasan, outlet, keliling, grosir), satu tautan per mata rantai; logo Keliling di mata rantainya seperti `AboutPreview` | D1, D3 | loading: tidak berlaku, render server; kosong: mata rantai berjudul kosong tidak dirender (K10); error: kamus |
| U10 | U1 | container | baru: AboutClose (props: copy, href), `data-form="band"`, judul dua bobot, satu kalimat, satu tautan aksi ke Kontak | D1, D3 | loading, kosong, error: tidak berlaku, teks kamus selalu ada |
| U11 | U1 | komponen | `HomeReveal` yang sudah ada, perlakuan masuk seksi 2, 4, 5, 6, mati saat reduced motion | tanpa data | - |

## Keputusan kelas C

| Keputusan | Pilihan | Alasan |
| --- | --- | --- |
| Rute | Dua folder tipis `tentang` (id) dan `about` (en) yang merender satu `AboutPage`, pola Produk | Slug berbeda per bahasa adalah aturan `site-routes.ts`; jangan diganti rewrite |
| Nama seksi isi | `company`, kunci bersarang (`company.process.steps.drum.body`) | `about` dipakai seksi lama berisi teks owner (Q-080); pola `products`, `menus` |
| Copy proses | Medan `home.process.*` dipindah, bukan disalin | Keputusan PRD 2026-12-01; tidak ada dua sumber yang bisa berbeda |
| Teks owner | Judul dan tiga paragraf seksi lama `about` menjadi seksi "Cara kami menyangrai", disalin ke `company.craft.*` | Satu-satunya teks identitas yang ditulis owner sendiri, dan isinya (profil per asal) adalah jembatan alami ke proses sangrai. Tidak tampil di mana pun sejak F-01 |
| Urutan seksi | Kepala, prinsip, proses, perjalanan, rantai, penutup | Dari mengapa (prinsip owner) ke bagaimana (mesin) ke kapan (tonggak) ke apa dan di mana (rantai dengan tautan), lalu satu aksi |
| Posisi pemutar babak | Di tengah halaman, aktif saat seksi proses menempel di atas viewport, lepas di babak terakhir (turun) dan babak pertama (naik); tautan lewati sebelum seksi | Keputusan Ferdi untuk kecepatan tetap berlaku; pemutar di beranda dulu selalu dimulai dari puncak halaman, di sini harus bisa dimasuki dari atas dan dari bawah. Rinciannya di cetak biru T5 |
| Jumlah babak | **Dipadatkan (Ferdi, gate spec 2026-12-03).** Usulan untuk T5: empat babak, yaitu corong (dengan judul dan pengantar seksi), drum, bak dan siklon dalam satu babak, lalu utuh. Semua 18 medan `process.*` tetap terbaca; babak gabungan memuat dua kartu bagian | Ferdi memilih "Padatkan babak" atas usulan enam; susunan pastinya diputuskan di cetak biru T5 dan dilihat di gate visual |
| Muat mesin | GLB dimuat ketika seksi proses berjarak satu layar, poster lebih dulu | Elemen LCP halaman ini adalah h1 di kepala; 1,83 MB GLB tidak boleh bersaing dengannya di 4G |
| Tahun tonggak | Hanya `year`; `yearEnd` ditampilkan sebagai rentang hanya bila lebih besar dari `year`; null berarti satu tahun, bukan "2023 sampai kini" | Ketiga tonggak owner ber-`year_end` null; makna lama (rentang berjalan) membuat setiap tonggak berbunyi "sampai kini". Bergantung Q-078 |
| Cadangan tonggak | Salinan tiga tonggak owner hari ini, id dan en, di `modules/about/constants/journey-fallback.ts` | Cadangan lama lima tonggak bertahun karangan akan menampilkan klaim yang tidak pernah ditulis owner saat API mati |
| Rantai industri | Enam mata rantai dengan tautan, garis penghubung seperti rantai beranda yang disetujui | Arah A untuk Tentang: "Rantai Jangkar bergaris penghubung, linimasa" (`direction.md`); IA: "the chain, told as a sequence". Beranda hanya pratinjau empat titik; di sini setiap mata rantai membawa ke halamannya |
| Tempat kode | `modules/about/` (halaman, seksi, `lib/journey.ts` murni, `lib/get-journey.ts`); proses tetap di `modules/about/process/` | Pola F-02 dan F-03 |
| Komponen lama | `AboutSection.tsx`, `AboutTimeline.tsx`, `modules/home/lib/timeline.ts`, `modules/home/constants/about-timeline.ts`, dan `HomeJourney.tsx` (digantikan U5) dihapus beserta CSS yang hanya mereka pakai | Tidak diimpor halaman mana pun; aturan hapus komponen tak terpakai. `modules/machine/` tetap: `/arah/b` memakainya |
| Pengujian browser | Sekali jalan lewat Playwright dan `check-layout.mjs` | Cara review Ferdi |

## Gap analysis

### Hasil checklist

<details>
<summary>Checklist (29 item)</summary>

| Checklist | Item | Jawaban | Tingkat |
| --- | --- | --- | --- |
| Komposisi halaman | Rute menamai sumber daya, tanpa role | `/id/tentang`, `/en/about`; tanpa role | 1 |
| Komposisi halaman | Group horizontal memakai `SectionRow` | Tidak relevan: komponen panel; situs memakai grid CSS seperti halaman lain | - |
| Komposisi halaman | Panel data yang bisa bertambah memakai `DataPanel` | Tidak relevan: halaman statis | - |
| Komposisi halaman | Media di samping medan memakai `MediaFieldGroup` | Tidak relevan: tanpa form | - |
| Komposisi halaman | Select orang memakai `entity="user"` | Tidak relevan: tanpa select | - |
| Komposisi halaman | Input satu baris berikon | Tidak relevan: tanpa input | - |
| Komposisi halaman | Container dari tabel ui-behavior | Tanpa drawer atau dialog; seksi berurutan | 1 |
| Komposisi halaman | Tanpa angka z-index manual | Hanya token `--z-*` untuk panggung menempel dan tautan lewati | 1 |
| Komposisi halaman | Dashboard punya peta per role | Tidak relevan: bukan dashboard | - |
| Permintaan fitur | Izin atau persetujuan | Tanpa izin peramban dan tanpa cookie baru | 1 |
| Permintaan fitur | Cadangan saat layanan gagal | Kamus `company`, cadangan tonggak owner (K11); mode statis tanpa WebGL (K6) | 1 |
| Permintaan fitur | Indikator di UI | Label bagian mesin, penanda babak aktif di rel, tautan lewati | 1 |
| Permintaan fitur | State kosong dan error | Per container di Pohon UI (U2, U3, U5, U7, U9) | 1 |
| Permintaan fitur | Dampak ke kueri dan index; volume | Dua GET yang sudah berjalan, di-cache 300 detik; tiga tonggak | 1 |
| Permintaan fitur | Dampak ke aturan, role, atau data yang ada | Data: migrasi tambah seksi `company`, PINDAH 18 medan dari `home`, salin teks owner dari `about` (SQL ditunjukkan ke Ferdi, pola Q-071); seksi lama `about` yatim (Q-080); tahun tonggak (Q-078); klaim di teks tonggak (Q-079) | 3 |
| Permintaan fitur | Biaya | Tanpa layanan berbayar; GLB sudah ada; pass Blender opsional (usulan tingkat 2) tanpa biaya uang | 1 |
| Layar atau alur ponsel | Titik masuk | Header, seksi Tentang beranda, mesin pencari, tautan dibagikan | 1 |
| Layar atau alur ponsel | Kebijakan kembali | Riwayat peramban biasa; babak proses tidak menambah entri riwayat | 1 |
| Layar atau alur ponsel | Overlay tertutup dengan kembali | Hanya menu ponsel F-01, tidak berubah | 1 |
| Layar atau alur ponsel | Alur selesai membersihkan tumpukan | Tidak relevan: tanpa alur bertahap | - |
| Layar atau alur ponsel | Input belum disimpan | Tidak relevan: tanpa input | - |
| Layar atau alur ponsel | State yang disimpan saat kembali | Posisi gulir dipulihkan peramban; pemutar menyejajarkan ke babak terdekat bila halaman dipulihkan di tengah seksi proses | 1 |
| Layar atau alur ponsel | State yang sengaja tidak disimpan | Babak aktif tidak disimpan; dihitung dari posisi gulir | 1 |
| Layar atau alur ponsel | Suntingan di tumpukan lebih dalam | Tidak relevan: baca saja | - |
| Layar atau alur ponsel | Offline, lambat, gagal | Poster dulu, GLB malas; Save-Data memakai mode statis | 1 |
| Layar atau alur ponsel | Izin perangkat | Tidak relevan | - |
| Layar atau alur ponsel | Parameter deep link | Locale divalidasi per folder; hash `#prinsip`, `#proses`, `#perjalanan`, `#rantai`; membuka `#perjalanan` langsung tidak terjebak di pemutar | 1 |
| Layar atau alur ponsel | Tata letak ponsel, area aman, teks besar | Satu kolom di 360 px, panggung `100lvh`, teks dalam rem, hanya keterangan pendek di sudut selama animasi (Ferdi 2026-11-27) | 1 |
| Layar atau alur ponsel | Kontrak navigasi dan uji alur | Tanpa kontrak (satu halaman); uji alur pemutar V7, V8 | 1 |

Checklist halaman daftar dan form tidak cocok: halaman ini bukan daftar yang dicari atau disaring, dan tanpa input.

</details>

### Rencana

- Migrasi data seksi isi `company`: 38 medan baru dari copy deck, pindah 18 medan `process.*` dari `home`, salin teks owner dari `about`; dijalankan lewat MCP `supabase` sesudah Ferdi membaca SQL-nya (T1). Kamus cadangan `company` id dan en, `home.process` pindah ke sana (T2).
- Fungsi murni tonggak dengan uji unit (urutan, label tahun, tonggak kosong) dan loader dengan cadangan tiga tonggak owner (T3, T4).
- Komposisi halaman dan rencana gerak proses di tengah halaman lewat `design-composition` dan `motion-design` (T5), lalu proses (T6), seksi lain (T7), rute dan halaman (T8).
- Pass Blender mesin (T12) dan lambang Cap Jangkar 999 (T13), disetujui di gate spec.
- Hapus `AboutSection`, `AboutTimeline`, loader dan konstanta tonggak lama, dan `HomeJourney` (T9).
- Buka blokir prefetch `/tentang` dan `/about`, pemeriksaan tata letak, LCP, gerak dikurangi, 360 px, pemutar babak dari atas dan dari bawah, visual QA sekali jalan, gate visual (T10); dokumen (T11).

### Usulan tambahan (centang yang disetujui)

- [x] (Disetujui Ferdi 2026-12-03, T12.) **Pass Blender untuk material mesin** (keputusan material yang ditunda dari 51e0e35, "seperti plastik"). Bevel kecil di tepi panel dan corong supaya pantulan cahaya tidak patah, ambient occlusion dipanggang ke warna verteks (tanpa berkas tekstur baru, jadi tanpa unduhan tambahan yang berarti), lalu ekspor ulang GLB dan poster. Butuh: satu putaran di `tools/blender/roaster.py`, render ulang poster, dan perbandingan sebelum dan sesudah di gate visual. Pilihan lain yang tidak diusulkan: AO pascaproses saat render (beban GPU terus-menerus di Android kelas menengah, bertentangan dengan aturan performa) atau biarkan apa adanya.
- [x] (Disetujui Ferdi 2026-12-03, T13.) **Lambang Cap Jangkar 999 sebagai artefak warisan** di seksi prinsip, seperti usul IA ("the natural home for the component the owner asked to place"). Butuh: potongan bersih lambang dari `jangkar-coffee-reference/logo-3.PNG` (aset asli, bukan buatan AI), satu still WebP, dan teks alt. Tanpa ini, seksi prinsip murni tipografi.

### Butuh konfirmasi

Ditulis juga di `docs/questions-for-client.md`.

- **Q-078, Ferdi. Tahun tonggak.** **Dijawab 2026-12-03: tahun tampil, urut tahun (mode `year`).** Owner sudah mengisi tahun di panel (2023, 2025, 2024) bersama teks barunya pada 2026-09-26. Q-036 menahan tahun "sampai owner memberikannya". Usulan: tahun tampil, dan tonggak diurutkan menurut tahun (2023, 2024, 2025), karena urutan `sort_order` owner menaruh gerai 2025 sebelum armada 2024 dan garis waktu yang mundur terbaca sebagai salah. Pilihan lain: tahun tampil dengan urutan owner apa adanya, atau tahun tetap disembunyikan.
- **Q-079, Ferdi. Klaim "pelopor" di teks tonggak armada.** **Dijawab 2026-12-03: tampilkan apa adanya.** Owner menulis sendiri di `/timeline` (2026-09-26): "Sebagai pelopor Kopi Keliling PERTAMA di kota Palembang". Q-022 (2026-11-26) mendaftar "pelopor kopi keliling di Palembang" sebagai klaim yang dipakai, sedangkan `brand-analysis.md` §6 (2026-08-31) mencatat owner menolaknya, dan Q-077 di F-03 tidak membawa klaim yang sama. Usulan: tampilkan teks tonggak apa adanya, karena Q-022 lebih baru, owner menulisnya sendiri di panel, dan situs tidak menyaring isi medan owner. Pilihan lain: owner menyunting kalimat itu di panel sebelum rilis.
- **Q-080, Ferdi. Seksi isi lama `about`.** **Dijawab 2026-12-03: arsip lalu hapus saat rilis**, tugas hari rilis. Sama dengan Q-072, Q-076, Q-077: simpan nilainya ke `docs/discovery/isi-lama.md`, lalu hapus dengan migrasi hari rilis. Judul dan isinya sudah disalin ke `company.craft.*` oleh T1.
- **Material mesin 3D, Ferdi** (PRD: diputuskan di F-05). **Dijawab 2026-12-03: pass Blender** (T12).
- **Migrasi isi `company` ke basis data produksi** mengikuti Q-071 (SQL ditunjukkan ke Ferdi sebelum dijalankan). Berbeda dari migrasi isi sebelumnya, migrasi ini juga MEMINDAH 18 baris dari seksi `home`, bukan hanya menambah. T1 berhenti untuk persetujuan SQL.
- **Q-073, owner.** Tiga fakta mesin dari foto (kaca intip dan sonde suhu, kipas biru, grinder di bar) tetap tayang dengan usulan sampai dijawab. Tidak memblokir build.

### Konflik yang dilaporkan

- **`CLAUDE.md` menyebut lima tonggak dengan tahun karangan**, padahal basis data hari ini berisi tiga tonggak yang ditulis ulang owner (2026-09-26). Cadangan kode masih lima tonggak karangan. Spec mengganti cadangan dengan salinan tonggak owner dan T11 membetulkan `CLAUDE.md`.
- **Klaim "pelopor"**: `brand-analysis.md` §6 (owner menolak, 2026-08-31) lawan Q-022 (dipakai, 2026-11-26) dan teks owner di `/timeline`. Dibawa ke Q-079, tidak diputuskan diam-diam.
- **Makna `year_end` null** di `timeline.contract.ts` ("rentang masih berjalan") membuat ketiga tonggak owner berbunyi "sampai kini". Halaman membacanya sebagai satu tahun (Keputusan kelas C); komentar kontrak dibetulkan di T4. Form panel `/timeline` tidak diubah.
- **Kata "terbaik"** ada di paragraf owner ("origin terbaik Indonesia"). Q-022 mengizinkan teks owner apa adanya; copy baru tidak memakai superlatif.

## Rencana tugas

| T | Tugas | Bergantung pada | File | Pelaksana | Bukti |
| --- | --- | --- | --- | --- | --- |
| T1 | Migrasi data untuk D1: satu baris `page_section` `company`; pindah 18 baris `page_content` `process.*` dari seksi `home` ke `company` (`update ... set section_id`), sort_order disusun ulang; salin `about.heading.line1`, `heading.line2`, `body` ke `craft.strong`, `craft.light`, `craft.body` per locale; 38 medan baru dengan jenisnya dan terjemahan id dan en dari copy deck; idempoten (`on conflict do nothing`, pemindahan hanya bila baris masih di `home`); ditunjukkan ke Ferdi lalu dijalankan lewat MCP `supabase` proyek, tidak paralel dengan migrasi lain | - | `supabase/migrations/20261203_0400_company_content.sql` | utama | V9 |
| T2 | Kamus cadangan `company` (semua kunci copy deck) id dan en; `home.process` dipindah ke `company.process` beserta tipenya; `company.craft.body` sebagai string berparagraf; uji penimpaan kunci `company.*` | - | `apps/web/i18n/dictionaries/id.ts`, `apps/web/i18n/dictionaries/en.ts`, `apps/web/i18n/site-dictionary.test.ts` | utama | V1, V10 |
| T3 | Fungsi murni untuk D2 (dipakai U7, U8): `orderJourney(entries, mode)` dengan mode `year` (tahun naik, lalu `sortOrder`) atau `owner` (`sortOrder` saja), `yearLabel(entry)` ("2023", "2023 sampai 2025" bila `yearEnd` lebih besar dari `year`, null bila tahun disembunyikan), `cleanEntry` (subjudul dan deskripsi kosong menjadi null, baris baru dipertahankan); uji unit dengan tiga tonggak hari ini | - | `apps/web/modules/about/lib/journey.ts`, `apps/web/modules/about/lib/journey.test.ts` | builder | V2, V3 |
| T4 | Loader D2 (A2): `getJourney(locale)` dari `modules/home/lib/timeline.ts`, cadangan salinan tiga tonggak owner id dan en dengan `console.warn("[tentang] ...")`; komentar `yearEnd` di `timeline.contract.ts` dibetulkan (null berarti satu tahun) | T3 | `apps/web/modules/about/lib/get-journey.ts`, `apps/web/modules/about/constants/journey-fallback.ts`, `apps/api/src/modules/timeline/timeline.contract.ts` | builder | V4 |
| T5 | Komposisi lewat `design-composition` (langkah 1 sampai 4) dan rencana gerak lewat `motion-design`: kepala, prinsip, perjalanan, rantai, penutup, panggung diam kepala dari aset S1; pemutar babak di tengah halaman (masuk dari atas dan bawah, lepas di kedua ujung, tautan lewati, hash langsung, pemulihan gulir), bidikan mulai `uraian`, poster seksi; cetak biru dengan penempatan ponsel; tanpa aset baru (Q-028) | - | `docs/design/sections/tentang.md`, `docs/design/motion-spec.md` | utama | tidak perlu: dokumen, diperiksa di gate visual |
| T12 | Pass Blender untuk mesin: bevel kecil (weighted normals) di tepi panel, corong, dan drum; AO dipanggang ke warna verteks (`COLOR_0`), tanpa tekstur baru; ekspor ulang `roaster.glb` (Draco); material di `HomeStage` mengalikan warna verteks; poster seksi proses dirender ulang dari bidikan pertama cetak biru T5; still hub beranda tidak diubah | T5 | `tools/blender/roaster.py`, `tools/blender/export_stills.py`, `apps/web/public/arah/roaster.glb`, `apps/web/public/arah/roaster.glb.json` | utama | V15 |
| T13 | Lambang Cap Jangkar 999: potong bersih dari `jangkar-coffee-reference/logo-3.PNG`, satu still WebP transparan, dicatat di `asset-manifest.md`; medan `company.craft.crestAlt` sudah ada lewat T1 | T5 | `apps/web/public/brand/cap-jangkar-999.webp`, `docs/design/asset-manifest.md` | utama | V16 |
| T6 | Seksi proses U4 sampai U6 menurut cetak biru T5: `AboutProcess` dari `HomeJourney` tanpa hero beranda, GLB malas lewat `IntersectionObserver`, pemutar aktif hanya saat seksi menempel, mode statis; `SHOTS` dan `fitPhoneOpening` menyesuaikan bidikan pertama `uraian`; `ProcessChapters` membaca `company.process`; tautan lewati | T2, T5, T12 | `apps/web/modules/about/process/AboutProcess.tsx`, `apps/web/modules/about/process/ProcessChapters.tsx`, `apps/web/modules/about/process/SkipProcess.tsx`, `apps/web/modules/about/process/stage/timeline.ts`, `apps/web/modules/about/process/stage/HomeStage.tsx`, `apps/web/modules/about/process/journey.css` | utama | V5, V6, V7, V8 |
| T7 | Seksi U2, U3, U7 sampai U10 menurut cetak biru T5: kepala, prinsip owner, perjalanan dengan `orderJourney` mode `year` dan `yearLabel` (Q-078), rantai enam mata rantai bertaut, penutup | T2, T3, T5, T13 | `apps/web/modules/about/sections/AboutHead.tsx`, `apps/web/modules/about/sections/CraftNote.tsx`, `apps/web/modules/about/sections/JourneySection.tsx`, `apps/web/modules/about/sections/IndustryChain.tsx`, `apps/web/modules/about/sections/AboutClose.tsx`, `apps/web/modules/about/sections/about.css` | utama | V5, V11, V12 |
| T8 | Rute dan halaman U1: `tentang/page.tsx` (hanya `id`) dan `about/page.tsx` (hanya `en`), lainnya `notFound`; metadata dengan canonical dan hreflang; `AboutPage` mengambil D1 dan D2 bersamaan, menyusun seksi dan U11 | T4, T6, T7 | `apps/web/app/(site)/[locale]/tentang/page.tsx`, `apps/web/app/(site)/[locale]/about/page.tsx`, `apps/web/modules/about/AboutPage.tsx` | utama | V1, V11 |
| T9 | Hapus `AboutSection.tsx`, `AboutTimeline.tsx`, `modules/home/lib/timeline.ts`, `modules/home/constants/about-timeline.ts`, dan `HomeJourney.tsx` sesudah grep pemakai nol, beserta selektor CSS yang hanya mereka pakai; kamus lama `about` TETAP (Q-080); `modules/machine/` TETAP | T8 | `apps/web/modules/home/components/AboutSection.tsx`, `apps/web/modules/home/components/AboutTimeline.tsx`, `apps/web/modules/home/lib/timeline.ts`, `apps/web/modules/home/constants/about-timeline.ts`, `apps/web/modules/about/process/HomeJourney.tsx`, `apps/web/app/globals.css` | utama | V13 |
| T10 | Pemeriksaan (termasuk V15 dan V16): buka blokir `/tentang` dan `/about` di pembungkus `check-layout`; `check-layout.mjs` 1440 dan 390 untuk kedua alamat; LCP dan CLS (`tools/web/measure-lcp.mjs`); gerak dikurangi, Save-Data, tanpa WebGL; 360 px; pemutar dari atas, dari bawah, dan lewat hash; tautan dari beranda; tangkapan (`tools/web/capture-tentang.mjs` dari `capture-menu.mjs`); visual QA sekali jalan; gate visual Ferdi | T8, T9 | `tools/web/check-layout-noprefetch.mjs`, `tools/web/capture-tentang.mjs`, `docs/features/05-tentang.md` | utama | V5, V6, V7, V8, V11, V12, V14 |
| T11 | Dokumen: `CLAUDE.md` (halaman Tentang, seksi `company`, tonggak owner tiga bukan lima, proses dan mesin 3D di Tentang, cadangan tonggak), `direction.md` (inventaris CTA Tentang), PRD catatan F-05, cetak biru bila berubah saat QA | T10 | `CLAUDE.md`, `docs/design/direction.md`, `docs/01-prd.md` | utama | tidak perlu: dokumen, diperiksa di gate |
| T14 | Revisi gate visual 1, pemutar halus (K19): diagnosis dan perbaikan di `docs/features/05-tentang.md` bagian "Revisi gate visual 1"; jejak `scrollY` per bingkai di `capture-tentang.mjs` (`--trace`) yang menghitung pembalikan arah | T10 | `apps/web/modules/about/process/AboutProcess.tsx`, `tools/web/capture-tentang.mjs` | utama | V17 |
| T15 | Revisi gate visual 1, kamera (K20): bingkai ponsel `uraian` dan `utuh` lebih dekat, bingkai akhir desktop lebih dekat; diukur di 360x740, 390x844, 412x915, 1440x900 | T10 | `apps/web/modules/about/process/stage/timeline.ts` | utama | V18 |
| T16 | Revisi gate visual 1, kedalaman ruang dan bayangan nyata (K21): lantai lengkung studio (cyclorama) sewarna `--aa-void` di dalam adegan dengan tepi memudar ke transparan, bayangan mesin dipanggang Cycles ke tekstur lantai, cahaya kunci web searah dengan cahaya panggang; dua varian dibawa ke Ferdi sebelum dipoles | T15 | `apps/web/modules/about/process/stage/HomeStage.tsx`, `apps/web/modules/about/process/journey.css`, `tools/blender/roaster_floor.py`, `apps/web/public/arah/lantai-bayangan.webp` | utama | V19 |
| T17 | Revisi gate visual 1, penutup: poster proses ditangkap ulang, pemeriksaan V5 sampai V8, V12, V14, V17 sampai V19 diulang, dokumen (`CLAUDE.md`, `motion-spec.md`, `tahap-6-perbaikan.md` catatan kedalaman ruang), gate visual Ferdi | T14, T16 | `apps/web/public/arah/tentang-proses.webp`, `apps/web/public/arah/tentang-proses-ponsel.webp`, `docs/design/motion-spec.md`, `docs/tahap-6-perbaikan.md` | utama | V5, V6, V7, V8, V12, V14 |

## Test

| V | Kriteria | Skenario | Jenis | Hasil yang diharapkan |
| --- | --- | --- | --- | --- |
| V1 | K1, K12 | Bangun web dengan API lokal, buka `/id/tentang`, `/en/about`, `/id/about`, `/en/tentang` | browser | h1, lede, seksi prinsip berisi teks owner per bahasa; `lang` benar; pengalih bahasa ke pasangan; dua alamat terakhir 404 |
| V2 | K7 | `orderJourney` dengan tiga tonggak hari ini, mode `year` dan `owner` | unit | Mode `year`: 2023, 2024, 2025; mode `owner`: urutan `sortOrder`; tahun sama diurut `sortOrder` |
| V3 | K7, K9 | `yearLabel` dengan `yearEnd` null, sama, lebih besar; `cleanEntry` dengan subjudul kosong, deskripsi spasi, deskripsi dua baris | unit | "2023"; "2023"; "2023 sampai 2025"; kosong jadi null; baris baru utuh |
| V4 | K8, K11 | `getJourney` dengan API mati dan dengan daftar kosong | unit | API mati: tiga tonggak cadangan owner per locale dan peringatan `[tentang]`; daftar kosong: larik kosong tanpa cadangan |
| V5 | K2, K6, K14 | Dev 3300: muat halaman, catat permintaan jaringan sebelum dan sesudah menggulir ke proses; ulangi dengan gerak dikurangi dan Save-Data | browser | `roaster.glb` tidak diminta di muat awal, diminta saat seksi mendekat; gerak dikurangi dan Save-Data tanpa kanvas dan tanpa chunk three.js; semua babak terbaca sebagai artikel |
| V6 | K2, K3 | Di seksi proses: satu putaran roda, satu usapan, PageDown; gulir cepat beruntun | browser | Tepat satu babak per gerakan dengan durasi tetap; gulir beruntun ditelan; label menempel di titik mesin; mesin tidak diurai |
| V7 | K4 | Masuk seksi proses dari atas sampai babak terakhir lalu terus turun; masuk dari bawah (dari penutup) lalu naik sampai lewat babak pertama; buka `/id/tentang#perjalanan` langsung | browser | Lepas di kedua ujung ke gulir biasa tanpa lompatan; mesin tetap tampil di pose tenang; hash langsung mendarat di perjalanan tanpa terjebak di pemutar |
| V8 | K5 | Tab dari kepala sampai seksi proses, aktifkan tautan lewati | browser | Tautan terlihat saat fokus dengan cincin fokus `--signal`; fokus pindah ke seksi perjalanan |
| V9 | K1, K13 | Jalankan migrasi T1; hitung medan `company` dan `home`; ubah `company.head.lede` lewat `/content`, hapus cache fetch, bangun ulang | feature | `company` 59 medan, `home` 69; 18 medan `process.*` dengan terjemahan dan `updated_at` lama utuh; teks owner tersalin di `craft.*`; halaman memuat lede baru |
| V10 | K1, K12 | Uji penimpaan kamus `company.*` di `site-dictionary.test.ts`: kunci menimpa, medan kosong jatuh ke kamus, `craft.body` tetap string berparagraf | unit | Lulus bersama uji yang ada |
| V11 | K7, K10, K12, K16 | Klik tiap mata rantai di `/id/tentang` dan `/en/about`; dari `/id` ketuk "Kenali Jangkar" dan Tentang di header | browser | Tujuan sesuai K10 per bahasa; WhatsApp grosir sama dengan Produk; beranda mendarat di Tentang, tidak 404; tonggak urut 2023, 2024, 2025 dengan tahunnya |
| V12 | K9, K14, K15 | `check-layout.mjs` 1440 dan 390 untuk kedua alamat; 360 px gerak menyala dan dikurangi: `scrollWidth`, target sentuh; render tonggak tanpa subjudul lewat uji komponen atau data uji lokal | browser | Tanpa `gagal`; satu h1; heading berurutan; `data-form` dan `data-motion-mode` di setiap seksi; `scrollWidth` 360; target minimal 44 px; tonggak tanpa subjudul tanpa baris kosong |
| V13 | K11 | Sesudah T9: grep `AboutSection`, `AboutTimeline`, `about-timeline`, `HomeJourney`; typecheck, lint, vitest, `turbo run build --force`; build dengan `API_ORIGIN` mati | unit | Grep nol di sumber; keempatnya hijau; build cadangan lolos dengan peringatan `[tentang]` dan tiga tonggak owner |
| V15 | K17 | Bandingkan render sebelum dan sesudah T12 dari bidikan yang sama; ukur ukuran `roaster.glb`; periksa atribut `COLOR_0` di GLB | browser | Tangkapan berdampingan untuk gate visual; ukuran naik paling banyak 15 persen; `COLOR_0` ada, material memakai `vertexColors` |
| V16 | K18 | Buka seksi prinsip 1440 dan 360; periksa `alt` lambang dan sumber berkasnya | browser | Lambang tajam di DPR 2, alt dari isi, berkas di `public/brand/` dicatat di `asset-manifest.md` dengan sumber `logo-3.PNG` |
| V14 | K15 | Profil 4G, CPU 4x, build produksi, 360 dan 1440 (`tools/web/measure-lcp.mjs`), gerak menyala dan dikurangi | browser | LCP di bawah 2,5 s; CLS di bawah 0,1; elemen LCP bukan kanvas atau poster proses |
| V17 | K19 | `capture-tentang.mjs --trace` di 1440x900 dan 390x844: aliran roda trackpad (puluhan delta kecil yang mengecil), roda tetikus berlangkah 100, usapan sentuh, PageDown; masuk dari atas, dari bawah, dan gulir biasa yang menyeberang masuk dengan momentum | browser | Nol pembalikan arah `scrollY` dalam satu gerakan di setiap skenario; setiap gerakan biasa pertama sesudah babak tiba memutar tepat satu babak; lepas di kedua ujung pada gerakan pertama |
| V18 | K20 | Tangkapan bidikan uraian dan utuh di 360x740, 390x844, 412x915, 1440x900; ukur kotak mesin terhadap viewport dan keterangan | browser | Mesin utuh, tinggi 50 sampai 60 persen layar di ponsel, tidak beririsan dengan keterangan; tangkapan berdampingan sebelum dan sesudah untuk gate |
| V19 | K21 | Tangkapan keempat bidikan di 1440 dan 390, tangkapan mode statis, ukur bingkai per detik di 390 CPU 4x dan ukuran tekstur | browser | Lantai dan cakrawala terbaca, bayangan nyata di lantai di keempat bidikan, tanpa garis potong ke `--aa-void`; tanpa peta bayangan waktu nyata di ponsel; tekstur lantai paling besar 200 KB; bingkai di bawah 20 ms |

## Catatan build (2026-12-03)

Gelombang dijalankan sesuai `--waves`; T3 dan T4 ke `feature-builder`, sisanya di sesi utama.

| T | Hasil |
| --- | --- |
| T1 | Migrasi `20261203_0400_company_content.sql` dijalankan lewat MCP `supabase` sesudah Ferdi menyetujui SQL. Terverifikasi: `company` 59 medan, 118 terjemahan, nol nilai kosong; `home` 69 medan; `craft.body` berisi teks owner |
| T2 | Kamus `company` id dan en; `home.process` pindah ke `company.process` (ditambah `machineAlt`, `skip`); `journey.rangeWord` kunci kode. Uji penimpaan `company.*` ditambahkan (V10) |
| T3, T4 | `journey.ts` (14 uji, V2 dan V3), `get-journey.ts` dengan cadangan tiga tonggak owner (5 uji, V4); komentar `yearEnd` di kontrak dibetulkan |
| T5 | `docs/design/sections/tentang.md`, rencana gerak di `motion-spec.md`. Babak dipadatkan jadi empat: uraian dengan corong, drum, bak dengan siklon, utuh |
| T12 | AO verteks (`COLOR_0`) di 23 bagian non-logam selebar 150 mm ke atas, bevel 1 mm di corong. Putaran pertama (AO di semua bagian) meredupkan pantulan stainless dan ditolak. GLB 1784 ke 1857 KB (+4 persen, batas 15). Perbandingan: `.screenshots/f05/t12-ao-sebelum-sesudah.png` |
| T13 | `/brand/cap-jangkar-999.webp` 480 x 596 dari `logo-3.PNG`. **Alt copy deck salah** ("jangkar di dalam lingkaran bertulisan"): lambangnya perisai bertulisan Kopi Bubuk Semendo dan Cap Jangkar dengan pita 999. Kamus, copy deck, dan berkas migrasi dibetulkan; nilai di basis data produksi menunggu izin Ferdi |
| T6 | `AboutProcess` dari `HomeJourney` tanpa hero; penyeberangan masuk ditangkap ke babak pertama atau terakhir, lepas di kedua ujung; GLB malas dipasang sesudah gulir pertama (di 1440 seksi berada kurang dari satu layar di bawah kepala, jadi `IntersectionObserver` saja memuatnya saat halaman dibuka); aturan hero beranda dibuang dari `journey.css`; poster `tentang-proses*.webp` (`capture-poster.mjs --set tentang`) |
| T7, T8 | Seksi dan rute sesuai cetak biru. Dari check-layout: tombol penutup diisi tinta (emas di plester 2,75:1), tepi gradien 140 px ke ruang panggung, `data-deco-reason` di garis tonggak dan rantai, logo Keliling pindah ke depan judulnya |
| T9 | Dihapus: `AboutSection`, `AboutTimeline`, `home/lib/timeline.ts`, `about-timeline.ts`, `HomeJourney`, blok CSS `about-*` dan `tl-*` di `globals.css`. `HomeJourney` dihapus lebih awal (di T6) karena impor `fitPhoneOpening` yang dibuang |

Bukti uji:

| V | Hasil |
| --- | --- |
| V1, V11, V12 (K12, K16) | 200 di `/id/tentang` dan `/en/about`, 404 di `/id/about` dan `/en/tentang`; `lang` benar; pengalih bahasa ke pasangan; enam tautan rantai per bahasa benar, WhatsApp sama dengan Produk; beranda menaut ke Tentang dari header dan "Kenali Jangkar" |
| V2, V3, V4, V10 | vitest 104 lulus (12 berkas) |
| V5 | Gerak dikurangi, Save-Data, dan tanpa WebGL: nol kanvas, nol permintaan GLB atau three.js, empat babak sebagai artikel. Gerak menyala: nol permintaan saat muat (1440 dan 390), delapan saat seksi mendekat |
| V6, V7 | Roda sungguhan di 1440x900 dan 390x844: masuk dari atas ditangkap ke uraian, satu babak per gerakan, lepas di utuh ke gulir biasa; dari bawah ditangkap ke utuh, lepas di uraian; `#perjalanan` langsung mendarat tanpa pemutar. Tangkapan `.screenshots/f05/proses-*-r2.png` |
| V8 | Tab mencapai "Lewati proses sangrai" (44 px, cincin `--signal`), Enter memindah fokus ke `#perjalanan` |
| V9 | Hitungan basis data sesudah T1 terverifikasi; bagian "ubah lede lalu bangun ulang" tidak dijalankan (menulis ke produksi) |
| V12 | check-layout 1440 dan 390 kedua alamat: 2 gagal, 1 peringatan, lihat penyimpangan. 360 px tanpa gulir samping, tanpa target di bawah 44 px |
| V13 | Grep nol; typecheck, lint, vitest, `turbo run build --force` hijau; build dengan API mati lolos dengan dua peringatan `[tentang]` dan tiga tonggak owner di HTML id dan en |
| V14 | Build produksi, profil 4G CPU 4x: LCP 992 ms (360) dan 988 ms (1440), gerak dikurangi 1080 dan 964 ms; CLS 0; elemen LCP teks kepala |
| V15 | GLB +4 persen, `COLOR_0` ada, `check-glb` lolos; penilaian visual di gate |
| V16 | Lambang dari `logo-3.PNG`, dicatat di `asset-manifest.md`, alt dari isi |

Penyimpangan untuk gate:

- check-layout "Resolusi media cukup untuk layar 2x" gagal untuk poster proses (3120 px untuk 2340 px CSS; ponsel 1050 untuk 904). Ukurannya sama dengan poster beranda F-01 yang lulus gate; poster dimuat malas di bawah lipatan dan diganti kanvas. Pilihan: terima, atau tangkap ulang 2x (sekitar 300 KB).
- check-layout "Tombol melayang terpisah" peringatan di ponsel: keterangan babak tetap di kanan bawah, pola F-01 yang disetujui Ferdi (2026-11-27).
- Selama pemutar jalan di ponsel paragraf babak tersembunyi (hanya nama bagian dan judul), sama dengan beranda F-01; paragraf terbaca di mode statis.

## Revisi gate visual 1 (Ferdi, 2026-12-03)

Masukan Ferdi apa adanya: "dibagian animasi scroll mesin, pertama scroll terkadang terasa nyangkut seperti bolak balik dan seperti harus dipaksa - kurang smooth, lalu juga dikamera pertama (ukuran mobile) jarak mesin terlalu jauh, dan di akhir posisi kamera juga, lalu ini yang paling penting, walau background di ruangan putih, ciptakan kedalaman ruangan sehingga mesin tak terlihat mengambang dan juga memiliki bayangan rill." Eksekutor sesi berikutnya: Sonnet 5.5, effort xhigh (tier strong). Gate visual belum lulus.

### T14: sebab "nyangkut, bolak balik, harus dipaksa" yang ditemukan di kode

Diagnosis dari `AboutProcess.tsx` sesudah build; setiap sebab harus dibuktikan dengan jejak `--trace` sebelum dan sesudah perbaikan.

1. **Tarikan balik saat masuk.** Gulir biasa (momentum trackpad atau usapan) menyeberang masuk sampai lewat puncak seksi, lalu `onScroll` memanggil `go(0)` yang menarik halaman KEMBALI ke atas. Itu "bolak balik". Perbaikan: tangkap SEBELUM menyeberang. Di `onWheel`, `onKey`, dan `onTouchMove`, bila arah menuju seksi dan seksi berada di zona dekat (dari atas: `s` di `[-0,6 vh, 0)`; dari bawah: `s` di `(marks[LAST], marks[LAST] + 0,6 vh]`), cegah gulir biasa dan luncurkan `go` ke babak masuk searah gerak. Tangkapan di `onScroll` hanya untuk gulir yang tidak bisa dicegat (bilah gulir, momentum sentuh sesudah jari lepas) dan selalu ke babak berikutnya SEARAH gerak, tidak pernah berbalik.
2. **`align()` melawan arah.** Penyejajaran 140 ms sesudah diam memilih babak terdekat, yang bisa berlawanan arah gerak. Perbaikan: selalu ke babak berikutnya searah `lastDir`.
3. **Tarikan oleh perubahan tinggi halaman.** `ResizeObserver(document.body)` memanggil `onResize`, yang `scrollTo(marks[index])` setiap kali tinggi isi berubah (gambar malas, reveal), termasuk di tengah gulir. Perbaikan: perubahan tinggi hanya menghitung ulang `marks`; lompat ke babak hanya saat lebar berubah (putar layar).
4. **"Harus dipaksa" di ujung dan sesudah babak.** `releases()` kini butuh posisi tepat 3 px dari tanda; geser 1 px oleh tata letak (terukur 2700 ke 2699) membuat ujung tidak pernah lepas. Ekor inersia dideteksi dari delta yang mengecil dalam 70 ms, jadi usapan baru yang lebih kecil dari momentum yang masih mengalir dianggap ekor dan ditelan. Perbaikan: indeks dan kesejajaran dihitung dari posisi dengan toleransi 0,05 vh; gerakan baru dikenali dari jeda tanpa event roda paling sedikit 120 ms ATAU delta yang membesar lebih dari 1,5 kali, bukan dari nilai absolut; tahan di babak terakhir turun dari 650 ke sekitar 350 ms.
5. **Tempo.** 1,7 s `easeInOutCubic` terasa tertahan di awal. Kecepatan tetap tetap berlaku (sama untuk siapa pun), tetapi durasi dan kurvanya boleh disetel: coba 1,25 s desktop dan 1,05 s ponsel dengan awal yang lebih cepat (misalnya `easeInOutSine` atau ease-out ringan). Laporkan nilai yang dipilih.

### T15: kamera

Bingkai sekarang: ponsel `uraian` `far 1.63`, `utuh` `far 1.9`; desktop `utuh` `distance 6.0`. Titik awal yang diusulkan: ponsel `uraian` `far` sekitar 1,25 dengan `sy` yang menaruh mesin di tengah ruang di atas keterangan, ponsel `utuh` sekitar 1,35, desktop `utuh` `distance` sekitar 5,2 dengan mesin di tengah ruang kiri kartu. Angka akhir dari tangkapan V18, bukan dari tebakan. Babak keluar (`k` di atas `LAST`) ikut bidikan utuh yang baru.

### T16: kedalaman ruang dan bayangan nyata

Batas dari keputusan sebelumnya yang tetap berlaku: tanpa dinding, jendela, atau lantai beton (koreksi 2026-12-01, `tahap-6-perbaikan.md`); warna ruang tetap warna situs; bayangan lampu sorot waktu nyata pernah ditolak karena dari kamera rendah memanjang jadi garis tipis dan bertepi keras di ponsel. Jadi kedalaman dibangun seperti studio foto, bukan ruangan:

- **Lantai lengkung (cyclorama) di dalam adegan three.js**: lantai yang melengkung naik jadi latar di belakang mesin, sewarna `--aa-void` dan diterangi lampu yang sama, sehingga perspektif kamera memberi cakrawala dan jarak di setiap bidikan. Tepinya memudar ke alfa 0 (tekstur alfa radial atau atribut alfa verteks) supaya kanvas tetap transparan di tepi dan `--aa-void` CSS tampil tanpa garis. Kolam cahaya lantai dan `.aa-glow` disesuaikan atau dicabut bila digantikan cahaya di lengkungan.
- **Bayangan nyata dipanggang**: `tools/blender/roaster_floor.py` memuat `tools/blender/out/roaster-model.blend` (atau membangun ulang dari `roaster.py`), memasang bidang lantai shadow catcher, cahaya kunci tinggi dan lebar (elevasi paling sedikit 55 derajat, sudut lunak) searah lampu kunci web, lalu memanggang bayangan dan AO lantai di Cycles GPU ke `public/arah/lantai-bayangan.webp` (paling besar 2048 px, 200 KB). Di web tekstur itu dikalikan di lantai lengkung. Mesin tidak bergerak, jadi bayangan panggang benar di setiap bidikan, tanpa beban GPU waktu nyata. `ContactShadows` boleh tetap untuk gelap kontak di kaki mesin bila masih menambah.
- **Dua varian sebelum dipoles**, dibawa ke Ferdi lewat dialog dengan tangkapan keempat bidikan: (A) lengkungan penuh dengan cakrawala dan bayangan panggang; (B) lantai datar dengan cakrawala gradien lembut dan bayangan panggang. Rekomendasi: A.
- Mode statis dan poster ikut: poster ditangkap ulang di T17 dengan lantai dan bayangan, tetap transparan di tepi.
- Anggaran: tanpa peta bayangan waktu nyata di ponsel, satu jaring dan satu tekstur tambahan, bingkai di bawah 20 ms di 390 CPU 4x, LCP tidak berubah (dimuat malas bersama GLB).

### Yang masih menunggu Ferdi dari build

1. ~~Alt lambang di basis data produksi~~: diizinkan Ferdi di awal sesi revisi ("Ya, update"); satu `update` baris `company.craft.crestAlt` id dan en dijalankan lewat MCP `supabase`, keduanya kini teks kamus (perisai, jangkar emas berantai, pita 999).
2. ~~Poster proses di bawah 2x~~: Ferdi memilih "Tangkap ulang 2x"; dikerjakan di T17.
3. Commit hanya atas permintaan.

### Catatan build revisi gate 1 (2026-12-03, sesi eksekusi)

Eksekutor: Opus 5.5 (prompt menyebut Sonnet 5.5 effort xhigh, tier strong). Gelombang 7 sampai 9.

| T | Hasil |
| --- | --- |
| T14 | Mode `--trace` di `capture-tentang.mjs` (scrollY per bingkai, pembalikan arah per gerakan; roda trackpad 34 delta mengecil, roda 100, usapan CDP, PageDown/PageUp; masuk dari atas, dari bawah, dan penyeberangan bermomentum). Jejak sebelum (`trace-sebelum.json`): pembalikan saat masuk di roda, tombol, dan sentuh (sentuh 7 per gerakan), satu gerakan memutar dua babak di ponsel. Kelima sebab diperbaiki sesuai diagnosis. Dua sebab tambahan ditemukan oleh jejak: cap waktu rAF lebih awal dari `t0` membuat kurva baru mundur di bingkai pertama (t dijepit), dan momentum sentuh melawan pemutar (akar dikunci `overflow: hidden` selama babak sesudah sentuhan; posisi dibaca ulang di bingkai pertama). Tempo dipilih: 1.250 ms desktop, 1.050 ms ponsel, separuh `easeInOutSine` separuh `easeOutCubic`; tahan 240 ms, 350 ms di babak terakhir |
| T15 | Ponsel `uraian` `far` 1,63 ke 1,2 dan `sx` -0,07; ponsel `utuh` `far` 1,9 ke 1,42 dan `sx` -0,05; desktop `utuh` `distance` 6,0 ke 5,3, `sx` -0,2, `sy` -0,03. Babak keluar ikut bidikan utuh yang baru |
| T16 | Dua varian dibawa ke Ferdi lewat dialog dengan `t16-lantai-A-lengkung.png` dan `t16-lantai-B-datar.png`; Ferdi memilih "A Lengkung (Recommended)". `stage/studio-floor.ts`: mangkuk cyclorama (lantai datar 9 m, busur 3 m, tegak 7 m), shader sRGB, memudar ke alfa 0 di keempat tepi layar dan puncak lengkungan. `tools/blender/roaster_floor.py` memanggang bayangan dan AO di Cycles OptiX (RTX 4050), matahari lunak 15 derajat elevasi 58, dengan dan tanpa mesin lalu dibagi; `lantai-bayangan.webp` 1024 px, 5 KB. Lampu kunci web naik ke 58 derajat searah. Kolam cahaya lantai, `ContactShadows`, dan `textures.ts` dicabut. Varian B dibuang sesudah pilihan |
| T17 | Poster ditangkap ulang 2x dengan lantai: 4680 x 1800 (146 KB) dan 1838 x 2450 (97 KB). Dokumen: `CLAUDE.md`, `motion-spec.md`, `tahap-6-perbaikan.md`, `asset-manifest.md`, baris gate log |

Bukti uji revisi:

| V | Hasil |
| --- | --- |
| V17 | `capture-tentang.mjs --trace --label sesudah`: nol pembalikan di 17 skenario (1440x900 dan 390x844); setiap alur `atas>0 0>1 1>2 2>3 3>bawah` dan sebaliknya, jadi satu babak per gerakan dan lepas di gerakan pertama di kedua ujung. Usapan pertama dari 1,05 layar di atas seksi tidak mencapai zona dekat dan tetap gulir biasa (benar) |
| V18 | `capture-tentang.mjs --shots`, kotak mesin dari piksel gelap: ponsel `uraian` 46 ke 54 persen tinggi layar, `utuh` 37 ke 53 persen di 360x740, 390x844, 412x915; mesin utuh, irisan dengan keterangan 0. Desktop `utuh` 67 ke 77 persen. Lembar `t15-kamera-*-sebelum-sesudah.png` |
| V19 | Keempat bidikan di 1440 dan 390 (`t17-proses-final.png`): lantai, cakrawala, dan bayangan di setiap bidikan; check-layout sambungan seksi lolos sesudah tepi atas ikut memudar. Bingkai di 390 CPU 4x (dev): median 16,7 ms, rata-rata 19 sampai 21 ms, sama dengan tanpa lantai (19 sampai 20 ms). Tekstur 5 KB, tanpa peta bayangan |
| V5, V6, V7 | `capture-tentang.mjs --suffix r4`: statis 360, 768, 1440 tanpa kanvas dan tanpa permintaan berat; GLB nol saat muat, delapan saat mendekat; turun uraian, drum, bak, utuh lalu lepas; naik sebaliknya; `#perjalanan` mendarat di puncak tanpa pemutar |
| V8 | Tab ke "Lewati proses sangrai" (44 px, cincin 2px `--signal`), Enter memindah fokus ke `#perjalanan`, di 1440 dan 390 |
| V12 | check-layout 1440 dan 390, `/id/tentang` dan `/en/about`: lolos, satu peringatan (keterangan ponsel melayang, pola F-01 yang disetujui). Cek poster 2x kini lolos |
| V14 | Build produksi, `measure-lcp.mjs`: LCP 1388 ms (360) dan 1456 ms (1440), gerak dikurangi 1320 dan 1384 ms; CLS 0; elemen LCP teks kepala. Lebih tinggi dari putaran pertama (992 dan 988 ms) dengan server dev berjalan bersamaan; poster dan lantai dimuat malas di bawah lipatan |
| V15 | `check-glb` lolos; GLB tidak berubah di revisi ini |

Review `implementation-reviewer` (verdict siap, nol blocker) dan tindak lanjutnya:

| Temuan | Tingkat | Tindak lanjut |
| --- | --- | --- |
| Kunci `overflow` pemutar bisa melepas kunci menu ponsel yang sedang terbuka | perlu diperbaiki | Pemutar hanya melepas kunci yang ia pasang sendiri (`lockedByPlayer`), tidak mengunci bila akar sudah terkunci, dan tidak melepas selama dialog terbuka |
| Bilah gulir klasik (laptop Windows bersentuh) hilang dan muncul tiap babak | perlu diperbaiki | Kunci hanya bila bilah gulir melayang (`innerWidth === clientWidth`) |
| Roda trackpad pelan (delta 1 sampai 3 px rata) ditahan tanpa memutar babak | perlu diperbaiki | Delta dijumlahkan per gerakan, babak mulai di 6 px; skenario `pelan` ditambahkan ke `--trace` |
| Tekstur lantai tidak bisa dibangun ulang dari repo (pangkas derau dan WebP manual) | perlu diperbaiki | `roaster_floor.py` memangkas derau dan menulis WebP langsung; hasil sama (rata-rata 239,2 lawan 239,4), `FLOOR` sama dengan `BAKE` |
| Komentar basi di skrip panggang, cuplikan tekstur di cabang, deklarasi `touch` sesudah pemakaiannya, dokumen yang belum ikut | kecil | Dibetulkan |
| Bayangan panggang dikalikan dalam ruang sRGB | kecil | Disengaja, dicatat di shader: kekuatan 0,62 disetel dari tangkapan |

Jejak ulang sesudah perbaikan menemukan satu pacuan lagi: gulir sentuh asli yang tiba sesudah bingkai pertama pengambilalihan membuat dua pembalikan kecil (11 px). Kurva kini dipindah ke posisi nyata bila halaman sudah lebih maju. Jejak berikutnya menunjukkan satu gerakan trackpad yang sesekali memutar dua babak di 390: jejak kini mencatat jeda kirim terpanjang, dan CDP menunggu tiap event selesai ditangani, jadi bingkai berat membuat jeda 120 sampai 235 ms di tengah ekor inersia buatan. Aturan gerakan baru diperketat (jeda di atas 300 ms, atau jeda di atas 120 ms yang diikuti delta tidak mengecil) dan waktunya diambil dari `e.timeStamp` (waktu pembuatan event OS, tidak tertahan bingkai berat). Hasil akhir `trace-final.json`: 21 skenario termasuk `pelan`, nol pembalikan, satu babak per gerakan, lepas di gerakan pertama, juga pada gerakan berjeda 185 sampai 235 ms.

## Definition of Done

- [ ] Sesuai feature spec dan kriteria penerimaan; usulan tingkat 2 yang disetujui sudah dikerjakan.
- [ ] Otorisasi dicek di server, query diberi scope pemilik, serta tombol dan menu mengikuti `can`.
- [ ] Validasi server lengkap, dan error tampil di tempat yang benar sesuai tabel pemetaan error.
- [ ] Semua state ada: loading (skeleton), kosong, kosong hasil filter, error, dan tanpa akses.
- [ ] Aturan layout form, drawer, dan tombol dipatuhi; tampilan mobile sudah dicek.
- [x] Halaman utama (dashboard per role, list utama, detail utama) sudah melewati visual QA dan satu putaran polish (`skills/visual-qa/SKILL.md`), dan Ferdi menyetujui tampilannya lewat screenshot desktop dan mobile. Catat tanggal dan catatannya di sini. Gate visual putaran 1 (2026-12-03) tidak lulus, revisi T14 sampai T17; putaran 2 LULUS 2026-12-03 ("lulus, sudah saya check").
- [ ] Komposisi memakai komponen penegak: group horizontal dengan `SectionRow`, panel data yang bisa bertambah dengan `DataPanel`, media + field dengan `MediaFieldGroup`, select orang dengan `entity="user"`, input satu baris berikon, container sesuai tabel di `references/frontend/ui-behavior.md`, dan tanpa angka z-index manual.
- [ ] Tanggal, uang, dan zona waktu memakai helper.
- [ ] Tidak ada N+1 query, list memakai pagination atau limit, dan index untuk filter dan sort tersedia.
- [ ] Upload mengikuti aturan keamanan dan lifecycle.
- [ ] Ada test untuk jalur utama dan minimal satu jalur gagal; lint dan typecheck hijau.
- [ ] Keputusan baru dicatat di ADR, dan dokumen yang terdampak sudah diperbarui.

Tambahan proyek:

- [ ] `prefers-reduced-motion` menghasilkan halaman statis bersih; Save-Data dan tanpa WebGL juga.
- [ ] Diuji di 360 px tanpa gulir samping; LCP di bawah 2,5 s di 4G, CLS di bawah 0,1.
- [ ] Kamus dan cadangan tetap ada dan dipakai saat API mati (`CLAUDE.md`).
- [ ] Mesin tanpa diurai, kamera dan gerak saja, pemutar babak berkecepatan tetap (`tahap-6-perbaikan.md`).
- [ ] Visual QA mengikuti cara review Ferdi: sekali jalan, Ferdi yang menilai besar (`tahap-6-perbaikan.md`).
