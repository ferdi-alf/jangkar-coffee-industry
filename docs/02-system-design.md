# System design: Jangkar Coffee Industry, revamp dan Business Intelligence

| | |
| --- | --- |
| Status | Disetujui Ferdi di gate tahap 4 dengan catatan, 2026-11-26 (`gate-log.md`) |
| Tahap pipeline | 4. System design |
| Tanggal | 2026-11-26 |
| Rujukan | `01-prd.md` (F-01 sampai F-52), `domain/rules.md` (R-001 sampai R-087), `domain/glossary.md`, `domain/lifecycle.md`, `questions-for-client.md`, `decisions/0001` sampai `0007`, `discovery/api-feasibility.md`, migrasi di `supabase/migrations/` |
| Model | Opus 5.5, tier strong |

## Gambaran

Sistem tetap tiga bagian di satu repositori: situs publik dan panel di `apps/web` (Next.js 16), REST API di `apps/api` (Express 5), dan Supabase sebagai basis data, Auth, dan Storage. Peramban hanya bicara ke origin situs; `/api/*` diteruskan ke proyek API (`DEPLOY.md`). Rancangan ini menambah tiga hal tanpa mengubah cara kerja yang ada:

1. **Situs lima halaman** membaca isi, FAQ, dan metadata per halaman dari basis data, dengan kamus dan konstanta tetap sebagai cadangan saat API mati ketika build (R-085).
2. **Panel** mendapat pengalih "Kelola situs" dan "Bisnis" (Q-038). Halaman yang berjalan tetap di rutenya.
3. **Modul BI** di API: data kanal masuk sebagai catatan mentah, diproyeksikan menjadi pesanan, lalu dibukukan sebagai peristiwa keuangan dengan nilai berversi (ADR-0004). Laporan bulan terbuka dibaca dari nilai yang aktif, bulan tertutup dari potretnya.

```mermaid
flowchart LR
  A[Berkas laporan resmi] -->|impor owner| R[raw_record]
  B[API platform, nanti] -->|jadwal 04.00 WIB| R
  R -->|proyeksi| O[sales_order, item, voucher, pencairan]
  S[Isian owner bertanggal] --> E
  O -->|mesin hitung| E[financial_entry dan nilainya]
  E --> L[Laporan bulan terbuka]
  E -->|tutup bulan| P[accounting_period_snapshot]
  P --> M[Laporan bulan tertutup]
```

Batas yang mengikat semua bagian: Vercel Hobby (satu cron per hari dengan toleransi 59 menit, function paling lama 300 detik, body 4,5 MB) dan Supabase Free (500 MB, tanpa cadangan otomatis), ADR-0001.

## Keputusan kelas B

| Keputusan | Pilihan | Sumber | ADR |
| --- | --- | --- | --- |
| Model role | Dua peran tetap, `owner` dan `staff`, satu peran per akun. Hak akses diperiksa lewat permission key yang dipetakan ke peran di satu berkas kode (`shared/constants/permissions.ts`), bukan nama peran di setiap rute | Q-001, Q-002 | - |
| Tenancy | Satu organisasi. Laporan per kanal penjualan; QRIS dipisah Outlet HQ Sako dan Jangkar Keliling bila datanya menunjukkan QRIS yang dipakai | Q-004 | - |
| Tipe ID | UUID `gen_random_uuid()` di semua tabel, termasuk tabel BI | Brief B3a (sistem berjalan) | - |
| Kebijakan hapus | Katalog dan pesan kontak dihapus permanen seperti sekarang. Di BI, owner boleh menghapus isian owner dan batch impor yang salah, dan setiap penghapusan tercatat. Pesanan, peristiwa keuangan, pencairan, dan catatan mentah tidak pernah dihapus satu per satu; mereka hanya hilang bersama batch impornya | Q-003, R-065, R-068 | ADR-0004 |
| Metode login dan API mobile | Surel dan kata sandi lewat Supabase Auth, token di cookie httpOnly `SameSite=Lax` yang dipasang API lewat proksi origin situs. Tanpa API mobile | Brief B4 (sistem berjalan) | - |
| Zona waktu | Semua waktu disimpan `timestamptz` UTC. Tanggal laporan, batas versi, dan bulan buku dihitung dalam `Asia/Jakarta` | Brief B5, R-025 | - |
| Mata uang dan bahasa | Rupiah utuh: `bigint` untuk jumlah dan nilai komponen, `integer` untuk harga satuan katalog yang sudah ada. Persen disimpan sebagai basis poin `integer` (35,00 persen = 3500). Situs `id` dan `en`, panel bahasa Indonesia | Brief B6, R-030 | - |
| Hosting | Vercel, dua proyek (web dan API) dari satu repositori. Rancangan muat di paket Hobby | Q-065 | ADR-0001 |
| Kemampuan server | Serverless: satu cron harian, function paling lama 300 detik (anggaran kerja 240 detik), body paling besar 4,5 MB (unggahan dibatasi 4 MB), tanpa proses yang tetap jalan, tanpa Redis, tanpa antrean. Node 24 | Q-065, dokumentasi Vercel (2026-11-26) | ADR-0001, ADR-0007 |
| Lokasi database | Supabase `fylxkwqwuaidbfpmdwhu`, paket Free (500 MB, tanpa cadangan otomatis). Modul BI memakai koneksi Postgres langsung lewat pooler mode transaksi; modul lama tetap `supabase-js` | Q-066, brief B7b | ADR-0001, ADR-0003 |
| Cadangan data | Ekspor manual mingguan terenkripsi oleh Ferdi, disimpan di luar Supabase, termasuk isi bucket `import-files` | Q-006, Q-067 | ADR-0002 |
| Pembaruan data | Sekali sehari pukul 04.00 WIB (berjalan sampai 04.59) untuk hari sebelumnya, ambil ulang manual untuk kanal yang mendukung, impor saat diunggah | Q-005 | ADR-0001 |
| Volume | 1.000 sampai 5.000 transaksi per bulan di semua kanal. Tanpa riwayat; data mulai dari saat dashboard dipakai | Q-013, Q-014 | - |
| Layanan berbayar pihak ketiga | Tidak ada. Tanpa agregator (Q-019), tanpa pengirim surel atau WhatsApp (Q-057, Q-059), tanpa cadangan berbayar (Q-006). API resmi platform gratis tapi butuh pendaftaran oleh owner (`docs/external-services.md`) | Q-019, Q-057, Q-059, Q-006 | - |

## Model data

Konvensi skema yang berjalan dipertahankan: tabel tunggal snake_case, UUID, `created_at` dan `updated_at` dengan pemicu `set_updated_at()`, `check` untuk kode status, RLS menyala tanpa policy di setiap tabel (API memakai kunci rahasia atau koneksi pemilik tabel, jadi kunci publik tidak membaca apa pun).

### Tabel yang berjalan

Tidak ada kolom yang dihapus atau diganti namanya. Rutenya juga tetap, karena redesign panel mempertahankan setiap halaman (input §8, §10).

| Tabel | Perubahan | Fitur |
| --- | --- | --- |
| `category`, `category_translation` | tidak ada | F-14 |
| `product`, `product_translation`, `product_variant`, `product_channel`, `product_marketplace_link` | tidak ada. Penggabungan dua Americano (Q-035) adalah operasi data oleh owner di `/menu` | F-02, F-03, F-04, F-15 sampai F-18 |
| `outlet`, `outlet_translation` | tidak ada | F-06, F-19 |
| `page_section`, `page_content`, `page_content_translation` | baris seksi baru untuk halaman Produk, Menu, Tentang, dan Kontak, lewat migrasi data saat fitur situs dibangun | F-01 sampai F-06, F-20 |
| `media`, `media_translation` | tidak ada | F-15, F-18, F-20 |
| `timeline_entry`, `timeline_entry_translation` | tidak ada | F-05, F-21 |
| `site_seo`, `site_seo_translation` | tetap sebagai setelan seluruh situs (nama organisasi, logo, favicon, URL). Judul dan deskripsi beranda tetap di sini; halaman lain di seksi isi `*.meta.*` (`page_seo` tidak dibangun, Q-084) | F-08, F-22 |
| `site_contact`, `site_social_link` | tidak ada | F-06, F-23 |
| `contact_message` | tidak ada | F-06, F-24 |
| `site_visit` | tidak ada | F-13 |
| `admin_user` | tidak ada | F-10 sampai F-12 |
| `audit_log` | tidak ada. Tetap jejak isi situs untuk F-13, yang juga dibaca staff. Jejak keuangan **sengaja di tabel lain** (`finance_audit_log`), supaya kueri yang dibaca staff tidak pernah bisa memuat baris keuangan (R-066) | F-13 |

### Diagram relasi

Satu garis per foreign key. Tabel situs yang tidak berubah tidak digambar ulang, kecuali yang dirujuk tabel baru.

```mermaid
erDiagram
  faq_entry ||--o{ faq_entry_translation : diterjemahkan
  page_seo ||--o{ page_seo_translation : diterjemahkan

  channel_source ||--o{ sales_channel : memasok
  channel_source ||--o{ qris_terminal : memiliki
  sales_channel ||--o{ qris_terminal : menandai
  admin_user ||--o{ qris_terminal : menandai

  channel_source ||--o{ sync_run : menjalankan
  admin_user ||--o{ sync_run : meminta
  channel_source ||--o{ import_batch : menerima
  admin_user ||--o{ import_batch : mengunggah
  admin_user ||--o{ import_batch : mengomit
  admin_user ||--o{ import_batch : menghapus
  import_batch ||--o{ import_batch_error : mencatat

  channel_source ||--o{ raw_record : mengirim
  import_batch ||--o{ raw_record : membawa
  sync_run ||--o{ raw_record : mengambil

  channel_source ||--o{ sales_order : mencatat
  sales_channel ||--o{ sales_order : menampung
  qris_terminal ||--o{ sales_order : menerima
  sales_order ||--o{ sales_order_item : berisi
  product ||--o{ sales_order_item : dipetakan
  product_variant ||--o{ sales_order_item : dipetakan
  sales_order ||--o| voucher : adalah

  channel_source ||--o{ product_mapping : memetakan
  product ||--o{ product_mapping : tujuan
  product_variant ||--o{ product_mapping : tujuan
  admin_user ||--o{ product_mapping : memetakan

  channel_source ||--o{ settlement_batch : mencairkan
  settlement_batch ||--o{ settlement_line : merinci
  sales_order ||--o{ settlement_line : dicairkan
  sales_order ||--o{ settlement_explanation : dijelaskan
  settlement_batch ||--o{ settlement_explanation : dijelaskan
  admin_user ||--o{ settlement_explanation : menulis

  product ||--o{ product_cost_version : bermodal
  product_variant ||--o{ product_cost_version : bermodal
  admin_user ||--o{ product_cost_version : mengisi
  admin_user ||--o{ product_cost_version : menghapus
  product ||--o{ product_price_version : berharga
  product_variant ||--o{ product_price_version : berharga
  sales_channel ||--o{ product_price_version : berlaku
  admin_user ||--o{ product_price_version : mengisi
  admin_user ||--o{ product_price_version : menghapus
  admin_user ||--o{ qris_cost_rate_version : mengisi
  admin_user ||--o{ qris_cost_rate_version : menghapus
  admin_user ||--o{ margin_target_version : mengisi
  admin_user ||--o{ margin_target_version : menghapus
  sales_channel ||--o{ pbjt_setting_version : berlaku
  admin_user ||--o{ pbjt_setting_version : mengisi
  admin_user ||--o{ pbjt_setting_version : menghapus
  admin_user ||--o{ pkp_status_version : mengisi
  admin_user ||--o{ pkp_status_version : menghapus
  sales_channel ||--o{ settlement_late_threshold_version : berlaku
  admin_user ||--o{ settlement_late_threshold_version : mengisi
  admin_user ||--o{ settlement_late_threshold_version : menghapus

  product ||--o{ owner_deduction : terkait
  admin_user ||--o{ owner_deduction : membuat
  owner_deduction ||--o{ owner_deduction_channel : berlaku
  sales_channel ||--o{ owner_deduction_channel : dikenai
  owner_deduction ||--o{ owner_deduction_version : berversi
  admin_user ||--o{ owner_deduction_version : mengisi
  admin_user ||--o{ owner_deduction_version : menghapus

  sales_order ||--o{ qris_refund : direfund
  admin_user ||--o{ qris_refund : mencatat
  admin_user ||--o{ qris_refund : menghapus

  sales_order ||--o{ financial_entry : dibukukan
  settlement_line ||--o{ financial_entry : dibukukan
  financial_entry ||--o{ financial_entry : membalik
  qris_refund ||--o| financial_entry : dibukukan
  financial_entry ||--o{ financial_entry_value : bernilai
  sales_channel ||--o{ financial_entry_value : menampung
  qris_cost_rate_version ||--o{ financial_entry_value : dipakai
  pbjt_setting_version ||--o{ financial_entry_value : dipakai
  financial_entry_value ||--o{ financial_entry_item_value : merinci
  sales_order_item ||--o{ financial_entry_item_value : dihitung
  product_cost_version ||--o{ financial_entry_item_value : dipakai
  financial_entry_value ||--o{ financial_entry_owner_deduction : memuat
  owner_deduction_version ||--o{ financial_entry_owner_deduction : dipakai

  admin_user ||--o{ accounting_period : menutup
  admin_user ||--o{ accounting_period : membuka
  accounting_period ||--o{ accounting_period_snapshot : dipotret
  admin_user ||--o{ accounting_period_snapshot : memotret

  admin_user ||--o{ finance_audit_log : melakukan

  channel_source ||--o| channel_credential : terhubung
  admin_user ||--o{ channel_credential : menghubungkan
  channel_source ||--o{ webhook_event : mengirim
  raw_record ||--o| webhook_event : menyimpan
```

