# Glosarium domain: Jangkar Coffee Industry, Business Intelligence

| | |
| --- | --- |
| Status | Draf, menunggu review |
| Tahap pipeline | 2. Domain discovery |
| Tanggal | 2026-11-26, diperbarui dengan jawaban dialog tahap 2 dan nama kode tahap 4 pada hari yang sama |
| Cakupan | Istilah keuangan dan data untuk modul Business Intelligence. Istilah isi situs dan katalog yang sudah berjalan tidak diulang di sini |

Kode nama mengikuti konvensi skema yang sudah berjalan: tabel **tunggal** snake_case (`product`, `admin_user`, `audit_log`), bukan jamak seperti contoh di template workbench. `order` adalah kata cadangan SQL, jadi pesanan memakai `sales_order`. Kode nama baru dipakai mulai tahap system design; dokumen untuk klien memakai kolom Istilah.

## Pelaku

| Istilah | Definisi | Hindari / sinonim | Model | Tabel / kolom | Sumber | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Owner | Pemilik usaha, peran panel `owner`. Pengguna utama BI | admin, pemilik akun | AdminUser | `admin_user.role = owner` | Sistem berjalan, input §11 | terkonfirmasi |
| Staff | Peran panel `staff`. Tidak melihat BI sama sekali; mengurus penanda habis dan menu keliling | kasir | AdminUser | `admin_user.role = staff` | Sistem berjalan, Q-001 | terkonfirmasi |
| Platform | Pihak luar tempat penjualan terjadi dan yang mencairkan dana: Bank Mandiri, Grab, Gojek, Shopee, TikTok | kanal (untuk pihaknya) | - | - | input §11 | terkonfirmasi |
| Pembeli | Orang yang membayar di salah satu kanal. Datanya tidak disimpan selain yang perlu untuk mencegah hitung ganda | pelanggan, customer | - | - | input §11, assessment §5 | terkonfirmasi |
| Kreator | Pembuat video TikTok yang mempromosikan Jangkar dan bisa menerima komisi affiliate | affiliate, influencer | - | - | input §11 | terkonfirmasi |

## Kanal dan sumber data

| Istilah | Definisi | Hindari / sinonim | Model | Tabel / kolom | Sumber | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Kanal penjualan | Tempat pembeli membeli dari Jangkar. Ada delapan: Outlet HQ Sako, Jangkar Keliling, GrabFood, GoFood, ShopeeFood, Shopee, Tokopedia, voucher TikTok GO | platform, channel | SalesChannel | `sales_channel.code` = `outlet_hq`, `keliling`, `grabfood`, `gofood`, `shopeefood`, `shopee`, `tokopedia`, `tiktok_go` | Q-007 | terkonfirmasi |
| Sumber data kanal | Akun di platform yang mengirim catatan transaksi. Tujuh sumber, karena Outlet HQ Sako dan Jangkar Keliling masuk lewat satu rekening QRIS Mandiri | akun platform | ChannelSource | `channel_source.code` = `qris_mandiri`, `grabfood`, `gofood`, `shopeefood`, `shopee`, `tokopedia`, `tiktok_go` | Q-011, Q-004 | terkonfirmasi |
| QRIS outlet dan keliling | Beberapa QRIS statis Bank Mandiri di bawah satu rekening induk, satu di toko dan lainnya di armada. Stiker toko: merchant "Kopi Jangkar Keliling", terminal A01, kriteria UKE. Dipisah menjadi Outlet HQ Sako dan Jangkar Keliling bila data transaksi menunjukkan QRIS mana yang dipakai (R-002) | QRIS outlet, QRIS keliling | ChannelSource | `channel_source.code = qris_mandiri` | Q-011, Q-004, stiker kasir | terkonfirmasi |
| Kanal berincian | Kanal yang datanya membawa item dan jumlah: GrabFood, GoFood, ShopeeFood, Shopee, Tokopedia, TikTok GO. QRIS bukan kanal berincian | | - | `channel_source.has_items` | Q-010 | terkonfirmasi |
| Jalur data | Cara catatan masuk: API resmi, impor laporan resmi, atau input owner | metode sinkron | - | `raw_record.ingestion_method` = `api`, `import`, `manual` | input §12.4 | terkonfirmasi |
| Sinkronisasi | Satu kali pengambilan data lewat API dari satu sumber data kanal | sync, tarik data | SyncRun | `sync_run` | input §13G | terkonfirmasi |
| Batch impor | Satu berkas laporan resmi yang diunggah owner, diurai, dipratinjau, lalu dikomit. Batch yang salah dihapus owner utuh | upload | ImportBatch | `import_batch` | input §12.4, Q-003 | terkonfirmasi |
| Catatan mentah | Isi asli satu order atau satu baris laporan seperti diterima dari sumber, tanpa data pribadi pembeli, tidak pernah ditimpa | raw data, payload | RawRecord | `raw_record` | input §12.2 | terkonfirmasi |
| ID asli | Nomor transaksi atau order dari platform. Bersama sumber data kanal ia menjadi kunci anti hitung ganda | external ID, nomor order | - | `sales_order.external_id` | input §12.2 | terkonfirmasi |

