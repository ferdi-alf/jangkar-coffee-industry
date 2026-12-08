# Fitur: Panel admin, redesign arah A "Lantai sangrai"

| | |
| --- | --- |
| Status | Gate spec lulus 2026-12-07 (Ferdi: spec "Setujui", tiga usulan tingkat 2 disetujui menjadi T28 sampai T30, Q-083 respons tiruan). Gate visual dua halaman acuan (Ringkasan situs, Menu utama) lulus 2026-12-07 dengan dua catatan, keduanya menjadi T4 dan T5. Build di sesi berikutnya |
| Fitur PRD | F-10 sampai F-24 (F-10 masuk dan keluar: halaman masuk L1 tidak disentuh, hanya tombol Keluar di kerangka) |
| Tanggal | 2026-12-07 |

Model dan tier: Opus 5.5, kuat. Rute orchestration: halaman dan form panel, jadi `feature-gap-analysis`. Komposisi sudah diputuskan di `docs/design/panel.md` (sistem, "Meja pagi", pola per jenis halaman, tabel 13 halaman); spec ini tidak membuka ulang komposisi, ia memecah pekerjaan per JENIS halaman menjadi lima gelombang (a shell dan keadaan, b daftar, c form dua bahasa, d profil dan unggah, e izin staff) dan menetapkan cara membuktikannya tanpa menulis ke basis data produksi.

## Ringkasan

Panel sudah berfungsi penuh sejak 2026-09-03, tetapi dibangun halaman per halaman dengan tiga pola galat, tanpa keadaan galat, dan tanpa pagar tombol untuk staff (temuan T1 sampai T11, `panel.md` bagian 1). Dua halaman acuan sudah dibangun ulang di kode produksi dan lulus gate: Ringkasan situs dan Menu utama. Spec ini membawa sebelas halaman lainnya ke sistem yang sama, mengekstrak bagian yang dipakai berulang dari halaman acuan menjadi komponen bersama, dan membereskan dua catatan gate.

**Intent.**

| Field | Isi |
| --- | --- |
| Target | 13 halaman panel di `apps/web/app/(admin)/` (tanpa `/login`), kerangka `AdminShell`, komponen bersama di `shared/components/`, alat `tools/web/capture-panel.mjs` |
| Goals | Owner dan staff melihat di setiap halaman apa yang boleh mereka kerjakan dan hanya itu. Galat tidak pernah menyamar sebagai kosong. Galat simpan tampil di medannya dalam bahasa sehari-hari, termasuk di tab bahasa yang tersembunyi. Gambar lama tidak hilang dari situs sebelum form disimpan. Ponsel 360 sampai 390 px tanpa gulir samping |
| Constraints | `docs/design/panel.md` (sumber kebenaran), aturan panel `CLAUDE.md` (admin.css terpisah, peta SVG, grafik data nyata, `trackingConfigured`, toast kanan atas, aturan empat overlay, `onClose` lewat ref, `useWatch` di komponen kecil, satu grup dropdown, pengalih Bisnis menunggu BI), R-078 sampai R-086, pagar tetap di server (T1), tanpa migrasi, branch `revamp-situs`, login L1 tidak disentuh, uji tanpa menulis ke basis data produksi |
| Unknowns | Semua terjawab di gate spec 2026-12-07: Q-083 respons tiruan; tiga usulan tingkat 2 disetujui (T28 sampai T30); sisanya di "Keputusan kelas C" |
| Agent decides | Pemecahan komponen bersama, nama berkas, susunan CSS per komponen, label manusiawi medan isi situs, teks bantuan dan keadaan, urutan baris di ponsel menurut `panel.md` |
| Needs a source | Tidak ada fakta bisnis baru. Peran dan izin dari `apps/api/src/shared/constants/permissions.ts`; aturan dari `docs/domain/rules.md` |

**Keadaan kode hari ini (dibaca 2026-12-07).**

- Sudah di sistem baru: `/dashboard` (`modules/admin/dashboard/`), `/menu` (`MenuBoard`, `lib/menu-board.ts`), `shared/components/States.tsx`, `AdminShell` (props `actions`, `permission`, `page`; Escape menutup laci; galat sesi), blok "SISTEM PANEL REDESIGN" di `app/admin.css` (baris 1339 sampai 1916).
- Masih pola lama: `/category`, `/keliling`, `/outlet`, `/pesan` (pakai `DataTable`), `/ecommerce` (`CatalogTable` di atas `DataTable`), `/pengguna` dan `/kontak` (tabel `adm-table` tulisan tangan), `/content`, `/seo`, `/timeline`, `/profil` (form dalam kartu).
- Pemetaan galat: empat peta kode per modul (`PRODUCT_ERROR`, `SETTINGS_ERROR`, `TIMELINE_ERROR`, `USER_ERROR`) dan tiga cara memakainya; delapan halaman menampilkan `error.message` mentah di toast (T10).
- Tombol tulis untuk staff: hanya `/menu` dan hapus pesan yang sudah dipagari. `/keliling` merender "Buat item baru" untuk staff, padahal `POST /products` hanya owner (403). `/category`, `/ecommerce`, `/outlet` merender Tambah, Ubah, Hapus untuk staff (T2).
- `AdminShell`: laci ponsel tanpa `inert` dan tanpa perangkap fokus (sisa T8). Tombol Keluar memakai `style` sebaris.
- `MediaUploadField.clear()` memanggil `DELETE /media` sebelum form disimpan (T9).
- `/timeline` menulis "sampai kini" untuk `yearEnd` kosong, situs membacanya SATU tahun (T5).
- Basis data: satu akun owner, NOL akun staff. API lokal menulis ke basis data produksi.

## Kriteria penerimaan

| K | Diberikan | Ketika | Maka | Jalur |
| --- | --- | --- | --- | --- |
| K1 | Owner masuk | Membuka setiap halaman panel di 1440 dan 390 px | Kerangka sama di 13 halaman: sidebar, kepala lengket dengan judul dan satu kalimat tujuan, paling banyak satu aksi utama bertanda `data-check="primary-action"`; tanpa gulir samping; `check-layout` tanpa `gagal` (penyimpangan yang disengaja dicatat dengan alasannya) | utama |
| K2 | Lebar di bawah 1024 px, laci navigasi tertutup | Pengguna menekan Tab dari awal halaman atau memakai pembaca layar | Tautan sidebar tidak terjangkau (`inert`); dibuka: fokus pindah ke tautan pertama, Tab berputar di dalam laci, Escape, scrim, atau memilih tautan menutupnya dan fokus kembali ke tombol menu | utama |
| K3 | API menjawab 500, 502, 503, atau jaringan putus saat memuat daftar, form, atau dasbor | Halaman dibuka | `ErrorState` dengan "Coba lagi" di blok itu, tidak pernah "Belum ada ..."; Coba lagi memanggil ulang kueri tanpa memuat ulang halaman | gagal |
| K4 | `GET /auth/me` gagal selain 401 dan 403 | Halaman panel dibuka | Kerangka menampilkan galat dengan "Muat ulang", bukan layar kosong; 401 dan 403 mengalihkan ke `/login` | gagal |
| K5 | Server menjawab 422 `VALIDATION_ERROR` dengan `details[].field` di form mana pun | Form disimpan | Galat tampil di bawah medannya dalam kalimat dari kamus, tab bahasa yang memuatnya bertanda jumlah ("English · 1") dan menjadi aktif, medan galat pertama mendapat fokus; tidak ada pesan server mentah | gagal |
| K6 | Server menjawab 403, 404, 409, 429, 502, 503, kode tak dikenal, atau jaringan putus saat menyimpan, menghapus, atau mengubah sakelar | Aksi dijalankan | Toast kanan atas dengan kalimat dari kamus kode (bukan `error.message`), isian form utuh, tombol aktif lagi | gagal |
| K7 | Owner di `/menu` lebar 1440 (catatan gate 1) | Halaman dimuat | Kolom Item, Kanal, Harga, dan aksi terbaca sebagai satu baris: celah kosong antara isi kolom yang bertetangga paling lebar 160 px, diukur dari kotak teks | utama |
| K8 | Owner di `/dashboard` lebar 1440 (catatan gate 2) | Halaman dimuat | Tidak ada kartu dengan ruang kosong lebih dari 96 px di bawah isi terakhirnya; Kesiapan isi tidak lagi setengah kosong; tiap angka tetap muncul sekali | utama |
| K9 | Owner atau staff di `/keliling` | Halaman dimuat | Item kanal keliling dikelompokkan Coffee dan Non-Coffee menurut slug kategori `non-coffee` (R-080) dengan jumlah; aksi utama "Impor dari menu utama"; tiap baris punya sakelar Tersedia atau Habis dan aksi Keluarkan; konfirmasi Keluarkan menyebut bahwa item tetap ada di Menu utama | utama |
| K10 | Owner di `/keliling` | Membuka dialog impor | Dialog memuat tautan "Item tidak ada di menu utama? Buat item baru" yang membuka form produk dengan kanal keliling menyala; staff tidak melihat tautan itu, tidak melihat Ubah, dan baris tidak bisa diklik | utama |
| K11 | Owner atau staff di `/ecommerce` | Halaman dimuat | Daftar produk kemasan dengan gambar 48 px, nama, SKU, harga atau "Belum ada harga" (bukan Rp 0), status tautan toko: tautan `https:` tampil sebagai nama toko, tanpa tautan tertulis "Tombol toko di situs tidak aktif" (R-082); Tambah, Ubah, Hapus hanya owner | utama |
| K12 | Owner di `/category` | Menambah atau mengubah kategori | Form dua bahasa tanpa medan slug (R-081); kategori baru mendapat slug dari server; daftar urut `sort_order` dengan jumlah item per kategori; hapus menyebut jumlah item yang akan menjadi tanpa kategori dan tidak tampil di situs (R-079) | utama |
| K13 | Owner di `/pengguna` | Halaman dimuat | Daftar akun dengan inisial, nama, surel, peran, status; aksi yang dilarang R-084 (akun sendiri: turunkan, nonaktifkan, hapus; owner aktif terakhir) tampil mati dengan alasan tertulis di baris, bukan hanya `title` | utama |
| K14 | Owner atau staff di `/pesan` | Halaman dimuat dan baris diketuk | Daftar 20 per halaman, terbaru di atas; pesan baru bertitik DAN tebal; saringan status bersegmen dengan jumlah; cari; ketuk membuka `DetailDrawer` bawah 85 %, menandai dibaca, status bersegmen, "Balas lewat email" sebagai aksi utama laci; Hapus hanya owner | utama |
| K15 | Daftar mana pun tanpa baris, atau saringan tanpa hasil | Halaman dimuat atau saringan dipilih | Kosong: `EmptyState` berilustrasi dengan aksi Tambah hanya bila peran boleh; tanpa hasil: kalimat dengan kata kunci dan "Hapus saringan" yang mengosongkan cari dan saringan | utama |
| K16 | Owner di `/content` | Membuka halaman dan mengubah satu medan | Seksi dikelompokkan per halaman situs (Beranda, Produk, Menu, Tentang, Kontak), seksi lama di kelompok "Arsip, dihapus saat rilis"; tiap medan berlabel manusiawi dengan kunci mentah sebagai teks kecil; bilah simpan lengket aktif hanya bila ada perubahan; simpan mengirim hanya medan yang berubah | utama |
| K17 | Owner punya perubahan belum disimpan di `/content`, `/seo`, `/kontak`, `/outlet`, `/profil`, atau form overlay | Berpindah seksi, menutup overlay, atau meninggalkan halaman | Konfirmasi "Buang perubahan?" dengan fokus di "Batal"; menutup tab peramban memicu peringatan bawaan `beforeunload` | gagal |
| K18 | Owner di `/seo` dan `/kontak` | Halaman dimuat | Form halaman berupa kartu bagian satu kolom 720 px; `/seo`: izin indeks mati memunculkan peringatan danger di atas bilah simpan; `/kontak`: sosial media dengan ikon platform dan nama, Shopee dan Tokopedia di kelompok "Toko daring" yang terpisah; URL bukan `https:` ditolak di medannya | utama |
| K19 | Owner atau staff di `/outlet` | Halaman dimuat | Form HQ langsung (bukan daftar); `coords_approximate` menyala: catatan bahwa tombol arah di situs memakai alamat (R-083); staff melihat medan baca saja tanpa bilah simpan; outlet kedua atau lebih tampil sebagai daftar di bawah form HQ | utama |
| K20 | Owner di `/timeline` | Membaca daftar dan mengisi form | Daftar urut tahun; tonggak tanpa tahun akhir tertulis satu tahun ("2024"), tidak pernah "sampai kini"; teks bantuan "Kosongkan bila tonggak hanya satu tahun"; medan tahun di blok "Berlaku untuk dua bahasa" di bawah tab | utama |
| K21 | Owner mengganti atau mengosongkan gambar di form produk, isi situs, atau SEO | Menutup form tanpa menyimpan | Berkas lama tetap di storage dan situs tetap menampilkannya; berkas yang baru diunggah di sesi form itu dihapus; sesudah simpan berhasil, berkas lama yang diganti baru dihapus | gagal |
| K22 | Pengguna di `/profil` | Mengubah nama, atau mengganti kata sandi | Nama tersimpan tanpa kata sandi; mengganti kata sandi wajib kata sandi saat ini (R-084); salah: galat di medan itu; 429: toast "Terlalu banyak percobaan" | gagal |
| K23 | Sesi staff | Membuka `/content`, `/timeline`, `/seo`, `/kontak`, atau `/pengguna` lewat alamat langsung | Sidebar tidak memuat tautannya; badan menampilkan "Halaman ini khusus owner" dengan tautan ke Ringkasan situs; form tidak dirender dan tidak ada permintaan tulis | gagal |
| K24 | Sesi staff di `/category`, `/menu`, `/ecommerce`, `/outlet` | Halaman dimuat | Tidak ada Tambah, Ubah, Hapus, atau bilah simpan yang dirender; baris tidak bisa diklik; di `/menu` dan `/keliling` sakelar habis tersedia | utama |
| K25 | Sesi staff atau owner, sakelar habis ditekan | Server menerima atau menolak `PATCH /products/:id/sold-out` | Sakelar berubah seketika (optimistis), baris dicoret dan berlabel Habis (R-078); bila ditolak, sakelar kembali dan toast menyebut nama item | gagal |
| K26 | API | Staff memanggil `POST`, `PATCH`, `DELETE /products` dan `PATCH /products/:id/sold-out` | Tulis katalog 403 `FORBIDDEN`; tanda habis 200 | gagal |
| K27 | `prefers-reduced-motion: reduce` | Overlay dibuka, sakelar ditekan | Tanpa animasi masuk dan geser; keadaan akhir sama | utama |
| K29 | Owner atau staff di `/dashboard` (usulan T28) | Halaman dimuat | Kesiapan isi memuat baris "Isi situs" (medan teks yang terjemahan English-nya terisi dari semua medan teks seksi aktif) dan "Timeline" (tonggak berjudul English dari semua tonggak), dengan bilah dan angka; daftar perhatian menghitung kekurangan yang sama | utama |
| K30 | Owner di `/outlet` (usulan T29) | Mengetik lat dan lng | Pratinjau peta memakai `OutletMap` situs, dimuat malas sesudah form tampil, titik berpindah sesudah ketikan berhenti; ubin gagal: kotak tetap bertinggi sama dan form tetap berfungsi; peta tidak menimpa laci sidebar atau overlay | gagal |
| K31 | Owner di `/content` (usulan T30) | Membuka seksi aktif | Kepala editor memuat tautan "Lihat di situs" ke halaman situs seksi itu (tab baru, `pathFor` bahasa Indonesia) dengan catatan bahwa perubahan tampil paling lama 5 menit sesudah disimpan; seksi arsip tanpa tautan | utama |
| K28 | Halaman situs publik dibuka | Peramban memuat CSS | Tidak satu pun berkas CSS panel (admin.css dan CSS per komponen panel) diunduh di halaman publik | utama |