Kolom pelaku (`*_by`) menunjuk `admin_user(user_id)` dengan `on delete set null`, karena akun panel boleh dihapus (R-084). Jejak keuangan menyimpan surel pelakunya sendiri sehingga tetap terbaca setelah akunnya hilang (R-067).

### Kode komponen uang dan label sumber

Glosarium menamai komponen di `money_component.component` dan labelnya di `money_component.value_source`. Kodenya dipakai apa adanya, tetapi wujudnya menjadi pasangan kolom di `financial_entry_value`: kolom nilai `<komponen>` (`bigint`, bertanda) dan kolom label `<komponen>_source` (ADR-0004).

| Kode komponen | Istilah | Aturan |
| --- | --- | --- |
| `gross_sales` | Penjualan kotor | R-033 |
| `seller_discount` | Diskon ditanggung toko | R-034 |
| `platform_discount` | Diskon ditanggung platform (analisis saja) | R-034 |
| `tax_collected` | Pajak dipungut dari pembeli (PBJT) | R-035, R-077 |
| `commission`, `service_fee`, `payment_fee`, `affiliate_commission`, `shipping_borne`, `other_platform_fee` | Potongan platform | R-038 |
| `tax_withheld` | Pajak dipotong platform | R-062, R-073 |
| `cost_of_goods` | Modal (per produk atau persen modal QRIS). Kode baru untuk istilah glosarium "Modal per produk" | R-046, R-051, R-053 |
| `owner_deduction` | Jumlah potongan owner milik sendiri; rinciannya di `financial_entry_owner_deduction`. Kode baru untuk istilah "Potongan owner" | R-059, R-060 |

Label sumber: `api_actual`, `imported_actual`, `owner_configured`, `estimated`, `unavailable`, `unverified` (R-007). Tiga keadaan nilai dibedakan:

| Nilai | Label | Arti |
| --- | --- | --- |
| angka, termasuk 0 | salah satu label selain `unavailable` | Ada nilai. Nol dari platform adalah data aktual (R-061) |
| `null` | `unavailable` | Tidak tersedia; angka yang membutuhkannya ikut tidak tersedia (R-009) |
| `null` | `null` | Komponen tidak berlaku untuk kanal itu menurut R-069 sampai R-075, misalnya komisi untuk QRIS. Dijumlah sebagai nol dan tidak menurunkan status kualitas |

Pemeriksaan di setiap pasangan kolom: `(nilai is null) or (label is not null and label <> 'unavailable')`, dan `(label = 'unavailable') implies (nilai is null)`.

### Tabel baru: situs

#### faq_entry

Tanya jawab faktual di halaman Kontak (F-09), disunting owner di Isi situs (F-20).

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| sort_order | integer | tidak | default 0 | |
| status | text | tidak | check `draft`, `published` | sama dengan `page_section.status` |
| created_at, updated_at | timestamptz | tidak | | pemicu `set_updated_at` |

#### faq_entry_translation

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| faq_entry_id | uuid | tidak | fk `faq_entry` on delete cascade; unique (faq_entry_id, locale) | |
| locale | locale_code | tidak | | `id` atau `en` |
| question | text | tidak | check 1 sampai 200 karakter | |
| answer | text | tidak | check 1 sampai 1.000 karakter | hanya fakta yang sudah dikonfirmasi (R-085) |

#### page_seo

**Tidak dibangun (Q-084, Ferdi 2026-12-09).** Judul dan deskripsi per halaman sudah tersimpan di seksi isi (`products.meta`, `menus.meta`, `menus.kelilingMeta`, `company.meta`, `contacts.meta`) dan disunting di `/content`; beranda, gambar berbagi, dan izin indeks satu untuk seluruh situs di `site_seo` (`/seo`). Rancangan di bawah disimpan sebagai sejarah.

Metadata per halaman (F-22). Diisi awal dari `site_seo_translation` untuk Beranda.

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| page_key | text | tidak | unique; check `home`, `products`, `menu`, `menu_keliling`, `about`, `contact` | |
| robots_index | boolean | tidak | default true | izin diindeks per halaman |
| og_image_url | text | ya | check `^https://` | gambar berbagi |
| created_at, updated_at | timestamptz | tidak | | |

#### page_seo_translation

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| page_seo_id | uuid | tidak | fk `page_seo` on delete cascade; unique (page_seo_id, locale) | |
| locale | locale_code | tidak | | |
| title | text | tidak | check 1 sampai 160 | sama dengan batas `site_seo_translation` |
| description | text | tidak | check 1 sampai 320 | |
| keywords | text | tidak | default '' | |
| og_title, og_description | text | ya | | |

### Tabel baru: kanal dan sumber data

#### channel_source

Tujuh sumber data kanal, diisi migrasi (glosarium, R-002).

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| code | text | tidak | unique; check `qris_mandiri`, `grabfood`, `gofood`, `shopeefood`, `shopee`, `tokopedia`, `tiktok_go` | |
| name | text | tidak | | |
| has_items | boolean | tidak | | kanal berincian (R-004); false hanya untuk `qris_mandiri` |
| api_available | boolean | tidak | | dokumentasi resmi menyediakan API baca: false untuk `qris_mandiri` (Q-039) dan `shopeefood` (R-072) |
| refetch_supported | boolean | tidak | | ambil ulang per rentang tanggal; false untuk `gofood` karena hanya webhook (R-071) |
| sort_order | integer | tidak | | |
| created_at | timestamptz | tidak | | |

#### sales_channel

Delapan kanal penjualan, diisi migrasi (R-001).

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| code | text | tidak | unique; check `outlet_hq`, `keliling`, `grabfood`, `gofood`, `shopeefood`, `shopee`, `tokopedia`, `tiktok_go` | |
| name | text | tidak | | |
| channel_source_id | uuid | tidak | fk `channel_source` restrict; index | `outlet_hq` dan `keliling` sama-sama `qris_mandiri` |
| sort_order | integer | tidak | | |
| created_at | timestamptz | tidak | | |

#### qris_terminal

Satu QRIS statis di rekening induk Mandiri, ditandai owner (F-52, R-002). Baris dibuat oleh proyeksi saat penanda QRIS pertama kali terbaca di data; owner tidak mengetik penandanya.

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| channel_source_id | uuid | tidak | fk `channel_source` restrict; unique (channel_source_id, terminal_key) | selalu `qris_mandiri` |
| terminal_key | text | tidak | | penanda QRIS seperti tertulis di laporan Livin' Merchant; bentuknya ditetapkan dari contoh berkas (Q-018) |
| label | text | ya | check 1 sampai 80 | nama dari owner, misalnya "QRIS toko" |
| sales_channel_id | uuid | ya | fk `sales_channel` restrict | `outlet_hq` atau `keliling` saja (diperiksa service, `INVALID_QRIS_CHANNEL`); null = belum ditandai |
| marked_by | uuid | ya | fk `admin_user` set null | |
| marked_at | timestamptz | ya | | |
| created_at, updated_at | timestamptz | tidak | | |

### Tabel baru: masuknya data

#### sync_run

Satu sinkronisasi API (lifecycle "Sinkronisasi API").

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| channel_source_id | uuid | tidak | fk restrict; index (channel_source_id, started_at desc, id); unique parsial (channel_source_id) where status = 'running' | satu sinkronisasi berjalan per sumber |
| trigger | text | tidak | check `schedule`, `owner`, `webhook` | |
| status | text | tidak | check `running`, `succeeded`, `partial`, `failed` | |
| range_from, range_to | timestamptz | ya | | rentang data yang diminta |
| started_at | timestamptz | tidak | | |
| finished_at | timestamptz | ya | | |
| records_received, records_new | integer | tidak | default 0 | |
| error_code | text | ya | | `AUTH_FAILED`, `RATE_LIMITED`, `PLATFORM_UNAVAILABLE`, `TIMEOUT` |
| error_message | text | ya | | sudah disaring: tanpa token, kredensial, atau data pembeli |
| rate_limit_remaining | integer | ya | | bila platform mengirimnya (F-45) |
| rate_limit_reset_at | timestamptz | ya | | |
| requested_by | uuid | ya | fk `admin_user` set null | untuk `owner` |

#### import_batch

Satu berkas laporan resmi (lifecycle "Batch impor").

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| channel_source_id | uuid | tidak | fk restrict; index (channel_source_id, uploaded_at desc, id) | |
| report_kind | text | tidak | check `transactions`, `orders`, `settlements`, `vouchers` | jenis laporan; importer per pasangan sumber dan jenis |
| parser_version | text | tidak | | versi importer yang mengurai |
| status | text | tidak | check `uploaded`, `rejected`, `previewed`, `discarded`, `committed`, `voided`; index | |
| file_path | text | tidak | | `import-files/{sumber}/{yyyy}/{mm}/{uuid}.{ext}`, ditentukan backend |
| file_name | text | tidak | | nama asli untuk tampilan saja |
| file_bytes | integer | tidak | check 1 sampai 4.194.304 | 4 MB |
| file_sha256 | text | tidak | index | peringatan "berkas ini pernah diunggah" |
| period_from, period_to | date | ya | | rentang tanggal transaksi di berkas |
| rows_total, orders_new, orders_existing, rows_error | integer | tidak | default 0 | isi pratinjau (R-014) |
| rejected_reason_code | text | ya | | untuk `rejected` |
| uploaded_by | uuid | ya | fk `admin_user` set null | |
| uploaded_at | timestamptz | tidak | | |
| committed_by | uuid | ya | fk `admin_user` set null | |
| committed_at | timestamptz | ya | | |
| discarded_at | timestamptz | ya | | |
| voided_by | uuid | ya | fk `admin_user` set null | |
| voided_at | timestamptz | ya | | |
| void_reason | text | ya | wajib bila `voided` (check) | |

#### import_batch_error

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| import_batch_id | uuid | tidak | fk cascade; index (import_batch_id, row_number) | |
| row_number | integer | tidak | | nomor baris di berkas |
| column_name | text | ya | | |
| error_code | text | tidak | | misalnya `DATE_INVALID`, `AMOUNT_INVALID`, `DUPLICATE_IN_FILE` |
| message | text | tidak | | untuk owner, bahasa Indonesia |

#### raw_record

Isi asli satu catatan dari sumber, tidak pernah ditimpa (glosarium, R-014, R-022).

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| channel_source_id | uuid | tidak | fk restrict; index (channel_source_id, record_kind, external_id, received_at desc) | |
| record_kind | text | tidak | check `order`, `voucher`, `settlement` | |
| external_id | text | tidak | | ID asli. Untuk voucher: hash SHA-256 kode voucher, bukan kodenya |
| content_hash | text | tidak | | hash isi yang sudah dinormalkan |
| payload | jsonb | tidak | | isi sumber **tanpa** nama, telepon, alamat, dan surel pembeli (NFR Data pribadi) |
| ingestion_method | text | tidak | check `api`, `import`, `manual` | |
| import_batch_id | uuid | ya | fk `import_batch` cascade; unique (import_batch_id, record_kind, external_id) | check: terisi tepat bila `import` |
| sync_run_id | uuid | ya | fk `sync_run` set null | |
| source_updated_at | timestamptz | ya | | waktu ubah menurut sumber |
| received_at | timestamptz | tidak | | |
| is_sample | boolean | tidak | default false | data contoh (R-013) |

Aturan simpan: satu baris per kemunculan di satu batch impor, karena batch adalah satuan hapus (R-065). Dari API, catatan yang isinya sama dengan versi API terakhir untuk kunci yang sama tidak disimpan lagi. Catatan dari batch berstatus `previewed` ditulis saat pratinjau dan diabaikan proyeksi sampai batchnya `committed`; batch `discarded` menghapusnya.

### Tabel baru: pesanan

#### sales_order