## Transaksi dan peristiwa

| Istilah | Definisi | Hindari / sinonim | Model | Tabel / kolom | Sumber | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Pesanan | Satu pembelian di satu kanal, dikenali dari sumber data kanal dan ID asli. Satu pembayaran QRIS adalah satu pesanan tanpa item | transaksi, order | SalesOrder | `sales_order` | input §12.2, Q-010 | terkonfirmasi |
| Item pesanan | Satu baris produk dalam pesanan: nama di platform, jumlah, harga satuan menurut kanal | line item | SalesOrderItem | `sales_order_item` | input §15 | terkonfirmasi |
| Voucher TikTok GO | Satu kode voucher makan (berawalan `TT-`) yang dibeli lewat TikTok dan ditebus di outlet. Satu kode satu item | dining voucher | Voucher | `voucher` | input §11, api-feasibility §8 | terkonfirmasi |
| Penebusan voucher | Kasir memindai QR voucher di aplikasi Tokopedia. Hanya mengubah status voucher, tidak pernah mencatat penjualan baru | redeem, redemption | - | `voucher.redemption_status = redeemed` | input §11, Q-032 | terkonfirmasi |
| Voucher beredar | Voucher yang sudah terjual, belum ditebus, belum direfund, dan belum kedaluwarsa | outstanding voucher | - | turunan dari `voucher` | Q-032 | turunan (R-019) |
| Baris keuangan | Satu catatan uang yang tidak pernah diubah setelah dibuat: penjualan, pembalik, atau penyesuaian. Angka laporan adalah jumlah baris keuangan | ledger, jurnal | FinancialEntry | `financial_entry.kind` | Q-032 | terkonfirmasi |
| Penjualan (baris) | Baris keuangan yang mencatat pesanan sebagai penjualan, tepat satu per pesanan, pada tanggal pengakuan | | FinancialEntry | `financial_entry.kind = sale` | Q-032 | terkonfirmasi |
| Baris pembalik | Baris keuangan bertanda negatif yang membatalkan sebagian atau seluruh penjualan, pada tanggal kejadiannya: pembatalan, refund, atau voucher kedaluwarsa | koreksi, retur | FinancialEntry | `financial_entry.kind` = `cancellation`, `refund`, `voucher_expiry` | Q-032 | terkonfirmasi |
| Penyesuaian | Baris keuangan untuk perubahan nilai yang dikirim platform belakangan, atau untuk perubahan yang menyentuh bulan yang sudah ditutup | adjustment | FinancialEntry | `financial_entry.kind` = `adjustment`, `prior_period_adjustment` | Q-046 | terkonfirmasi |
| Tanggal pengakuan | Saat pesanan dicatat sebagai penjualan: saat pembeli membayar, di semua kanal | tanggal transaksi | - | `financial_entry.recognized_at` | Q-032, Q-041 | terkonfirmasi |
| Tanggal laporan | Tanggal kalender `Asia/Jakarta` dari tanggal pengakuan. Satu-satunya tanggal untuk "hari ini" dan "bulan ini" | | - | turunan dari `recognized_at` | input §14 | terkonfirmasi |
| Tanggal order, bayar, selesai | Tiga waktu terpisah pada pesanan seperti dikirim sumbernya | | - | `sales_order.ordered_at`, `paid_at`, `completed_at` | input §14 | terkonfirmasi |
| Tanggal beli dan tebus voucher | Dua waktu terpisah pada voucher | | - | `voucher.purchased_at`, `redeemed_at` | input §14 | terkonfirmasi |

