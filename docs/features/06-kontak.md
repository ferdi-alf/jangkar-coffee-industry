# Fitur: Halaman Kontak dan tanya jawab

| | |
| --- | --- |
| Status | Gate visual lulus 2026-12-04 (Ferdi: "oke sudah setuju"; termasuk tanya jawab sebelum form, ubin peta 1x di DPR 1, bayang daun hanya desktop). Build selesai 2026-12-04 (T1 sampai T12, review independen: siap, nit dibetulkan). Gate spec lulus 2026-12-04. Commit 3ec4a01 (kode); dokumen dan migrasi di commit sesudahnya |
| Fitur PRD | F-06, F-09 |
| Tanggal | 2026-12-03 |

Model dan tier: Opus 5.5, strong. Rute orchestration: halaman fitur situs publik dengan form, jadi `feature-gap-analysis` (rencana sesi E), sama dengan F-02 sampai F-05. Arah A "Lantai sangrai" dan halaman Beranda, Produk, Menu, Tentang sudah lulus gate; halaman ini memakai token, kerangka seksi, header, footer, dan pola modul F-05 (`modules/about`). Komposisi tiap seksi diputuskan di T4 lewat `design-composition` sebelum kode. Sesi ini berhenti di gate spec.

## Ringkasan

Membangun halaman Kontak di `/id/kontak` dan `/en/contact`: cara menghubungi Jangkar (WhatsApp, telepon, form pesan), cara mengunjungi HQ Sako (alamat, jam buka, peta, petunjuk arah), kanal lain (sosial media dan toko daring yang terisi), dan tanya jawab faktual (F-09). Semua tautan "Hubungi kami" dan "Lihat lokasi dan kontak" di Beranda, Produk, Menu, dan Tentang sekarang menuju 404; halaman ini menutupnya, dan ia halaman terakhir yang masih diblokir di `tools/web/check-layout-noprefetch.mjs`.

Kode lama yang sudah berjalan dipakai ulang, bukan ditulis ulang: `ContactForm` (react-hook-form, CSRF saat kirim, `aria-live`, batas panjang sama dengan skema zod API) dan `OutletMap` (Leaflet polos dimuat dinamis, penanda palet). Keduanya pindah ke `modules/contact/`. `ContactSection` dan `OutletSection` (seksi beranda Arus, tidak dirender halaman mana pun) dihapus.

**Intent.**

| Field | Isi |
| --- | --- |
| Target | Halaman Kontak dua bahasa; tautan Kontak di header dan sepuluh tautan "Hubungi kami" atau "Lihat lokasi dan kontak" di halaman lain yang sekarang 404 |
| Goals | Pengunjung yang ingin datang tahu alamat, jam, dan jalan ke HQ Sako. Pengunjung yang ingin bertanya sampai ke WhatsApp dalam satu ketukan, atau mengirim pesan panjang lewat form. Pertanyaan umum (alamat, jam, beli biji, grosir, pesan antar) terjawab tertulis, terbaca mesin pencari dan mesin jawaban. Owner melihat suntingan `/kontak`, `/outlet`, dan `/content` tampil |
| Constraints | Arah A dan halaman yang lulus gate; `CLAUDE.md` (isi dari basis data, kamus cadangan, proksi `/api`, CSRF, batas laju, Leaflet tetap, peta tanpa z-index yang menimpa header); R-083 (navigasi memakai alamat selama koordinat perkiraan); R-085; Q-021 (satu nama resmi); Q-027 (lokasi HQ di Kontak); Q-064 (asumsi); branch `revamp-situs` (Q-070) |
| Unknowns | Q-064 (tanya jawab), Q-081 (jam buka id dan en berbeda), Q-082 (seksi isi lama `contact` dan `outlet`) di "Butuh konfirmasi"; dua usulan tingkat 2; sisanya diputuskan di "Keputusan kelas C" |
| Agent decides | Komposisi tiap seksi di dalam arah A (T4), urutan seksi, nama komponen, susunan CSS, copy baru dan terjemahan Inggrisnya |
| Needs a source | Jam buka yang benar (Q-081, owner), isi tanya jawab (Q-064, owner lewat Ferdi), koordinat HQ yang tepat (tugas owner di `/outlet`, tidak memblokir), alamat surel resmi (tugas owner, tidak memblokir) |

**Data hari ini (basis data produksi, dibaca 2026-12-03, baca saja).**

- `site_contact`: telepon "0899 999 3030" (`tel:+628999993030`), WhatsApp `https://wa.me/628999993030`, **surel kosong**, alamat "Jln Siaran No 745B, Sako, Palembang", `maps_query` "Jangkar Coffee Industry, Jln Siaran No 745B, Sako, Palembang".
- `site_social_link`: **Instagram dan TikTok terisi** (`@jangkarcoffeeindustry`, `@kupijangkar`); Shopee dan Tokopedia (halaman toko, F-02) belum terisi. Prompt sesi menyebut "hanya Instagram"; datanya sudah berubah, lihat Konflik.
- `outlet`: satu baris "Sako", `published`, lat -2.9376, lng 104.7754, **`coords_approximate` menyala**. Terjemahan: label "Headquarters"; jam id "Buka Setiap Hari, 08.00 sampai 20.00", jam en "Open Everyday, 07.00 to 20.00" (**jam buka berbeda satu jam**, Q-081).
- Seksi isi lama `contact` (25 medan: `eyebrow`, `heading`, `lede`, `cta`, dan 21 medan `form.*`) dan `outlet` (6 medan: `eyebrow`, `heading`, `chip`, `directions`, `mapLabel`, `mapPending`). Isinya teks seed, tidak dibaca komponen mana pun sejak F-01.
- `contact_message`: 3 pesan. Kotak masuk panel `/pesan` sudah berjalan (F-24).
- Kanal pesan antar yang dikonfirmasi (Q-007): GrabFood, GoFood, ShopeeFood. Tidak ada tautan toko pesan antar di basis data.

**Urutan seksi** (model halaman `sections`, rencana gerak `regular`, tanpa sequence dan tanpa WebGL).

| # | Seksi | Pertanyaan pengunjung | Bentuk (`data-form`) | Menaut ke |
| --- | --- | --- | --- | --- |
| 1 | Kepala | Bagaimana cara tercepat menghubungi mereka? | `split` judul dua bobot, lede, aksi WhatsApp (utama) dan telepon | WhatsApp, `tel:` |
| 2 | Kunjungi HQ (`#lokasi`) | Di mana dan kapan saya bisa datang? | `split` fakta (alamat, jam) dan peta | Google Maps memakai alamat teks (R-083) |
| 3 | Kirim pesan (`#pesan`) | Bagaimana kalau pertanyaan saya panjang? | `form` | - |
| 4 | Tanya jawab (`#tanya`) | Apakah pertanyaan saya sudah terjawab? | `editorial` daftar tanya jawab terbuka | - |
| 5 | Kanal lain (`#kanal`) | Di mana lagi mereka ada? | `band` sosial dan toko yang terisi | Instagram, TikTok, toko bila terisi |

Tanpa grid kartu. Urutan pastinya boleh diubah di cetak biru T4 dengan alasan. Header dan footer dari layout situs, tidak diubah (header sudah punya Kontak, `site-routes.ts` `contact`).