Satu pesanan, proyeksi dari catatan mentahnya (glosarium, lifecycle "Pesanan" dan "Status settlement pesanan").

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| channel_source_id | uuid | tidak | fk restrict; unique (channel_source_id, external_id) | kunci anti hitung ganda (R-014) |
| external_id | text | tidak | | |
| sales_channel_id | uuid | ya | fk restrict; index (sales_channel_id, report_date) | null hanya untuk QRIS yang belum ditandai, tampil sebagai "QRIS outlet dan keliling" (R-002) |
| qris_terminal_id | uuid | ya | fk set null | |
| order_status | text | tidak | check `created`, `paid`, `completed`, `cancelled`, `partially_refunded`, `refunded` | |
| settlement_status | text | ya | check `pending`, `matched`, `difference`, `explained`, `not_applicable`, `unavailable`; index parsial where in (`pending`, `difference`) | null sampai punya baris penjualan. `late` tidak disimpan, lihat catatan di bawah |
| quality_status | text | ya | check `complete`, `partial`, `estimated`, `unverified`; index | status terlemah dari nilai aktifnya (R-011) |
| ordered_at, paid_at, completed_at, cancelled_at | timestamptz | ya | | persis dari sumber (R-026) |
| recognized_at | timestamptz | ya | | tanggal pengakuan = waktu bayar (R-016) |
| report_date | date | ya | index (report_date desc, id); check (report_date is null) = (recognized_at is null) | tanggal WIB dari `recognized_at` (R-025) |
| unknown_transition | text | ya | index parsial where not null | misalnya `refunded>paid`; transisi di luar lifecycle tidak diterapkan dan masuk daftar periksa |
| needs_recompute | boolean | tidak | default false; index parsial (id) where needs_recompute | ADR-0007 |
| is_sample | boolean | tidak | default false | |
| owner_note | text | ya | check sampai 1.000 karakter | catatan owner tanpa mengubah angka (F-33, R-065) |
| created_at, updated_at | timestamptz | tidak | | |

`late` dihitung saat dibaca: `settlement_status = 'pending'` dan umur dalam hari WIB sejak `report_date` melewati batas kanal yang berlaku (R-042). Menyimpannya butuh jadwal tengah malam yang tidak tersedia tepat waktu di Hobby, dan menghitungnya saat dibaca selalu benar ketika owner mengubah batasnya.

#### sales_order_item

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| sales_order_id | uuid | tidak | fk cascade; unique (sales_order_id, line_no) | |
| line_no | integer | tidak | | |
| platform_item_key | text | tidak | index parsial where product_id is null | SKU, atau nama item yang dinormalkan bila tanpa SKU |
| platform_item_name | text | tidak | | nama di platform |
| platform_variant_name | text | ya | | |
| quantity | integer | tidak | check > 0 | |
| unit_price | bigint | ya | check >= 0 | null = data tidak membawa harga, harga cadangan dipakai (R-005) |
| is_addon | boolean | tidak | default false | tambahan berbayar (R-052) |
| product_id | uuid | ya | fk `product` set null; index | hasil pemetaan; null = belum dipetakan (R-050) |
| product_variant_id | uuid | ya | fk `product_variant` set null | |

#### voucher

Satu kode voucher TikTok GO, satu banding satu dengan pesanannya (R-075, lifecycle "Voucher TikTok GO").

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| sales_order_id | uuid | tidak | fk cascade; unique | |
| code_suffix | text | tidak | | empat karakter terakhir untuk tampilan. Kode utuh tidak disimpan; pencocokan lewat hash di `sales_order.external_id` |
| purchase_status | text | tidak | check `purchased`, `refunded`, `cancelled` | |
| redemption_status | text | tidak | check `unused`, `redeemed`, `expired`; index (redemption_status, purchased_at desc, id) | |
| purchased_at | timestamptz | tidak | | |
| redeemed_at, expired_at, refunded_at | timestamptz | ya | | |
| valid_until | timestamptz | ya | | |
| created_at, updated_at | timestamptz | tidak | | |

### Tabel baru: pencairan

#### settlement_batch

Satu pencairan (glosarium "Pencairan").

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| channel_source_id | uuid | tidak | fk restrict; unique (channel_source_id, external_id) | |
| external_id | text | tidak | | nomor pencairan dari sumber |
| settled_at | timestamptz | tidak | | |
| report_date | date | tidak | index (report_date desc, id) | tanggal laporan uang diterima (R-027) |
| amount | bigint | tidak | | uang diterima, bisa negatif (R-040, R-044) |
| amount_source | text | tidak | check `api_actual`, `imported_actual` | |
| itemized | boolean | tidak | | laporan merinci per pesanan atau tidak (R-041) |
| reconciliation_status | text | ya | check `matched`, `difference`, `explained` | hanya bila `itemized = false`, selisih dihitung per pencairan |
| expected_amount | bigint | ya | | jumlah settlement perkiraan yang dicakup |
| difference_amount | bigint | ya | | |
| created_at, updated_at | timestamptz | tidak | | |

#### settlement_line

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| settlement_batch_id | uuid | tidak | fk cascade; index | |
| kind | text | tidak | check `order`, `non_order_deduction`, `adjustment`; index parsial where kind <> 'order' | glosarium `settlement_line.kind` |
| sales_order_id | uuid | ya | fk set null; index | terisi bila pesanannya ditemukan |
| external_order_id | text | ya | | untuk baris `order` yang pesanannya belum ada (daftar periksa) |
| description | text | ya | | misalnya "Iklan Shopee" (R-043) |
| amount | bigint | tidak | | |
| fee_amount | bigint | ya | | MDR per transaksi bila dirinci (R-069) |

#### settlement_explanation

Alasan selisih dari owner. Tabel sendiri supaya tetap ada ketika pencairan diproyeksikan ulang (R-041, R-065).

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| sales_order_id | uuid | ya | fk cascade; index | check: tepat satu dari dua kolom ini terisi |
| settlement_batch_id | uuid | ya | fk cascade; index | |
| reason | text | tidak | check 3 sampai 500 karakter | |
| difference_amount | bigint | tidak | | selisih saat dijelaskan; bila selisih berubah, penjelasan lama tidak berlaku dan status kembali `difference` |
| created_by | uuid | ya | fk `admin_user` set null | |
| created_at | timestamptz | tidak | | |

### Tabel baru: isian owner bertanggal

Semua tabel versi berbagi bentuk yang sama, mengikuti lifecycle "Versi isian owner" dan R-063: nilainya tidak pernah diubah, perubahan selalu versi baru, dan versi yang salah dihapus dengan mengisi `voided_at` (R-068). Status `scheduled`, `active`, dan `superseded` **tidak disimpan**: ia dihitung saat dibaca dari `effective_from`, tanggal WIB hari ini, dan versi berikutnya (R-047). Dengan begitu peralihan tengah malam tidak butuh jadwal.

Kolom bersama di setiap tabel versi:

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| effective_from | date | tidak | | tanggal WIB, berlaku sejak 00.00 WIB (R-047) |
| note | text | ya | check sampai 500 karakter | sumber atau keterangan (R-059) |
| created_by | uuid | ya | fk `admin_user` set null | |
| created_at | timestamptz | tidak | | |
| voided_at | timestamptz | ya | | |
| voided_by | uuid | ya | fk `admin_user` set null | |
| void_reason | text | ya | wajib bila `voided_at` terisi (check) | |

Kolom khusus per tabel:

| Tabel | Kolom khusus | Unique parsial (where voided_at is null) | Fitur, aturan |
| --- | --- | --- | --- |
| `product_cost_version` | `product_id` (fk cascade), `product_variant_id` (fk cascade, null = semua varian), `cost bigint >= 0` | `unique nulls not distinct (product_id, product_variant_id, effective_from)` | F-37, R-046, R-049, R-052 |
| `product_price_version` | `product_id`, `product_variant_id`, `sales_channel_id` (fk restrict), `price bigint >= 0` | `(product_id, product_variant_id, sales_channel_id, effective_from)` nulls not distinct | F-38, R-005 |
| `qris_cost_rate_version` | `rate_bp integer` check 0 sampai 10.000 | `(effective_from)` | F-39, R-051 |
| `margin_target_version` | `rate_bp integer` check 0 sampai 10.000 | `(effective_from)` | F-40, R-087 |
| `pbjt_setting_version` | `sales_channel_id` (fk restrict), `treatment text` check `included`, `added`, `not_collected` (cabang A, B, C), `rate_bp integer` default 1000 | `(sales_channel_id, effective_from)` | F-42, R-035, R-077 |
| `pkp_status_version` | `is_pkp boolean` | `(effective_from)` | F-42, R-036 |
| `settlement_late_threshold_version` | `sales_channel_id` (fk restrict), `days integer > 0` | `(sales_channel_id, effective_from)` | F-42, R-042 |

Isi awal dari migrasi, berlaku sejak `2026-01-01` dengan catatan sumbernya (bukan isian owner, jadi `created_by` null): `pbjt_setting_version` cabang C untuk kedelapan kanal (Q-030), `pkp_status_version` bukan PKP (Q-031), dan `settlement_late_threshold_version` 2 hari untuk `outlet_hq` dan `keliling` (Q-052). Persentase modal QRIS dan target margin sengaja tidak diisi (R-051, R-087).

#### owner_deduction

Definisi satu potongan owner (F-41, R-059, R-060).

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| name | text | tidak | check 1 sampai 120 | |
| kind | text | tidak | check `outside_tax`, `delivery_packaging`, `platform_replacement` | tiga jenis (R-059) |
| basis | text | tidak | check `pct_gross_sales`, `pct_net_sales`, `per_order`, `per_item`, `per_month` | lima dasar hitung (R-060) |
| replaces_component | text | ya | check kode komponen potongan platform atau `tax_withheld`; wajib bila `platform_replacement` | pengganti komponen (R-061, R-062) |
| product_id | uuid | ya | fk `product` set null | null = semua produk |
| source_note | text | ya | | |
| archived_at | timestamptz | ya | | "hapus potongan" = semua versi dihapus lalu diarsipkan |
| created_by | uuid | ya | fk set null | |
| created_at, updated_at | timestamptz | tidak | | |

#### owner_deduction_channel

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| owner_deduction_id | uuid | tidak | fk cascade; primary (owner_deduction_id, sales_channel_id) | |
| sales_channel_id | uuid | tidak | fk restrict; index | tanpa baris = semua kanal |

#### owner_deduction_version

Kolom bersama tabel versi, ditambah:

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| owner_deduction_id | uuid | tidak | fk restrict; unique parsial (owner_deduction_id, effective_from) where voided_at is null | |
| value | bigint | tidak | check >= 0 | rupiah untuk dasar nominal, basis poin untuk dasar persen |

#### product_mapping

Item platform ke produk katalog (F-43, R-050).

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| channel_source_id | uuid | tidak | fk restrict; unique (channel_source_id, platform_item_key) | |
| platform_item_key | text | tidak | | sama dengan `sales_order_item.platform_item_key` |
| platform_item_name | text | tidak | | contoh nama terakhir |
| product_id | uuid | tidak | fk `product` cascade; index | menghapus produk melepas pemetaannya, pesanan tetap ada (R-068) |
| product_variant_id | uuid | ya | fk `product_variant` cascade | |
| mapped_by | uuid | ya | fk set null | |
| mapped_at, updated_at | timestamptz | tidak | | |

#### qris_refund

Refund QRIS di luar QRIS yang dicatat owner (F-51, R-024).

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| sales_order_id | uuid | tidak | fk restrict; index | pesanan QRIS saja (`NOT_QRIS_ORDER`) |
| refunded_on | date | tidak | | tanggal WIB refund; harus di bulan terbuka (R-064) |
| amount | bigint | tidak | check > 0 | jumlah semua refund aktif paling banyak nominal bayar (`REFUND_EXCEEDS_PAYMENT`) |
| reason | text | tidak | check 3 sampai 500 | |
| created_by | uuid | ya | fk set null | |
| created_at | timestamptz | tidak | | |
| voided_at, voided_by, void_reason | | ya | sama dengan tabel versi | refund yang salah boleh dihapus owner di bulan terbuka (R-068, diperluas di gate tahap 4) |

### Tabel baru: buku besar

#### financial_entry

Satu peristiwa keuangan, tidak pernah diubah (R-015, ADR-0004).

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| sales_order_id | uuid | ya | fk cascade; index; unique parsial (sales_order_id) where kind = 'sale' | tepat satu penjualan per pesanan |
| settlement_line_id | uuid | ya | fk cascade | untuk penyesuaian periode lalu atas potongan non-pesanan. Check: tepat satu dari dua kolom terisi |
| kind | text | tidak | check `sale`, `cancellation`, `refund`, `voucher_expiry`, `adjustment`, `prior_period_adjustment` | glosarium `financial_entry.kind` |
| recognized_at | timestamptz | tidak | | waktu bayar untuk penjualan, waktu kejadian untuk pembalik (R-015, R-016) |
| report_date | date | tidak | index (report_date, kind) | tanggal WIB |
| origin_period | date | ya | check (kind = 'prior_period_adjustment') = (origin_period is not null) | hari pertama bulan asalnya |
| reverses_entry_id | uuid | ya | fk `financial_entry` restrict | pembalik menunjuk penjualannya |
| qris_refund_id | uuid | ya | fk `qris_refund` cascade; unique | pembalik dari refund QRIS owner (R-024) |
| created_at | timestamptz | tidak | | |

#### financial_entry_value