## Lapisan pendapatan

| Istilah | Definisi | Hindari / sinonim | Model | Tabel / kolom | Sumber | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Penjualan kotor | Harga satuan item menurut kanal dikali jumlah, sebelum diskon apa pun. Untuk QRIS: nominal bayar | omzet, gross sales, GMV | - | `money_component.component = gross_sales` | input §16, Q-042 | terkonfirmasi |
| Diskon ditanggung toko | Bagian diskon, promo, atau voucher yang dibayar Jangkar | seller-funded discount, promo merchant | - | `component = seller_discount` | input §16, Q-042 | terkonfirmasi |
| Diskon ditanggung platform | Bagian diskon yang dibayar platform. Dicatat untuk analisis, tidak mengurangi pendapatan Jangkar | subsidi platform, platform-funded discount | - | `component = platform_discount` | input §16, Q-042 | terkonfirmasi |
| Pajak dipungut dari pembeli | Pajak yang termasuk dalam uang dari pembeli tapi bukan milik Jangkar, yaitu PBJT. Saat ini tidak ada: Jangkar belum memungut PBJT (Q-030) dan bukan PKP (Q-031) | tax | - | `component = tax_collected` | input §16, Q-030, Q-031 | terkonfirmasi |
| Penjualan bersih | Penjualan kotor dikurangi diskon ditanggung toko dan pajak dipungut dari pembeli. Bukan uang yang diterima | net sales, pendapatan | - | turunan | input §16, Q-042 | terkonfirmasi |

## Lapisan potongan

| Istilah | Definisi | Hindari / sinonim | Model | Tabel / kolom | Sumber | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Potongan platform | Semua yang dipotong platform dari uang Jangkar menurut data aktual: komisi, biaya layanan, biaya pembayaran, komisi affiliate, ongkir yang ditanggung toko, biaya lain | fee, biaya admin | - | `component` = `commission`, `service_fee`, `payment_fee`, `affiliate_commission`, `shipping_borne`, `other_platform_fee` | input §16, Q-042 | terkonfirmasi |
| MDR | Biaya pembayaran QRIS yang dipotong bank saat pencairan. Tarifnya bergantung pada kriteria merchant | biaya QRIS, biaya layanan QRIS | - | `component = payment_fee` | api-feasibility §3 | asumsi (Q-018) |
| Kriteria merchant UKE | Klasifikasi QRIS untuk usaha kecil, tercantum di QRIS Jangkar. Bukan bentuk badan hukum | | - | - | stiker kasir, Q-015 | terkonfirmasi |
| Pajak dipotong platform | Pajak yang ditahan platform dari pencairan, misalnya PPh Pasal 22 marketplace 0,5 persen menurut PMK 37/2025 | PPh marketplace | - | `component = tax_withheld` | PMK 37/2025 (bukan sumber klien) | terkonfirmasi (dibaca dari data platform bila ada) |
| Potongan non-pesanan | Potongan di laporan pencairan yang tidak melekat pada satu pesanan: iklan, langganan, denda, penyesuaian platform | biaya iklan | - | `settlement_line.kind` | input §17, Q-049 | terkonfirmasi |
| Potongan owner | Potongan yang diatur owner sendiri, dari tiga jenis: pajak di luar aplikasi, kemasan pesan antar, dan pengganti potongan platform yang tidak dikirim data. Selalu berlabel "dari owner" | potongan manual, potongan tambahan | OwnerDeduction | `owner_deduction`, `owner_deduction_version` | input 2026-11-26, Q-044 | terkonfirmasi |
| Pengganti komponen | Potongan owner yang menggantikan satu komponen platform (misalnya komisi ShopeeFood) hanya pada pesanan yang datanya tidak membawa komponen itu | fallback | - | `owner_deduction.replaces_component` | input §12.3, input 2026-11-26 | turunan (R-061) |
| PBJT | Pajak Barang dan Jasa Tertentu atas makanan dan minuman, pajak daerah Kota Palembang, dulu PB1. Tarif 10 persen menurut Perda Kota Palembang 4/2023 Pasal 24 ayat (1) | PB1, pajak restoran | - | `component = tax_collected` | Perda 4/2023 (bukan sumber klien), Q-030 | terkonfirmasi (belum dipungut Jangkar) |
| PKP | Pengusaha Kena Pajak, yang wajib memungut PPN. Jangkar bukan PKP | | - | `pkp_status` bertanggal berlaku | Q-031 | terkonfirmasi |
| PPh final UMKM | Pajak penghasilan 0,5 persen dari omzet untuk wajib pajak yang memenuhi syarat PP 55/2022. Contoh pajak di luar aplikasi | pajak UMKM | - | `owner_deduction` | input 2026-11-26, Q-045 | terkonfirmasi (tidak dipotong saat ini) |