## Kriteria penerimaan

| K | Diberikan | Ketika | Maka | Jalur |
| --- | --- | --- | --- | --- |
| K1 | API hidup dan seksi isi `contacts` terisi | Pengunjung membuka `/id/kontak` di 1440 dan 360 px | Satu h1 dua bobot dan lede; tombol WhatsApp terisi sebagai aksi utama dan tautan telepon; teks dari basis data | utama |
| K2 | `site_contact.whatsapp` berisi alamat `wa.me` atau `api.whatsapp.com` | Pengunjung mengetuk tombol WhatsApp | Tab baru ke WhatsApp dengan pesan pembuka dari `contacts.head.whatsappMessage`, lewat `wholesaleHref` yang sama dengan Produk | utama |
| K3 | WhatsApp kosong atau bukan alamat WhatsApp | Seksi kepala tampil | Aksi utama jatuh ke telepon (`tel:`); bila telepon juga kosong, seksi kepala tanpa tombol dan tidak ada tautan ke alamat kosong | gagal |
| K4 | Koordinat HQ `coords_approximate` menyala | Pengunjung mengetuk "Buka di Google Maps" | URL memakai `maps_query` alamat teks, bukan koordinat (R-083); di bawah peta tertulis bahwa titiknya perkiraan | utama |
| K5 | Koordinat tidak lagi perkiraan | Pengunjung mengetuk "Buka di Google Maps" | URL memakai koordinat lat,lng; catatan perkiraan tidak tampil | utama |
| K6 | Halaman dimuat | Pengunjung belum menggulir ke seksi lokasi | Leaflet dan ubin peta belum diminta; diminta saat seksi berjarak paling jauh satu layar (`IntersectionObserver`); peta tidak menimpa header, menu ponsel, atau tautan lewati | utama |
| K7 | Peta gagal dimuat (ubin diblokir, offline) | Seksi lokasi tampil | Alamat, jam, dan tombol arah tetap terbaca dan berfungsi; kotak peta tidak menggeser tata letak (tinggi tetap, CLS) | gagal |
| K8 | Form diisi benar | Pengunjung menekan Kirim | Tombol nonaktif dengan teks "Mengirim" dan lebar tetap; `GET /api/csrf` lalu `POST /api/contact`; 201: form dikosongkan, pesan sukses diumumkan `aria-live`; pesan tampil di `/pesan` panel berstatus baru | utama |
| K9 | Medan kosong, surel salah format, pesan di bawah 10 atau di atas 2000 karakter | Pengunjung menekan Kirim | Tanpa permintaan jaringan; galat teks di bawah medan dengan `aria-invalid` dan `aria-describedby`; fokus pindah ke medan galat pertama | gagal |
| K10 | Server menolak (422, 403 CSRF, 502, 503, jaringan putus) | Form dikirim | Pesan gagal dengan ajakan WhatsApp; isian tidak hilang; tombol aktif lagi | gagal |
| K11 | Lebih dari 5 kiriman dalam 10 menit dari satu IP | Kiriman keenam | 429; pesan "Terlalu banyak percobaan" dalam bahasa halaman; isian tidak hilang | gagal |
| K12 | Seksi tanya jawab tampil | Pengunjung membaca | Lima tanya jawab terbuka (tanpa harus diketuk) dalam bahasa halaman: alamat dan jam dijawab dari data outlet (bukan teks kedua yang bisa berbeda), beli biji, grosir, dan pesan antar dari isi `contacts.faq.*`; pasangan berjawaban kosong tidak dirender | utama |
| K13 | Seksi kanal lain tampil | Pengunjung melihat sosial dan toko | Setiap sosial media yang terisi tampil dengan ikon `aria-hidden` dan nama platform terbaca; halaman toko Shopee dan Tokopedia tampil hanya bila terisi `https:` (pola F-02); bila tidak ada satu pun, seksi tidak dirender | utama |
| K14 | API mati saat build | Halaman dibangun dan dibuka | Build lolos; teks dari kamus `contacts`; kontak dan outlet dari konstanta `HQ`; log build memuat peringatan yang sudah ada dari loader | gagal |
| K15 | Pengunjung di `/en/contact` | Halaman dimuat | Teks antarmuka dan galat form Inggris, jam dari terjemahan Inggris outlet, `<html lang="en">`, pengalih bahasa ke `/id/kontak`; `/id/contact` dan `/en/kontak` 404 | utama |
| K16 | Owner mengubah `/kontak`, `/outlet`, atau teks `contacts.*` di `/content` | Lewat paling lama 300 detik dan halaman dimuat ulang | Halaman menampilkan nilai baru tanpa deploy | utama |
| K17 | Pengunjung di halaman lain | Mengetuk Kontak di header, "Hubungi kami", atau "Lihat lokasi dan kontak" | Mendarat di `/id/kontak` (atau `/en/contact`), tidak lagi 404; tautan berhash `#lokasi` dan `#pesan` mendarat di seksinya | utama |
| K18 | Lebar 360 px, gerak menyala dan dikurangi | Pengunjung menggulir dan mengisi form | Tanpa gulir samping; target sentuh minimal 44 px, tombol utama 52 px; papan ketik ponsel tidak menutupi medan aktif; `prefers-reduced-motion` tanpa gerak masuk seksi | utama |
| K20 | Medan honeypot `website` terisi (bot) | Form dikirim | API menjawab 201 `{ received: true }` tanpa menyimpan baris; pengunjung manusia tidak pernah melihat atau menjangkau medan itu dengan Tab atau pembaca layar | gagal |
| K21 | Pengunjung di Produk atau Menu | Mengetuk "Lihat lokasi dan kontak" | Mendarat di `/id/kontak#lokasi` (atau `/en/contact#lokasi`) dengan judul seksi lokasi tidak tertutup header | utama |
| K19 | Halaman selesai dibangun | `check-layout.mjs` 1440 dan 390, profil 4G, tanpa pembungkus prefetch | Tanpa `gagal`; satu h1, heading berurutan, landmark lengkap, label form terikat, `data-form` dan `data-motion-mode` di setiap seksi; LCP di bawah 2,5 s, CLS di bawah 0,1 | utama |

## Aturan bisnis terkait

| Aturan | Status | Cara diterapkan |
| --- | --- | --- |
| R-083 | terkonfirmasi | Tombol arah memakai `maps_query` selama `coords_approximate` menyala (K4), koordinat sesudahnya (K5); catatan perkiraan di bawah peta. Data terstruktur lokasi tanpa koordinat perkiraan adalah tugas F-08 |
| R-085 | terkonfirmasi | Copy baru dan jawaban tanya jawab hanya fakta yang dikonfirmasi: alamat, jam, dan kanal dari data; kanal pesan antar dari Q-007; grosir dan reseller lewat WhatsApp dari Q-023 dan F-02. Tanpa "pertama", "terbaik", jumlah mitra, waktu balas yang dijanjikan, atau harga grosir |
| R-086 | terkonfirmasi | `proxy.ts` tidak disentuh; halaman tercatat sekali per muat |

## Data dan endpoint