## Aturan bisnis terkait

| Aturan | Status | Cara diterapkan |
| --- | --- | --- |
| R-078 | terkonfirmasi | Baris habis dicoret DAN berlabel "Habis" di Menu utama dan Menu keliling (K25) |
| R-079 | terkonfirmasi | Kelompok "Tanpa kategori" pertama di Menu utama dengan kalimatnya; hapus kategori menyebut jumlah item yang jadi tanpa kategori (K12) |
| R-080 | terkonfirmasi | Menu keliling dikelompokkan dari slug `non-coffee`, konstanta yang sama dengan situs (K9) |
| R-081 | terkonfirmasi | Medan slug dicabut dari form kategori (K12); form produk sudah tanpa slug |
| R-082 | terkonfirmasi | Status tautan toko di Produk roastery: hanya `https:` yang dihitung aktif (K11) |
| R-083 | terkonfirmasi | Catatan di form Outlet selama `coords_approximate` menyala (K19) |
| R-084 | terkonfirmasi | Aksi terlarang di Pengguna tampil mati dengan alasan (K13); kata sandi saat ini hanya saat mengganti (K22); pagar tetap di `user.service.ts` |
| R-085 | terkonfirmasi | Panel tidak menambah teks klaim; label medan isi situs bukan isi situs |
| R-086 | terkonfirmasi | Dua batas kunjungan tetap tertulis di kartu Ringkasan situs; `trackingConfigured` tetap dibaca |

## Data dan endpoint

Tidak ada tabel, kolom, migrasi, atau endpoint baru. Perubahan API: uji pagar (T25) dan dua kueri hitung baca di `stats.repository.ts` untuk usulan yang disetujui (T28, bentuk respons A2 bertambah dua baris `translation`, tanpa migrasi).

### Peta relasi

Satu tampilan detail: laci Pesan (U18). Form ubah lain bukan detail berelasi.

Entitas: `contact_message`

| Relasi | Tingkat | Kardinalitas | Perkiraan jumlah | Keputusan | Cara muat |
| --- | --- | --- | --- | --- | --- |
| contact_message → audit_log | 2 | satu pesan, banyak jejak (ubah status, hapus) | 0 sampai 3 per pesan | tidak: jejak tampil di Ringkasan situs, bukan per pesan | - |

`contact_message` tidak punya relasi di erDiagram `docs/02-system-design.md` (tabel situs di luar diagram BI); jejak di atas dicatat `contact.inbox.ts` tanpa foreign key.

**`check-feature-spec` `relations-complete` gagal di sini, dan itu batas alat, bukan celah spec.** Cek itu mencari entitas di erDiagram; entitas tanpa satu pun foreign key tidak pernah ada di sana, jadi laci detail atas entitas seperti itu selalu gagal. Menambah garis palsu ke erDiagram akan merusak aturan "setiap foreign key satu garis". Dicatat untuk laporan learning loop workbench (T27) bersama penyesuaian `check-layout --storage`.

### Blok detail per role

| U | Blok | Sumber data | Endpoint | Owner | Staff | Scope | Aturan |
| --- | --- | --- | --- | --- | --- | --- | --- |
| U18 | Isi pesan, pengirim, status, aksi | D9 | A10 | lihat, ubah status, hapus | lihat, ubah status | semua pesan | Hapus hanya owner (`requireRole`) |

### Proyeksi data

| D | Sumber | Kolom | Scope per role | Pagination | Endpoint | Dipakai oleh |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | Sesi | `user` (id, nama, surel, peran), `permissions[]` | diri sendiri | tidak | A1 | U1, U9, U10, U12, U13, U22, U26, U27, U28 |
| D2 | Ringkasan statistik | pesan baru, katalog, kunjungan per hari dan per negara, terjemahan per entitas, item per kanal, jejak, `trackingConfigured` | owner dan staff | tidak | A2 | U7, U8 |
| D3 | Produk menu outlet | `ProductListItem` (nama, SKU, kategori, kanal, harga, catatan harga, habis, status, lencana) | publik baca; tulis menurut izin | dimuat utuh, `perPage=100` (36 item) | A3 | U9, U11, U13 |
| D4 | Produk kanal keliling | `ProductListItem` dengan `channel=keliling` | sama dengan D3 | utuh, `perPage=100` (10 item) | A3 | U10 |
| D5 | Produk kemasan | `ProductListItem` `ecommerce=true` termasuk `imagePath`, `marketplaceLinks[]` | sama dengan D3 | utuh, `perPage=100` (4 item) | A3 | U12, U13 |
| D6 | Kategori | id, nama per locale, slug, `sortOrder` | publik baca; tulis owner | utuh, `perPage=100` (6) | A5 | U9, U10, U13 |
| D7 | Detail produk | `ProductDetail` dua bahasa, gambar, tautan toko | owner | tidak | A4 | U14 |
| D8 | Akun panel | id, nama, surel, peran, aktif, dibuat | owner | utuh (di bawah 20 akun) | A9 | U15, U16 |
| D9 | Pesan kontak | id, nama, surel, isi, status, waktu; jumlah per status dari `meta.total` empat kueri `perPage=1` | owner dan staff baca; hapus owner | 20 per halaman, terbaru dulu | A10 | U17, U18 |
| D10 | Seksi isi | seksi (key, label, status) dan medan (id, key, kind, nilai id dan en) | owner | tidak, semua seksi | A11 | U19, U20, U21 |
| D11 | Setelan situs | SEO (judul, deskripsi, kata kunci, gambar, izin indeks per locale), kontak, sosial dan toko | owner | tidak | A12 | U22, U23, U24 |
| D12 | Outlet | baris outlet dua bahasa, koordinat, `coordsApproximate`, jam | publik baca; tulis owner | utuh | A13 | U25 |
| D13 | Tonggak | tahun, tahun akhir, judul dan isi per locale, urutan | owner | utuh | A14 | U26, U27 |
| D14 | Profil sendiri | nama, surel | diri sendiri | tidak | A15 | U28 |
| D15 | Konstanta web baru | `CONTENT_PAGE_OF` (seksi ke halaman situs atau arsip), label segmen kunci medan, kamus kalimat galat per kode | tidak bergantung peran | tidak | props halaman | U4, U19, U20, U21 |
| D16 | Unggahan media | URL publik storage, alt dua bahasa | owner | tidak | A16 | U6 |

### Endpoint

Semua sudah berjalan dan tidak diubah. Peramban memanggil lewat proksi `/api` origin situs (`CLAUDE.md`).

| A | Method dan path | Policy | Bentuk respons | Dipakai oleh |
| --- | --- | --- | --- | --- |
| A1 | GET `/auth/me` | sesi | `{ user, permissions[] }` | D1 |
| A2 | GET `/stats/overview` | sesi | `Overview` (`stats.contract.ts`) | D2 |
| A3 | GET `/products?ecommerce=&channel=&perPage=100` | publik | daftar `ProductListItem` dengan `meta` | D3, D4, D5 |
| A4 | GET `/products/:id`; POST `/products`; PATCH `/products/:id`; DELETE `/products/:id` | baca publik; tulis `requireRole("owner")`, CSRF | `ProductDetail`; 422 `VALIDATION_ERROR` dengan kode medan | D7, U14 |
| A5 | GET `/categories`; POST, PATCH, DELETE `/categories/:id` | baca publik; tulis owner, CSRF; slug dibuang saat PATCH | daftar kategori; hapus menyetel `product.category_id` ke null | D6, U13 |
| A6 | PATCH `/products/:id/sold-out` | owner dan staff, CSRF | `{ id, isSoldOut }` | U9, U10 |
| A7 | PATCH `/products/:id/channels` | owner dan staff, CSRF | kanal produk | U10, U11 |
| A8 | POST `/media`; DELETE `/media?url=` | unggah owner dan staff; hapus owner; CSRF sebelum multer; 4 MB | `{ url }` | U6 |
| A9 | GET, POST `/users`; PATCH, DELETE `/users/:id` | owner; R-084 di service | daftar akun; 409 atau 422 dengan kode R-084 | D8, U16 |
| A10 | GET `/contact/messages?page=&perPage=20&status=&q=`; PATCH `/contact/messages/:id`; DELETE `/contact/messages/:id` | baca dan status sesi; hapus owner | daftar dengan `meta.total` | D9, U18 |
| A11 | GET `/content`; PATCH `/content/:key` | baca sesi; tulis owner; menerima sebagian medan (`fields[]`), medan di luar seksi ditolak | seksi dan medan | D10, U21 |
| A12 | GET, PATCH `/settings/seo`; GET, PATCH `/settings/contact`; GET, POST `/settings/social`; PATCH, DELETE `/settings/social/:id` | owner untuk tulis | setelan; 422 dengan kode medan (`SETTINGS_ERROR`) | D11, U22, U23, U24 |
| A13 | GET `/outlets`; POST, PATCH, DELETE `/outlets/:id` | baca publik; tulis owner | outlet dua bahasa | D12, U25 |
| A14 | GET `/timeline`; POST, PATCH, DELETE `/timeline/:id` | tulis owner | tonggak | D13, U27 |
| A15 | GET, PATCH `/users/me` | sesi; ganti kata sandi wajib kata sandi saat ini, batas laju | profil | D14, U28 |
| A16 | POST `/media` (sama dengan A8, dipakai form) | owner | `{ url }` | D16 |