## Lapisan settlement

| Istilah | Definisi | Hindari / sinonim | Model | Tabel / kolom | Sumber | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Pencairan | Satu pembayaran dana dari platform ke rekening Jangkar, dengan daftar pesanan dan potongan yang dicakupnya | payout, settlement, disbursement | SettlementBatch | `settlement_batch` | input §16 | terkonfirmasi |
| Baris pencairan | Satu baris di laporan pencairan: satu pesanan, satu potongan non-pesanan, atau satu penyesuaian | | SettlementLine | `settlement_line` | input §16, §17 | terkonfirmasi |
| Settlement perkiraan | Uang yang seharusnya dibayar platform untuk satu pesanan menurut data pesanan | expected settlement | - | turunan | input §16, Q-042 | terkonfirmasi |
| Settlement aktual | Uang yang benar-benar dibayar menurut laporan pencairan atau API settlement. Satu-satunya angka "uang diterima" | actual payout, dana masuk | - | `settlement_line.amount` | input §16 | terkonfirmasi |
| Selisih settlement | Settlement aktual dikurangi settlement perkiraan untuk pesanan yang sama | | - | turunan | input §16, Q-051 | terkonfirmasi |
| Settlement tertunda | Settlement perkiraan untuk pesanan yang sudah diakui tapi belum masuk pencairan mana pun, dengan umur dalam hari | outstanding settlement, piutang platform | - | turunan | input §16, Q-052 | terkonfirmasi |

## Lapisan biaya dan laba

| Istilah | Definisi | Hindari / sinonim | Model | Tabel / kolom | Sumber | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Modal per produk | Modal bahan baku dan kemasan per unit satu produk (segelas menu atau satu kemasan roastery), dalam rupiah, berlaku mulai tanggal tertentu | HPP, COGS, modal per cup | ProductCostVersion | `product_cost_version` | Q-034 | terkonfirmasi |
| Persentase modal QRIS | Perkiraan modal sebagai persen penjualan bersih QRIS, karena QRIS tidak membawa item atau jumlah cup. Angkanya diisi owner dan selalu berlabel estimasi | modal rata-rata QRIS | QrisCostRateVersion | `qris_cost_rate_version` | Q-043 | terkonfirmasi |
| Harga cadangan | Harga jual per kanal yang diisi owner, dipakai hanya bila data kanal tidak memuat harga | harga manual | ProductPriceVersion | `product_price_version` | Q-012 | terkonfirmasi |
| Pemetaan produk | Hubungan antara nama atau SKU item di platform dan produk di katalog Jangkar. Tanpa pemetaan, modal per produk tidak bisa dipakai | mapping | ProductMapping | `product_mapping` | input §12.2 | turunan (R-050) |
| Biaya tetap bulanan | Sewa, gaji, listrik, gas, air, internet, dan biaya lain di luar platform. Tidak dicatat BI | biaya operasional, overhead | - | - | Q-033 diubah (2026-11-26) | di luar scope |
| Laba kotor | Penjualan bersih dikurangi modal | gross profit | - | turunan | input §16, Q-042 | terkonfirmasi |
| Laba kontribusi | Penjualan bersih dikurangi potongan platform, potongan owner, dan modal. Laba terakhir yang dihitung BI, untuk periode apa pun | contribution margin, laba per cup. Jangan disebut laba bersih atau laba usaha | - | turunan | Q-033, Q-042 | terkonfirmasi |
| Laba operasional | Laba kontribusi dikurangi biaya tetap. Tidak dihitung BI | net operating profit, laba bersih | - | - | Q-033 diubah (2026-11-26) | di luar scope |
| Margin | Laba yang disebut namanya dibagi penjualan bersih, dalam persen | profit margin | - | turunan | input §16, Q-042 | terkonfirmasi |
| Nilai rata-rata pesanan | Penjualan bersih dibagi jumlah pesanan yang tidak dibatalkan penuh | AOV, average order value | - | turunan | input §13A, Q-042 | terkonfirmasi |
| Laba aktual dan laba estimasi | Laba yang seluruh komponennya aktual, dan laba yang memuat paling sedikit satu komponen dari konfigurasi atau estimasi. Tidak pernah dijumlah diam-diam | | - | turunan dari status kualitas | input §13A, §17 | terkonfirmasi |