Tidak ada tabel, kolom, atau endpoint baru. Satu migrasi data (T1, pola `company`, idempoten, tidak menimpa suntingan owner):

1. Menambah seksi isi `contacts` (kunci `contact` dan `outlet` dipakai seksi lama, Q-082; nama jamak mengikuti pola `menus`).
2. **Memindah** 21 medan `form.*` dari seksi lama `contact` ke `contacts` dengan mengganti `section_id`; kunci tetap `form.*`, terjemahannya ikut. Seksi lama `contact` turun ke 4 medan.
3. **Menyalin** `outlet.directions`, `outlet.mapLabel`, `outlet.mapPending` ke `visit.directions`, `visit.mapLabel`, `visit.mapPending`, per locale.
4. Medan baru dari copy deck `docs/design/copy.md` bagian "Halaman Kontak".

Hasil: seksi `contacts` 56 medan (21 dipindah, 3 disalin, 32 baru). Kamus `contact.form` pindah ke `contacts.form`; tipe `Dictionary` mengikuti. Kamus lama `contact` (sisa) dan `outlet` tetap sampai hari rilis (Q-082).

### Proyeksi data

| D | Sumber | Kolom | Scope per role | Pagination | Endpoint | Dipakai oleh |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | `page_section` (key `contacts`), `page_content`, `page_content_translation`, ditimpakan ke kamus `contacts` oleh `getSiteDictionary` | jalur bertitik dan nilai per locale; medan kosong jatuh ke kamus | publik, seksi `published` | tidak, satu seksi 56 medan | A1 | U1, U2, U3, U5, U6, U7, U8 |
| D2 | `site_contact` dan `site_social_link` lewat `getSiteSettings`, dipisah `splitStores` | `contact.phone`, `phoneHref`, `whatsapp`, `email`; `social[]` (platform, url, label); `stores[]` (platform, url) | publik | tidak, satu baris dan paling banyak 10 tautan | A2 | U2, U8 |
| D3 | `outlet` dan terjemahannya lewat `getHeadquarters` | `name`, `address`, `hours` (satu bahasa), `mapsQuery`, `lat`, `lng`, `coordsApproximate` | publik, `status=published`, HQ lebih dulu | tidak, satu outlet | A3 | U3, U4, U7 |
| D4 | Isian pengunjung di form (klien) | `name` (1 sampai 80), `email` (format, sampai 160), `message` (10 sampai 2000) | publik, tulis saja; pengunjung tidak pernah membaca pesan | tidak | A4, A5 | U6 |
| D5 | `SITE_ROUTES`, `pathFor`, `pairOf`, `wholesaleHref` | pasangan bahasa, tautan WhatsApp berpesan | publik | tidak | props halaman | U1, U2 |

### Endpoint

Semua rute sudah berjalan dan tidak diubah, kecuali usulan tingkat 2 honeypot (A5, hanya bila disetujui). Pengambilan baca di server saat build dan ISR (`revalidate: 300`), `API_ORIGIN` absolut. Kiriman form dari peramban lewat proksi `/api` origin situs.

| A | Method dan path | Policy | Bentuk respons | Dipakai oleh |
| --- | --- | --- | --- | --- |
| A1 | GET `/content/public?locale=` | publik | `{ "<seksi>.<medan>": nilai }` datar | D1 |
| A2 | GET `/settings/public?locale=` | publik | `{ contact, social[], ... }`; web memisah `stores` | D2 |
| A3 | GET `/outlets?status=published&perPage=20&sort=sort_order&order=asc&locale=` | publik | daftar `Outlet` satu bahasa | D3 |
| A4 | GET `/csrf` | publik | `{ data: { token } }` plus cookie httpOnly `jangkar_csrf` | D4 |
| A5 | POST `/contact` | publik, `limiter` 5 per 10 menit per IP, `requireCsrf`, zod | 201 `{ received: true }`; 422 `VALIDATION_ERROR` dengan kode medan (`name.required`, `email.invalid`, `message.tooShort`, ...); 403 `CSRF_INVALID`; 429 `RATE_LIMITED`; 502 `STORAGE_ERROR`; 503 `NOT_CONFIGURED` | D4 |

**Pemetaan galat ke UI.** 422 dengan `details[].field`: galat ditaruh di medannya lewat kode yang dipetakan ke `contacts.form.errors.*` (validasi klien sama persis, jadi ini jarang terjadi); 429: `form.rateLimited`; lainnya: `form.failure` dengan ajakan WhatsApp. Pesan galat server tidak pernah ditampilkan mentah.

**Permukaan sensitif keamanan.**

- **Form publik tanpa login** (A5): satu-satunya tulis anonim. Sudah ada: CSRF double submit, batas laju per IP (melemah per instance di serverless, celah yang sudah tercatat di `DEPLOY.md`), validasi zod, IP disimpan sebagai hash bergaram, galat basis data tidak diteruskan. Tidak diubah oleh spec ini. Spam: usulan tingkat 2 honeypot.
- **Data pribadi** (nama, surel, isi pesan): disimpan di `contact_message` dengan RLS tanpa policy, dibaca hanya lewat API bersesi. Halaman menulis satu kalimat jujur di bawah form tentang pemakaiannya (`form.privacy`).
- **URL keluar**: WhatsApp (divalidasi `wholesaleHref`: hanya `wa.me` atau `api.whatsapp.com`, lainnya jatuh ke telepon), Google Maps (dibangun dari `encodeURIComponent`), sosial dan toko dari panel (`target="_blank" rel="noopener noreferrer"`; toko hanya `https:`). Sosial media yang skemanya bukan `https:` tidak dirender (dibetulkan di T5, sekarang `ContactBand` hanya memeriksa terisi).
- **Pihak ketiga**: ubin OpenStreetMap (sudah terdaftar di `docs/external-services.md`, atribusi tampil). Tanpa layanan baru.

`security-audit` mode panduan dijalankan atas diff form di T9.

## UI

### Pohon UI