**Permukaan sensitif keamanan.**

- **Otorisasi**: panel hanya menyembunyikan; pagar di `requireRole` (T1). K26 mengunci perilaku server untuk staff dengan uji Supertest. Tidak ada rute yang dilonggarkan.
- **Unggahan** (A8): penundaan hapus (T22) tidak mengubah endpoint; berkas yatim hanya muncul bila tab ditutup paksa sesudah unggah, dicatat sebagai keterbatasan yang diketahui.
- **Data pribadi**: pesan kontak dan surel akun; tidak ada tampilan baru di luar peran yang sudah membacanya. Pesan galat server tidak lagi tampil mentah (K6), jadi rincian internal tidak bocor ke layar.
- **Alat uji** (`capture-panel.mjs`): berkas sesi memuat cookie, disimpan di scratchpad dan dihapus sesudahnya; alat memblokir setiap tulis ke `/api` yang tidak ditiru (T6), karena API lokal menulis ke basis data produksi.

`security-audit` mode panduan dijalankan atas diff izin dan unggahan di T26.

## UI

### Pohon UI

| U | Induk | Jenis | Komponen | Data | State |
| --- | --- | --- | --- | --- | --- |
| U1 | - | container | `AdminShell` (props: actions, permission, page) ditambah `inert` dan perangkap fokus laci ponsel; tombol Keluar tanpa `style` sebaris | D1 | loading: kerangka sidebar dan kepala; kosong: tidak berlaku; error: K4; tanpa akses: `NoAccessState` di badan, aksi kepala tidak dirender |
| U2 | U1 | container | baru: ListBoard (props: toolbar, filters, groups, renderRow, state, footer) diekstrak dari `MenuBoard`: cari, saringan bersegmen berjumlah, kepala kelompok lengket, baris desktop bergrid dan baris ponsel dua tingkat, kaki ringkasan; CSS di `shared/components/list-board.css` | tanpa data | loading: kerangka baris; kosong: `EmptyState`; kosong hasil filter: varian cari dengan "Hapus saringan"; error: `ErrorState` dengan Coba lagi; tanpa akses: dari U1 |
| U3 | U2 | komponen | `EmptyState`, `ErrorState`, `NoAccessState` yang ada (`States.tsx`), ditambah varian cari `EmptyState` (props: query, onClear) | tanpa data | - |
| U4 | U1 | komponen | `LocaleTabs` yang ada (props tambahan: errorCounts, activateOnError) | D15 | - |
| U5 | U1 | komponen | baru: SaveBar (props: dirty, saving, onSave, onReset, label) lengket di bawah badan, tombol Simpan `data-check="primary-action"` aktif hanya bila `dirty`; CSS `shared/components/save-bar.css` | tanpa data | - |
| U6 | U1 | komponen | `MediaUploadField` yang ada, hapus ditunda lewat baru: useMediaCleanup (props: track, commit, discard) | D16 | loading: unggah berjalan, tombol simpan form nonaktif; error: galat unggah di medan |
| U7 | U1 | halaman | `DashboardHome` yang ada, baris asal pengunjung disusun ulang (T5) | D2 | loading: kerangka per kartu; kosong: "Belum ada kunjungan tercatat"; error: satu `ErrorState`; tanpa akses: tidak berlaku, kedua peran |
| U8 | U7 | container | Kolom kanan baris asal pengunjung: `SectionStack` berisi Kesiapan isi (setinggi isi) dan baru: CatalogBlock (props: figures) bergaya `divider-stat` ( tayang dari total, produk roastery, kategori, outlet) menggantikan kalimat katalog | D2 | loading: kerangka; kosong: angka 0 tertulis; error: dari U7 |
| U9 | U1 | halaman | `MenuBoard` yang ada dipindah ke U2; lebar kolom desktop diatur ulang (catatan gate 1) | D1, D3, D6 | loading, kosong, kosong hasil filter, error dari U2; tanpa akses: `menu-products.view` |
| U10 | U1 | halaman | baru: KelilingBoard (props: onEdit, onImport) di atas U2: kelompok Coffee dan Non-Coffee, sakelar habis, Keluarkan (`ConfirmDialog`), Ubah hanya owner | D1, D4, D6 | loading, kosong ("Belum ada item di menu keliling" dengan aksi Impor), kosong hasil filter, error dari U2; tanpa akses: `keliling-menu.manage` |
| U11 | U10 | komponen | `ImportFromMenuDialog` yang ada (daftar centang item menu utama yang belum di keliling), ditambah tautan "Buat item baru" untuk owner yang membuka `ProductFormDrawer` dengan kanal keliling | D3 | loading: kerangka daftar; kosong: "Semua item menu utama sudah ada di keliling"; error: `ErrorState` di dialog |
| U12 | U1 | halaman | baru: RoasteryBoard (props: onEdit) di atas U2: gambar 48 px, nama, SKU, harga, status toko; Ubah dan Hapus owner; `ProductFormDrawer` varian ecommerce yang ada | D1, D5 | loading, kosong, kosong hasil filter, error dari U2; tanpa akses: `roastery-products.view` |
| U13 | U1 | halaman | baru: CategoryBoard (props: onEdit, onDelete) di atas U2: urut `sortOrder`, nama dua bahasa, jumlah item (dari D3 dan D5), "Belum ada item" untuk kategori kosong; hapus lewat `ConfirmDialog` yang menyebut jumlah item | D1, D3, D5, D6 | loading, kosong, error dari U2; kosong hasil filter: varian cari; tanpa akses: `categories.view` |
| U14 | U13 | komponen | baru: `CategoryFormDrawer` (props: open, category, onClose) `FormDrawer` dengan `LocaleTabs`, nama id dan en, urutan di blok bersama; TANPA slug | D6 | loading: tombol simpan "Menyimpan"; error: K5, K6 |
| U15 | U1 | halaman | baru: UserBoard (props: me, onEdit) di atas U2: inisial, nama, surel, peran, status; aksi baris dari `userActions` dengan alasan tertulis | D1, D8 | loading, kosong (tidak mungkin, selalu ada diri sendiri), error dari U2; tanpa akses: `users.manage` |
| U16 | U15 | komponen | `FormDialog` akun yang ada dipindah ke baru: UserFormDialog (props: open, user, onClose); medan nama, surel hanya saat buat, peran, kata sandi awal atau setel ulang) | D8 | loading: simpan; error: K5, K6 dan kode R-084 |
| U17 | U1 | halaman | baru: MessageBoard (props: onOpen) di atas U2 dengan paginasi 20 di kaki: titik dan tebal untuk baru, saringan status berjumlah, cari ber-debounce | D1, D9 | loading, kosong ("Belum ada pesan"), kosong hasil filter, error dari U2; tanpa akses: `contact-messages.view` |
| U18 | U17 | komponen | baru: MessageDrawer (props: message, onClose) di `DetailDrawer` bawah 85 %: pengirim, waktu, isi, status bersegmen, "Balas lewat email" (`mailto:`) sebagai aksi utama laci, Hapus owner | D9 | loading: isi dari baris daftar, tanpa kueri kedua; error: galat ubah status lewat toast K6 |
| U19 | U1 | halaman | baru: ContentEditor (props: sections) dua kolom di desktop: U20 kiri, U21 kanan; ponsel: U20 menjadi pemilih di atas U21 | D10, D15 | loading: kerangka; kosong: "Belum ada seksi isi"; error: `ErrorState`; tanpa akses: `site-content.manage` |
| U20 | U19 | container | baru: SectionPicker (props: sections, activeKey, dirtyKeys, onPick) daftar seksi berkelompok per halaman situs dan kelompok arsip berlencana, jumlah medan per seksi, titik bila ada perubahan belum disimpan | D10, D15 | loading: kerangka; kosong: dari U19; error: dari U19 |
| U21 | U19 | container | baru: SectionEditor (props: section, onDirtyChange) form dua bahasa: U4, medan berlabel manusiawi dengan kunci kecil, `image` lewat U6, U5 | D10, D15, D16 | loading: simpan; kosong: "Seksi ini belum punya medan"; error: K5, K6 |
| U22 | U1 | halaman | baru: SeoForm (props: seo) halaman: kartu Indonesia dan English lewat U4, kartu situs (URL, organisasi, warna tema), tiga U6, peringatan izin indeks, U5 | D1, D11 | loading: kerangka kartu; kosong: medan kosong; error: `ErrorState` muat, K5, K6 simpan; tanpa akses: `seo.manage` |
| U23 | U1 | halaman | baru: ContactSettings (props: contact) halaman: kartu kontak (telepon, WhatsApp, surel, alamat, maps query) dengan U5, lalu U24 | D1, D11 | loading, error seperti U22; kosong: medan kosong; tanpa akses: `site-contact.manage` |
| U24 | U23 | container | baru: SocialLinks (props: links) daftar sosial media dengan ikon `components/ui/social-icons.tsx` dan nama, kelompok "Toko daring" untuk Shopee dan Tokopedia dengan ikon marketplace; tambah dan ubah lewat `FormDialog`, hapus lewat `ConfirmDialog` | D11 | loading: kerangka baris; kosong: "Belum ada tautan sosial" dengan aksi Tambah; error: `ErrorState` |
| U25 | U1 | halaman | baru: OutletForm (props: outlets, readOnly) halaman: blok dua bahasa (label, jam) lewat U4, blok bersama (nama, slug manual, alamat, maps query, lat, lng, sakelar perkiraan), catatan R-083, U5; staff: `fieldset disabled` tanpa U5; outlet lain sebagai daftar di bawah | D1, D12 | loading: kerangka; kosong: "Belum ada outlet" dengan Tambah owner; error: `ErrorState`; tanpa akses: `outlets.view` |
| U26 | U1 | halaman | baru: TimelineBoard (props: onEdit) di atas U2: urut tahun, tahun tunggal atau rentang, judul id dan en | D1, D13 | loading, kosong ("Belum ada tonggak" dengan Tambah), error dari U2; tanpa akses: `timeline.manage` |
| U27 | U26 | komponen | baru: TimelineFormDialog (props: open, entry, onClose) di `FormDialog`: U4 untuk judul dan isi, blok bersama tahun dan tahun akhir dengan teks bantuan T5 | D13 | loading: simpan; error: K5, K6 |
| U28 | U1 | halaman | baru: ProfileForm (props: user) halaman: kartu nama, kartu kata sandi (baru, konfirmasi, saat ini muncul hanya bila kata sandi baru diisi), U5 | D1, D14 | loading: kerangka; kosong: tidak berlaku; error: `ErrorState` muat, K22; tanpa akses: `profile.update` |

## Keputusan kelas C