Nilai satu peristiwa pada satu versi hitungan.

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| financial_entry_id | uuid | tidak | fk cascade; unique parsial (financial_entry_id) where superseded_at is null | satu versi aktif |
| version | integer | tidak | unique (financial_entry_id, version) | |
| sales_channel_id | uuid | ya | fk restrict; index | kanal pada versi ini; bisa berubah lewat penanda QRIS di bulan terbuka |
| `<komponen>` × 14 | bigint | ya | pemeriksaan pasangan nilai dan label | lihat "Kode komponen uang" |
| `<komponen>_source` × 14 | text | ya | check enam label sumber | |
| quality_status | text | tidak | check `complete`, `partial`, `estimated`, `unverified` | |
| qris_cost_rate_version_id | uuid | ya | fk set null | dasar modal QRIS (R-051) |
| pbjt_setting_version_id | uuid | ya | fk set null | dasar PBJT (R-077) |
| computed_reason | text | tidak | check `initial`, `raw_update`, `owner_setting`, `mapping`, `qris_marker`, `batch_void`, `refund` | jejak hitung ulang (R-022) |
| computed_at | timestamptz | tidak | | |
| superseded_at | timestamptz | ya | | |

#### financial_entry_item_value

Rincian per item untuk laba per produk dan produk terlaris (F-30, F-36).

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| financial_entry_value_id | uuid | tidak | fk cascade; index | |
| sales_order_item_id | uuid | tidak | fk cascade; index | |
| quantity | integer | tidak | | negatif pada pembalik |
| gross_sales | bigint | ya | | |
| gross_sales_source | text | ya | | |
| cost_of_goods | bigint | ya | | null = belum ada modal atau belum dipetakan (R-048, R-050) |
| cost_of_goods_source | text | ya | | |
| product_cost_version_id | uuid | ya | fk set null | |

#### financial_entry_owner_deduction

Isian owner mana yang menghasilkan angka di satu versi nilai: potongan milik owner sendiri dan pengganti komponen.

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| financial_entry_value_id | uuid | tidak | fk cascade; index | |
| owner_deduction_version_id | uuid | tidak | fk restrict; index | versi tidak dihapus fisik, jadi restrict aman |
| applied_to_component | text | tidak | check `owner_deduction` atau kode komponen platform | `owner_deduction` untuk potongan sendiri, kode komponen untuk pengganti |
| amount | bigint | tidak | | |
| value_source | text | tidak | check `owner_configured`, `estimated` | R-060 |

### Tabel baru: bulan buku dan jejak

#### accounting_period

Satu bulan buku (lifecycle "Bulan buku"). Bulan tanpa baris berarti `open`; baris dibuat saat pertama kali ditutup, jadi tidak ada jadwal tanggal 1.

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| month | date | tidak | unique; check hari = 1 | |
| status | text | tidak | check `open`, `closed` | |
| closed_at | timestamptz | ya | | |
| closed_by | uuid | ya | fk set null | |
| reopened_at | timestamptz | ya | | |
| reopened_by | uuid | ya | fk set null | |
| reopen_reason | text | ya | check 3 sampai 500 karakter bila terisi | wajib saat dibuka kembali (R-064) |
| updated_at | timestamptz | tidak | | |

#### accounting_period_snapshot

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| accounting_period_id | uuid | tidak | fk cascade; unique parsial (accounting_period_id) where superseded_at is null | |
| report | jsonb | tidak | | laporan bulanan utuh: per kanal, per status kualitas, per produk, uang diterima, potongan non-pesanan, potongan owner per bulan, penyesuaian periode lalu, keterangan R-076 |
| report_checksum | text | tidak | | SHA-256 dari `report` |
| created_by | uuid | ya | fk set null | |
| created_at | timestamptz | tidak | | |
| superseded_at | timestamptz | ya | | diisi saat bulan dibuka kembali |

#### finance_audit_log

Jejak perubahan keuangan (F-50, R-067, Q-055).

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| actor_id | uuid | ya | fk `admin_user` set null | null untuk jadwal |
| actor_email | text | ya | | tetap terbaca setelah akun dihapus |
| action | text | tidak | check daftar di bawah; index (action, created_at desc) | |
| entity | text | tidak | index (entity, entity_id) | nama tabel |
| entity_id | text | ya | | |
| summary | text | tidak | | kalimat untuk owner, misalnya "Modal Kopi Susu Jangkar Rp8.000 menjadi Rp9.000 berlaku 15 November" |
| before, after | jsonb | ya | | nilai sebelum dan sesudah; untuk penghapusan, nilai yang dihapus (R-068). Tidak pernah memuat isi kredensial |
| created_at | timestamptz | tidak | index (created_at desc, id) | |

Kode aksi: `version_created`, `version_voided`, `deduction_created`, `deduction_archived`, `batch_committed`, `batch_voided`, `period_closed`, `period_reopened`, `mapping_set`, `mapping_removed`, `settlement_explained`, `qris_refund_created`, `qris_refund_voided`, `qris_terminal_marked`, `credential_connected`, `credential_disconnected`, `export_created`. Disimpan selama data keuangannya ada (Q-055).

#### rate_limit_counter

ADR-0005.

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| key | text | tidak | primary | misalnya `login:{hash surel}:{ip}`; surel di-hash, bukan teks |
| window_started_at | timestamptz | tidak | | |
| hits | integer | tidak | | |
| expires_at | timestamptz | tidak | index | dibersihkan jadwal harian |

#### backup_run

Catatan setiap cadangan manual yang berhasil (ADR-0002), ditambahkan di gate tahap 4. Ditulis skrip `backup:db` setelah salinan terenkripsi selesai, dan dibaca daftar periksa (F-31).

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | uuid | tidak | primary | |
| completed_at | timestamptz | tidak | index (completed_at desc) | |
| dump_bytes | bigint | tidak | check > 0 | ukuran berkas terenkripsi |
| dump_sha256 | text | tidak | | untuk mencocokkan berkas yang disimpan |
| includes_storage | boolean | tidak | | isi bucket `import-files` ikut tersalin |
| reported_by | text | tidak | | nama pemakai dan mesin yang menjalankan skrip, bukan akun panel |

### Tabel yang dibuat bersama F-46 (prioritas nanti)

| Tabel | Kolom | Catatan |
| --- | --- | --- |
| `channel_credential` | `channel_source_id` (fk restrict, unique), `ciphertext bytea`, `nonce bytea`, `auth_tag bytea`, `key_version integer`, `scopes text[]`, `expires_at`, `connected_by` (fk set null), `connected_at`, `revoked_at` | ADR-0006. Status koneksi dihitung: ada isi dan belum dicabut berarti terhubung |
| `webhook_event` | `channel_source_id` (fk restrict), `event_id text` (unique bersama sumber), `event_type`, `received_at`, `signature_valid boolean`, `processed_at`, `raw_record_id` (fk set null, unique) | Webhook GoFood. Setiap event diproses sekali (baseline keamanan) |

### Data contoh

Data contoh (R-013) hanya ada di basis data lokal dan basis data uji, dibuat skrip `seed:bi-sample` yang menolak berjalan bila `NODE_ENV=production` atau bila `SUPABASE_URL` menunjuk proyek produksi. Kolom `is_sample` tetap ada sebagai pagar kedua: setiap respons BI yang memuat baris contoh membawa `meta.containsSample = true`, dan panel menampilkan spanduk "Data contoh, bukan transaksi Jangkar".

## Rencana migration

Nama mengikuti pola yang berjalan, `YYYYMMDD_NNNN_nama.sql`, bertanggal hari dibuat. Urutannya membuat setiap foreign key bisa diselesaikan.

1. `_0100_site_pages.sql`: `faq_entry`, `faq_entry_translation` (`page_seo` tidak dibangun, Q-084); RLS menyala. (fitur situs F-08, F-09, F-22)
2. `_0110_rate_limit.sql`: `rate_limit_counter` dan fungsi `rate_limit_hit` (ADR-0005).
3. `_0200_bi_channels.sql`: `channel_source` (tujuh baris), `sales_channel` (delapan baris), `qris_terminal`.
4. `_0210_bi_ingestion.sql`: `sync_run`, `import_batch`, `import_batch_error`, `raw_record`; bucket privat `import-files` dan `exports`.
5. `_0220_bi_orders.sql`: `sales_order`, `sales_order_item`, `voucher`.
6. `_0230_bi_settlement.sql`: `settlement_batch`, `settlement_line`, `settlement_explanation`.
7. `_0240_bi_owner_inputs.sql`: tujuh tabel versi, `owner_deduction`, `owner_deduction_channel`, `owner_deduction_version`, `product_mapping`, `qris_refund`; isi awal PBJT cabang C, bukan PKP, batas terlambat QRIS 2 hari.
8. `_0250_bi_ledger.sql`: `financial_entry`, `financial_entry_value`, `financial_entry_item_value`, `financial_entry_owner_deduction`.
9. `_0260_bi_periods_audit.sql`: `accounting_period`, `accounting_period_snapshot`, `finance_audit_log`, `backup_run`.
10. `_0270_bi_rls.sql`: RLS menyala tanpa policy di setiap tabel BI, dengan catatan yang sama seperti migrasi RLS yang berjalan.
11. Bersama F-46: `_xxxx_bi_connections.sql` untuk `channel_credential` dan `webhook_event`.

Migrasi 3 sampai 10 dijalankan bersama, saat fitur BI pertama dibangun, setelah salinan cadangan pertama dibuat (ADR-0002). Setiap migrasi direview Ferdi sebelum dijalankan (`secrets/ACCESS.md`).

## Aturan transaksi dan konkurensi

Semua tulisan BI berjalan di transaksi Postgres lewat repository BI (ADR-0003). Penguncian bulan selalu diambil berurutan menurut bulan, dari yang paling awal, supaya dua transaksi tidak saling menunggu.

| Nilai yang dijaga | Satu-satunya penulis | Penguncian | Pemeriksaan dalam transaksi | Rekonsiliasi |
| --- | --- | --- | --- | --- |
| Status bulan buku terhadap setiap tulisan bertanggal di bulan itu | `bi-period` service untuk tutup dan buka; penulis lain hanya membaca statusnya | Tutup dan buka: `insert ... on conflict do nothing` lalu `select ... for update` pada baris `accounting_period`. Penulis bertanggal: `for share` pada baris bulan yang disentuhnya | Tutup: bulan sudah berakhir menurut WIB (`PERIOD_NOT_ENDED`), status masih `open` (`PERIOD_STATE_CHANGED`), tidak ada pesanan bertanda hitung ulang di bulan itu (`RECOMPUTE_PENDING`), lalu potret ditulis di transaksi yang sama. Penulis: bulan masih terbuka, atau tulisan menjadi penyesuaian periode lalu (data platform) atau ditolak `PERIOD_CLOSED` (isian owner, batch, refund) | Jadwal harian membandingkan `report_checksum` dengan hitungan ulang dari nilai aktif bulan itu; beda masuk daftar periksa |
| Satu pesanan per (sumber, ID asli) dan satu penjualan per pesanan | `bi-ledger` service (proyeksi dan mesin hitung) | unique (`channel_source_id`, `external_id`) dengan `insert ... on conflict do nothing`, lalu `select ... for update` pada baris pesanan; unique parsial penjualan per pesanan | Transisi status sesuai lifecycle; transisi lain disimpan di `unknown_transition` tanpa diterapkan. Penjualan dibuat hanya pada peristiwa pengakuan (R-016, R-017) | Jadwal harian mencari pesanan berstatus dibayar tanpa penjualan, atau penjualan tanpa versi nilai aktif |
| Versi nilai aktif per peristiwa | `bi-ledger` service | Kunci baris pesanan seperti di atas; unique parsial satu versi aktif | Bulan peristiwa terbuka: versi baru hanya bila angkanya berubah. Bulan tertutup: tidak ada versi baru, selisihnya menjadi `prior_period_adjustment` bertanggal hari ini | Hitung ulang deterministik (ADR-0007): menjalankannya lagi tidak membuat versi baru |
| Status batch impor | `bi-import` service | `update import_batch set status = ... where id = $1 and status = $2 returning id`; nol baris berarti `BATCH_STATE_CHANGED` | Komit: setiap catatan diproyeksikan di satu transaksi, semuanya atau tidak sama sekali. Hapus: semua bulan yang disentuh catatannya terbuka (`PERIOD_CLOSED`), lalu catatan dihapus dan pesanan terdampak dihitung ulang atau ikut terhapus bila tidak punya sumber lain | Jumlah `raw_record` per batch dibandingkan dengan `rows_total - rows_error` setelah komit |
| Satu sinkronisasi berjalan per sumber | `bi-sync` service | Unique parsial `sync_run (channel_source_id) where status = 'running'` | Kanal punya API yang terhubung (`CHANNEL_NOT_CONNECTED`) dan mendukung ambil ulang untuk permintaan owner (`SYNC_NOT_SUPPORTED`) | Jadwal harian menandai `running` yang lebih tua dari 10 menit sebagai `failed` dengan `TIMEOUT` |
| Satu versi isian per subjek dan tanggal berlaku | `bi-settings` service | Unique parsial di setiap tabel versi; `for share` pada bulan yang dicakup | Tanggal berlaku di bulan terbuka (R-064). Peringatan salah ketik R-032 dijawab dulu (`CONFIRMATION_REQUIRED`). Hapus versi: semua tanggal yang dicakupnya di bulan terbuka (R-068). Pesanan terdampak ditandai hitung ulang di transaksi yang sama | Audit `version_created` dan `version_voided` per tulisan |
| Pemetaan item platform | `bi-mapping` service | unique (`channel_source_id`, `platform_item_key`), `insert ... on conflict do update` | Produk dan variannya ada; pesanan dengan item itu ditandai hitung ulang. Pesanan di bulan tertutup mendapat penyesuaian periode lalu lewat hitung ulang (R-022) | Daftar "belum dipetakan" dihitung dari `sales_order_item` |
| Penanda QRIS per lokasi | `bi-settings` service | `select ... for update` pada baris `qris_terminal` | Kanal tujuan `outlet_hq` atau `keliling` (`INVALID_QRIS_CHANNEL`); pesanan QRIS itu ditandai hitung ulang | Laporan menampilkan sisa QRIS yang belum ditandai sebagai "QRIS outlet dan keliling" |
| Penjelasan selisih | `bi-settlement` service | `select ... for update` pada pesanan atau pencairan yang dijelaskan | Status masih `difference` (`SETTLEMENT_NOT_DIFFERENCE`) | Bila selisih berubah oleh data baru, status kembali dihitung (lifecycle `difference` ke `matched`) |
| Jumlah refund QRIS per pesanan | `bi-orders` service | `select ... for update` pada baris pesanan | Pesanan QRIS (`NOT_QRIS_ORDER`), status belum final (`ORDER_STATUS_FINAL`), jumlah refund aktif ditambah yang baru paling banyak nominal bayar (`REFUND_EXCEEDS_PAYMENT`), tanggal di bulan terbuka (`PERIOD_CLOSED`) | Status pesanan dihitung ulang dari jumlah refund |
| Penghitung batas laju | Fungsi `rate_limit_hit` | `insert ... on conflict (key) do update` atomik | Jendela kedaluwarsa dimulai ulang di pernyataan yang sama | Jadwal harian menghapus baris kedaluwarsa |
| Owner aktif terakhir (R-084, sudah berjalan) | `user` service | **Celah yang ada:** pemeriksaan sekarang lewat `supabase-js` di luar transaksi, jadi dua owner yang saling menurunkan peran pada saat yang sama bisa sama-sama lolos. Perbaikan: fungsi Postgres yang mengunci semua baris owner aktif `for update` sebelum memeriksa dan mengubah | Bukan akun sendiri, masih tersisa paling sedikit satu owner aktif | Diperbaiki saat halaman Pengguna (F-12) diredesign |