| U | Induk | Jenis | Komponen | Data | State |
| --- | --- | --- | --- | --- | --- |
| U1 | - | halaman | baru: ContactPage (props: locale), dipakai `app/(site)/[locale]/kontak/page.tsx` (hanya `id`) dan `app/(site)/[locale]/contact/page.tsx` (hanya `en`), locale lain `notFound()`; akar `data-page="kontak" data-page-model="sections" data-motion-plan="regular" data-style="minimalism"`; metadata dari `contacts.meta`, canonical dan hreflang berpasangan; mengambil D1, D2, D3 bersamaan | D1, D2, D3, D5 | loading: tidak ada state klien di luar U4 dan U6; kosong: per seksi; error: API mati jatuh ke kamus dan konstanta (K14); tanpa akses: tidak berlaku, publik |
| U2 | U1 | container | baru: ContactHead (props: copy, contact, whatsappHref), `data-form="split"`: place, h1 `strong`/`light`, lede, tombol WhatsApp `aa-btn` terisi (52 px di ponsel), tautan telepon; elemen pendukung S1 menurut cetak biru T4 | D1, D2, D5 | loading: tidak berlaku, render server; kosong: K3; error: kamus |
| U3 | U1 | container | baru: VisitSection (props: copy, outlet), `id="lokasi"`, `data-form="split"`: h2 dua bobot, `<dl>` alamat dan jam (tanpa "Buka Buka", `hoursSentence` beranda), tombol "Buka di Google Maps" (R-083), catatan perkiraan bila `coordsApproximate` | D1, D3 | loading: tidak berlaku; kosong: jam kosong tidak dirender, alamat kosong jatuh ke konstanta `HQ`; error: kamus dan `HQ` |
| U4 | U3 | komponen | `OutletMap` yang ada, dipindah ke `modules/contact/components/` (props: label, outlet), dipasang lewat `IntersectionObserver` di pembungkus baru `LazyMap` dengan kotak bertinggi tetap; z-index Leaflet dikurung `isolation: isolate` di kotaknya supaya tidak menimpa header | D3 | loading: kotak plester bertinggi tetap sampai ubin tiba; kosong: tidak berlaku; error: ubin gagal, kotak tetap dan fakta U3 tetap berfungsi (K7) |
| U5 | U1 | container | baru: MessageSection (props: copy), `id="pesan"`, `data-form="form"`: h2, lede, U6, kalimat privasi | D1 | loading, kosong, error: lihat U6 |
| U6 | U5 | komponen | `ContactForm` yang ada, dipindah ke `modules/contact/components/` (props: copy `contacts.form`), ditambah: fokus ke medan galat pertama, pemetaan kode 422 ke medan, isian tetap saat gagal; form di halaman (bukan modal), medan nama dan surel 50/50 di 1440, satu kolom di ponsel | D4 | loading: tombol nonaktif "Mengirim", lebar tetap; kosong: medan kosong; error: K9, K10, K11; sukses: K8 |
| U7 | U1 | container | baru: FaqSection (props: copy, outlet), `id="tanya"`, `data-form="editorial"`: h2 dua bobot, `<dl>` lima pasangan terbuka; jawaban alamat dan jam dirangkai dari D3 oleh fungsi murni `faqItems` | D1, D3 | loading: tidak berlaku; kosong: pasangan berjawaban kosong tidak dirender, tanpa pasangan seksi tidak dirender; error: kamus |
| U8 | U1 | container | baru: ChannelsBand (props: copy, social, stores), `id="kanal"`, `data-form="band"`: sosial dengan ikon `components/ui/social-icons.tsx` dan nama platform, toko dengan ikon `marketplace-icons` | D1, D2 | loading: tidak berlaku; kosong: K13 (seksi tidak dirender); error: konstanta Instagram |
| U9 | U1 | komponen | `HomeReveal` yang sudah ada, perlakuan masuk seksi 2 sampai 5, mati saat reduced motion | tanpa data | - |

## Keputusan kelas C

| Keputusan | Pilihan | Alasan |
| --- | --- | --- |
| Rute | Dua folder tipis `kontak` (id) dan `contact` (en) yang merender satu `ContactPage`, pola Produk dan Tentang | Slug berbeda per bahasa adalah aturan `site-routes.ts`; jangan diganti rewrite |
| Nama seksi isi | `contacts`, kunci bersarang | `contact` dan `outlet` dipakai seksi lama (Q-082); pola `menus` |
| Copy form | Medan `contact.form.*` dipindah, bukan disalin | Satu sumber; pola pemindahan `process.*` di F-05 |
| Form | Form di halaman, bukan modal; react-hook-form yang sudah ada, tanpa zod di web | Komponen sudah teruji dan batasnya sama dengan API; menambah zod ke bundle klien untuk tiga medan tidak sepadan |
| Ikon di input | Tanpa ikon depan di input situs publik | Aturan ikon berlaku untuk panel; label terlihat di atas medan sudah cukup dan arah A minimal |
| Aksi utama | WhatsApp, tombol terisi tinta; telepon tautan sekunder; form di bawah | IA: "WhatsApp is the realistic conversion"; form untuk pesan panjang sesuai `form.lede` yang ada |
| Peta | Leaflet yang ada, dimuat malas, satu penanda, gulir roda mati | `CLAUDE.md`: Leaflet tetap untuk `OutletMap`; peta tidak boleh menahan LCP |
| Tanya jawab | Daftar terbuka `<dl>`, bukan akordeon | Lima pasangan pendek; jawaban harus terbaca tanpa interaksi oleh manusia dan mesin jawaban; tanpa JavaScript |
| Jawaban alamat dan jam | Dirangkai dari data outlet, hanya pertanyaannya dari isi | Teks kedua yang ditulis tangan akan berbeda dari `/outlet` (sudah terjadi: jam id dan en berbeda, Q-081) |
| Data terstruktur | `FAQPage`, `LocalBusiness`, dan `ContactPoint` di F-08 | Pola F-02 (JSON-LD tetap di F-08); spec ini menyiapkan `faqItems` murni supaya F-08 memakai sumber yang sama |
| Surel resmi | Tidak tampil selama kosong; tidak ada `mailto:` | Data belum diberikan owner (`CLAUDE.md` butir 6) |
| Tempat kode | `modules/contact/` (halaman, seksi, `lib/faq.ts` murni, `components/` untuk form dan peta) | Pola F-05 |
| Komponen lama | `ContactSection.tsx` dan `OutletSection.tsx` dihapus beserta CSS yang hanya mereka pakai; `ContactForm` dan `OutletMap` dipindah | Tidak diimpor halaman mana pun; aturan hapus komponen tak terpakai |
| Pengujian browser | Sekali jalan lewat Playwright dan `check-layout.mjs` | Cara review Ferdi |

## Gap analysis

### Hasil checklist

<details>
<summary>Checklist (41 item)</summary>