| Keputusan | Pilihan | Alasan |
| --- | --- | --- |
| Jenis pagination | Daftar kecil (menu 36, keliling 10, roastery 4, kategori 6, akun, tonggak, sosial) dimuat utuh lalu disaring di klien; Pesan berhalaman 20 di server | `panel.md` 2.4; pesan satu-satunya entitas yang tumbuh |
| Pola form | Kategori, produk: `FormDrawer` kanan. Akun, tonggak, sosial: `FormDialog`. Konfirmasi hapus dan keluarkan: `ConfirmDialog`. Isi situs, SEO, Kontak, Outlet, Profil: form halaman dengan `SaveBar` lengket | `panel.md` 4.2 dan 4.3; aturan overlay `CLAUDE.md` |
| Bentuk tampilan: Menu utama, Menu keliling | Daftar berkelompok dengan sakelar di baris (`ListBoard`) | Kelompok sama dengan situs (R-079, R-080); tindakan harian staff adalah sakelar |
| Bentuk tampilan: Produk roastery | Daftar bergambar 48 px | Barang kemasan dikenali dari kemasannya; empat item, kisi kartu berlebihan |
| Bentuk tampilan: Kategori | Daftar urut dengan jumlah item | Urutan adalah data yang dikelola; jumlah menjawab "kategori ini dipakai?" sebelum hapus |
| Bentuk tampilan: Pengguna | Daftar dengan identitas (inisial) | Orang ditampilkan dengan identitasnya (checklist daftar) |
| Bentuk tampilan: Pesan | Daftar dua tingkat, detail di laci bawah | `panel.md` 4.4; aturan `DetailDrawer` bawah 85 % |
| Bentuk tampilan: Timeline | Daftar urut tahun | Sama dengan urutan situs (Q-078) |
| Bentuk tampilan: Isi situs | Pemilih seksi berkelompok dan editor, dua kolom | Sembilan seksi aktif dan arsip, lebih dari 250 medan; editor satu seksi sekaligus |
| Komponen daftar bersama | Ekstrak `ListBoard` dari `MenuBoard`, lalu `MenuBoard` memakainya | Halaman acuan yang lulus gate menjadi satu sumber; `DataTable` dan `CatalogTable` dihapus bila nol pemakai (T27) |
| CSS komponen baru | Berkas CSS per komponen bersama (`list-board.css`, `save-bar.css`) diimpor oleh komponennya; `admin.css` tetap untuk token dan kerangka | Panel bisa dikerjakan per gelombang tanpa satu berkas bersama; App Router memuat CSS hanya di rute yang mengimpornya, jadi situs publik tetap nol byte (K28) |
| Pemetaan galat | Satu modul `shared/lib/form-errors.ts`: kode medan ke kamus modul yang ada (`PRODUCT_ERROR`, `SETTINGS_ERROR`, `TIMELINE_ERROR`, `USER_ERROR`, kategori dan outlet baru), kode respons ke kalimat toast, medan ke locale untuk jumlah per tab | T10; satu pola di 13 halaman |
| Label medan isi situs | Label dari kamus segmen kunci (`hero` "Pembuka", `lede` "Paragraf pembuka", `cta` "Tombol", ...) dengan penimpa per kunci penuh bila perlu; kunci mentah kecil di bawahnya | Tanpa kolom baru dan tanpa migrasi; medan baru di basis data tetap berlabel lewat segmennya, kunci mentah sebagai cadangan |
| Simpan isi situs | Kirim hanya medan yang berubah | A11 menerima sebagian medan; jejak audit menyebut jumlah yang sebenarnya diubah |
| Peringatan belum disimpan | `ConfirmDialog` untuk pindah seksi dan tutup overlay; `beforeunload` untuk tutup tab; tanpa pencegat navigasi Next | App Router tidak punya pencegat navigasi resmi; tautan sidebar memakai pemeriksaan `dirty` yang sama lewat konteks form halaman |
| Kelompok keliling | Konstanta slug `non-coffee` diekspor dari `modules/menu/lib/menu.ts` dan dipakai panel | Satu sumber dengan situs; mengganti nama kategori tidak memindah kelompok (R-081) |
| Jumlah pesan per status | Empat kueri `perPage=1` membaca `meta.total` | Tanpa endpoint baru; pesan sedikit, empat kueri kecil dicache TanStack |
| Uji tampilan staff dan keadaan | `capture-panel.mjs --role staff --mock <skenario>` dengan `page.route`; semua tulis yang tidak ditiru diblokir | Nol akun staff; API lokal menulis ke produksi; arahan Ferdi (Q-083 untuk akun sungguhan) |
| Medan slug outlet | Tetap manual | `CLAUDE.md`; satu baris HQ |

## Gap analysis

### Hasil checklist

<details>
<summary>Checklist (62 item)</summary>

| Checklist | Item | Jawaban | Tingkat |
| --- | --- | --- | --- |
| Komposisi halaman | Rute menamai sumber daya, tanpa role | Rute panel yang ada (`/menu`, `/category`, ...) sama untuk owner dan staff; tidak ada rute di bawah `/dashboard/` | 1 |
| Komposisi halaman | Group horizontal memakai `SectionRow` | Panel memakai `adm-row` yang setara (anggota sama tinggi) dari blok sistem panel; dipakai di Ringkasan situs, form halaman satu kolom | 1 |
| Komposisi halaman | Panel data yang bisa bertambah memakai `DataPanel` | `ListBoard` (U2) adalah padanannya: tinggi isi layar, gulir di dalam, keadaan bawaan | 1 |
| Komposisi halaman | Media di samping medan memakai `MediaFieldGroup` | Gambar produk dan SEO berasio bebas: dropzone selebar penuh di atas medan (pola yang ada) | 1 |
| Komposisi halaman | Select orang memakai `entity="user"` | Tidak relevan: tidak ada pemilih orang | - |
| Komposisi halaman | Input satu baris berikon | Medan cari berikon; medan form panel tanpa ikon depan, label di atas, sama dengan halaman acuan yang lulus gate | 1 |
| Komposisi halaman | Container dari tabel ui-behavior | Drawer kanan, dialog, laci bawah pesan (penyimpangan `panel.md` 7), form halaman | 1 |
| Komposisi halaman | Tanpa angka z-index manual | Overlay dan laci memakai token `--z-*` yang ada; peta tetap SVG | 1 |
| Komposisi halaman | Dashboard punya peta per role | Sudah di `panel.md` 3 (dua peran melihat blok yang sama); tidak berubah selain T5 | 1 |
| Halaman daftar | Search | Menu, keliling, roastery, kategori: nama dan SKU di klien; pesan: nama, surel, isi di server (`q`), debounce 300 ms yang ada | 1 |
| Halaman daftar | Filter dan index | Saringan klien di daftar kecil; pesan `status` di server, sudah berindeks bersama `created_at` (tidak diubah) | 1 |
| Halaman daftar | Sort | Menu: urutan kategori lalu produk; kategori: `sortOrder`; tonggak: tahun; pesan: terbaru; akun: nama | 1 |
| Halaman daftar | Kelas volume | Semua daftar kecil kecuali pesan (tumbuh pelan, 3 hari ini) | 1 |
| Halaman daftar | Bentuk tampilan | Tercatat per daftar di Keputusan kelas C | 1 |
| Halaman daftar | Pagination | Utuh untuk daftar kecil, 20 per halaman untuk pesan | 1 |
| Halaman daftar | Allowlist filter dan sort | Pesan memakai `status` dan `q` yang sudah divalidasi API; daftar lain di klien | 1 |
| Halaman daftar | State | Loading kerangka, kosong dengan aksi sesuai izin, hasil saringan kosong dengan reset, galat dengan Coba lagi, tanpa akses (U2, U3) | 1 |
| Halaman daftar | Tombol buat dari izin | `can("<entitas>.manage")`, tidak dirender bila tidak boleh (K24) | 1 |
| Halaman daftar | Aksi baris | Paling banyak tiga tombol ikon berlabel, tanpa menu "⋯" (`panel.md` 2.4); kolom aksi kanan | 1 |
| Halaman daftar | Konfirmasi hapus | `ConfirmDialog` menyebut nama item, gaya destruktif, fokus di Batal; keliling "Keluarkan" menyebut bahwa produk tetap ada | 1 |
| Halaman daftar | Klik baris membuka detail | Owner: form ubah; staff: baris tidak bisa diklik; pesan: laci untuk kedua peran | 1 |
| Halaman daftar | Tampilan ponsel | Baris dua tingkat tanpa gulir samping (`panel.md` 4.1), bukan tabel bergulir: penyimpangan dari checklist, sudah lulus di halaman acuan | 1 |
| Halaman daftar | Aksi menjaga halaman, saringan, cari | State daftar di komponen; mutasi meng-invalidate kueri, tidak memasang ulang | 1 |
| Halaman daftar | State daftar di komponen, bukan URL | Ya | 1 |
| Halaman daftar | Tanggal dan uang lewat helper | `shortDateTime` dan `priceText` yang ada; rupiah "Rp 12.000", harga kosong "Belum ada harga" | 1 |
| Halaman daftar | Kueri tanpa N+1 | Satu permintaan per daftar; jumlah item kategori dihitung dari D3 dan D5 yang sudah dimuat | 1 |
| Halaman daftar | Baris yang tidak boleh diubah | Pesan: isi tidak bisa diubah, hanya status; jejak audit tidak ditampilkan di panel selain Ringkasan | 1 |
| Detail berelasi | Seluruh item | Tidak relevan: satu-satunya tampilan detail adalah laci Pesan, `contact_message` tanpa relasi di erDiagram; form ubah bukan detail berelasi | - |
| Form | Medan, jenis, komponen input | Sesuai form yang ada per halaman; harga lewat medan angka yang ada; telepon dan WhatsApp teks dengan contoh | 1 |
| Form | Container | Tercatat di Keputusan kelas C (pola form) | 1 |
| Form | Pasangan tata letak medan | 50/50 hanya di drawer dan halaman desktop; satu kolom di ponsel (`panel.md` 4.2) | 1 |
| Form | Validasi server | Sudah ada (zod per modul); tidak berubah | 1 |
| Form | Galat aturan bisnis 422 dengan kode | Ke medannya lewat `form-errors.ts`; kode R-084 di Pengguna jadi kalimat (K5, K13) | 1 |
| Form | Unggahan | Async per berkas yang ada, simpan nonaktif saat unggah, hapus ditunda (T22) | 1 |
| Form | Peringatan belum disimpan | K17 | 1 |
| Form | Cegah kirim ganda | Tombol simpan nonaktif "Menyimpan", lebar tetap | 1 |
| Form | Gulir dan fokus ke galat pertama | Ya, termasuk mengaktifkan tab bahasanya (K5) | 1 |
| Form | Sesudah sukses | Toast, overlay menutup atau bilah simpan kembali bersih, kueri di-invalidate | 1 |
| Form | Otorisasi kirim di server | `requireRole` yang ada; K26 | 1 |
| Form | Baris massal | Impor keliling memanggil A7 per item yang dicentang; gagal per item dilaporkan sebagai jumlah gagal di toast, yang berhasil tetap | 1 |
| Permintaan fitur | Izin atau persetujuan | Tidak relevan: tanpa izin peramban, tanpa data pribadi baru | - |
| Permintaan fitur | Cadangan saat gagal | `ErrorState` per blok, sakelar kembali, isian utuh | 1 |
| Permintaan fitur | Indikator | Titik pesan baru, lencana arsip, titik seksi belum disimpan, jumlah galat per tab | 1 |
| Permintaan fitur | State kosong dan error | Per container di Pohon UI | 1 |
| Permintaan fitur | Dampak kueri dan volume | Empat kueri jumlah pesan tambahan; kueri lain sama dengan hari ini | 1 |
| Permintaan fitur | Dampak ke aturan, role, data | Tanpa perubahan izin dan data. Uji staff dengan akun sungguhan berarti menulis akun ke produksi (Q-083) | 3 |
| Permintaan fitur | Biaya | Tanpa layanan baru | 1 |
| Layar ponsel | Titik masuk | Sidebar laci, tautan Ringkasan situs, tautan langsung | 1 |
| Layar ponsel | Kebijakan kembali | Riwayat peramban; overlay tidak menambah entri | 1 |
| Layar ponsel | Overlay tertutup lebih dulu | Escape menutup overlay teratas, lalu laci | 1 |
| Layar ponsel | Alur selesai membersihkan tumpukan | Keluar memuat dokumen penuh (yang ada) | 1 |
| Layar ponsel | Input belum disimpan | K17 | 1 |
| Layar ponsel | State saat kembali | Saringan dan cari hilang saat pindah halaman, sengaja (daftar kecil) | 1 |
| Layar ponsel | State yang sengaja tidak disimpan | Draf form dan saringan | 1 |
| Layar ponsel | Suntingan di tumpukan lebih dalam | Mutasi meng-invalidate daftar di bawah overlay tanpa memasang ulang | 1 |
| Layar ponsel | Offline, lambat, gagal | K3, K6 | 1 |
| Layar ponsel | Izin perangkat | Tidak relevan | - |
| Layar ponsel | Parameter deep link | Tidak relevan: rute panel tanpa parameter | - |
| Layar ponsel | Tata letak, area aman, papan ketik | 360 dan 390 tanpa gulir samping; bilah simpan di atas area aman bawah (`env(safe-area-inset-bottom)`); input 16 px | 1 |
| Layar ponsel | Kontrak navigasi | Tidak relevan: tanpa alur tiga tingkat | - |
| Catatan keuangan | Seluruh item | Tidak relevan: panel situs tidak mencatat uang atau stok | - |
| Uang | Seluruh item | Tidak relevan: harga katalog bukan saldo | - |

</details>

### Rencana