## Autentikasi

| Tipe login | Identitas | Route | Pemulihan password | Rate limit | Penolakan login |
| --- | --- | --- | --- | --- | --- |
| Owner dan staff panel | Surel dan kata sandi, Supabase Auth | `/login` di web, `POST /auth/login` di API | Tanpa surel (Q-057): owner menyetel ulang kata sandi staff di `/pengguna`; owner yang lupa disetel ulang owner lain atau developer. Disarankan dua akun owner | 5 per menit per surel dan IP, store Postgres (ADR-0005); 429 dengan `Retry-After` | Akun nonaktif (`is_active = false`), akun Auth tanpa baris `admin_user`. Pesan selalu umum, tidak menyebut medan mana yang salah |
| Jadwal harian | Header `Authorization: Bearer {CRON_SECRET}` dari Vercel Cron | `GET /jobs/daily` di API | Ganti `CRON_SECRET` di env | Tidak ada; tanpa secret yang cocok langsung 401 | Secret dibandingkan waktu konstan; tanpa env `CRON_SECRET` endpoint mati (gagal tertutup) |
| Pencatat kunjungan (sudah berjalan) | Header `TRACK_SECRET` dari middleware web | `POST /track/visit` | Ganti env di kedua proyek | Yang berjalan | Tanpa `TRACK_SECRET` endpoint mati (R-086) |
| Webhook GoFood (F-46, nanti) | Tanda tangan platform atas body mentah | `POST /webhooks/gofood` | - | Per sumber | Tanda tangan salah 401; waktu di luar jendela ditolak; event ganda diabaikan |

Inisiatif keamanan tingkat 1 yang ditulis di sini supaya terlihat saat review:

1. **Mengganti atau menyetel ulang kata sandi, dan menonaktifkan akun, mengakhiri sesi lain akun itu.** Ini wajib menurut baseline keamanan. Kode yang berjalan diperiksa saat F-11 dan F-12 diredesign, dan bila belum, ditambahkan lewat pencabutan sesi Supabase Auth.
2. **Menolak kata sandi yang pernah bocor.** Perlindungan HaveIBeenPwned di Supabase Auth tidak menyala (`CLAUDE.md`), dan fitur itu memang hanya ada di paket Pro ke atas (terkonfirmasi di dokumentasi Supabase "Password security", tahap 6, 2026-11-30). Penggantinya gratis dan tanpa kunci: API memeriksa kata sandi baru ke Pwned Passwords dengan k-anonymity (hanya 5 karakter awal hash SHA-1 yang dikirim) saat akun dibuat, disetel ulang, dan diganti.
3. **Tidak ada pengalihan dari parameter.** Setelah sesi habis, panel kembali ke halaman tadi lewat jalur relatif yang diperiksa, bukan URL penuh (Alur 4).
4. **Respons BI `Cache-Control: no-store`**, dan rute BI tidak pernah dilewati cache CDN.

## Matriks role × permission

Permission key dipetakan ke peran di `apps/api/src/shared/constants/permissions.ts` dan dipakai lewat `requirePermission(key)`, menggantikan `requireRole(...)` di rute baru. Rute lama boleh tetap `requireRole` sampai halamannya diredesign; perilakunya sama. Panel menerima daftar permission dari `GET /auth/me` untuk merender menu dan tombol, dan server tetap memeriksa setiap permintaan.

| Permission | Owner | Staff | Syarat | Fitur |
| --- | --- | --- | --- | --- |
| `site-dashboard.view` | ✓ | ✓ | | F-13 |
| `categories.view` | ✓ | ✓ | | F-14 |
| `categories.manage` | ✓ | | slug dikunci setelah dibuat (R-081) | F-14 |
| `menu-products.view` | ✓ | ✓ | | F-15 |
| `menu-products.manage` | ✓ | | slug dikunci (R-081) | F-15 |
| `menu-products.toggle-sold-out` | ✓ | ✓ | | F-16 |
| `keliling-menu.manage` | ✓ | ✓ | hanya produk dengan kanal keliling (R-080) | F-17 |
| `roastery-products.view` | ✓ | ✓ | | F-18 |
| `roastery-products.manage` | ✓ | | | F-18 |
| `outlets.view` | ✓ | ✓ | | F-19 |
| `outlets.manage` | ✓ | | | F-19 |
| `site-content.manage` | ✓ | | termasuk FAQ; klaim hanya yang dikonfirmasi (R-085) | F-20 |
| `media.upload` | ✓ | | | F-15, F-18, F-20, F-22 |
| `timeline.manage` | ✓ | | | F-21 |
| `seo.manage` | ✓ | | | F-22 |
| `site-contact.manage` | ✓ | | | F-23 |
| `contact-messages.view` | ✓ | ✓ | | F-24 |
| `contact-messages.mark-read` | ✓ | ✓ | | F-24 |
| `contact-messages.delete` | ✓ | | | F-24 |
| `profile.update` | ✓ | ✓ | akun sendiri saja; ganti kata sandi butuh kata sandi saat ini; surel tidak bisa diubah (R-084) | F-11 |
| `users.manage` | ✓ | | bukan akun sendiri untuk turun peran, nonaktif, dan hapus; owner aktif terakhir dilindungi (R-084) | F-12 |
| `bi-summary.view` | ✓ | | R-066, berlaku untuk setiap permission BI di bawah | F-30, F-31 |
| `bi-revenue.view` | ✓ | | | F-32 |
| `sales-orders.view` | ✓ | | | F-33 |
| `sales-orders.annotate` | ✓ | | catatan tidak mengubah angka (R-065) | F-33 |
| `vouchers.view` | ✓ | | | F-34 |
| `settlements.view` | ✓ | | | F-35 |
| `settlements.explain` | ✓ | | status selisih masih `difference` (R-041) | F-35 |
| `product-profit.view` | ✓ | | | F-36 |
| `product-costs.manage` | ✓ | | tanggal berlaku di bulan terbuka; hapus hanya bila semua tanggal yang dicakup di bulan terbuka (R-064, R-068) | F-37 |
| `product-prices.manage` | ✓ | | sama dengan modal | F-38 |
| `qris-cost-rates.manage` | ✓ | | sama dengan modal | F-39 |
| `margin-targets.manage` | ✓ | | sama dengan modal | F-40 |
| `owner-deductions.manage` | ✓ | | sama dengan modal; pengganti wajib menyebut komponennya (R-061) | F-41 |
| `calculation-parameters.manage` | ✓ | | sama dengan modal (R-077) | F-42 |
| `product-mappings.manage` | ✓ | | | F-43 |
| `import-batches.manage` | ✓ | | hapus batch hanya bila semua bulan yang disentuhnya terbuka (R-064, R-065) | F-44 |
| `bi-recompute.run` | ✓ | | dipakai panel setelah aksi di F-37 sampai F-44 dan F-52 | F-37 sampai F-44, F-52 |
| `channel-sources.view` | ✓ | | kredensial tidak pernah dikirim (NFR Integrasi) | F-45 |
| `sync-runs.request` | ✓ | | kanal terhubung API dan mendukung ambil ulang; tidak ada sinkronisasi berjalan (lifecycle) | F-45 |
| `channel-connections.manage` | ✓ | | jalur otorisasi resmi platform (R-006) | F-46 |
| `reports.view` | ✓ | | | F-47 |
| `exports.create` | ✓ | | | F-48 |
| `accounting-periods.close` | ✓ | | bulan sudah berakhir, tanpa hitung ulang tertunda (R-064) | F-49 |
| `accounting-periods.reopen` | ✓ | | alasan wajib (R-064) | F-49 |
| `finance-audit.view` | ✓ | | | F-50 |
| `qris-refunds.manage` | ✓ | | pesanan QRIS, jumlah paling banyak nominal bayar, bulan terbuka (R-024, R-064) | F-51 |
| `qris-terminals.manage` | ✓ | | kanal tujuan Outlet HQ Sako atau Jangkar Keliling (R-002) | F-52 |

Aturan "tidak atas data milik sendiri" dari pemeriksaan interaksi peran di PRD hanya berlaku untuk akun (R-084) dan sudah ada di baris `profile.update` dan `users.manage`. Data BI milik usaha, bukan perorangan (R-066).

## Peta navigasi per role

Rute panel tidak berprefiks locale, dan setiap rute baru ditambahkan ke `ADMIN_ROUTES` di `apps/web/shared/constants/routes.ts`, satu-satunya daftar yang dipakai middleware. Rute Bisnis datar di tingkat atas seperti rute panel yang ada: `/dashboard` tetap halaman awal saja dan tidak punya turunan, dan tidak ada rute yang memuat nama peran. Rincian dibuka sebagai drawer dengan parameter (`/pesanan?order={id}`), supaya bisa ditautkan.

Label di bawah mengikuti PRD. Label sidebar yang sekarang ("Konten", "Produk ecommerce", "Pesan masuk") boleh diganti di tahap 5; rutenya tidak berubah. Nama ikon adalah nama lucide; ikon sisi Kelola situs sudah dicek terhadap lucide-react 1.78.0 di tahap 6 (typecheck lolos), ikon sisi Bisnis dicek saat halamannya dibangun.

### Owner

Pengalih di atas sidebar: **Kelola situs** dan **Bisnis** (Q-038). Pilihan pengalih disimpan di localStorage dengan pola yang sama dengan grup lipat yang ada, dan rute aktif selalu memaksa sisi yang benar. Tanda angka daftar periksa (F-31) tampil di tombol Bisnis.

**Kelola situs** (13 item, berkelompok; "Navigasi menu" tetap satu-satunya grup lipat):

| Grup | Label | Ikon | Route | Permission |
| --- | --- | --- | --- | --- |
| Ringkasan | Ringkasan situs | `layout-dashboard` | `/dashboard` | `site-dashboard.view` |
| Navigasi menu (lipat) | Kategori | `boxes` | `/category` | `categories.view` |
| Navigasi menu (lipat) | Menu utama | `coffee` | `/menu` | `menu-products.view` |
| Navigasi menu (lipat) | Menu keliling | `truck` | `/keliling` | `keliling-menu.manage` |
| Katalog | Produk roastery | `shopping-bag` | `/ecommerce` | `roastery-products.view` |
| Isi situs | Isi situs | `file-text` | `/content` | `site-content.manage` |
| Isi situs | Timeline | `history` | `/timeline` | `timeline.manage` |
| Isi situs | SEO | `search` | `/seo` | `seo.manage` |
| Isi situs | Kontak dan sosial | `contact` | `/kontak` | `site-contact.manage` |
| Isi situs | Outlet | `map-pin` | `/outlet` | `outlets.view` |
| Akun | Profil | `user-cog` | `/profil` | `profile.update` |
| Akun | Pengguna | `users` | `/pengguna` | `users.manage` |
| Akun | Pesan | `mail-open` | `/pesan` | `contact-messages.view` |