| Checklist | Item | Jawaban | Tingkat |
| --- | --- | --- | --- |
| Komposisi halaman | Rute menamai sumber daya, tanpa role | `/id/kontak`, `/en/contact`; tanpa role | 1 |
| Komposisi halaman | Group horizontal memakai `SectionRow` | Tidak relevan: komponen panel; situs memakai grid CSS seperti halaman lain | - |
| Komposisi halaman | Panel data yang bisa bertambah memakai `DataPanel` | Tidak relevan: halaman statis, tanpa daftar yang bertambah saat dibuka | - |
| Komposisi halaman | Media di samping medan memakai `MediaFieldGroup` | Tidak relevan: form tanpa media | - |
| Komposisi halaman | Select orang memakai `entity="user"` | Tidak relevan: tanpa select | - |
| Komposisi halaman | Input satu baris berikon | Tidak dipakai di situs publik, alasan di Keputusan kelas C (ikon di input) | 1 |
| Komposisi halaman | Container dari tabel ui-behavior | Form di halaman, bukan drawer atau dialog; seksi berurutan | 1 |
| Komposisi halaman | Tanpa angka z-index manual | Hanya token `--z-*`; z-index bawaan Leaflet dikurung `isolation: isolate` di kotak peta | 1 |
| Komposisi halaman | Dashboard punya peta per role | Tidak relevan: bukan dashboard | - |
| Form | Medan, jenis, dan komponen input | Nama (text, `autocomplete="name"`), surel (email), pesan (textarea); telepon tidak diminta | 1 |
| Form | Container | Halaman | 1 |
| Form | Pasangan tata letak medan | Nama dan surel 50/50 di 1440 (halaman boleh), satu kolom di ponsel | 1 |
| Form | Validasi server untuk setiap medan | Sudah ada (zod di A5); validasi klien hanya kenyamanan, batasnya sama | 1 |
| Form | Galat aturan bisnis 422 dengan kode | Kode medan dipetakan ke kamus dan ditaruh di medannya; lainnya pesan umum | 1 |
| Form | Unggahan | Tidak relevan: tanpa unggahan | - |
| Form | Peringatan perubahan belum disimpan | Tidak dibuat: form singkat di halaman publik; isian tidak hilang saat gagal | 1 |
| Form | Cegah kirim ganda | Tombol nonaktif dengan teks "Mengirim", lebar tetap | 1 |
| Form | Gulir dan fokus ke galat pertama | Ditambahkan ke `ContactForm` (`shouldFocusError` react-hook-form) | 1 |
| Form | Sesudah sukses | Pesan sukses `aria-live` di tempat (situs publik tanpa toast), form dikosongkan, tidak ada daftar untuk disegarkan | 1 |
| Form | Otorisasi kirim di server | Publik dengan CSRF dan batas laju; pengunjung tidak bisa membaca atau menyunting pesan | 1 |
| Form | Baris massal | Tidak relevan | - |
| Permintaan fitur | Izin atau persetujuan | Data pribadi di form: kalimat pemakaian di bawah form; tanpa izin peramban dan tanpa cookie baru selain `jangkar_csrf` yang sudah ada | 1 |
| Permintaan fitur | Cadangan saat layanan gagal | Kamus `contacts`, konstanta `HQ` (K14); peta gagal tetap menyisakan fakta (K7); form gagal mengajak ke WhatsApp (K10) | 1 |
| Permintaan fitur | Indikator di UI | Catatan koordinat perkiraan, status kirim `aria-live`, tombol "Mengirim" | 1 |
| Permintaan fitur | State kosong dan error | Per container di Pohon UI (U2 sampai U8) | 1 |
| Permintaan fitur | Dampak ke kueri dan index; volume | Tiga GET yang sudah berjalan, di-cache 300 detik; POST kontak beberapa per bulan (3 pesan sejauh ini) | 1 |
| Permintaan fitur | Dampak ke aturan, role, atau data yang ada | Data: migrasi tambah seksi `contacts`, PINDAH 21 medan dari `contact`, salin 3 medan dari `outlet` (SQL ditunjukkan ke Ferdi); seksi lama `contact` dan `outlet` yatim (Q-082); tanya jawab (Q-064); jam buka berbeda (Q-081) | 3 |
| Permintaan fitur | Biaya | Tanpa layanan berbayar; ubin OSM gratis dengan atribusi; Turnstile atau layanan antispam tidak diusulkan | 1 |
| Layar atau alur ponsel | Titik masuk | Header, menu ponsel, "Hubungi kami" di beranda dan Tentang, "Lihat lokasi dan kontak" di Produk dan Menu, mesin pencari | 1 |
| Layar atau alur ponsel | Kebijakan kembali | Riwayat peramban biasa; kirim form tidak menambah entri riwayat | 1 |
| Layar atau alur ponsel | Overlay tertutup dengan kembali | Hanya menu ponsel F-01, tidak berubah | 1 |
| Layar atau alur ponsel | Alur selesai membersihkan tumpukan | Tidak relevan: satu langkah | - |
| Layar atau alur ponsel | Input belum disimpan | Isian bertahan selama halaman terbuka dan saat kirim gagal; tidak disimpan saat pengunjung pergi (data pribadi tidak ditaruh di penyimpanan peramban) | 1 |
| Layar atau alur ponsel | State yang disimpan saat kembali | Posisi gulir dipulihkan peramban | 1 |
| Layar atau alur ponsel | State yang sengaja tidak disimpan | Isian form dan status kirim | 1 |
| Layar atau alur ponsel | Suntingan di tumpukan lebih dalam | Tidak relevan | - |
| Layar atau alur ponsel | Offline, lambat, gagal | Halaman statis ISR; peta malas; kirim gagal ditangani (K10) | 1 |
| Layar atau alur ponsel | Izin perangkat | Tidak relevan: tanpa lokasi peramban; petunjuk arah diserahkan ke Google Maps | - |
| Layar atau alur ponsel | Parameter deep link | Locale divalidasi per folder; hash `#lokasi`, `#pesan`, `#tanya`, `#kanal` dengan `scroll-margin-top` 96 px | 1 |
| Layar atau alur ponsel | Tata letak ponsel, area aman, teks besar | Satu kolom di 360 px, input 16 px supaya iOS tidak memperbesar, medan aktif tidak tertutup papan ketik | 1 |
| Layar atau alur ponsel | Kontrak navigasi dan uji alur | Tanpa kontrak (satu halaman); uji alur form V6, V7 | 1 |

Checklist halaman daftar, detail berelasi, catatan keuangan, dan uang tidak cocok: halaman ini bukan daftar, bukan detail entitas, dan tidak memindah nilai.

</details>

### Rencana

- Migrasi data seksi isi `contacts`: 32 medan baru dari copy deck, pindah 21 medan `form.*` dari `contact`, salin 3 medan dari `outlet`; dijalankan lewat MCP `supabase` sesudah Ferdi membaca SQL-nya (T1). Kamus cadangan `contacts` id dan en, `contact.form` pindah ke sana (T2).
- Fungsi murni tanya jawab (`faqItems`) dan aksi kepala (`headActions`) dengan uji unit (T3).
- Komposisi halaman lewat `design-composition` (T4), lalu seksi (T5), form dan peta (T6), rute dan halaman (T7).
- Hapus `ContactSection`, `OutletSection`, dan CSS yang hanya mereka pakai (T8).
- Buka blokir prefetch Kontak (pembungkus `check-layout-noprefetch.mjs` tidak lagi dibutuhkan untuk halaman mana pun), pemeriksaan tata letak, LCP, gerak dikurangi, 360 px, alur form ke API lokal, `security-audit` mode panduan atas form, visual QA sekali jalan, gate visual (T9); dokumen (T10).

### Usulan tambahan (centang yang disetujui)

- [x] (Disetujui Ferdi 2026-12-04, T11.) **Honeypot antispam di form.** Satu medan tersembunyi (`website`) yang tidak terlihat dan tidak terjangkau Tab; bila terisi, API menjawab 201 tanpa menyimpan, jadi bot tidak tahu ia tertolak. Butuh: satu baris di skema zod API (`website` opsional, panjang 0), satu uji Supertest, satu medan di `ContactForm`. Tanpa layanan luar, tanpa biaya, tanpa beban pengunjung. Alasan: endpoint ini satu-satunya tulis anonim, dan batas laju melemah per instance di Vercel. Pilihan lain yang tidak diusulkan: Turnstile (akun Cloudflare dan skrip pihak ketiga, tingkat 3).
- [x] (Disetujui Ferdi 2026-12-04, T12.) **Tautan langsung ke form dan peta dari halaman lain.** "Lihat lokasi dan kontak" di Produk dan Menu menuju `#lokasi`, "Hubungi kami" di Tentang menuju kepala. Butuh: tiga baris `pathFor(..., "lokasi")` di modul Produk dan Menu. Tanpa ini pengunjung yang mencari alamat mendarat di kepala dan menggulir satu layar.