- Gelombang a, shell dan keadaan: laci ponsel `inert` dan perangkap fokus (T1); kamus galat dan pemetaan seragam (T2); komponen bersama `ListBoard`, `SaveBar`, `LocaleTabs` bertanda galat, varian cari `EmptyState` (T3); dua catatan gate: lebar kolom Menu utama (T4) dan kartu Kesiapan isi (T5); alat uji dengan peran staff, respons tiruan, dan blokir tulis (T6).
- Gelombang b, halaman daftar: Menu keliling (T8), Produk roastery (T9), Kategori tanpa slug (T10), Pengguna dengan alasan R-084 (T11, T12), Pesan (T13), dengan fungsi murni teruji (T7, T12); pemeriksaan gelombang (T14).
- Gelombang c, form dua bahasa: label dan kelompok isi situs (T15), editor Isi situs (T16), SEO (T17), Kontak dan sosial (T18), Outlet (T19), Timeline dengan teks satu tahun (T20); pemeriksaan (T21).
- Gelombang d: hapus media ditunda sampai simpan (T22), Profil (T23).
- Gelombang e: audit izin staff di 13 halaman dengan respons tiruan (T24), uji Supertest izin produk (T25).
- Usulan yang disetujui: Kesiapan isi menghitung isi situs dan tonggak (T28), pratinjau peta Outlet (T29), tautan Lihat di situs (T30).
- Penutup: pemeriksaan penuh, satu kali visual-reviewer, `security-audit` mode panduan, gate visual (T26); dokumen dan hapus komponen tak terpakai (T27).

### Usulan tambahan (centang yang disetujui)

- [x] (Disetujui Ferdi 2026-12-07, T28.) **Kesiapan isi menghitung isi situs dan tonggak.** Dua baris tambahan di kartu: "Isi situs: N dari M medan punya versi English" dan "Timeline: N dari M". Butuh: dua kueri hitung baca di `apps/api/src/modules/stats/stats.repository.ts` (`page_content_translation`, `timeline_translation`), satu uji, tanpa migrasi. Alasan: terjemahan isi situs adalah pekerjaan owner yang paling sering tertinggal, dan kartu itu hari ini hanya mengukur katalog. T5 tetap membereskan ruang kosong tanpa usulan ini.
- [x] (Disetujui Ferdi 2026-12-07, T29.) **Pratinjau peta di form Outlet.** `OutletMap` situs dipakai ulang di panel lewat `LazyMap`, titik dari lat dan lng yang sedang diketik. Butuh: impor dari `modules/contact/components/`, ubin OpenStreetMap dimuat di panel (sudah terdaftar di `docs/external-services.md`), z-index dikurung seperti di Kontak. Alasan: owner bisa melihat koordinat salah sebelum mematikan tanda perkiraan.
- [x] (Disetujui Ferdi 2026-12-07, T30.) **Tautan "Lihat di situs" per seksi isi.** Satu tautan di kepala editor ke halaman situs seksi itu (`pathFor`), tab baru. Butuh: peta seksi ke rute di `content-groups.ts`. Alasan: owner memeriksa hasil suntingan tanpa mencari halamannya; ISR 300 detik ditulis di samping tautan.

### Butuh konfirmasi

Ditulis juga di `docs/questions-for-client.md`.

- **Q-083, Ferdi. Cara menguji tampilan dan tindakan staff.** **Dijawab 2026-12-07: respons tiruan.** Basis data tidak punya akun staff, dan API lokal menulis ke produksi. Usulan: respons tiruan lewat `capture-panel.mjs --role staff` (sesi owner, `/auth/me` ditiru berperan staff dengan izin yang dibaca dari `permissions.ts`; tulis ditiru), ditambah uji Supertest untuk pagar server (K26). Pilihan lain: owner membuat satu akun staff di `/pengguna` untuk uji tangan sebelum rilis, lalu menonaktifkannya; tidak memblokir build.

### Konflik yang dilaporkan

- **`CLAUDE.md` mendaftar `DataTable` dan `StatCard` sebagai komponen bersama panel.** Sesudah gelombang b keduanya mungkin nol pemakai; aturan proyek meminta komponen tak terpakai dihapus. T27 menghapus yang nol pemakai dan memperbarui `CLAUDE.md`.
- **`CLAUDE.md`: "admin.css ... HANYA diimpor (admin)/layout.tsx".** CSS per komponen panel diimpor komponennya sendiri, bukan layout. Tujuan aturan (nol byte panel di situs publik) tetap dan dibuktikan K28; T27 memperbarui kalimatnya.
- **Checklist daftar: tampilan ponsel admin berupa tabel bergulir samping.** Panel memakai baris dua tingkat (`panel.md` 4.1), sudah lulus gate di Menu utama.
- **`panel.md` bagian 5, Menu keliling: "O: buat".** API `POST /products` hanya owner, jadi "Buat item baru" disembunyikan untuk staff (K10). PRD F-17 tidak memberi staff hak membuat produk, jadi tidak ada konflik dengan PRD.

## Rencana tugas

| T | Tugas | Bergantung pada | File | Pelaksana | Bukti |
| --- | --- | --- | --- | --- | --- |
| T1 | U1: laci ponsel `inert` saat tertutup di bawah 1024 px (lebar dibaca `matchMedia` lewat `useSyncExternalStore`, bukan effect), fokus ke tautan pertama saat dibuka, Tab berputar di dalam laci, scrim dan tautan menutup lalu fokus kembali ke tombol menu; tombol Keluar memakai kelas, bukan `style` | - | `apps/web/modules/admin/components/AdminShell.tsx`, `apps/web/app/admin.css` | utama | V1, V2 |
| T2 | D15 kamus galat: `form-errors.ts` dengan `fieldErrors(error, messages)` (kode medan ke kalimat lewat peta modul), `errorSentence(error)` (FORBIDDEN, NOT_FOUND, CONFLICT, RATE_LIMITED, NOT_CONFIGURED, STORAGE_ERROR, CSRF_INVALID, kode tak dikenal, `TypeError` jaringan), `localeOfField(field)` (akhiran `Id`/`En` atau `.id`/`.en`) dan `countByLocale`; uji unit tiap kode dan medan | - | `apps/web/shared/lib/form-errors.ts`, `apps/web/shared/lib/form-errors.test.ts` | builder | V3 |
| T3 | U2, U3, U4, U5: ekstrak `ListBoard` dari `MenuBoard` (toolbar, saringan bersegmen, kelompok lengket, baris desktop dan ponsel, kerangka, keadaan), aturan CSS daftar dipindah dari `admin.css` ke `list-board.css`; `SaveBar` baru dengan `save-bar.css`; `LocaleTabs` props `errorCounts` dan `activateOnError`; varian cari `EmptyState` | T1 | `apps/web/shared/components/ListBoard.tsx`, `apps/web/shared/components/list-board.css`, `apps/web/shared/components/SaveBar.tsx`, `apps/web/shared/components/save-bar.css`, `apps/web/shared/components/LocaleTabs.tsx`, `apps/web/shared/components/States.tsx`, `apps/web/app/admin.css` | utama | V4 |
| T4 | U9: `MenuBoard` memakai `ListBoard`; lebar kolom desktop diatur ulang (catatan gate 1); tangkapan sebelum dan sesudah sama selain lebar kolom | T3 | `apps/web/modules/product/components/MenuBoard.tsx`, `apps/web/shared/components/list-board.css` | utama | V5 |
| T5 | U7, U8: kolom kanan baris asal pengunjung menjadi tumpukan Kesiapan isi dan blok Katalog (catatan gate 2); fungsi `catalogFigures` di `overview.ts` dengan uji; kalimat katalog lama dihapus supaya angka tetap muncul sekali | T3 | `apps/web/modules/admin/dashboard/DashboardHome.tsx`, `apps/web/modules/admin/dashboard/overview.ts`, `apps/web/modules/admin/dashboard/overview.test.ts`, `apps/web/app/admin.css` | utama | V6 |
| T6 | Alat uji untuk memeriksa U1 dan D1 tanpa menulis (A1 ditiru, A6 ditiru): `capture-panel.mjs` menerima `--role staff` (meniru `GET /api/auth/me` dengan peran staff dan izin yang diurai dari `STAFF_PERMISSIONS` di `apps/api/src/shared/constants/permissions.ts`), `--mock error` (semua GET `/api/*` selain `auth/me` dijawab 500), `--mock empty` (daftar dijawab kosong), `--mock soldout-ok` dan `--mock soldout-reject` (PATCH sold-out dijawab 200 atau 403), `--only` untuk 13 rute; SETIAP permintaan `/api` selain GET yang tidak ditiru diblokir (`route.abort`) dan dicatat di laporan sebagai "tulis diblokir"; laporan JSON per rute (lebar, `scrollWidth`, galat konsol, tulis diblokir) | - | `tools/web/capture-panel.mjs` | builder | V7 |
| T7 | Fungsi murni untuk U10, U12, U13: `groupKeliling(items, categories)` memakai `NON_COFFEE_SLUG` yang diekspor dari `modules/menu/lib/menu.ts`, `categoryCounts(products)`, `storeStatus(links)` (hanya `https:`, nama toko), dengan uji unit memakai data hari ini (6 kopi, 4 non-kopi) dan kasus kosong | T3 | `apps/web/modules/product/lib/list-boards.ts`, `apps/web/modules/product/lib/list-boards.test.ts`, `apps/web/modules/menu/lib/menu.ts` | builder | V8 |
| T8 | U10, U11: `KelilingBoard` di atas `ListBoard`; halaman dengan aksi utama Impor; `ImportFromMenuDialog` dengan tautan Buat item baru hanya owner; Keluarkan lewat A7; sakelar habis lewat A6; pemetaan galat T2 | T2, T7 | `apps/web/modules/product/components/KelilingBoard.tsx`, `apps/web/modules/product/components/ImportFromMenuDialog.tsx`, `apps/web/app/(admin)/keliling/page.tsx` | utama | V9, V10 |
| T9 | U12: `RoasteryBoard` di atas `ListBoard`, halaman `/ecommerce`; `ProductFormDrawer` varian ecommerce yang ada dengan pemetaan galat T2 | T2, T7 | `apps/web/modules/product/components/RoasteryBoard.tsx`, `apps/web/app/(admin)/ecommerce/page.tsx` | utama | V9, V11 |
| T10 | U13, U14: `CategoryBoard` dan `CategoryFormDrawer` tanpa slug; kode galat kategori ditambah ke kamus T2 bila belum ada; halaman `/category` | T2, T7 | `apps/web/modules/category/components/CategoryBoard.tsx`, `apps/web/modules/category/components/CategoryFormDrawer.tsx`, `apps/web/app/(admin)/category/page.tsx` | utama | V9, V12 |
| T11 | U15, U16: `UserBoard` dan `UserFormDialog`, alasan R-084 tertulis di baris dari T12; halaman `/pengguna` | T2, T12 | `apps/web/modules/user/components/UserBoard.tsx`, `apps/web/modules/user/components/UserFormDialog.tsx`, `apps/web/app/(admin)/pengguna/page.tsx` | utama | V9, V13 |
| T12 | Fungsi murni untuk U15: `userActions(target, me, activeOwners)` mengembalikan per aksi (ubah peran, nonaktifkan, hapus, setel ulang kata sandi) `{ allowed, reason }` menurut R-084; uji: diri sendiri, owner aktif terakhir, owner lain, staff | - | `apps/web/modules/user/lib/user-actions.ts`, `apps/web/modules/user/lib/user-actions.test.ts` | builder | V13 |
| T13 | U17, U18: `MessageBoard` berhalaman 20 dengan jumlah per status (empat kueri `perPage=1`), `MessageDrawer` di `DetailDrawer` bawah; kueri dipindah dari halaman ke hook modul; halaman `/pesan` | T2, T3 | `apps/web/modules/message/components/MessageBoard.tsx`, `apps/web/modules/message/components/MessageDrawer.tsx`, `apps/web/modules/message/hooks/useMessages.ts`, `apps/web/app/(admin)/pesan/page.tsx` | utama | V9, V14 |
| T14 | Pemeriksaan gelombang b: typecheck, lint, vitest; `check-layout` 1440 dan 390 untuk lima halaman; `capture-panel` owner, `--role staff`, `--mock empty`, `--mock error`; hasil dicatat di spec | T8, T9, T10, T11, T13 | `docs/features/10-panel.md` | utama | V9 |
| T15 | D15 isi situs: `CONTENT_PAGE_OF` (home Beranda, products Produk, menus Menu, company Tentang, contacts Kontak; hero, chain, roastery, origin, menu, keliling, about, contact, outlet ke Arsip), `fieldLabel(key)` dari kamus segmen dengan penimpa per kunci (semua kunci di sembilan seksi aktif berlabel, tidak ada yang jatuh ke kunci mentah), `changedFields(section, draft)`; uji unit, termasuk satu uji yang membaca daftar kunci migrasi | T3 | `apps/web/modules/content/lib/content-groups.ts`, `apps/web/modules/content/lib/content-groups.test.ts` | utama | V15 |
| T16 | U19, U20, U21: `ContentEditor`, `SectionPicker`, `SectionEditor` dengan `SaveBar`, simpan medan yang berubah saja, peringatan belum disimpan saat pindah seksi dan `beforeunload`; halaman `/content` dengan `permission="site-content.manage"` | T2, T15 | `apps/web/modules/content/components/ContentEditor.tsx`, `apps/web/modules/content/components/SectionPicker.tsx`, `apps/web/modules/content/components/SectionEditor.tsx`, `apps/web/modules/content/hooks/useContent.ts`, `apps/web/app/(admin)/content/page.tsx` | utama | V16, V17 |
| T17 | U22: `SeoForm` halaman dengan kartu, `LocaleTabs` bertanda galat, peringatan izin indeks, `SaveBar`; halaman `/seo` dengan `permission="seo.manage"` | T2, T3 | `apps/web/modules/settings/components/SeoForm.tsx`, `apps/web/app/(admin)/seo/page.tsx` | utama | V17, V18 |
| T18 | U23, U24: `ContactSettings` dan `SocialLinks` (ikon platform, kelompok Toko daring); halaman `/kontak` dengan `permission="site-contact.manage"` | T2, T3 | `apps/web/modules/settings/components/ContactSettings.tsx`, `apps/web/modules/settings/components/SocialLinks.tsx`, `apps/web/app/(admin)/kontak/page.tsx` | utama | V17, V18 |
| T19 | U25: `OutletForm` halaman, catatan R-083, baca saja untuk staff, outlet lain sebagai daftar; halaman `/outlet` | T2, T3 | `apps/web/modules/outlet/components/OutletForm.tsx`, `apps/web/app/(admin)/outlet/page.tsx` | utama | V17, V19 |
| T20 | U26, U27: `TimelineBoard` di atas `ListBoard` dan `TimelineFormDialog`; tahun tunggal, teks bantuan, blok bersama; halaman `/timeline` dengan `permission="timeline.manage"` | T2, T3 | `apps/web/modules/timeline/components/TimelineBoard.tsx`, `apps/web/modules/timeline/components/TimelineFormDialog.tsx`, `apps/web/app/(admin)/timeline/page.tsx` | utama | V9, V20 |
| T21 | Pemeriksaan gelombang c: seperti T14 untuk lima halaman, ditambah alur galat 422 tiruan per form (galat di tab English) | T14, T16, T17, T18, T19, T20 | `docs/features/10-panel.md` | utama | V17 |
| T22 | U6: `useMediaCleanup` (`track(previousUrl, uploadedUrl)`, `commit()` sesudah simpan berhasil menghapus berkas lama yang diganti, `discard()` saat tutup tanpa simpan menghapus unggahan sesi itu; hanya URL storage Supabase); `MediaUploadField` tidak lagi menghapus sendiri; dipasang di form produk, `SectionEditor`, `SeoForm` | T16, T17 | `apps/web/modules/media/hooks/useMediaCleanup.ts`, `apps/web/modules/media/hooks/useMediaCleanup.test.ts`, `apps/web/shared/components/MediaUploadField.tsx`, `apps/web/modules/product/components/ProductFormDrawer.tsx`, `apps/web/modules/content/components/SectionEditor.tsx`, `apps/web/modules/settings/components/SeoForm.tsx` | utama | V21 |
| T23 | U28: `ProfileForm` halaman, kata sandi saat ini muncul hanya bila kata sandi baru diisi; halaman `/profil` | T2, T3 | `apps/web/modules/user/components/ProfileForm.tsx`, `apps/web/app/(admin)/profil/page.tsx` | utama | V22 |
| T24 | Audit izin staff di 13 halaman dengan `capture-panel --role staff`: sidebar, aksi kepala, aksi baris, bilah simpan, keadaan tanpa akses; sakelar habis dengan `--mock soldout-ok` dan `--mock soldout-reject`; nol "tulis diblokir" selain yang disengaja; perbaikan kecil dicatat di spec | T14, T21, T22, T23 | `docs/features/10-panel.md` | utama | V23, V24 |
| T25 | Uji Supertest pagar A4, A6, A7 untuk staff: POST, PATCH, DELETE `/products` 403 `FORBIDDEN`; PATCH `/products/:id/sold-out` dan `/channels` lolos pagar (repository ditiru, pola `contact.routes.test.ts` dan `auth.test.ts`) | - | `apps/api/src/modules/product/product.routes.test.ts` | builder | V25 |
| T26 | Penutup: typecheck, lint, vitest web dan api, `turbo run build --force`; `check-layout` 13 halaman 1440 dan 390 owner; `capture-panel` 13 halaman owner dan staff, keadaan kosong dan galat; gerak dikurangi; CSS panel tidak dimuat di `/id` (K28); `security-audit` mode panduan atas izin dan unggah; satu kali `visual-reviewer`; tangkapan gate `.screenshots/panel/*-final.png`; gate visual Ferdi | T24, T25, T28, T29, T30 | `docs/features/10-panel.md` | utama | V1, V4, V26, V27, V28 |
| T27 | Dokumen dan pembersihan: hapus `DataTable.tsx`, `CatalogTable.tsx`, `StatCard.tsx`, `ChartCard.tsx` bila grep pemakai nol; `CLAUDE.md` (komponen bersama panel, CSS per komponen, `form-errors`, opsi `capture-panel`), `docs/design/panel.md` (status halaman), catatan learning loop untuk penyesuaian `check-layout --storage` | T26 | `CLAUDE.md`, `docs/design/panel.md`, `apps/web/shared/components/DataTable.tsx`, `apps/web/modules/product/components/CatalogTable.tsx`, `apps/web/shared/components/StatCard.tsx`, `apps/web/shared/components/ChartCard.tsx` | utama | V26 |
| T28 | Usulan disetujui, K29: dua kueri hitung di `stats.repository.ts` (`page_content_translation` locale `en` bernilai tidak kosong untuk medan non-`image` di seksi berstatus aktif dan bukan arsip; `timeline_entry_translation` locale `en` berjudul) masuk `translation` A2 dengan entitas `page_content` dan `timeline_entry`; label manusiawi di `overview.ts` (`Isi situs`, `Timeline`); uji kontrak di API dan `overview.test.ts` | T5 | `apps/api/src/modules/stats/stats.repository.ts`, `apps/api/src/modules/stats/stats.contract.ts`, `apps/api/src/modules/stats/stats.test.ts`, `apps/web/modules/admin/dashboard/overview.ts`, `apps/web/modules/admin/dashboard/overview.test.ts` | utama | V29 |
| T29 | Usulan disetujui, K30: pratinjau peta di `OutletForm` memakai `OutletMap` dan `LazyMap` dari `modules/contact/components/` (tanpa salinan), lat dan lng dari form ber-debounce, kotak bertinggi tetap dengan `isolation: isolate` | T19 | `apps/web/modules/outlet/components/OutletForm.tsx`, `apps/web/modules/outlet/components/OutletMapPreview.tsx` | utama | V30 |
| T30 | Usulan disetujui, K31: peta seksi ke rute situs di `content-groups.ts` (home `/id`, products produk, menus menu, company tentang, contacts kontak, lewat `pathFor`); tautan di kepala `SectionEditor` | T16, T22 | `apps/web/modules/content/lib/content-groups.ts`, `apps/web/modules/content/lib/content-groups.test.ts`, `apps/web/modules/content/components/SectionEditor.tsx` | utama | V31 |