**Bisnis** (12 item, berkelompok dengan judul biasa, tidak dilipat, karena aturan Ferdi hanya satu grup lipat):

| Grup | Label | Ikon | Route | Permission |
| --- | --- | --- | --- | --- |
| Ikhtisar | Ringkasan bisnis | `chart-pie` | `/bisnis` | `bi-summary.view` |
| Ikhtisar | Pendapatan | `chart-column` | `/pendapatan` | `bi-revenue.view` |
| Ikhtisar | Laba per produk | `trending-up` | `/laba-produk` | `product-profit.view` |
| Ikhtisar | Laporan | `calendar-range` | `/laporan` | `reports.view` |
| Transaksi | Pesanan | `receipt-text` | `/pesanan` | `sales-orders.view` |
| Transaksi | Voucher TikTok GO | `ticket` | `/voucher` | `vouchers.view` |
| Transaksi | Pencairan | `landmark` | `/pencairan` | `settlements.view` |
| Pengaturan | Harga dan modal | `tags` | `/harga-modal` | `product-costs.manage` |
| Pengaturan | Potongan dan parameter | `sliders-horizontal` | `/potongan` | `owner-deductions.manage` |
| Pengaturan | Pemetaan produk | `link-2` | `/pemetaan-produk` | `product-mappings.manage` |
| Data | Data kanal | `database` | `/data-kanal` | `channel-sources.view` |
| Data | Jejak perubahan keuangan | `scroll-text` | `/jejak-keuangan` | `finance-audit.view` |

### Staff

Tanpa pengalih dan tanpa Bisnis (R-066). 8 item, berkelompok seperti sekarang.

| Grup | Label | Ikon | Route | Permission |
| --- | --- | --- | --- | --- |
| Ringkasan | Ringkasan situs | `layout-dashboard` | `/dashboard` | `site-dashboard.view` |
| Navigasi menu (lipat) | Kategori | `boxes` | `/category` | `categories.view` |
| Navigasi menu (lipat) | Menu utama | `coffee` | `/menu` | `menu-products.view` |
| Navigasi menu (lipat) | Menu keliling | `truck` | `/keliling` | `keliling-menu.manage` |
| Katalog | Produk roastery | `shopping-bag` | `/ecommerce` | `roastery-products.view` |
| Isi situs | Outlet | `map-pin` | `/outlet` | `outlets.view` |
| Akun | Profil | `user-cog` | `/profil` | `profile.update` |
| Akun | Pesan | `mail-open` | `/pesan` | `contact-messages.view` |

Staff yang membuka rute Bisnis langsung mendapat halaman tanpa akses dari panel dan 403 dari API (Alur 4).

### Pengunjung (situs publik)

| Halaman | Indonesia | Inggris | Fitur |
| --- | --- | --- | --- |
| Beranda | `/id` | `/en` | F-01 |
| Produk | `/id/produk` | `/en/products` | F-02 |
| Menu, tab Outlet | `/id/menu` | `/en/menu` | F-03 |
| Menu, tab Keliling | `/id/menu/keliling` | `/en/menu/keliling` | F-04 |
| Tentang | `/id/tentang` | `/en/about` | F-05 |
| Kontak | `/id/kontak` | `/en/contact` | F-06, F-09 |
| Tidak ditemukan | semua alamat lain di bawah locale | | F-07 |

`/` mengalihkan menurut bahasa peramban seperti sekarang (F-07). Tab Keliling punya alamatnya sendiri supaya halamannya tetap statis, bisa dibagikan, dan punya pasangan `hreflang`. Pasangan segmen Indonesia dan Inggris ada di satu daftar, `apps/web/shared/constants/site-routes.ts`, yang dipakai pengganti bahasa, peta situs, `hreflang`, dan jejak halaman. Setiap produk punya jangkar di halaman Produk (`/id/produk#robusta-gold-series`) dari slugnya yang dikunci (Q-062, R-081).

## Kontrak API

**Amplop tetap yang berjalan**, bukan bentuk di referensi workbench, karena kontrak proyek di `docs/PROJECT-SPEC.md` lebih kuat dan sudah dipakai semua klien: sukses `{ success: true, data, meta: { requestId, timestamp } }`, daftar menambah `page`, `perPage`, `total`, `totalPages`, `hasNext`, `hasPrev` di `meta`, gagal `{ success: false, error: { code, message, details: [{ field, message }] }, meta }`. Konflik ini dilaporkan di gate.

Aturan yang berlaku untuk semua rute baru:

- Jalur kata benda jamak kebab-case bahasa Inggris, seperti rute yang ada. Aksi selain CRUD adalah `POST` pada sumber dayanya (`POST /import-batches/{id}/commit`).
- Setiap tulisan: `requireAuth`, `requirePermission`, `requireCsrf` (sebelum multer untuk unggahan), lalu validasi zod. Rute BI juga mengirim `Cache-Control: no-store`.
- Saringan dari daftar izin; nilai tak dikenal jatuh ke bawaan.
- Tanggal di query dan body adalah tanggal WIB `YYYY-MM-DD`; waktu di respons ISO 8601 UTC.
- Uang di respons berupa bilangan bulat rupiah; angka yang tidak tersedia berupa `null` disertai label sumbernya, tidak pernah 0 (R-009).
- Setiap angka ringkasan membawa `quality`, `containsQris` (label "tanpa tunai", R-003), dan `notes` (keterangan R-076 dan "N pesanan sedang dihitung ulang").

### Rute yang berjalan

Tetap seperti sekarang: `/auth` (login, refresh, logout, me), `/users`, `/categories`, `/products` (termasuk tanda habis dan kanal), `/outlets`, `/content`, `/settings` (public, seo, contact, social), `/timeline`, `/media`, `/contact` (kirim dan pesan), `/stats/overview`, `/track/visit`, `/health`. Perubahan satu-satunya: `GET /auth/me` menambah `permissions: string[]`.

### Rute baru: situs

| Method | Route / path | Aksi | Permission | Request | Response | Pagination |
| --- | --- | --- | --- | --- | --- | --- |
| GET | `/faq-entries/public` | FAQ terbit untuk situs | publik | `locale` | `[{ id, question, answer }]` | tidak, paling banyak 30 |
| GET | `/faq-entries` | Semua FAQ untuk panel | `site-content.manage` | | `[{ id, sortOrder, status, translations }]` | tidak, paling banyak 30 |
| POST | `/faq-entries` | Buat | `site-content.manage` | `{ status, translations: { id, en } }` | 201 FAQ | |
| PATCH | `/faq-entries/{id}` | Ubah | `site-content.manage` | sebagian medan | FAQ | |
| PUT | `/faq-entries/order` | Urutkan | `site-content.manage` | `{ ids: [] }` | 204 | |
| DELETE | `/faq-entries/{id}` | Hapus | `site-content.manage` | | 204 | |
| GET (tidak dibangun, Q-084) | `/page-seo/public` | Metadata semua halaman | publik | `locale` | `[{ pageKey, title, description, ogImageUrl, robotsIndex }]` | tidak |
| GET (tidak dibangun, Q-084) | `/page-seo` | Untuk panel | `seo.manage` | | dengan kedua terjemahan | tidak |
| PATCH (tidak dibangun, Q-084) | `/page-seo/{pageKey}` | Ubah | `seo.manage` | `{ robotsIndex, ogImageUrl, translations }` | metadata | |

### Rute baru: Bisnis, ringkasan dan analisis

| Method | Route / path | Aksi | Permission | Request | Response | Pagination |
| --- | --- | --- | --- | --- | --- | --- |
| GET | `/reports/summary` | Ringkasan bisnis (F-30) | `bi-summary.view` | `period=day\|30d\|182d\|365d`, `date` (bawaan hari ini, R-028, R-029) | angka per lapisan dengan `quality`, aktual dan estimasi terpisah (R-012), per kanal, tren, produk terlaris berincian (R-004), kontribusi kanal | tidak |
| GET | `/checklist-items` | Daftar periksa (F-31) | `bi-summary.view` | | `[{ kind, count, targetPath }]`; jumlahnya juga tanda angka menu | tidak |
| GET | `/reports/revenue` | Pendapatan (F-32) | `bi-revenue.view` | `from`, `to`, `groupBy=channel\|period\|product\|category\|order_status`, `channel` | baris per kelompok dengan `quality` | tidak, dibatasi 400 baris |
| GET | `/reports/product-profit` | Laba per produk (F-36) | `product-profit.view` | `from`, `to`, `channel` | per produk per kanal: harga jual, modal, potongan, laba kotor, laba kontribusi, margin, `belowTarget` (R-087); "belum tersedia" sebagai `null` | offset, 25 |
| GET | `/reports/periodic` | Laporan (F-47) | `reports.view` | `granularity=day\|month\|six_months\|year`, `date`, `axis=sales\|cash` (R-027) | laporan; bulan tertutup dari potret | tidak |

### Rute baru: Bisnis, transaksi

| Method | Route / path | Aksi | Permission | Request | Response | Pagination |
| --- | --- | --- | --- | --- | --- | --- |
| GET | `/sales-orders` | Daftar pesanan (F-33) | `sales-orders.view` | `channel`, `from`, `to` (bawaan bulan ini), `orderStatus`, `settlementStatus` (termasuk `late`), `quality`, `ingestion`, `q` (ID asli) | `[{ id, channel, externalId, reportDate, orderStatus, settlementStatus, quality, grossSales, netSales, contributionProfit }]` | offset, 25 (25/50/100), terbaru menurut `report_date, id` |
| GET | `/sales-orders/{id}` | Rincian pesanan | `sales-orders.view` | | item, setiap komponen dengan label sumbernya, peristiwa keuangan, tanggal order, bayar, selesai, baris pencairan, refund QRIS, daftar catatan mentah (tanpa data pembeli), catatan owner | |
| PATCH | `/sales-orders/{id}/note` | Catatan owner | `sales-orders.annotate` | `{ note }` | `{ note }` | |
| POST | `/sales-orders/recompute` | Lanjutkan hitung ulang (ADR-0007) | `bi-recompute.run` | | `{ processed, remaining }` | |
| POST | `/qris-refunds` | Catat refund QRIS (F-51) | `qris-refunds.manage` | `{ salesOrderId, refundedOn, amount, reason }` | 201 refund, dengan `{ processed, remaining }` hitung ulang | |
| POST | `/qris-refunds/{id}/void` | Hapus refund (R-068) | `qris-refunds.manage` | `{ reason }` | refund | |
| GET | `/vouchers` | Daftar voucher (F-34) | `vouchers.view` | `redemption` (bawaan `unused`), `purchase`, `from`, `to`, `q` (empat karakter akhir) | `[{ id, codeSuffix, purchasedAt, redeemedAt, purchaseStatus, redemptionStatus, grossSales }]` | offset, 25 |
| GET | `/vouchers/summary` | Jumlah per status | `vouchers.view` | `date` | terjual, ditebus, beredar (R-019), direfund, dibatalkan, kedaluwarsa | |
| GET | `/settlement-batches` | Daftar pencairan (F-35) | `settlements.view` | `channel`, `from`, `to` (bawaan bulan ini), `status` | `[{ id, channel, settledAt, amount, expected, difference, status }]` | offset, 25 |
| GET | `/settlement-batches/{id}` | Rincian pencairan | `settlements.view` | | baris, pesanan yang dicakup, potongan non-pesanan, selisih | |
| GET | `/settlement-batches/outstanding` | Settlement tertunda | `settlements.view` | `channel` | per kanal: jumlah, nilai, umur tertua; daftar memakai `/sales-orders?settlementStatus=pending,late` | |
| POST | `/settlement-explanations` | Jelaskan selisih | `settlements.explain` | `{ salesOrderId \| settlementBatchId, reason }` | 201 | |

### Rute baru: Bisnis, pengaturan

Pola yang sama untuk tujuh jenis versi: `GET` daftar (dengan status turunan `scheduled`, `active`, `superseded`, `voided`), `POST` versi baru, `POST /{id}/void`. Setiap `POST` menerima `confirmWarnings: boolean`; tanpa konfirmasi, peringatan R-032 dijawab 422 `CONFIRMATION_REQUIRED` berisi daftar peringatannya. Setiap tulisan menjawab `{ processed, remaining }` dari hitung ulang.