### Butuh konfirmasi

Ditulis juga di `docs/questions-for-client.md`.

- **Q-064, Ferdi (untuk owner). Tanya jawab faktual di Kontak.** **Dijawab 2026-12-04: ya, lima pasangan.** Status asumsi sejak PRD. Usulan: ya, lima pasangan (alamat, jam buka, cara membeli biji, grosir dan reseller, pesan antar), pertanyaan dan jawaban disunting owner di `/content`; alamat dan jam dijawab dari data outlet. Pilihan lain: tanpa tanya jawab di rilis pertama (F-09 ditunda).
- **Q-081, owner. Jam buka HQ.** **Dijawab 2026-12-04 (Ferdi): tayang apa adanya, owner membetulkan di `/outlet` sebelum rilis.** Panel `/outlet` menyimpan "Buka Setiap Hari, 08.00 sampai 20.00" (id) dan "Open Everyday, 07.00 to 20.00" (en). Salah satunya keliru, dan halaman ini menampilkan keduanya apa adanya. Usulan: tayang apa adanya, owner membetulkan di `/outlet` sebelum rilis (tugas hari rilis, tidak memblokir build). Pilihan lain: Ferdi tahu jam yang benar dan membetulkannya sekarang lewat satu UPDATE.
- **Q-082, Ferdi. Seksi isi lama `contact` dan `outlet`.** **Dijawab 2026-12-04: arsip lalu hapus saat rilis**, tugas hari rilis. Sesudah T1, `contact` tinggal 4 medan teks seed dan `outlet` 6 medan; tidak ada komponen yang membacanya. Usulan: arsip lalu hapus pada hari rilis, sama dengan Q-072, Q-076, Q-077, Q-080.
- **Migrasi isi `contacts` ke basis data produksi** mengikuti Q-071 (SQL ditunjukkan ke Ferdi sebelum dijalankan). Seperti F-05, ia juga MEMINDAH baris (21 medan `form.*`). T1 berhenti untuk persetujuan SQL.
- **Koordinat HQ dan surel resmi, owner.** Tugas owner yang sudah tercatat di `CLAUDE.md` (butir 3 dan 6). Halaman menangani keduanya (K4, K5, surel tidak tampil). Tidak memblokir.

### Konflik yang dilaporkan

- **Prompt sesi: "sosial media hanya yang terisi (Instagram)".** Basis data hari ini juga berisi TikTok `@kupijangkar`. Aturan "hanya yang terisi" tetap dipakai, jadi TikTok tampil. Q-021 menyebut "kupijangkar" alias dan handle, tidak dipakai sebagai nama di teks; ia tampil hanya sebagai label tautan TikTok, bukan nama Jangkar.
- **`CLAUDE.md` butir 5 menyebut hanya Instagram yang punya data nyata.** Sudah tidak benar; T10 membetulkannya.
- **IA lama (`information-architecture.md`): "Careers, FAQ, Testimonials: tambahkan bila ada isi yang benar".** PRD F-09 (input §7, GEO) menambahkan tanya jawab berisi fakta. Tidak bertentangan selama jawabannya hanya fakta terkonfirmasi (R-085); dibawa ke Q-064.
- **`ContactBand` beranda menautkan Instagram tanpa memeriksa skema `https:`**, sedangkan toko memeriksanya. Halaman ini memeriksa keduanya; `ContactBand` tidak diubah di spec ini (beranda sudah lulus gate), dicatat untuk F-08 atau tahap 8.

## Rencana tugas

| T | Tugas | Bergantung pada | File | Pelaksana | Bukti |
| --- | --- | --- | --- | --- | --- |
| T1 | Migrasi data untuk D1: satu baris `page_section` `contacts`; pindah 21 baris `page_content` `form.*` dari seksi `contact` ke `contacts` (`update ... set section_id`), sort_order disusun ulang; salin `outlet.directions`, `outlet.mapLabel`, `outlet.mapPending` ke `visit.*` per locale; 32 medan baru dengan jenisnya dan terjemahan id dan en dari copy deck; idempoten (`on conflict do nothing`, pemindahan hanya bila baris masih di `contact`); ditunjukkan ke Ferdi lalu dijalankan lewat MCP `supabase` proyek, tidak paralel dengan migrasi lain | - | `supabase/migrations/20261203_0500_contacts_content.sql` | utama | V9 |
| T2 | Kamus cadangan `contacts` (semua kunci copy deck) id dan en; `contact.form` dipindah ke `contacts.form` beserta tipenya; uji penimpaan kunci `contacts.*` | - | `apps/web/i18n/dictionaries/id.ts`, `apps/web/i18n/dictionaries/en.ts`, `apps/web/i18n/site-dictionary.test.ts` | utama | V1, V10 |
| T3 | Fungsi murni untuk U2 dan U7: `faqItems(copy, outlet)` (alamat dan jam dari D3 dengan `hoursSentence`, tiga pasangan dari isi, pasangan berpertanyaan atau berjawaban kosong dibuang), `headActions(contact, message)` (WhatsApp lewat `wholesaleHref`, jatuh ke telepon, lalu kosong), `safeSocial(social)` (hanya `https:`); uji unit dengan data hari ini dan kasus kosong | - | `apps/web/modules/contact/lib/contact-page.ts`, `apps/web/modules/contact/lib/contact-page.test.ts` | builder | V2, V3 |
| T4 | Komposisi lewat `design-composition` (langkah 1 sampai 4): kepala, lokasi dengan peta, form, tanya jawab, kanal; elemen pendukung S1 (aset yang ada, tanpa aset baru, Q-028); cetak biru dengan penempatan ponsel; inventaris CTA Kontak | - | `docs/design/sections/kontak.md` | utama | tidak perlu: dokumen, diperiksa di gate visual |
| T5 | Seksi U2, U3, U5, U7, U8 menurut cetak biru T4 | T2, T3, T4 | `apps/web/modules/contact/sections/ContactHead.tsx`, `apps/web/modules/contact/sections/VisitSection.tsx`, `apps/web/modules/contact/sections/MessageSection.tsx`, `apps/web/modules/contact/sections/FaqSection.tsx`, `apps/web/modules/contact/sections/ChannelsBand.tsx`, `apps/web/modules/contact/sections/contact.css` | utama | V1, V4, V11, V12 |
| T6 | Form dan peta U4, U6: pindah `ContactForm` dan `OutletMap` ke `modules/contact/components/`; form membaca `contacts.form`, fokus ke galat pertama, pemetaan kode 422, isian tetap saat gagal; `LazyMap` dengan `IntersectionObserver` dan kotak bertinggi tetap, z-index Leaflet dikurung | T2, T4 | `apps/web/modules/contact/components/ContactForm.tsx`, `apps/web/modules/contact/components/OutletMap.tsx`, `apps/web/modules/contact/components/LazyMap.tsx` | utama | V5, V6, V7, V8 |
| T7 | Rute dan halaman U1: `kontak/page.tsx` (hanya `id`) dan `contact/page.tsx` (hanya `en`), lainnya `notFound`; metadata dengan canonical dan hreflang; `ContactPage` mengambil D1, D2, D3 bersamaan, menyusun seksi dan U9 | T5, T6 | `apps/web/app/(site)/[locale]/kontak/page.tsx`, `apps/web/app/(site)/[locale]/contact/page.tsx`, `apps/web/modules/contact/ContactPage.tsx` | utama | V1, V11 |
| T8 | Hapus `ContactSection.tsx` dan `OutletSection.tsx` sesudah grep pemakai nol, beserta selektor CSS yang hanya mereka pakai (`cform-*` dipindah ke `contact.css`, `outlet-*` yang dipakai peta ikut pindah); kamus lama `contact` dan `outlet` TETAP (Q-082) | T7 | `apps/web/modules/home/components/ContactSection.tsx`, `apps/web/modules/home/components/OutletSection.tsx`, `apps/web/app/globals.css` | utama | V13 |
| T9 | Pemeriksaan (termasuk V15 dan tautan T12): `check-layout.mjs` langsung (tanpa pembungkus) untuk semua halaman situs; LCP dan CLS (`tools/web/measure-lcp.mjs`); gerak dikurangi; 360 px; alur form ke API lokal (sukses, galat klien, 422, 429, API mati); peta malas dan gagal; tautan dari halaman lain; tangkapan (`tools/web/capture-kontak.mjs` dari `capture-tentang.mjs`); `security-audit` mode panduan atas form; visual QA sekali jalan; gate visual Ferdi | T7, T8, T11, T12 | `tools/web/check-layout-noprefetch.mjs`, `tools/web/capture-kontak.mjs`, `docs/features/06-kontak.md` | utama | V4, V5, V6, V7, V8, V11, V12, V14, V15 |
| T11 | Honeypot (usulan disetujui): medan `website` opsional di skema zod `ContactInput` (panjang 0 lolos validasi; terisi berarti jawab 201 `{ received: true }` tanpa insert, tanpa membedakan respons); uji Supertest untuk kosong dan terisi; medan tersembunyi di `ContactForm` (`aria-hidden`, `tabIndex={-1}`, `autoComplete="off"`, di luar layar lewat CSS, bukan `display:none`) | T6 | `apps/api/src/modules/contact/contact.routes.ts`, `apps/api/src/modules/contact/contact.routes.test.ts`, `apps/web/modules/contact/components/ContactForm.tsx` | utama | V15 |
| T12 | Tautan langsung (usulan disetujui): `contactHref` di Produk dan Menu menjadi `pathFor("contact", locale, "lokasi")`; Tentang dan beranda tetap ke kepala | T7 | `apps/web/modules/products/ProductsPage.tsx`, `apps/web/modules/menu/MenuPage.tsx` | utama | V11 |
| T10 | Dokumen: `CLAUDE.md` (halaman Kontak, seksi `contacts`, sosial terisi Instagram dan TikTok, `check-layout` tanpa pembungkus), `direction.md` (inventaris CTA Kontak), PRD catatan F-06 dan F-09, cetak biru bila berubah saat QA | T9 | `CLAUDE.md`, `docs/design/direction.md`, `docs/01-prd.md` | utama | tidak perlu: dokumen, diperiksa di gate |