Catatan gelombang: semua tugas `utama` dijalankan berurutan di satu sesi eksekusi; gelombang menunjukkan kapan tugas `builder` boleh berjalan bersamaan. Usulan tingkat 2 yang disetujui adalah T28 sampai T30.

## Test

| V | Kriteria | Skenario | Jenis | Hasil yang diharapkan |
| --- | --- | --- | --- | --- |
| V1 | K1, K2 | `check-layout` 1440 dan 390 dengan `--storage` sesi owner untuk 13 rute; di 390 Tab dari awal dengan laci tertutup, buka laci, Tab sampai ujung, Escape | browser | Tanpa `gagal`; tautan sidebar tidak menerima fokus saat tertutup; fokus berputar di laci; Escape mengembalikan fokus ke tombol menu |
| V2 | K4 | `capture-panel` dengan `/auth/me` ditiru 500 dan 401 | browser | 500: "Panel belum bisa dimuat" dan Coba lagi; 401: dialihkan ke `/login` |
| V3 | K5, K6 | Uji unit `form-errors.ts`: 422 dengan `titleEn` dan `nameId`, 403, 409, 429, 503, kode tak dikenal, `TypeError` | unit | Kalimat dari kamus per kode; `countByLocale` `{ id: 1, en: 1 }`; tidak ada keluaran yang sama dengan `error.message` server |
| V4 | K15, K27, K28 | Tangkapan `ListBoard` kosong dan tanpa hasil di Menu utama; gerak dikurangi; muat `/id` produksi dan daftar CSS yang diunduh | browser | Ilustrasi dan aksi sesuai izin; "Hapus saringan" mengosongkan cari dan saringan; tanpa animasi; tidak ada CSS panel di `/id` |
| V5 | K7 | `capture-panel --only menu` 1440 sebelum dan sesudah T4; skrip mengukur celah horizontal antar kotak teks kolom bertetangga | browser | Celah paling lebar 160 px; tampilan lain sama dengan tangkapan gate |
| V6 | K8 | `overview.test.ts` untuk `catalogFigures`; `capture-panel --only dashboard` 1440 mengukur ruang kosong di bawah isi terakhir tiap kartu | unit | Angka katalog benar dan tidak berulang; ruang kosong paling banyak 96 px |
| V7 | K23, K24, K25 | Jalankan `capture-panel --role staff --only menu` dan klik Tambah lewat skrip uji alat; jalankan tanpa tiruan sakelar lalu tekan sakelar | browser | Izin staff sama dengan `STAFF_PERMISSIONS`; PATCH yang tidak ditiru tercatat "tulis diblokir" dan tidak sampai ke API |
| V8 | K9, K11, K12 | Uji unit `list-boards.ts` dengan data hari ini: 10 item keliling, empat produk roastery dengan tautan kosong, `http:`, `https:`; kategori tanpa item | unit | 6 Coffee dan 4 Non-Coffee; hanya `https:` aktif; jumlah per kategori benar, kategori kosong 0 |
| V9 | K1, K3, K15, K24 | Untuk tiap halaman daftar: `check-layout` 1440 dan 390, `capture-panel` owner, `--role staff`, `--mock empty`, `--mock error` | browser | Tanpa gulir samping; galat tampil sebagai `ErrorState` bukan kosong; kosong berilustrasi; staff tanpa aksi tulis |
| V10 | K9, K10 | `/keliling` owner dan staff; buka dialog impor; Keluarkan dengan `--mock` yang meniru PATCH channels | browser | Dua kelompok berjumlah; tautan Buat item baru hanya owner; konfirmasi menyebut produk tetap di Menu utama |
| V11 | K11 | `/ecommerce` dengan data hari ini dan respons tiruan berisi harga kosong dan tautan `http:` | browser | "Belum ada harga"; "Tombol toko di situs tidak aktif" untuk tautan kosong dan `http:` |
| V12 | K12 | Buka form kategori baru dan ubah; hapus kategori berisi dengan dialog (tanpa konfirmasi akhir) | browser | Tidak ada medan slug; dialog hapus menyebut jumlah item yang jadi tanpa kategori |
| V13 | K13 | Uji unit `userActions`; `/pengguna` dengan data hari ini (satu owner) | unit | Akun sendiri dan owner aktif terakhir: tiga aksi tidak boleh dengan alasan; baris menampilkan alasan sebagai teks |
| V14 | K14 | `/pesan` dengan data hari ini dan `--mock` PATCH status | browser | Pesan baru bertitik dan tebal; jumlah per status cocok dengan `meta.total`; laci bawah 85 %; "Balas lewat email" berupa `mailto:` |
| V15 | K16 | Uji unit `content-groups.ts`: semua kunci di migrasi sembilan seksi aktif punya label bukan kunci mentah; `changedFields` hanya medan berubah | unit | Lulus; nol kunci tanpa label |
| V16 | K16, K17 | `/content` owner: ubah satu medan, catat badan PATCH lewat `--mock`; pindah seksi dengan perubahan; muat ulang tab | browser | PATCH berisi satu medan; dialog "Buang perubahan?" fokus di Batal; `beforeunload` terpasang selama `dirty` |
| V17 | K5, K6, K17 | Untuk `/content`, `/seo`, `/kontak`, `/outlet`, `/timeline`, `/category`: simpan dengan respons tiruan 422 bergalat di medan English, lalu 503 | browser | Tab English aktif dengan jumlah galat, fokus di medan; 503: toast kalimat kamus, isian utuh |
| V18 | K18 | `/seo` dengan izin indeks dimatikan di form (tanpa simpan); `/kontak` dengan data hari ini | browser | Peringatan danger tampil; Instagram dan TikTok di sosial, Shopee dan Tokopedia di Toko daring |
| V19 | K19 | `/outlet` owner dan `--role staff` dengan data hari ini | browser | Catatan R-083 tampil (perkiraan menyala); staff: medan nonaktif, tanpa bilah simpan |
| V20 | K20 | `/timeline` dengan tiga tonggak owner (2023, 2025, 2024) | browser | Urut 2023, 2024, 2025; tahun tunggal tanpa "sampai kini"; teks bantuan tampil |
| V21 | K21 | Uji unit `useMediaCleanup` dengan `api` ditiru; browser: ganti gambar SEO lalu tutup tanpa simpan dengan DELETE media ditiru | unit | Tutup: DELETE hanya untuk unggahan sesi; simpan berhasil: DELETE untuk berkas lama; simpan gagal: tidak ada DELETE |
| V22 | K22 | `/profil` dengan respons tiruan 400 kata sandi saat ini salah dan 429 | browser | Galat di medan kata sandi saat ini; 429 toast; medan kata sandi saat ini tersembunyi selama kata sandi baru kosong |
| V23 | K23 | `capture-panel --role staff` ke lima halaman owner lewat alamat langsung | browser | Sidebar tanpa tautannya; "Halaman ini khusus owner"; nol permintaan tulis |
| V24 | K24, K25 | `--role staff --mock soldout-ok` lalu `--mock soldout-reject` di `/menu` dan `/keliling` | browser | Sakelar dan coretan seketika; ditolak: kembali dan toast menyebut nama item |
| V25 | K26 | Supertest dengan sesi staff | unit | Tiga tulis katalog 403 `FORBIDDEN`; sold-out dan channels lolos pagar |
| V26 | K1, K28 | Sesudah T27: grep komponen yang dihapus; typecheck, lint, vitest web dan api, `turbo run build --force` | unit | Grep nol; semua hijau |
| V27 | K1, K3 | Satu kali `visual-reviewer` atas tangkapan 13 halaman 1440 dan 390 | browser | Temuan diperbaiki atau dicatat dengan alasan sebelum gate |
| V29 | K29 | Uji kontrak API dengan repository ditiru; `overview.test.ts` untuk label dan perhatian; `capture-panel --only dashboard` | unit | Dua baris baru dengan total dan `en`; seksi arsip dan medan `image` tidak dihitung; kartu tanpa ruang kosong di atas 96 px |
| V30 | K30 | `/outlet` owner: ketik lat dan lng; blokir `tile.openstreetmap.org`; buka laci sidebar di 390 di atas peta | browser | Titik berpindah sesudah ketikan berhenti; ubin diblokir: kotak tetap, form berfungsi; laci dan overlay di atas peta |
| V31 | K31 | Uji unit peta seksi ke rute; `/content` owner untuk seksi aktif dan arsip | unit | Lima seksi aktif bertautan ke rute `id` yang benar; seksi arsip tanpa tautan |
| V28 | K2, K27 | Gerak dikurangi dan 360 px untuk laci, overlay, dan sakelar | browser | Tanpa animasi; tanpa gulir samping di 360 |