## Kualitas, sumber, dan periode

| Istilah | Definisi | Hindari / sinonim | Model | Tabel / kolom | Sumber | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Label sumber nilai | Asal setiap angka uang: API aktual, impor aktual, konfigurasi owner, estimasi, tidak tersedia, belum terverifikasi | | - | `money_component.value_source` = `api_actual`, `imported_actual`, `owner_configured`, `estimated`, `unavailable`, `unverified` | input §12.3 | terkonfirmasi |
| Status kualitas data | Kelengkapan satu pesanan atau satu angka ringkasan: lengkap, sebagian, estimasi, belum terverifikasi | | - | `sales_order.quality_status` = `complete`, `partial`, `estimated`, `unverified` | input §17, Q-050 | terkonfirmasi |
| Versi | Satu nilai harga, modal, atau potongan owner beserta tanggal berlaku. Nilai lama tidak pernah ditimpa; versi yang salah bisa dihapus owner (R-068) | histori | - | `*_version.effective_from` | Q-034, input §13E | terkonfirmasi |
| Bulan buku | Satu bulan kalender `Asia/Jakarta` yang ditutup owner setelah dicocokkan dengan pencairan. Setelah ditutup angkanya tidak berubah | periode | AccountingPeriod | `accounting_period.status` | Q-046 | terkonfirmasi |
| Periode tampilan | Rentang di layar: per hari, satu bulan terakhir, enam bulan terakhir, satu tahun terakhir | filter tanggal | - | - | input §14, Q-053 | terkonfirmasi |
| Data contoh | Data buatan untuk pengembangan dan tes, selalu berlabel dan tidak pernah dijumlah dengan data nyata | mock, dummy | - | `raw_record.is_sample` | input §19 | terkonfirmasi |
| Rekonsiliasi | Pencocokan pesanan ke pembayaran, pembayaran ke pencairan, dan pencairan ke dana masuk | | - | - | input §17 | terkonfirmasi |

## Di luar scope

| Istilah | Definisi | Hindari / sinonim | Model | Tabel / kolom | Sumber | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Penjualan tunai | Pembayaran tunai di outlet dan armada. Tidak masuk BI | rekap kas | - | - | Q-009 | di luar scope |
| Aplikasi kasir | Sistem POS di outlet. Jangkar tidak memakainya dan BI tidak membangunnya | POS | - | - | Q-008, input §11 | di luar scope |
| Pemindai QR dan penebusan oleh sistem | Memindai, membuat, atau menebus voucher dari sistem Jangkar | redeem API | - | - | input §11, §12.1 | di luar scope |
| Mengubah data platform | Membuat pesanan, mengubah harga, stok, voucher, transaksi, refund, atau setelan merchant di platform | | - | - | input §12.1 | di luar scope |
| Jumlah terjual per menu untuk QRIS | Isian harian jumlah per menu untuk penjualan outlet dan armada | rekap menu | - | - | Q-010 | di luar scope |

## Tambahan tahap 4: nama kode dari system design

Ditambahkan di tahap 4 (2026-11-26). Istilahnya sudah ada di atas atau di aturan; yang baru hanya nama kodenya. Rinciannya di `docs/02-system-design.md`.