| Method | Route / path | Aksi | Permission | Request | Response | Pagination |
| --- | --- | --- | --- | --- | --- | --- |
| GET, POST | `/product-cost-versions` | Modal (F-37) | `product-costs.manage` | GET: `productId`, `missing=true` (produk tanpa modal); POST: `{ productId, productVariantId?, cost, effectiveFrom, note?, confirmWarnings }` | versi | offset, 25 |
| POST | `/product-cost-versions/{id}/void` | Hapus versi | `product-costs.manage` | `{ reason }` | versi | |
| POST | `/product-cost-versions/preview` | Pratinjau spreadsheet sekali (F-37) | `product-costs.manage` | multipart `file` (CSV atau XLSX, 4 MB) | `{ rows, errors, warnings }`, tidak disimpan | |
| POST | `/product-cost-versions/bulk` | Simpan hasil pratinjau | `product-costs.manage` | `{ items: [], confirmWarnings }`, semuanya atau tidak sama sekali | 201 `{ created }` | |
| GET, POST | `/product-price-versions` | Harga cadangan (F-38) | `product-prices.manage` | `{ productId, productVariantId?, salesChannelId, price, effectiveFrom, note?, confirmWarnings }` | versi | offset, 25 |
| POST | `/product-price-versions/{id}/void` | | `product-prices.manage` | `{ reason }` | | |
| GET, POST | `/qris-cost-rate-versions` | Persen modal QRIS (F-39) | `qris-cost-rates.manage` | `{ rateBp, effectiveFrom, note?, confirmWarnings }` | versi | tidak |
| POST | `/qris-cost-rate-versions/{id}/void` | | `qris-cost-rates.manage` | `{ reason }` | | |
| GET, POST | `/margin-target-versions` | Target margin (F-40) | `margin-targets.manage` | `{ rateBp, effectiveFrom, note? }` | versi | tidak |
| POST | `/margin-target-versions/{id}/void` | | `margin-targets.manage` | `{ reason }` | | |
| GET | `/owner-deductions` | Daftar potongan owner dengan versinya (F-41) | `owner-deductions.manage` | `archived=false` | | tidak, paling banyak 100 |
| POST | `/owner-deductions` | Buat dengan versi pertama | `owner-deductions.manage` | `{ name, kind, basis, replacesComponent?, productId?, salesChannelIds[], sourceNote?, value, effectiveFrom, confirmWarnings }` | 201 | |
| PATCH | `/owner-deductions/{id}` | Ubah nama dan keterangan | `owner-deductions.manage` | `{ name?, sourceNote? }`; angka hanya lewat versi | | |
| POST | `/owner-deductions/{id}/versions` | Versi baru | `owner-deductions.manage` | `{ value, effectiveFrom, note?, confirmWarnings }` | 201 | |
| POST | `/owner-deduction-versions/{id}/void` | Hapus versi | `owner-deductions.manage` | `{ reason }` | | |
| POST | `/owner-deductions/{id}/archive` | Hapus potongan | `owner-deductions.manage` | `{ reason }`; semua versi harus bisa dihapus (R-068) | | |
| GET | `/calculation-parameters` | PBJT per kanal, PKP, batas terlambat (F-42) | `calculation-parameters.manage` | | ketiganya dengan versi dan keterangan R-076 yang masih berlaku | tidak |
| POST | `/pbjt-setting-versions`, `/pkp-status-versions`, `/settlement-late-threshold-versions` | Versi baru | `calculation-parameters.manage` | medan tabel masing-masing, `effectiveFrom`, `note?` | 201 | |
| POST | `/pbjt-setting-versions/{id}/void` dan dua pasangannya | Hapus versi | `calculation-parameters.manage` | `{ reason }` | | |
| GET | `/qris-terminals` | QRIS di rekening (F-52) | `qris-terminals.manage` | | `[{ id, terminalKey, label, salesChannel, orderCount }]` | tidak |
| PATCH | `/qris-terminals/{id}` | Tandai | `qris-terminals.manage` | `{ label?, salesChannelId }` | terminal | |
| GET | `/platform-items` | Item platform dan pemetaannya (F-43) | `product-mappings.manage` | `status=unmapped\|mapped\|all` (bawaan `unmapped`), `channel`, `q` | `[{ channelSource, platformItemKey, platformItemName, product, orderCount }]` | offset, 25 |
| PUT | `/product-mappings` | Petakan, idempoten | `product-mappings.manage` | `{ channelSourceId, platformItemKey, productId, productVariantId? }` | pemetaan | |
| DELETE | `/product-mappings/{id}` | Lepas pemetaan | `product-mappings.manage` | | 204 | |

### Rute baru: Bisnis, data kanal, laporan, dan jejak

| Method | Route / path | Aksi | Permission | Request | Response | Pagination |
| --- | --- | --- | --- | --- | --- | --- |
| GET | `/channel-sources` | Status tujuh sumber (F-45) | `channel-sources.view` | | per sumber: jalur data, terhubung atau tidak (tanpa isi kredensial), sinkronisasi terakhir, galat terakhir, ketersediaan dan kelengkapan data, batas laju, importer yang tersedia | tidak |
| GET | `/sync-runs` | Riwayat sinkronisasi | `channel-sources.view` | `channel` | | offset, 10 |
| POST | `/sync-runs` | Ambil ulang | `sync-runs.request` | `{ channelSourceCode, from, to }` | 201 `sync_run` | |
| GET | `/import-batches` | Riwayat impor (F-44) | `import-batches.manage` | `channel`, `status` | | offset, 10 |
| POST | `/import-batches` | Unggah dan pratinjau | `import-batches.manage` | multipart: `channelSourceCode`, `reportKind`, `file` | 201 batch `previewed` dengan jumlah baru, sudah ada, dan galat; atau 422 `IMPORT_FORMAT_UNRECOGNIZED` dengan batch `rejected` | |
| GET | `/import-batches/{id}` | Rincian batch | `import-batches.manage` | | batch, pesanan baru dan sudah ada | |
| GET | `/import-batches/{id}/errors` | Baris galat | `import-batches.manage` | | | offset, 25 |
| POST | `/import-batches/{id}/commit` | Komit | `import-batches.manage` | | batch `committed` dengan `{ processed, remaining }` | |
| POST | `/import-batches/{id}/discard` | Buang | `import-batches.manage` | | batch `discarded` | |
| POST | `/import-batches/{id}/void` | Hapus batch | `import-batches.manage` | `{ reason }` | batch `voided` | |
| GET | `/accounting-periods` | Bulan buku (F-49) | `reports.view` | `year` | `[{ month, status, closable, blockers }]` | tidak |
| POST | `/accounting-periods/{month}/close` | Tutup bulan | `accounting-periods.close` | | periode dan potret | |
| POST | `/accounting-periods/{month}/reopen` | Buka kembali | `accounting-periods.reopen` | `{ reason }` | periode | |
| POST | `/exports` | Ekspor CSV (F-48) | `exports.create` | `{ kind: orders\|summary\|revenue\|product_profit\|periodic, filters }` | 201 `{ downloadUrl, expiresAt, rowCount }` | |
| GET | `/finance-audit-logs` | Jejak keuangan (F-50) | `finance-audit.view` | `from`, `to` (bawaan 30 hari), `action`, `entity` | | offset, 25, terbaru |
| GET | `/jobs/daily` | Jadwal harian | `CRON_SECRET` | | ringkasan langkah | |
| POST | `/channel-connections/{code}/authorize` | Mulai otorisasi (F-46, nanti) | `channel-connections.manage` | | `{ authorizeUrl }` dengan `state` sekali pakai | |
| GET | `/channel-connections/{code}/callback` | Kembali dari platform | sesi owner dan `state` | | alihkan ke `/data-kanal` | |
| DELETE | `/channel-connections/{code}` | Putus | `channel-connections.manage` | | 204 | |
| POST | `/webhooks/gofood` | Event GoFood (F-46, nanti) | tanda tangan | body mentah | 200 cepat | |

Setiap halaman PRD punya rute di atas: Ringkasan bisnis (`/reports/summary`, `/checklist-items`), Pendapatan, Pesanan (termasuk refund QRIS dan ekspor), Voucher, Pencairan, Laba per produk, Harga dan modal, Potongan dan parameter (termasuk penanda QRIS), Pemetaan produk, Data kanal, Laporan (termasuk bulan buku dan ekspor), dan Jejak. Halaman situs dan panel yang berjalan memakai rute yang berjalan ditambah FAQ dan SEO per halaman.

## Kode error bisnis

Kode umum yang berjalan tetap: `VALIDATION_ERROR` 422, `UNAUTHENTICATED` 401, `FORBIDDEN` 403, `NOT_FOUND` 404, `CONFLICT` 409, `CSRF_INVALID`, `RATE_LIMITED` 429, `INTERNAL_ERROR` 500, `FILE_TOO_LARGE`, `MIME_NOT_ALLOWED`, `NOT_CONFIGURED`.

| Kode | Status | Aturan | Tampil di UI |
| --- | --- | --- | --- |
| `PERIOD_CLOSED` | 409 | R-064, R-065, R-068 | Banner di form atau dialog: "Oktober sudah ditutup", dengan tombol "Buka bulan" dan "Pilih tanggal lain" |
| `PERIOD_NOT_ENDED` | 422 | R-064 | Dialog tutup bulan |
| `PERIOD_STATE_CHANGED` | 409 | Lifecycle bulan buku | Dialog "Data sudah diubah", muat ulang |
| `RECOMPUTE_PENDING` | 409 | R-064, ADR-0007 | Dialog tutup bulan, dengan kemajuan hitung ulang dan tombol lanjutkan |
| `CONFIRMATION_REQUIRED` | 422 | R-032 | Dialog berisi daftar peringatan, tombol "Tetap simpan" |
| `VERSION_DATE_TAKEN` | 409 | R-063 | Medan tanggal berlaku: "Sudah ada versi untuk tanggal ini, hapus dulu versi itu" |
| `VERSION_ALREADY_VOIDED` | 409 | Lifecycle versi | Dialog, muat ulang |
| `IMPORT_FORMAT_UNRECOGNIZED` | 422 | R-009, lifecycle batch | Banner di form unggah; batch tercatat `rejected` dan masuk daftar periksa |
| `IMPORTER_NOT_AVAILABLE` | 422 | R-069 sampai R-075 (kolom dari contoh berkas, Q-018) | Banner di form unggah: importer kanal ini menunggu contoh berkas |
| `IMPORT_FILE_INVALID` | 422 | Baseline keamanan, unggahan | Medan berkas (tipe, ukuran, makro, jumlah baris) |
| `BATCH_STATE_CHANGED` | 409 | Lifecycle batch | Dialog, muat ulang |
| `CHANNEL_NOT_CONNECTED` | 422 | R-006, F-46 | Banner di Data kanal |
| `SYNC_NOT_SUPPORTED` | 422 | F-45, R-071 | Tombol ambil ulang tidak tampil; banner bila dipanggil |
| `SYNC_ALREADY_RUNNING` | 409 | Lifecycle sinkronisasi | Toast |
| `NOT_QRIS_ORDER` | 422 | R-024 | Banner di form refund |
| `REFUND_EXCEEDS_PAYMENT` | 422 | R-024 | Medan nominal |
| `ORDER_STATUS_FINAL` | 409 | Lifecycle pesanan | Banner di form refund |
| `SETTLEMENT_NOT_DIFFERENCE` | 409 | R-041, lifecycle settlement | Dialog, muat ulang |
| `INVALID_QRIS_CHANNEL` | 422 | R-002 | Medan kanal di form penanda QRIS |
| `EXPORT_TOO_LARGE` | 422 | ADR-0001 (anggaran waktu) | Banner di form ekspor: persempit rentang; batasnya 100.000 baris |
| `SELF_ACCOUNT_ACTION` | 403 | R-084 | Banner di Pengguna. Kode lebih rinci untuk perilaku yang berjalan; statusnya tetap 403 |
| `LAST_ACTIVE_OWNER` | 403 | R-084 | Banner di Pengguna; status tetap 403 |

R-082, R-079, R-080, R-081, dan R-083 tidak menolak permintaan: tombol tidak aktif, lencana, aturan tampilan, dan slug yang dikirim saat ubah dibuang diam-diam seperti sekarang. R-014 tidak menolak; duplikat dilaporkan di pratinjau.

## Upload

| Koleksi | Dipakai di | Tipe file | Ukuran maks | Jumlah maks | Disk (publik/privat) |
| --- | --- | --- | --- | --- | --- |
| `public-media` (berjalan) | F-15, F-18, F-20, F-22 | Yang berjalan: JPEG, PNG, WebP, dicek dari isi | 4 MB | 1 per permintaan | Publik, bucket `public-media` |
| `import-files` | F-44 | `.csv` (teks UTF-8 atau UTF-16) dan `.xlsx` (ZIP OOXML), dicek dari isi; `.xlsm`, `.xls`, dan berkas bermakro ditolak | 4 MB; ukuran setelah dibuka paling banyak 40 MB (pagar zip bomb); paling banyak 20.000 baris | 1 per permintaan | Privat, `import-files/{sumber}/{yyyy}/{mm}/{uuid}.{ext}`, tidak pernah punya URL publik |
| `cost-sheet` | F-37 (impor modal sekali) | Sama dengan `import-files` | 4 MB, 2.000 baris | 1 | Tidak disimpan; diurai di memori lalu dibuang |
| `exports` | F-48 | Keluaran `.csv` UTF-8 dengan BOM | 100.000 baris | - | Privat, `exports/{yyyy}/{mm}/{uuid}.csv`, URL bertanda tangan 10 menit, dihapus jadwal harian setelah 24 jam |