### Hasil tes

| V | Jaminan | Tes | Jenis | Merah | Hijau |
| --- | --- | --- | --- | --- | --- |
| V1 | K1, K2 | `check-layout` 13 rute 1440 dan 390 (`--storage`, build produksi :3301); `interact-v1` laci 390 | browser | pesan, timeline, kategori, produk roastery: teks pembaca layar dan potongan elipsis terhitung menimpa (lihat T26) | 13 lolos, 0 gagal; laci tertutup `inert`, Tab tidak masuk sidebar, buka: fokus di Ringkasan situs, Tab tetap di laci, Escape kembali ke Buka navigasi |
| V2 | K4 | `--mock me-500`, `--mock me-401` | browser | - | 500: Panel belum bisa dimuat dan Coba lagi; 401: shell meminta `/login` (proksi memantulkan balik karena cookie sesi asli masih sah, akibat tiruan) |
| V3 | K5, K6 | `shared/lib/form-errors.test.ts` | unit | - | lulus |
| V4 | K15, K27, K28 | `capture-panel --mock empty`; grep CSS `/id` | browser | - | kosong berilustrasi, aksi sesuai izin; 0 aturan `.adm-` di 5 CSS `/id` |
| V5 | K7 | `interact-b` celah kolom | browser | kolom kanal lebar (diperbaiki T14) | Item ke Kanal 128 px, Kanal ke Harga 71 px |
| V6 | K8 | `overview.test.ts` | unit | - | 16 lulus |
| V7 | K23, K24, K25 | `capture-panel --role staff` 13 halaman | browser | - | nol tulis diblokir yang tidak disengaja |
| V8 | K9, K11, K12 | `menu-board.test.ts`, `list-boards.test.ts` | unit | - | lulus |
| V9 | K1, K3, K15, K24 | `capture-panel` owner, staff, `--mock empty`, `--mock error` | browser | kaki 0 item saat galat (diperbaiki T14) | lolos |
| V10 | K9, K10 | `interact-b` keliling | browser | - | lolos |
| V11 | K11 | `capture-panel` ecommerce | browser | harga ganda di ponsel (diperbaiki T14) | lolos |
| V12 | K12 | `interact-b` kategori | browser | - | tanpa medan slug; dialog menyebut 13 item |
| V13 | K13 | `user-actions.test.ts` | unit | - | lulus |
| V14 | K14 | `interact-b` pesan | browser | - | laci 0,85; mailto; Hapus hanya owner |
| V15 | K16 | `content-groups.test.ts` | unit | segmen arsip tanpa label (ditambah ke kamus) | 7 lulus |
| V16 | K16, K17 | `interact-c` isi situs | browser | - | PATCH satu medan; Buang perubahan? fokus di Batal |
| V17 | K5, K6, K17 | `interact-c`, `interact-d` dengan `--mock-file` | browser | Kategori menimpa isian sesudah 503, Kontak dan Profil tanpa fokus (diperbaiki T21) | enam form lolos |
| V18 | K18 | `interact-d` SEO dan Kontak, GET tiruan toko | browser | - | lolos |
| V19 | K19 | `interact-d` outlet owner dan staff | browser | - | lolos |
| V20 | K20 | `timeline-board.test.ts`, `interact-d` | unit, browser | - | 2 lulus; urut 2023, 2024, 2025 |
| V21 | K21 | `useMediaCleanup.test.ts` | unit | - | 6 lulus |
| V22 | K22 | `interact-d` profil, 400 dan 429 ditiru | browser | - | lolos |
| V23 | K23 | `capture-panel --role staff` | browser | - | 5 halaman khusus owner, nol form |
| V24 | K24, K25 | `interact-staff` `--mock soldout-ok` dan `soldout-reject` | browser | - | seketika; ditolak kembali dengan toast bernama item |
| V25 | K26 | `product.routes.test.ts` | unit | - | lulus |
| V26 | K1, K28 | grep pemakai komponen lama; seluruh gerbang | unit | - | gerbang hijau (web 213, api 35); T27: grep nol pemakai, empat berkas dihapus, gerbang ulang hijau (web 213, api 35, `turbo run build --force` 2 tugas) |
| V27 | K1, K3 | satu kali `visual-reviewer` atas tangkapan `-final` | browser | kata patah di tabel sosial, medan dua kolom tidak rata | diperbaiki; sisanya dicatat untuk gate |
| V28 | K2, K27 | `interact-rm` gerak dikurangi 390, 13 halaman owner | browser | - | nol animasi tak berujung; nol gulir samping |
| V29 | K29 | `stats.test.ts`, `overview.test.ts`, dashboard nyata | unit | - | Isi situs 258 dari 258, Timeline 3 dari 3 |
| V30 | K30 | `interact-v1` outlet, ubin peta diblokir | browser | - | peta lama masih ada di 300 ms, dibangun ulang sesudah jeda; kotak tetap 260 px; bilah simpan ada |
| V31 | K31 | `content-groups.test.ts` | unit | - | lulus |

### Pemeriksaan gelombang

**T14, gelombang b (2026-12-08).** typecheck, lint, vitest web 197 lulus. `capture-panel` di dev :3300 dengan sesi tersimpan (satu kali masuk), enam halaman (`menu`, `keliling`, `ecommerce`, `category`, `pengguna`, `pesan`), 1440 dan 390: owner, `--role staff`, `--mock empty` (1440), `--mock error` (390). Semua: `overflowX` false, nol galat konsol selain respons 500 tiruan, nol "tulis diblokir". Interaksi (`--interact`, PATCH status pesan ditiru): tautan "Buat item baru" owner 1 dan staff 0; konfirmasi Keluarkan menyebut "tetap ada di Menu utama" dengan fokus di Batal; baris keliling staff tidak bisa diklik (0 dari 10); form kategori tanpa medan slug; dialog hapus kategori menyebut "13 item ... menjadi tanpa kategori"; laci pesan 0,85 tinggi layar dengan "Balas lewat email" `mailto:`, Hapus hanya owner. K7: papan Menu utama 800 px, celah tingkat kolom Item ke Kanal 128 px dan Kanal ke Harga 71 px (batas 160); per baris, nama terpendek menyisakan sampai 248 px, sifat tabel berkolom. Diperbaiki selama pemeriksaan: label sakelar patah ("Tersedi a"), kartu daftar setinggi layar dengan isi sedikit (kini setinggi isi, paling tinggi satu layar), harga ganda di Produk roastery ponsel, ikon Ubah ganda di ponsel, kaki "0 item" dan jumlah saringan yang tampil saat galat (kini disembunyikan, K3).

**T21, gelombang c dan d (2026-12-08).** typecheck, lint, vitest web 212 lulus (24 berkas). `capture-panel` di dev :3300, enam halaman form (`content`, `seo`, `kontak`, `outlet`, `timeline`, `profil`) di 1440 dan 390: nol gulir samping, nol galat konsol, nol "tulis diblokir". V17 lewat `--mock-file` yang memenuhi setiap PATCH dan POST (tidak ada tulis ke API sungguhan): 422 bergalat di medan English pada Isi situs, SEO, Outlet, Timeline, Kategori membuka tab "English · 1 galat", fokus di medannya, kalimat kamus di bawah medan; Kontak (tanpa tab) memfokuskan medan WhatsApp; 503 memberi toast "Server belum siap dipakai untuk ini. Hubungi pengelola situs." dan isian utuh di keenam form. V16: badan PATCH Isi situs berisi satu medan; pindah seksi dengan perubahan memunculkan "Buang perubahan?" dengan fokus di Batal (`beforeunload` terpasang lewat `useUnsavedGuard`, tidak diuji otomatis). V18: peringatan izin indeks tampil di kartu dan di atas bilah simpan; Kontak hari ini hanya punya Instagram dan TikTok (Shopee dan Tokopedia belum diisi owner), kelompok "Toko daring" dibuktikan dengan GET tiruan yang menambah kedua toko. V19: catatan R-083 tampil; staff `fieldset disabled`, nol bilah simpan; kotak peta 260 px. V20: urut 2023, 2024, 2025, tanpa "kini", teks bantuan tampil. V22 (tiruan): medan kata sandi saat ini tersembunyi selama kata sandi baru kosong; 400 menaruh "Kata sandi saat ini salah." di medannya dengan fokus; 429 toast "Terlalu banyak percobaan. Tunggu satu menit." V21: uji unit `useMediaCleanup` 6 lulus. Diperbaiki selama pemeriksaan: form Kategori menimpa isian saat data dimuat ulang sesudah simpan gagal (kini diisi sekali per pembukaan), Kontak dan Profil tidak memfokuskan medan bergalat, tombol "Tambah tautan" patah dua baris.