## Test

| V | Kriteria | Skenario | Jenis | Hasil yang diharapkan |
| --- | --- | --- | --- | --- |
| V1 | K1, K15 | Bangun web dengan API lokal, buka `/id/kontak`, `/en/contact`, `/id/contact`, `/en/kontak` | browser | h1, lede, tombol WhatsApp per bahasa; `lang` benar; pengalih bahasa ke pasangan; dua alamat terakhir 404 |
| V2 | K2, K3 | `headActions` dengan WhatsApp `wa.me`, WhatsApp kosong dan telepon ada, WhatsApp `https://contoh.com`, keduanya kosong | unit | `wa.me` berpesan; `tel:`; `tel:` (alamat bukan WhatsApp ditolak); tanpa aksi |
| V3 | K12, K13 | `faqItems` dengan data hari ini, jam kosong, jawaban grosir kosong; `safeSocial` dengan `http:` dan `javascript:` | unit | Lima pasangan, jawaban jam tanpa "Buka Buka"; pasangan jam tidak ada bila jam kosong; pasangan grosir tidak ada; tautan non-`https:` dibuang |
| V4 | K4, K5 | Dev 3300: periksa `href` "Buka di Google Maps" dengan `coords_approximate` menyala, lalu dengan data uji lokal yang mematikannya | browser | Menyala: `query=` alamat teks dan catatan perkiraan tampil; mati: `query=lat,lng` tanpa catatan |
| V5 | K6, K7 | Catat permintaan jaringan saat muat dan sesudah menggulir ke `#lokasi`; blokir `tile.openstreetmap.org` | browser | Chunk Leaflet dan ubin tidak diminta di muat awal; diminta saat seksi mendekat; diblokir: kotak tetap, fakta dan tombol arah berfungsi, CLS tetap di bawah 0,1 |
| V6 | K8 | Isi form benar di `/id/kontak` dengan API lokal; periksa `/pesan` panel | browser | Tombol "Mengirim" nonaktif selebar semula; 201; form kosong; pesan sukses diumumkan; pesan baru tampil berstatus baru |
| V7 | K9, K10, K11 | Kirim kosong; surel salah; pesan 9 karakter; API dimatikan; enam kiriman dalam 10 menit | browser | Galat per medan tanpa permintaan jaringan dan fokus di medan pertama; API mati: `form.failure` dengan isian utuh; kiriman keenam: `form.rateLimited` |
| V8 | K6, K18 | Tab dari header sampai form dan tautan kanal di 1440 dan 390; buka menu ponsel di atas seksi peta | browser | Cincin fokus `--signal` di setiap elemen; peta tidak menangkap fokus papan ketik tanpa keluar; menu ponsel dan header di atas peta |
| V9 | K1, K16 | Jalankan migrasi T1; hitung medan `contacts`, `contact`, `outlet`; ubah `contacts.head.lede` lewat `/content`, hapus cache fetch, bangun ulang | feature | `contacts` 56 medan, `contact` 4, `outlet` 6; 21 medan `form.*` dengan terjemahannya utuh; `visit.*` tersalin; halaman memuat lede baru |
| V10 | K1, K15 | Uji penimpaan kamus `contacts.*` di `site-dictionary.test.ts`: kunci menimpa, medan kosong jatuh ke kamus | unit | Lulus bersama uji yang ada |
| V15 | K20 | Supertest: POST `/contact` dengan `website` kosong dan terisi; browser: Tab melewati form, pembaca layar (pohon aksesibilitas) | unit | Kosong: baris tersimpan; terisi: 201 tanpa baris baru; medan tidak terjangkau Tab dan tidak ada di pohon aksesibilitas |
| V11 | K13, K17, K21 | Klik sosial dan toko di `/id/kontak`; dari `/id`, `/id/produk`, `/id/menu`, `/id/tentang` ketuk tautan Kontak dan "Hubungi kami" atau "Lihat lokasi dan kontak" | browser | Instagram dan TikTok di tab baru, toko tidak tampil (kosong hari ini); semua tautan mendarat di Kontak, tidak 404; dari Produk dan Menu mendarat di `#lokasi` dengan judulnya terlihat |
| V12 | K18, K19 | `check-layout.mjs` 1440 dan 390 untuk kedua alamat; 360 px gerak menyala dan dikurangi: `scrollWidth`, target sentuh, ukuran huruf input | browser | Tanpa `gagal`; satu h1; heading berurutan; label terikat; `data-form` dan `data-motion-mode` di setiap seksi; `scrollWidth` 360; target minimal 44 px, tombol utama 52 px; input 16 px |
| V13 | K14 | Sesudah T8: grep `ContactSection`, `OutletSection`, `modules/home/components/ContactForm`, `modules/home/components/OutletMap`; typecheck, lint, vitest, `turbo run build --force`; build dengan `API_ORIGIN` mati | unit | Grep nol di sumber; keempatnya hijau; build cadangan lolos memakai kamus dan `HQ` |
| V14 | K19 | Profil 4G, CPU 4x, build produksi, 360 dan 1440 (`tools/web/measure-lcp.mjs`), gerak menyala dan dikurangi | browser | LCP di bawah 2,5 s; CLS di bawah 0,1; elemen LCP bukan peta |