Rumus di sel XLSX dibaca sebagai nilai, tidak pernah dijalankan. Setiap sel CSV keluaran yang diawali `=`, `+`, `-`, `@`, tab, atau carriage return diberi awalan tanda kutip satu, supaya tidak dijalankan sebagai rumus saat dibuka di Excel atau Google Sheets. Ekspor lewat Storage karena batas respons function 4,5 MB (ADR-0001); setahun pesanan pada volume teratas melewati batas itu.

## Realtime dan background job

**Realtime: tidak dibutuhkan.** Pemakai BI satu atau dua owner, data API diperbarui sekali sehari, dan data impor berubah hanya oleh aksi owner sendiri. Satu-satunya pembaruan berulang adalah kemajuan hitung ulang, yang memakai panggilan `POST /sales-orders/recompute` berurutan dari halaman yang sedang terbuka (ADR-0007).

**Jadwal harian.** Satu cron Vercel di proyek API, `0 21 * * *` UTC (04.00 WIB, berjalan sampai 04.59), memanggil `GET /jobs/daily`. Langkahnya berurutan dengan anggaran 240 detik; langkah yang tidak sempat selesai dilanjutkan besok dan dicatat:

1. Sinkronisasi `running` yang lebih tua dari 10 menit menjadi `failed` dengan `TIMEOUT`.
2. Sinkronisasi setiap sumber yang terhubung API, untuk hari WIB sebelumnya (Q-005). Selama F-46 belum dibangun dan belum ada akses API, langkah ini kosong. Kanal yang tidak selesai dalam anggarannya berstatus `partial` dan masuk daftar periksa.
3. Sisa hitung ulang (ADR-0007).
4. Pemeriksaan potret bulan tertutup terhadap nilai aktifnya.
5. Pembersihan: `rate_limit_counter` kedaluwarsa dan berkas `exports` yang lebih tua dari 24 jam.

Batch `previewed` tidak pernah dibuang oleh jadwal, karena lifecycle hanya mengizinkan owner membuangnya. Ia tampil di daftar periksa bila lebih tua dari tujuh hari.

**Jenis butir daftar periksa (F-31).** `GET /checklist-items` menghitung semuanya saat dibaca; tidak ada tabel tersendiri.

| Jenis | Dihitung dari | Halaman tujuan | Asal |
| --- | --- | --- | --- |
| Pesanan tidak cocok dengan pencairan | `settlement_line` berjenis `order` tanpa pesanan | Pencairan | PRD F-31, R-045 |
| Selisih belum dijelaskan | `settlement_status = 'difference'` dan pencairan berstatus `difference` | Pencairan | PRD F-31, R-041 |
| Settlement terlambat | `late` yang dihitung saat dibaca | Pesanan | PRD F-31, R-042 |
| Item belum dipetakan | `sales_order_item.product_id is null` | Pemetaan produk | PRD F-31, R-050 |
| Produk tanpa modal | produk terpetakan tanpa versi modal pada tanggal pesanannya | Harga dan modal | PRD F-31, R-048 |
| Sinkronisasi gagal atau sebagian | `sync_run` terakhir per sumber `failed` atau `partial` | Data kanal | PRD F-31 |
| Impor ditolak | `import_batch` `rejected` dalam 30 hari | Data kanal | PRD F-31 |
| Perubahan status tidak dikenal | `unknown_transition is not null` | Pesanan | PRD F-31, Q-050 |
| Pratinjau impor tertinggal | `import_batch` `previewed` lebih tua dari 7 hari | Data kanal | tahap 4, bagian dari "impor" di F-31 |
| Potret bulan tidak cocok, atau pesanan dibayar tanpa penjualan | pemeriksaan jadwal harian | Laporan | tahap 4, pagar konsistensi buku besar |
| Cadangan terakhir lebih dari 7 hari | `backup_run.completed_at` terbaru | tidak ada halaman; teks berisi perintah cadangan untuk Ferdi | gate tahap 4 |

## Cache

Tidak ada lapisan cache bersama (tanpa Redis, ADR-0001), dan data BI tidak pernah masuk cache bersama.

| Data | Lapisan | Key | TTL | Invalidasi |
| --- | --- | --- | --- | --- |
| Isi situs, menu, produk, outlet, FAQ, SEO per halaman | Cache fetch Next dan ISR (berjalan) | URL fetch | 300 detik | Kedaluwarsa sendiri (`DEPLOY.md`, keterbatasan 3) |
| Data panel per pemakai | TanStack Query di peramban | sumber daya dan saringannya | `staleTime` 30 detik | Mutasi menginvalidasi kunci sumber dayanya; mutasi BI juga menginvalidasi ringkasan dan daftar periksa |
| Respons API BI | Tidak di-cache | | | `Cache-Control: no-store` |
| Laporan bulan tertutup | Tabel `accounting_period_snapshot` | bulan | Sampai dibuka kembali | `superseded_at` saat dibuka |

## Index dan performa

Perkiraan untuk tiga tahun pada dua ujung volume Q-013 (1.000 dan 5.000 transaksi per bulan), tanpa riwayat (Q-014).

| Tabel | Perkiraan baris (3 tahun) | Kelas volume | Tampilan default | Index |
| --- | --- | --- | --- | --- |
| `sales_order` | 36.000 sampai 180.000 | terus bertambah | bulan ini, terbaru, 25 per halaman | unique (`channel_source_id`, `external_id`); (`report_date desc`, `id`); (`sales_channel_id`, `report_date`); parsial `needs_recompute`, `settlement_status`, `unknown_transition` |
| `sales_order_item` | 50.000 sampai 300.000 | terus bertambah | lewat pesanan | unique (`sales_order_id`, `line_no`); (`product_id`); parsial (`platform_item_key`) belum dipetakan |
| `raw_record` | 50.000 sampai 260.000 | sangat besar | tidak didaftar; dibaca per pesanan | (`channel_source_id`, `record_kind`, `external_id`, `received_at desc`); (`import_batch_id`) |
| `financial_entry` | 40.000 sampai 200.000 | terus bertambah | lewat laporan | (`report_date`, `kind`); (`sales_order_id`); unique parsial penjualan |
| `financial_entry_value` | 60.000 sampai 300.000 termasuk versi lama | terus bertambah | lewat laporan | unique parsial satu versi aktif; (`sales_channel_id`) |
| `financial_entry_item_value` | 80.000 sampai 450.000 | terus bertambah | lewat laporan | (`financial_entry_value_id`); (`sales_order_item_id`) |
| `voucher` | bagian dari pesanan TikTok GO | terus bertambah | belum dipakai, terbaru | (`redemption_status`, `purchased_at desc`, `id`) |
| `settlement_batch` | 3.000 sampai 5.000 (QRIS cair tiga kali sehari) | biasa | bulan ini | unique (`channel_source_id`, `external_id`); (`report_date desc`, `id`) |
| `settlement_line` | setara pesanan | terus bertambah | lewat pencairan | (`settlement_batch_id`); (`sales_order_id`) |
| `import_batch` | 300 sampai 1.000 | biasa | terbaru, 10 per halaman | (`channel_source_id`, `uploaded_at desc`, `id`) |
| `sync_run` | sampai 8.000 | terus bertambah | terbaru per kanal, 10 per halaman | (`channel_source_id`, `started_at desc`, `id`) |
| `finance_audit_log` | 5.000 sampai 20.000 | terus bertambah | 30 hari terakhir, 25 per halaman | (`created_at desc`, `id`); (`entity`, `entity_id`) |
| Tabel versi, `owner_deduction`, `product_mapping`, `qris_terminal` | di bawah 2.000 masing-masing | biasa | | unique parsial per subjek dan tanggal |

**Ukuran basis data.** Perkiraan kasar tiga tahun: sekitar 60 MB pada 1.000 transaksi per bulan dan sekitar 250 MB pada 5.000, dengan `raw_record` sebagai bagian terbesar. Itu di bawah batas 500 MB Supabase Free, tapi pada volume teratas jaraknya tinggal dua kali lipat. Catatan mentah karena itu hanya menyimpan medan sumber yang dipakai ditambah medan yang dibutuhkan untuk audit, tanpa data pembeli.

**Laporan.** Ringkasan setahun membaca paling banyak 60.000 peristiwa beserta versi nilai aktifnya lewat index `report_date`; bulan tertutup dibaca dari potret, jadi kueri terbesar hanya menyentuh bulan terbuka. Agregasi selalu di Postgres, tidak pernah dengan menarik baris ke Node (pola yang sama dengan `visits_by_day`).

## Daftar ADR

| ADR | Judul | Status |
| --- | --- | --- |
| ADR-0001 | Rancangan muat di Vercel Hobby dan Supabase Free | accepted (Ferdi, 2026-11-26) |
| ADR-0002 | Cadangan basis data lewat ekspor manual mingguan | accepted (Ferdi, 2026-11-26) |
| ADR-0003 | Modul BI mengakses basis data lewat koneksi Postgres langsung | accepted (gate tahap 4, 2026-11-26) |
| ADR-0004 | Buku besar BI dengan peristiwa tetap, nilai berversi, dan potret bulan tertutup | accepted (gate tahap 4, 2026-11-26) |
| ADR-0005 | Pembatas laju bersama disimpan di Postgres | accepted (gate tahap 4, 2026-11-26) |
| ADR-0006 | Kredensial platform disimpan terenkripsi oleh aplikasi | accepted (gate tahap 4, 2026-11-26) |
| ADR-0007 | Hitung ulang bertahap lewat penanda pesanan, tanpa pekerja latar | accepted (gate tahap 4, 2026-11-26) |

## Risiko dan pertanyaan terbuka

| Risiko | Akibat | Penanganan |
| --- | --- | --- |
| Syarat layanan Vercel membatasi Hobby untuk pemakaian pribadi atau non-komersial, sedangkan Jangkar adalah usaha | Akun bisa dibatasi Vercel | Q-069 untuk Ferdi dan owner. Rancangan tidak berubah oleh jawabannya (ADR-0001) |
| Cadangan manual terlewat | Isian owner sejak salinan terakhir hilang bila basis data rusak | ADR-0002. Disetujui di gate tahap 4: skrip mencatat setiap cadangan di `backup_run`, dan daftar periksa menampilkan "cadangan terakhir lebih dari 7 hari" |
| Ukuran basis data mendekati 500 MB pada volume teratas dalam tiga tahun | Tulisan berhenti saat batas Free tercapai | Dipantau di tahap 8. Jalan keluar tanpa biaya: memindahkan isi catatan mentah bulan tertutup ke Storage sebagai berkas terkompresi |
| Contoh berkas per kanal belum ada (Q-018) | Importer tidak bisa dibangun, jadi kanal tanpa API, termasuk QRIS, belum punya data | Rancangan importer per pasangan sumber dan jenis laporan; `IMPORTER_NOT_AVAILABLE` sampai contohnya tiba |
| Laba kontribusi per produk butuh pembagian potongan tingkat pesanan ke item, dan aturan pembagiannya belum ada di `rules.md` | F-36 tidak bisa menghitung laba kontribusi per produk tanpa aturan baru | Q-068, ditanyakan sebelum F-36. Sampai dijawab, F-36 menampilkan laba kotor per produk dan laba kontribusi hanya untuk kanal yang datanya merinci biaya per SKU (Tokopedia, R-074) |
| Celah owner aktif terakhir pada perubahan peran yang bersamaan (R-084) | Panel bisa tertinggal tanpa owner aktif | Diperbaiki dengan fungsi berkunci saat F-12 diredesign (Aturan transaksi) |
| Kode yang berjalan belum punya `.env.example`, padahal baseline keamanan mewajibkannya | Env baru (`DATABASE_URL`, `CRON_SECRET`) mudah terlupa saat deploy | Dibuat di tahap 6 bersama env baru (`docs/external-services.md`) |
| Kunci `CREDENTIAL_ENCRYPTION_KEY` hilang | Semua kanal harus dihubungkan ulang | ADR-0006; kunci disimpan Ferdi di pengelola kata sandi |

**Konflik aturan yang dilaporkan, tidak diselesaikan diam-diam:**

1. Profil stack workbench memakai Prisma; proyek memakai `supabase-js` untuk modul lama dan koneksi Postgres langsung untuk BI (ADR-0003). Aturan proyek lebih kuat dari profil stack.
2. Referensi kontrak API workbench memakai amplop lain; proyek memakai amplop di `PROJECT-SPEC.md` yang sudah berjalan.
3. Matriks navigasi workbench meminta grup lipat untuk lebih dari tujuh item; Ferdi menetapkan hanya satu grup lipat, jadi Bisnis memakai grup berjudul biasa.
4. Glosarium menyebut tabel `money_component`; rancangan memakai kolom bertipe di `financial_entry_value` dengan kode yang sama (ADR-0004). Glosarium diperbarui di tahap ini.

**Pertanyaan baru di `questions-for-client.md`:** Q-065 sampai Q-067 (dijawab di dialog tahap 4), Q-068 (pembagian potongan ke produk, sebelum F-36), Q-069 (syarat non-komersial Vercel Hobby, sebelum rilis BI).
