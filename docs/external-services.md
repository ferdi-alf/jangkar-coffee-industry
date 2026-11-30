# Layanan luar: Jangkar Coffee Industry

| | |
| --- | --- |
| Diperbarui | 2026-11-26 (tahap 4, system design) |
| Rujukan | `02-system-design.md`, `decisions/` |

Nilai secret tidak pernah ditulis di sini, hanya nama env. Nilai yang berjalan ada di `secrets/ACCESS.md` (di luar git).

## Layanan yang butuh akses atau biaya

| Layanan | Untuk | Opsi (tulis "rekomendasi" di opsi terpilih) | Yang perlu Ferdi lakukan | Nama env | Biaya | Status | Catatan |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Supabase (Postgres, Auth, Storage) | Basis data, login panel, gambar, berkas impor dan ekspor | Free, rekomendasi dan dipilih (Q-066); Pro | Menyalin string koneksi **pooler mode transaksi** (port 6543) dari dashboard Supabase ke env proyek API; membuat bucket privat `import-files` dan `exports` lewat migrasi | `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_MEDIA_BUCKET` (berjalan); `DATABASE_URL` (baru, ADR-0003) | Gratis | siap untuk yang berjalan; `DATABASE_URL` menunggu Ferdi | Free tanpa cadangan otomatis (ADR-0002) |
| Vercel (proyek web dan API) | Hosting, proksi `/api`, cron harian | Hobby, dipilih sebagai batas rancangan (Q-065); Pro | Mengisi `CRON_SECRET` di proyek API (acak, paling sedikit 32 byte); memastikan cron terdaftar setelah deploy produksi; menjawab Q-069 | `CRON_SECRET` (baru); `API_ORIGIN`, `TRACK_SECRET`, `VISIT_HASH_SALT`, `CONTACT_IP_SALT`, `COOKIE_DOMAIN` (kosong), `CORS_ORIGINS`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL` (berjalan) | Gratis di Hobby | menunggu Ferdi | Syarat Vercel: Hobby hanya untuk pemakaian pribadi atau non-komersial (Q-069) |
| Kunci enkripsi cadangan | Mengenkripsi salinan basis data mingguan (ADR-0002) | Frasa sandi `age` atau GPG, rekomendasi `age` | Membuat kunci, menyimpannya di pengelola kata sandi, dan tidak pernah menaruhnya di repositori atau server | `BACKUP_ENCRYPTION_RECIPIENT` (hanya di laptop Ferdi) | Gratis | menunggu Ferdi | Tanpa kunci ini salinan tidak bisa dipulihkan |
| Kunci enkripsi kredensial platform | Mengenkripsi token kanal (ADR-0006) | AES-256-GCM dengan kunci 32 byte acak | Membuat kunci saat F-46 dibangun dan menyimpannya di env API dan pengelola kata sandi | `CREDENTIAL_ENCRYPTION_KEY` | Gratis | menunggu Ferdi (saat F-46) | Kunci hilang berarti kanal dihubungkan ulang |
| GoBiz Open API (GoFood) | Pesanan GoFood lewat webhook (R-071, F-46) | Direct Integration oleh owner GoBiz, rekomendasi; Facilitator (khusus POS dan agregator) | Owner masuk portal developer GoBiz dengan akun owner dan membuat integrasi. Pertanyaan ke Gojek di `discovery/api-feasibility.md` bagian 12 dijawab dulu: integrasi tidak boleh mengambil alih penerimaan pesanan (R-006) | `GOBIZ_CLIENT_ID`, `GOBIZ_CLIENT_SECRET`, `GOBIZ_WEBHOOK_SECRET` | Gratis | menunggu owner | Komisi dan pencairan tetap dari laporan GoFood Merchant |
| GrabFood Partner API | Pesanan dan komisi GrabFood (R-070, F-46) | Formulir minat Grab, rekomendasi; agregator (ditolak, Q-019) | Owner mengirim formulir minat kategori Food. Program ini untuk partner POS, jadi penerimaannya tidak pasti | `GRAB_CLIENT_ID`, `GRAB_CLIENT_SECRET` | Gratis bila diterima | menunggu owner | API hanya 30 hari ke belakang |
| Shopee Open Platform | Pesanan dan escrow Shopee (R-073, F-46) | Akun developer Shopee, rekomendasi | Owner mendaftar dan memilih jenis aplikasi untuk penjual. Halaman pendaftarannya belum bisa diperiksa otomatis | `SHOPEE_PARTNER_ID`, `SHOPEE_PARTNER_KEY` | Gratis | menunggu owner | |
| TikTok Shop Partner Center (Tokopedia) | Finance API Tokopedia (R-074, F-46) | Aplikasi untuk penjual di Partner Center, rekomendasi | Owner mendaftar dengan akun penjual Tokopedia. Halamannya belum bisa diperiksa otomatis | `TIKTOK_SHOP_APP_KEY`, `TIKTOK_SHOP_APP_SECRET` | Gratis | menunggu owner | |
| TikTok GO Dining | Status voucher per kode (R-075, F-46) | Developer Portal TikTok lewat BD TikTok, rekomendasi; laporan Merchant Portal saja | Owner menghubungi BD TikTok; Merchant Portal hanya lewat undangan | `TIKTOK_GO_CLIENT_KEY`, `TIKTOK_GO_CLIENT_SECRET` | Gratis | menunggu owner | Daftar penjualan voucher tetap dari laporan Merchant Portal |
| Mandiri API | Mutasi rekening | - | - | - | - | ditolak | Butuh Giro atas nama badan usaha berbadan hukum; Jangkar memakai tabungan perorangan (Q-039). QRIS lewat laporan Livin' Merchant |
| Agregator pesanan makanan | Menarik data ShopeeFood dan GrabFood | - | - | - | Per outlet per bulan | ditolak | Q-019: tidak ada anggaran di rilis pertama |
| Upstash Redis | Store batas laju bersama | - | - | - | Gratis dengan akun | ditolak bila ADR-0005 diterima | Penggantinya tabel Postgres (ADR-0005) |

## Resource publik

| Resource | Untuk | Sumber | Lisensi | Catatan |
| --- | --- | --- | --- | --- |
| Have I Been Pwned, Pwned Passwords | Menolak kata sandi yang pernah bocor saat akun dibuat, disetel ulang, dan diganti | `api.pwnedpasswords.com`, hanya 5 karakter awal hash SHA-1 yang dikirim | Gratis, tanpa key | Pengganti perlindungan HaveIBeenPwned di Supabase Auth yang tidak menyala. Bila layanan tidak terjangkau, kata sandi tetap diterima |
| Inter, Geist Mono | Tipografi situs dan panel | `next/font`, di-self-host | SIL Open Font License | Berjalan |
| lucide-react | Ikon panel dan situs | npm | ISC | Berjalan. Tanpa ikon merek di versi 1 |
| simple-icons (path ikon sosial dan Shopee) | Ikon merek di `components/ui/social-icons.tsx` | simpleicons.org | CC0 | Berjalan |
| Ubin peta OpenStreetMap lewat Leaflet | Peta HQ di situs | openstreetmap.org | ODbL, atribusi wajib | Berjalan |
| `react-svg-worldmap` | Peta negara pengunjung di dashboard | npm | MIT | Berjalan |

## Key per lingkungan

| Nama env | App | Lokal | Staging | Produksi | Diisi oleh |
| --- | --- | --- | --- | --- | --- |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_MEDIA_BUCKET` | api | proyek yang sama atau lokal | - | proyek `fylxkwqwuaidbfpmdwhu` | Ferdi (Vercel) |
| `DATABASE_URL` | api | Postgres lokal untuk uji | - | pooler mode transaksi Supabase | Ferdi (Vercel) |
| `CRON_SECRET` | api | nilai acak lokal | - | nilai acak | Ferdi (Vercel) |
| `TRACK_SECRET` | api, web | sama di keduanya | - | sama di keduanya | Ferdi (Vercel) |
| `VISIT_HASH_SALT`, `CONTACT_IP_SALT` | api | nilai lokal | - | nilai acak | Ferdi (Vercel) |
| `API_ORIGIN` | web | `http://localhost:4000` | - | URL proyek API | Ferdi (Vercel) |
| `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL` | web | lokal | - | domain situs, URL Supabase | Ferdi (Vercel) |
| `COOKIE_DOMAIN` | api | kosong | - | **kosong** (`CLAUDE.md`, proksi API) | Ferdi (Vercel) |
| `CREDENTIAL_ENCRYPTION_KEY` | api | kunci uji | - | kunci acak 32 byte | Ferdi, saat F-46 |
| `GOBIZ_*`, `GRAB_*`, `SHOPEE_*`, `TIKTOK_SHOP_*`, `TIKTOK_GO_*` | api | kredensial sandbox | - | kredensial produksi | Ferdi, setelah owner mendapat akses |
| `BACKUP_ENCRYPTION_RECIPIENT` | laptop Ferdi | - | - | - | Ferdi |

`.env.example` untuk kedua app belum ada di repositori dan dibuat di tahap 6 dari tabel ini.