**T24, audit staff (2026-12-08).** `capture-panel --role staff` ke 13 halaman di 1440 dan 390: nol gulir samping, nol galat konsol, nol "tulis diblokir". Sidebar staff 8 tautan. `/content`, `/timeline`, `/seo`, `/kontak`, `/pengguna`: "Halaman ini khusus owner", nol form. `/category` dan `/ecommerce`: nol aksi baris, nol baris yang bisa diklik, nol aksi utama. `/menu`: 36 sakelar, nol aksi ubah. `/keliling`: 10 sakelar, 10 aksi Keluarkan, Impor sebagai aksi utama, baris tidak bisa diklik. `/outlet`: `fieldset disabled`, nol bilah simpan. `/pesan`: baris bisa dibuka (membaca diizinkan), Hapus tidak ada. `/profil`: bilah simpan (akun sendiri). V24: `--mock soldout-ok` sakelar dan coretan berubah seketika, toast "Americano ditandai habis."; sesudah muat ulang daftar nilai kembali karena tiruan tidak menulis ke basis data (di pemakaian nyata penimpa baru dilepas sesudah `onSuccess` menunggu muat ulang). `--mock soldout-reject`: kembali ke Tersedia, toast "Tanda habis Americano belum tersimpan. Peran Anda tidak berwenang melakukan ini." Catatan: API lokal :4000 sempat mati di tengah pemeriksaan (halaman "Panel belum bisa dimuat"); dinyalakan ulang lalu pemeriksaan diulang.

**T28, kesiapan isi (2026-12-08).** Dua kueri baca saja di `stats.repository.ts` (tanpa migrasi): medan non-`image` seksi aktif (`home`, `products`, `menus`, `company`, `contacts`, berstatus published) dan tonggak timeline. Hitungan murni `contentTranslation` dan `timelineTranslation` teruji (`stats.test.ts`, 2); `overview.test.ts` 16. Data hari ini: Isi situs 258 dari 258, Timeline 3 dari 3.

**T26, penutup (2026-12-08).** typecheck, lint, vitest web 213 dan api 35 lulus; `turbo run build --force` dua tugas lulus. `check-layout` 13 rute di build produksi :3301 dengan sesi owner, 1440 dan 390: 13 lolos, nol gagal. Sebelum itu lima rute gagal "teks menimpa teks": teks `.adm-sr` dan isi `.adm-ellipsis` yang langsung berada di elemen terpotong terhitung menimpa baris pertama, karena pemeriksa hanya mengklip lewat induk teksnya; teksnya kini dibungkus `span` (celah alat, untuk laporan learning loop T27), dan potongan pesan dijepit `min(520px, 100%)`. K28: nol aturan `.adm-` di lima CSS `/id`. LCP build produksi (`measure-lcp.mjs` dari PowerShell, median tiga kali): `/id` 1.960 ms di 360 dan 1.972 ms di 1440, CLS 0; `/login` 828 dan 832 ms. Gerak dikurangi di 390: nol animasi tak berujung di 13 halaman. `visual-reviewer` satu kali atas tangkapan `-final`: dua cacat objektif diperbaiki sebelum gate (nama platform patah di tabel sosial karena `RowTitle` berupa fragmen, kini satu kolom `.adm-social-text`; medan dua kolom meregang di samping medan berbantuan, kini `.adm-row-2 { align-items: start }`), sisanya dibawa ke gate. API lokal :4000 dua kali mati diam-diam di bawah `tsx watch`; dijalankan tanpa watch, tangkapan yang kena 500 diulang.

**Keamanan, mode panduan (izin dan unggah).** Sumber saja. Tulis katalog owner, sold-out dan channels owner dan staff (`product.routes.test.ts`); semua rute tulis di modul panel memakai `requireAuth`, `requireRole` dan `requireCsrf`, kecuali `PATCH /contact/messages/:id` dan `PATCH /users/me` yang sengaja terbuka untuk setiap peran masuk. Hapus media lewat URL: owner, CSRF, hanya berkas yang punya baris `media`; pembersih klien hanya menghapus unggahan sesi saat batal, berkas lama baru sesudah simpan berhasil. Ditolak: tidak ada batas kepercayaan yang jebol di diff F-10. Catatan kebijakan, bukan kerentanan: `PATCH /contact/messages/:id` menerima `new`, `read`, `replied`, `spam` dari staff, sedangkan izinnya bernama `contact-messages.mark-read`; panel staff hanya menandai dibaca. Catatan kebenaran: `commit` menghapus berkas lama walau URL yang sama dipakai di tempat lain (misalnya gambar OG sama dengan gambar isi); sebelum F-10 berkas dihapus lebih awal lagi, saat tombol Hapus ditekan.

**T27, dokumen dan pembersihan (2026-12-08).** Tiga detail gate: (1) tombol simpan nonaktif kini bergaris tepi putus-putus `--a-line-strong` dengan teks `--a-text-2` (sekitar 3,9:1 dan 7,9:1 terhadap putih), selebar isinya di ponsel; (2) medan `:disabled` (staff di Outlet) berlatar `--a-surface-2`, bertepi putus-putus, kursor larangan; (3) `SaveBar` lengket hanya saat `data-dirty="true"`, bilah bersih duduk di bawah form, jadi celah sekitar 150 px di bawah form Kontak 390 hilang (diperiksa: saat ada perubahan bilah `sticky` di dasar viewport dan tombol emas aktif). `DataTable`, `CatalogTable`, `StatCard`, `ChartCard` dihapus (grep nol pemakai) beserta CSS yatim `.adm-stat*`, `.adm-table*`, `.adm-pager-actions`. `CLAUDE.md` dan `docs/design/panel.md` (pola 4.2, status halaman bagian 8, catatan learning loop bagian 9) diperbarui. Gerbang: typecheck, lint, vitest web 213 dan api 35, `turbo run build --force`. `capture-panel` owner 8 halaman dan staff 3 halaman di 1440 dan 390: nol gulir samping, nol galat, nol tulis diblokir. `check-layout` 13 rute: 8 lolos; lima halaman form (Outlet, Isi situs, SEO, Kontak, Profil) gagal satu butir "Kontras tombol utama dengan latarnya" 1:1, karena pemeriksa membandingkan isi tombol dengan latarnya dan tidak membebaskan tombol nonaktif (WCAG 1.4.11 membebaskannya). Gaya lama emas 0,5 lolos hanya karena pemeriksa tidak membaca `opacity`. Dibawa ke Ferdi sebagai penyimpangan, bukan diselesaikan diam-diam.

## Revisi polish putaran 1 (2026-12-08, dibangun, gate lulus 2026-12-09)

Koreksi Ferdi sesudah T27 (gate-log 2026-12-08). Cetak biru lengkap dengan nilai dan kriteria terima:
`C:\Users\User\.claude\plans\oke-pilihan-saya-dan-enumerated-pond-of-69d7e3cc-fcce-40c1-a10b-2c4a86c35527.md` langkah B.
Polish berarti komposisi baru dan entrance yang dirancang, bukan permainan warna. Panel saja; situs tidak disentuh.

| Tugas | Isi | Terima |
| --- | --- | --- |
| P1 | Radius sedang: kartu 14 px, kontrol 10 px, lencana pil; sakelar Tersedia tanpa bingkai, `SegmentedFilter` pil | Nol radius angka mentah di CSS panel |
| P2 | `AdminShell` `width` wide 1180 atau form 760, kepala dan badan satu kontainer di tengah; `ListBoard` mengisi lebar | Menu utama 1440 tanpa sepertiga kanan kosong, tepi kiri kepala dan papan sama |
| P3 | Audit perataan sel `tools/web/panel-align.mjs` (modul `--interact`) | 0 sel meleset di atas 2 px, 13 halaman, 1440 dan 390 |
| P4 | `StateIllustration` diport dari workbench ui-react ke CSS `adm-ill-`, pemetaan per halaman; tumpuk biji dicabut dari panel | Ilustrasi tampil di `--mock empty` dan `--mock error`, diam di reduced motion |
| P5 | Sidebar: aktif tanpa garis kiri (pil dan chip ikon, indikator berpindah), hitungan Pesan dan Habis, kartu akun | Tiga penanda aktif, kontras 3:1, nol permintaan berlebih |
| P6 | Kartu Hari ini: angka besar menghitung, perubahan dari kemarin, tujuh kolom berlabel hari, rata-rata, garis lengkung dari data minggu yang menggambar diri | Entrance sekali di bawah 900 ms, statis di reduced motion |
| P7 | Katalog 2x2 setinggi isi; asal pengunjung 10 teratas plus "Tampilkan semua" | Tanpa sel kosong tinggi; daftar tidak memanjang |
| P8 | Seluruh gerbang, `capture-panel`, `check-layout`, satu `visual-reviewer` | Hijau kecuali penyimpangan yang diterima |
| P9 | Dokumen dan gate visual | Keputusan Ferdi di gate-log |

Catatan pembangunan (2026-12-09):

- P1 selesai: token radius 14/10/pil/4, nol radius angka mentah di CSS panel (kecuali reset 0), sakelar tanpa bingkai,
  segmen pil dengan jempol tinta, `:focus-visible` tidak lagi mengganti radius elemen.
- P2 selesai: `AdminShell width`, bingkai `.adm-frame`; empat halaman form memakai `form`. Menu utama 1440 terisi,
  tepi kiri judul dan papan sama.
- P3 selesai: `tools/web/panel-align.mjs`; 0 meleset dan 0 membungkus di 13 rute, 1440 dan 390, owner dan staff.
  Kontak 390: status sosial pindah ke samping nama, aksi ke kanan atas; tautan panjang terpotong elipsis.
- P4 selesai: `StateIllustration`, pemetaan per halaman; tumpuk biji dicabut dari keadaan panel.
- P5 selesai: pil aktif yang meluncur (hanya saat berpindah), chip ikon tinta, pil hitungan Pesan dan Menu utama dari
  `useOverview` bersama (mutasi produk ikut membatalkan ringkasan), kartu akun.
- P6 selesai: kartu Hari ini baru; fungsi `dayChange`, `weekAverage`, `weekdayShort`, `arcPath` teruji.
- P7 selesai: Katalog 2x2, asal pengunjung 10 teratas (`originRows`), stack satu kolom di ponsel.
- P8: typecheck, lint, vitest web 218 dan api 35 hijau, `turbo build --force` hijau; `check-layout` 13 rute lolos
  kecuali penyimpangan tombol nonaktif yang diterima; K28 nol `.adm-` di CSS `/id`; LCP `/login` 852 ms (360),
  848 ms (1440); nol tulis diblokir.
- P9 selesai: gate visual polish lulus 2026-12-09 (gate-log).

## Definition of Done

- [ ] Sesuai feature spec dan kriteria penerimaan; usulan tingkat 2 yang disetujui sudah dikerjakan.
- [ ] Otorisasi dicek di server, query diberi scope pemilik, serta tombol dan menu mengikuti `can`.
- [ ] Validasi server lengkap, dan error tampil di tempat yang benar sesuai tabel pemetaan error.
- [ ] Semua state ada: loading (skeleton), kosong, kosong hasil filter, error, dan tanpa akses.
- [ ] Aturan layout form, drawer, dan tombol dipatuhi; tampilan mobile sudah dicek.
- [x] Halaman utama (dashboard per role, list utama, detail utama) sudah melewati visual QA dan satu putaran polish (`skills/visual-qa/SKILL.md`), dan Ferdi menyetujui tampilannya lewat screenshot desktop dan mobile. Catat tanggal dan catatannya di sini. 2026-12-08: Ferdi "setujui" atas 13 halaman owner dan staff; tiga detail kecil dirapikan di T27, sisanya dicatat di gate-log.
- [ ] Komposisi memakai komponen penegak: group horizontal dengan `SectionRow`, panel data yang bisa bertambah dengan `DataPanel`, media + field dengan `MediaFieldGroup`, select orang dengan `entity="user"`, input satu baris berikon, container sesuai tabel di `references/frontend/ui-behavior.md`, dan tanpa angka z-index manual.
- [ ] Tanggal, uang, dan zona waktu memakai helper.
- [ ] Tidak ada N+1 query, list memakai pagination atau limit, dan index untuk filter dan sort tersedia.
- [ ] Upload mengikuti aturan keamanan dan lifecycle.
- [ ] Ada test untuk jalur utama dan minimal satu jalur gagal; lint dan typecheck hijau.
- [ ] Keputusan baru dicatat di ADR, dan dokumen yang terdampak sudah diperbarui.

Tambahan proyek:

- [ ] `prefers-reduced-motion` menghasilkan panel statis bersih.
- [ ] Diuji di 360 dan 390 px tanpa gulir samping.
- [ ] Aturan panel `CLAUDE.md` utuh: admin.css dan CSS panel tidak dimuat di situs publik, peta pengunjung SVG, grafik hanya data nyata, `trackingConfigured`, toast kanan atas, empat overlay dengan `onClose` lewat ref, `useWatch` di komponen kecil, satu grup dropdown.
- [ ] Tidak ada tulis ke basis data produksi selama uji: keadaan Habis, kosong, galat, dan staff hanya lewat respons tiruan.
- [ ] Visual QA mengikuti cara review Ferdi: sekali jalan, Ferdi yang menilai besar.