## Hasil build (2026-12-04, Opus 5.5)

| V | Hasil | Bukti |
| --- | --- | --- |
| V1 | lulus | `/id/kontak` dan `/en/contact` 200, `/id/contact` dan `/en/kontak` 404 (build produksi 3301) |
| V2, V3 | lulus | `contact-page.test.ts` 13 uji (termasuk `directionsHref`) |
| V4 | lulus | `capture-kontak.mjs`: `query=` alamat teks, catatan perkiraan tampil. Jalur koordinat tepat diuji unit (data uji lokal tidak dibuat: basis data hanya produksi) |
| V5 | lulus | 1440: nol permintaan Leaflet dan ubin sampai `load`; 390: nol dalam 3 s tanpa gulir; ubin diblokir: kotak 460 ke 460 px, fakta dan arah tetap |
| V6 | sebagian | Alur UI lulus dengan respons tiruan (Mengirim nonaktif, lebar 200 ke 200, form kosong, diumumkan). Kiriman sungguhan ke `/pesan` TIDAK dijalankan: API lokal menulis ke basis data produksi. Penyimpanan diuji Supertest |
| V7 | lulus | Galat klien tanpa jaringan dan fokus ke medan pertama; jaringan putus, 503, 429, dan 422 (dipetakan ke medan) dengan respons tiruan; 429 sungguhan diuji Supertest |
| V8 | lulus | Header di atas peta; peta `keyboard: false`, `role="region"`; menu ponsel lewat `check-layout` |
| V9 | lulus | `contacts` 56 medan, `contact` 4, `outlet` 6, masing-masing id dan en. Penyuntingan `/content` (K16) belum diuji ulang |
| V10 | lulus | `site-dictionary.test.ts` uji Kontak |
| V11 | lulus | Instagram dan TikTok tab baru, toko tidak tampil; tautan dari `/id`, `/id/tentang`, `/id/produk`, `/id/menu`, `/en/products` 200; `#lokasi` judul di 236 px |
| V12 | lulus kecuali satu | `check-layout` 1440 dan 390 kedua bahasa: satu h1, landmark, label, `data-form` dan `data-motion-mode`, sambungan seksi. Gagal tersisa: "Resolusi media" ubin peta 1x di DPR 1 (di DPR 2 rasio 2, diukur). 360 gerak menyala dan dikurangi: `scrollWidth` 360, target 44, tombol 52, input 16 px |
| V13 | lulus | Grep nol; typecheck, lint, vitest (web 118, api 27) hijau; build dengan `API_ORIGIN` mati lolos memakai kamus dan `HQ` (64 peringatan `[content]`) |
| V14 | lulus | 360: LCP 0,89 s (`p.ct-head-lede`), 1440: 2,26 s (`div.ct-plaque-leaf`), CLS 0, gerak menyala dan dikurangi, kedua bahasa |
| V15 | lulus | Supertest kosong, terisi, spasi, bukan string; browser: Tab melewati honeypot, tidak ada di pohon aksesibilitas |

Temuan di luar cakupan: konstanta cadangan `HQ` berbeda dari basis data (jam "07.00 sampai 23.00", Instagram `@jangkarkeliling.id`); `check-layout` tanpa pembungkus melaporkan gagal lama di beranda (5 sampai 6) dan Menu (tombol utama tidak ditandai), dari halaman yang sudah lulus gate.

## Definition of Done

- [ ] Sesuai feature spec dan kriteria penerimaan; usulan tingkat 2 yang disetujui sudah dikerjakan.
- [ ] Otorisasi dicek di server, query diberi scope pemilik, serta tombol dan menu mengikuti `can`.
- [ ] Validasi server lengkap, dan error tampil di tempat yang benar sesuai tabel pemetaan error.
- [ ] Semua state ada: loading (skeleton), kosong, kosong hasil filter, error, dan tanpa akses.
- [ ] Aturan layout form, drawer, dan tombol dipatuhi; tampilan mobile sudah dicek.
- [x] Halaman utama (dashboard per role, list utama, detail utama) sudah melewati visual QA dan satu putaran polish (`skills/visual-qa/SKILL.md`), dan Ferdi menyetujui tampilannya lewat screenshot desktop dan mobile. Catat tanggal dan catatannya di sini. Gate visual LULUS 2026-12-04 ("oke sudah setuju"): urutan tanya jawab sebelum form, ubin peta 1x di DPR 1, bayang daun plakat hanya desktop.
- [ ] Komposisi memakai komponen penegak: group horizontal dengan `SectionRow`, panel data yang bisa bertambah dengan `DataPanel`, media + field dengan `MediaFieldGroup`, select orang dengan `entity="user"`, input satu baris berikon, container sesuai tabel di `references/frontend/ui-behavior.md`, dan tanpa angka z-index manual.
- [ ] Tanggal, uang, dan zona waktu memakai helper.
- [ ] Tidak ada N+1 query, list memakai pagination atau limit, dan index untuk filter dan sort tersedia.
- [ ] Upload mengikuti aturan keamanan dan lifecycle.
- [ ] Ada test untuk jalur utama dan minimal satu jalur gagal; lint dan typecheck hijau.
- [ ] Keputusan baru dicatat di ADR, dan dokumen yang terdampak sudah diperbarui.

Tambahan proyek:

- [ ] `prefers-reduced-motion` menghasilkan halaman statis bersih.
- [ ] Diuji di 360 px tanpa gulir samping; LCP di bawah 2,5 s di 4G, CLS di bawah 0,1.
- [ ] Kamus dan cadangan tetap ada dan dipakai saat API mati (`CLAUDE.md`).
- [ ] Form mengikuti aturan aksesibilitas `CLAUDE.md`: label terikat, galat berupa teks, fokus terlihat, target sentuh.
- [ ] Visual QA mengikuti cara review Ferdi: sekali jalan, Ferdi yang menilai besar (`tahap-6-perbaikan.md`).