**Perubahan wujud `money_component`.** Kode komponen (`gross_sales`, `commission`, dan seterusnya) dan label sumber (`api_actual`, `estimated`, dan seterusnya) tetap seperti di atas. Wujudnya bukan lagi satu baris per komponen, melainkan pasangan kolom `<komponen>` dan `<komponen>_source` di `financial_entry_value`, karena batas 500 MB Supabase Free (ADR-0004). Dua kode komponen baru untuk istilah yang sudah ada: `cost_of_goods` (Modal per produk dan modal QRIS) dan `owner_deduction` (Potongan owner).

| Istilah | Definisi | Hindari / sinonim | Model | Tabel / kolom | Sumber | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Penanda QRIS | Satu QRIS statis di rekening induk, ditandai owner sebagai Outlet HQ Sako atau Jangkar Keliling | terminal | QrisTerminal | `qris_terminal` | Q-004, F-52 | terkonfirmasi |
| Galat baris impor | Satu baris berkas impor yang tidak bisa dibaca, dengan nomor baris dan alasannya | | ImportBatchError | `import_batch_error` | R-014, F-44 | turunan |
| Versi nilai | Angka satu baris keuangan pada satu kali hitung. Hitung ulang membuat versi baru; versi lama tetap ada sebagai jejak | | FinancialEntryValue | `financial_entry_value` | R-022, ADR-0004 | turunan |
| Nilai per item | Penjualan kotor, jumlah, dan modal satu item pada satu versi nilai | | FinancialEntryItemValue | `financial_entry_item_value` | R-004, R-053 | turunan |
| Isian owner yang dipakai | Potongan owner atau pengganti komponen yang menghasilkan angka di satu versi nilai | | FinancialEntryOwnerDeduction | `financial_entry_owner_deduction` | R-060, R-061 | turunan |
| Penjelasan selisih | Alasan selisih yang ditulis owner untuk satu pesanan atau satu pencairan | alasan selisih | SettlementExplanation | `settlement_explanation` | R-041 | terkonfirmasi |
| Refund QRIS | Refund pembayaran QRIS di luar QRIS yang dicatat owner | | QrisRefund | `qris_refund` | R-024, F-51 | terkonfirmasi |
| Potret bulan | Laporan bulan buku yang disimpan utuh saat ditutup | snapshot | AccountingPeriodSnapshot | `accounting_period_snapshot` | R-064 | terkonfirmasi |
| Jejak keuangan | Catatan siapa, kapan, dan apa yang berubah di data keuangan, terpisah dari jejak isi situs | audit log | FinanceAuditLog | `finance_audit_log` | R-067, Q-055 | terkonfirmasi |
| Perlakuan PBJT | Cabang PBJT per kanal bertanggal berlaku: `included` (A), `added` (B), `not_collected` (C) | | PbjtSettingVersion | `pbjt_setting_version` | R-035, R-077 | terkonfirmasi |
| Status PKP | Versi bertanggal status Pengusaha Kena Pajak | | PkpStatusVersion | `pkp_status_version` | R-036 | terkonfirmasi |
| Batas terlambat cair | Jumlah hari per kanal sebelum settlement tertunda ditandai terlambat | | SettlementLateThresholdVersion | `settlement_late_threshold_version` | R-042, Q-052 | terkonfirmasi |
| Target margin | Satu target margin kontribusi bertanggal berlaku untuk semua produk | | MarginTargetVersion | `margin_target_version` | R-087 | terkonfirmasi |
| Kanal potongan owner | Kanal yang dikenai satu potongan owner; tanpa baris berarti semua kanal | | OwnerDeductionChannel | `owner_deduction_channel` | R-059 | turunan |
| Penanda hitung ulang | Tanda bahwa angka satu pesanan perlu dihitung ulang setelah data atau isian owner berubah | | - | `sales_order.needs_recompute` | R-022, ADR-0007 | turunan |
| Kredensial kanal | Token atau secret akun platform, tersimpan terenkripsi dan tidak pernah tampil | | ChannelCredential | `channel_credential` | input §13G, ADR-0006 | terkonfirmasi |
| Persen dalam basis poin | Cara menyimpan persen sebagai bilangan bulat: 35,00 persen disimpan 3500 | | - | kolom `*_bp`, `owner_deduction_version.value` untuk dasar persen | R-030 | turunan |
