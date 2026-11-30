# Laporan kelayakan API platform (investigasi awal)

| | |
| --- | --- |
| Status | Draf, investigasi awal tahap discovery |
| Tanggal riset | 2026-11-25 |
| Laporan induk | [`assessment-report.md`](assessment-report.md) |
| Prinsip | Setiap kesimpulan punya sumber. Yang tidak terbaca ditandai **Belum terverifikasi**, tidak diisi dari ingatan |

> **Pembaruan 2026-11-26.** GoFood ditambahkan sebagai kanal kedelapan (Q-007) dan diriset di tahap 2 pada hari yang sama: lihat bagian 12 dan baris GoFood di matriks.
>
> Fakta QRIS dari stiker kasir yang dibaca 2026-11-26 (payload di-decode lokal, fotonya lalu dihapus dari repo): QRIS **statis** (`01` = `11`), penerbit Bank Mandiri (`ID.CO.BANKMANDIRI.WWW`), nama merchant "Kopi Jangkar Keliling" di Palembang, kriteria merchant **UKE** (usaha kecil), MCC **2741**, label terminal **A01** (tag 62.07). Kriteria merchant menentukan tarif MDR, jadi ia masuk aturan domain. Jenis rekening penampung tidak tercantum di QRIS (Q-039 tetap terbuka).

## 1. Cara membaca laporan ini

**Jenis akses**

| Label | Arti |
| --- | --- |
| API publik | Siapa pun bisa mendaftar dan langsung memanggil |
| API partner | Hanya untuk perusahaan yang disetujui platform (POS, ERP, agregator, ISV) |
| API merchant | Merchant sendiri boleh memakai API untuk tokonya, biasanya tetap lewat persetujuan |
| Portal merchant | Data hanya di aplikasi atau situs merchant, bisa dilihat atau diunduh manual |
| Tidak untuk merchant | Ada API, tapi merchant seperti Jangkar tidak bisa memakainya langsung |

**Status medan finansial** (sesuai brief bagian 15)

| Status | Arti |
| --- | --- |
| API | Medan tersebut disebut di dokumentasi resmi API yang terbaca |
| Ekspor | Tersedia lewat laporan atau unduhan dari portal merchant |
| Manual | Hanya bisa diisi manual oleh pemilik |
| Tidak ada | Dokumen resmi menyatakan tidak ada, atau sifat produknya tidak membawa data itu |
| Belum terverifikasi | Dokumen tidak terbaca, tidak publik, atau tidak menyebutnya |

Batas riset sesi ini: dokumentasi Shopee Open Platform menolak pengambilan otomatis, halaman TikTok Shop Partner Center hanya bisa dirender dengan JavaScript, dan portal developer Mandiri sedang dalam pemeliharaan saat diperiksa. Bagian yang bergantung pada ketiganya ditandai jelas.

## 2. Matriks kelayakan

| Platform | Official API | Registration | Order data | Fee data | Settlement | Redemption |
| --- | --- | --- | --- | --- | --- | --- |
| Mandiri QRIS | Ada: Mandiri API (Balance, Transaction history) dan API QRIS untuk QRIS dinamis. Untuk QRIS statis lewat Livin' Merchant, API tidak disebut | Mandiri API khusus nasabah korporasi atau badan usaha dengan Giro dan perjanjian kerja sama. Livin' Merchant daftar di aplikasi | Tidak ada rincian item (QRIS hanya nominal bayar). Nominal per transaksi: Ekspor dan laporan di Livin' Merchant; lewat API belum terverifikasi | Tarif MDR terbit resmi dan dipotong saat pencairan. Nilai MDR per transaksi: belum terverifikasi | Ekspor: laporan pencairan dikirim surel H+1, riwayat di aplikasi. Lewat API: belum terverifikasi | N/A |
| GrabFood | Ada: GrabFood Partner API v1.1.3. Jenis akses: API partner | Formulir minat di developer.grab.com, pemeriksaan latar, undangan proyek. Ditujukan untuk POS atau middleware | API partner: `GET /partner/v1/orders` sampai 30 hari ke belakang, butuh integrasi toko aktif | API partner: komisi dan pendapatan bersih per order (`merchantEarning`) | Tidak ada API statement atau payout di dokumen. Portal GrabMerchant: belum terverifikasi untuk Indonesia | N/A |
| ShopeeFood | Belum terverifikasi: tidak ditemukan dokumentasi API resmi untuk merchant Indonesia | Belum terverifikasi. Merchant mengelola lewat aplikasi Shopee Partner | Portal merchant (Shopee Partner). Format ekspor belum terverifikasi | Belum terverifikasi | Portal merchant (rujukan resmi hanya untuk Malaysia: menu Wallet, Settlement) | N/A |
| GoFood | Ada: GoBiz Open API, integrasi Direct untuk merchant GoBiz Indonesia. Jenis akses: API merchant swalayan lewat portal developer | Owner GoBiz membuat integrasi API dan App ID di portal developer GoBiz; persetujuan produksi tidak dijelaskan | Webhook saja: event `gofood.order.*` saat terjadi, tanpa endpoint riwayat pesanan | Tidak ada di API: komisi, biaya, pajak, pendapatan bersih tidak disebut | Tidak ada di API untuk GoFood | N/A |
| Shopee | Ada: Shopee Open Platform v2 (keberadaan terverifikasi, isi dokumen tidak terbaca) | Lewat open.shopee.com. Jenis aplikasi dan syarat: belum terverifikasi | Belum terverifikasi | Belum terverifikasi (sumber sekunder menyebut modul Payment berisi escrow, wallet, payout) | Belum terverifikasi | N/A |
| Tokopedia | Ada: TikTok Shop Partner API. `developer.tokopedia.com` kini dialihkan ke `partner.tiktokshop.com` (diamati: HTTP 302) | Lewat TikTok Shop Partner Center. Jenis aplikasi untuk sistem internal: belum terverifikasi | Belum terverifikasi isi medannya | Finance API per order mencakup penjualan, biaya, komisi, ongkir, pajak, refund (ringkasan halaman resmi, nama medan belum dibaca) | Statement harian, `settlement_amount`, transaksi belum terselesaikan (ringkasan halaman resmi) | N/A |
| TikTok Dining Voucher | Ada: TikTok GO Dining SaaS, dengan API khusus merchant Indonesia. Jenis akses: API partner yang diaktifkan per solusi | Akun developer TikTok, organisasi, aplikasi tipe "TikTok Go" lewat BD TikTok, aktivasi solusi direview | Tidak ada daftar pembelian per tanggal. Hanya `Query Voucher` per kode atau QR | Harga coret, harga jual, diskon merchant, diskon platform per kode. Komisi kreator dan biaya platform: tidak disebut | Tidak disebut di dokumen dining | Status per kode lewat `Query Voucher`. Penebusan sendiri adalah API tulis (`Redeem Voucher`) yang dilarang brief. Webhook penebusan tidak terdokumentasi |

**Kesimpulan satu kalimat per platform**

- **Mandiri QRIS:** layak lewat laporan Livin' Merchant sekarang; lewat API hanya bila Jangkar berbadan usaha dan disetujui Mandiri, dan itu pun baru mutasi rekening, bukan rincian QRIS yang terverifikasi.
- **GrabFood:** API-nya kaya (komisi dan pendapatan bersih per order), tapi dirancang untuk perusahaan POS; tanpa POS, jalurnya bergantung pada kesediaan Grab menerima Jangkar sebagai partner langsung.
- **ShopeeFood:** tidak ada API resmi yang bisa diverifikasi; anggap jalur ekspor atau input manual sampai Shopee menyatakan lain.
- **GoFood:** integrasi Direct terbuka untuk merchant sendiri dan paling mudah didaftarkan, tapi hanya mendorong pesanan baru lewat webhook tanpa riwayat dan tanpa komisi atau pencairan, jadi angka keuangannya tetap dari laporan GoFood Merchant.
- **Shopee:** API resmi ada dan, menurut sumber sekunder, punya modul keuangan; kelayakan tinggi tapi wajib diverifikasi di dokumen asli.
- **Tokopedia:** sudah menjadi bagian TikTok Shop; Finance API resminya dirancang untuk rekonsiliasi dan tampak paling lengkap di antara semuanya.
- **TikTok GO:** API resmi ada tapi berorientasi operasional (membuat voucher, menebus voucher); untuk pemantauan baca-saja ia tidak bisa mendaftar penjualan, sehingga sumber realistisnya laporan Merchant Portal.

## 3. Mandiri QRIS

**Nama produk:** QRIS Mandiri, lewat aplikasi Livin' Merchant (QRIS statis dan dinamis) dan Mandiri API (termasuk "API QRIS" untuk QRIS dinamis di aplikasi atau POS partner).

**Jenis akses**

- Mandiri API: API merchant dengan persetujuan. Sumber menyebut aksesnya untuk "Bank Mandiri corporate customers" dan mitra dengan perjanjian kerja sama. Syarat: Giro aktif di segmen korporasi, komersial, institusi, lembaga keuangan, atau SME, berbadan hukum, izin usaha minimal 1 tahun, proses bisnis digital (ERP atau sejenis), tidak masuk daftar hitam nasional. Dokumen: NPWP, izin usaha, rekening Mandiri. Paket fitur Starter, Business, Pro, tarif tidak dicantumkan. ([Mandiri API](https://www.bankmandiri.co.id/en/mandiri-api))
- Fitur baca yang disebut: Balance ("Checking customer account balances") dan Transaction ("Checking transaction status and transaction history"). Tidak ada API laporan QRIS atau rekonsiliasi khusus yang disebut. ([Mandiri API](https://www.bankmandiri.co.id/en/mandiri-api))
- Integrasi wajib mengikuti SNAP Bank Indonesia untuk layanan berspesifikasi SNAP. Layanan SNAP mana yang tersedia: tidak disebut. ([Mandiri API](https://www.bankmandiri.co.id/mandiri-api))
- API QRIS ditujukan untuk "partners who have Web / Apps / POS", dengan "Settlement dan Report H+1 kalender" dan notifikasi near real time. Endpoint tidak terbaca karena portal developer sedang dalam pemeliharaan. ([QRIS Mandiri](https://www.bankmandiri.co.id/en/qris), [Mandiri DevSite](https://developer.bankmandiri.co.id))
- Livin' Merchant: portal merchant. Tidak ada API yang disebut. Laporan di aplikasi berupa riwayat transaksi, laporan pendapatan, laporan pencairan, dan grafik ringkasan. Laporan pencairan dikirim otomatis ke surel bisnis pada H+1 pencairan. ([Livin' Merchant](https://www.bankmandiri.co.id/en/livin-merchant), [Pencairan](https://www.bankmandiri.co.id/en/livin-merchant/pencairan-hasil-usaha), [S&K Badan Usaha](https://www.bankmandiri.co.id/en/livin-merchant/syarat-dan-ketentuan/badan-usaha))

**Pencairan dan biaya**

- Livin' Merchant: QRIS statis dan dinamis dicairkan tiga kali sehari pukul 08.00, 16.00, 20.00 WIB; transaksi setelah 20.00 masuk hari berikutnya. Biaya layanan yang tertulis: QRIS 0,7 persen dari total transaksi. ([Pencairan](https://www.bankmandiri.co.id/en/livin-merchant/pencairan-hasil-usaha))
- S&K badan usaha: "The Bank will disburse Transaction funds to the Merchant Account after deducting MDR fees", dengan pilihan jadwal 5 kali sehari, 3 kali sehari, harian, mingguan, atau bulanan. ([S&K Badan Usaha](https://www.bankmandiri.co.id/en/livin-merchant/syarat-dan-ketentuan/badan-usaha))
- Tabel MDR resmi: usaha kecil, menengah, besar 0,0 persen sampai Rp100.000 dan 0,7 persen di atasnya; usaha mikro 0,0 persen sampai Rp500.000 dan 0,3 persen di atasnya. FAQ di halaman yang sama menulis tarif mikro 0,3 persen tanpa ambang. ([QRIS Mandiri](https://www.bankmandiri.co.id/en/qris))

**Kontradiksi yang harus ditanyakan ke Mandiri:** halaman QRIS menulis settlement QRIS statis H+1 sementara halaman Livin' Merchant menulis tiga kali sehari; tabel MDR berambang dan FAQ tanpa ambang berbeda; hubungan "biaya layanan 0,7 persen" dengan tabel MDR tidak dijelaskan. Karena itu tarif MDR tidak boleh dipakai sebagai angka pasti di mesin perhitungan sebelum dikonfirmasi untuk akun Jangkar sendiri.

**Medan finansial**

| Medan | Status | Catatan |
| --- | --- | --- |
| Nominal transaksi | Ekspor | Riwayat transaksi di aplikasi. Format unduhan belum terverifikasi |
| Gross sales, harga item, jumlah | Tidak ada | QRIS hanya membawa nominal bayar, tanpa item |
| Ongkir, subsidi ongkir, diskon, alokasi voucher, komisi platform, komisi affiliate | Tidak ada | Tidak relevan untuk pembayaran QRIS |
| Biaya pemrosesan (MDR) | Manual, Belum terverifikasi per transaksi | Tarif resmi ada; nilai per transaksi di laporan belum terverifikasi |
| Pajak | Belum terverifikasi | Perlakuan PPN atas MDR tidak disebut |
| Refund atau chargeback | Belum terverifikasi | Bank mengirim pemberitahuan chargeback, caranya tidak disebut |
| Jumlah, tanggal, dan dana pencairan | Ekspor | Laporan pencairan surel H+1. Lewat API mutasi rekening: hanya bila memenuhi syarat Mandiri API |

**Yang perlu ditanyakan ke Mandiri (lewat Relationship Manager atau cabang)**

1. Apakah akun Livin' Merchant Jangkar bisa mengunduh riwayat transaksi QRIS per transaksi, dalam format apa, dan sejauh berapa bulan ke belakang?
2. Apakah tersedia API baca untuk transaksi QRIS statis milik merchant (bukan hanya QRIS dinamis), dan apakah lewat layanan SNAP?
3. Tarif MDR yang berlaku untuk akun Jangkar dan apakah laporan pencairan memuat MDR per transaksi.
4. Jadwal pencairan yang berlaku untuk akun Jangkar.

## 4. GrabFood

**Nama produk:** GrabFood Partner API (POS) Integration, versi 1.1.3. ([dokumentasi](https://developer.grab.com/docs/grabfood/api/v1-1-3))

**Jenis akses:** API partner. Dokumen mendefinisikan partner sebagai "the POS system used by merchants" dan menyebut dua jenis: POS atau middleware pihak ketiga, dan "Enterprise Partners with Direct Integration". Jalur untuk merchant tanpa POS tidak dijelaskan. Indonesia termasuk delapan negara yang dilayani, mata uang IDR. ([dokumentasi](https://developer.grab.com/docs/grabfood/api/v1-1-3))

**Pendaftaran:** kirim formulir minat di [developer.grab.com/contact-us](https://developer.grab.com/contact-us) dengan kategori "Food"; Grab melakukan pemeriksaan latar dan review; akses proyek datang lewat undangan; lalu pengembangan, uji staging, uji produksi dengan toko percontohan, dan peluncuran bertahap. Hanya pengguna merchant berperan Owner atau Store Manager yang bisa mengaktifkan integrasi toko. Biaya dan lama persetujuan tidak disebut. ([dokumentasi](https://developer.grab.com/docs/grabfood/api/v1-1-3))

**Autentikasi:** OAuth2 client credentials ke `POST https://api.grab.com/grabid/v1/oauth2/token`, scope `food.partner_api`. ([SDK resmi Grab](https://github.com/grab/grabfood-api-sdk-go))

**Endpoint baca yang relevan**

- `GET /partner/v1/orders` (ListOrders): daftar order satu outlet "from up to the past 30 days", parameter `date` (contoh `2020-01-20`) dan `page`, atau `orderIDs` sampai 10. Bisa di-cache sampai 30 menit. Tidak tersedia di staging. Batas laju 5 permintaan per detik. ([dokumentasi](https://developer.grab.com/docs/grabfood/api/v1-1-3), [ListOrdersAPI](https://github.com/grab/grabfood-api-sdk-go/blob/main/docs/ListOrdersAPI.md))
- Dokumen menulis "Ensure the store integration is activated before making any Grab API calls". ([dokumentasi](https://developer.grab.com/docs/grabfood/api/v1-1-3))
- Endpoint lain di SDK sebagian besar menulis (terima order, ubah menu, refund, kampanye). Semuanya di luar batas brief dan tidak akan dipakai.

**Medan finansial**

| Medan | Status | Nama medan resmi |
| --- | --- | --- |
| Nominal order | API | `price.eaterPayment`, `price.total` ("exclusive of commission charges") |
| Gross sales | API | `price.subtotal` (termasuk pajak) |
| Harga item, jumlah | API | `items[].price` (termasuk pajak dan modifier), `items[].quantity` |
| Ongkir | API, sebagian | `price.deliveryFee`, bernilai 0 kecuali bayar tunai atau diantar restoran |
| Subsidi ongkir | Belum terverifikasi | |
| Diskon ditanggung toko | API | `price.merchantFundPromo`, `promos[].mexFundedAmount` |
| Diskon ditanggung platform | API, sebagian | `price.grabFundPromo`, bernilai 0 kecuali tunai atau diantar restoran |
| Alokasi voucher | API, hanya promo merchant | `promos[]` |
| Komisi platform | API | `price.merchantEarning.commission` |
| Biaya layanan, biaya pembayaran | Belum terverifikasi | Tidak disebut |
| Pajak | API | `price.tax`, `items[].tax` |
| Komisi affiliate | Tidak ada | Tidak relevan |
| Refund | Belum terverifikasi | Status `REFUNDED` hanya disebut untuk Scan to Order |
| Pembatalan | API, sebagian | `orderState`; apakah order batal ikut di ListOrders tidak disebut |
| Pendapatan bersih | API | `price.merchantEarning.netEarning` = `revenue` dikurangi `commission` |
| Jumlah, tanggal, dan dana pencairan | Tidak ada di API; portal belum terverifikasi | Tidak ada endpoint statement atau payout |

**Yang perlu ditanyakan ke Grab**

1. Apakah merchant tanpa sistem POS bisa disetujui sebagai "Enterprise Partner with Direct Integration" hanya untuk membaca order?
2. Apakah ListOrders bisa dipakai tanpa menerima order lewat webhook (integrasi baca saja), mengingat syarat "store integration is activated"?
3. Laporan apa yang bisa diunduh di GrabMerchant Indonesia (transaksi, statement, payout), formatnya, dan rentang tanggalnya.

## 5. ShopeeFood

**Nama produk:** ShopeeFood, dikelola merchant lewat aplikasi Shopee Partner yang dioperasikan PT Airpay International Indonesia (aplikasi yang sama untuk QRIS ShopeePay, pesanan, dan penarikan dana). ([Google Play](https://play.google.com/store/apps/details?id=com.shopeepay.merchant.id))

**Jenis akses:** portal merchant. Tidak ditemukan dokumentasi API resmi ShopeeFood untuk merchant Indonesia. Shopee Open Platform melayani marketplace, bukan ShopeeFood.

**Rujukan portal:** pusat bantuan Shopee Malaysia menjelaskan ShopeeFood Partner Web Portal dengan menu Wallet lalu Settlement untuk settlement harian dan menu transaksi harian. Ini Malaysia, bukan Indonesia, jadi hanya petunjuk arah. ([help.shopee.com.my, settlement](https://help.shopee.com.my/4/article/182136-%5BShopeeFood-Merchant%5D-How-do-I-check-the-daily-settlement-via-Partner-Web-Portal), [transaksi harian](https://help.shopee.com.my/4/article/182139-%5BShopeeFood-Merchant%5D-How-do-I-check-the-daily-transactions-via-Partner-Web-Portal))

**Pihak ketiga (bukan bukti resmi):** Klikit, sebuah agregator, menyatakan bisa menghubungkan pesanan ShopeeFood ke POS lewat API partner miliknya dengan biaya per outlet per bulan. ([Klikit](https://klikit.io/id/learn/gofood-grabfood-shopeefood-api-own-pos)) Memakai agregator berarti menambah pihak yang memegang data penjualan, dan itu keputusan pemilik (Q-019).

**Medan finansial:** seluruhnya Belum terverifikasi sampai contoh laporan ekspor dari akun Jangkar diperiksa (Q-018).

**Yang perlu ditanyakan ke Shopee (lewat aplikasi Shopee Partner atau account manager)**

1. Apakah ada API resmi ShopeeFood untuk merchant Indonesia, dan syaratnya.
2. Laporan transaksi dan settlement apa yang bisa diunduh dari Shopee Partner atau Partner Web, dan apakah memuat komisi, diskon, dan pajak per order.

## 6. Shopee (marketplace)

**Nama produk:** Shopee Open Platform, API v2, di [open.shopee.com](https://open.shopee.com). Panduan developer di [open.shopee.com/developer-guide](https://open.shopee.com/developer-guide).

**Status verifikasi:** keberadaan platform terverifikasi. Isi dokumentasi tidak bisa dibaca di sesi ini karena host menolak pengambilan otomatis. Halaman yang harus dibaca manual: `v2.payment.get_escrow_detail`, `v2.payment.get_wallet_transaction_list`, `v2.order.get_order_list`, `v2.order.get_order_detail`, dan panduan pendaftaran.

**Sumber sekunder (bukan bukti resmi):** direktori API pihak ketiga menyebut modul Payment Shopee mencakup payout, escrow detail, daftar metode pembayaran, info transaksi billing, dan daftar transaksi wallet untuk rekonsiliasi settlement. ([apis.io](https://apis.io/providers/shopee/))

**Medan finansial:** seluruhnya Belum terverifikasi. Bila dokumen asli mengonfirmasi escrow detail per order, Shopee kemungkinan jadi kanal pertama yang bisa direkonsiliasi penuh lewat API. Kemungkinan ini belum boleh dipakai sebagai dasar rencana sebelum dibaca.

**Yang perlu dipastikan (bisa dibaca sendiri oleh developer di peramban)**

1. Jenis akun developer yang cocok untuk sistem internal milik penjual sendiri, syarat dokumen, dan biaya.
2. Alur otorisasi toko dan masa berlaku token.
3. Nama medan escrow (komisi, biaya layanan, biaya transaksi, voucher penjual dan Shopee, koin, ongkir, pajak, AMS) dan endpoint tanggal pencairan.
4. Batas rentang waktu per panggilan dan batas laju.

## 7. Tokopedia (kini TikTok Shop | Tokopedia)

**Nama produk:** TikTok Shop Partner API. Situs developer lama Tokopedia kini dialihkan: `developer.tokopedia.com` menjawab HTTP 302 ke `partner.tiktokshop.com`, dan berita "toko-ttspc0" serta "endpoint-termination-jan-11" dialihkan ke changelog Partner Center (diamati di sesi ini). Seller Center Indonesia berada di `seller-id.tokopedia.com`. ([Platform Commission Fee, Seller Center Tokopedia](https://seller-id.tokopedia.com/university/essay?knowledge_id=5411650459305729&lang=en))

Data pendukung: tautan Tokopedia di produk ecommerce Jangkar sudah memakai pemendek `vt.tokopedia.com`, pola tautan TikTok Shop. Ini konsisten dengan toko Jangkar yang sudah berjalan di sistem gabungan.

**Jenis akses:** API partner dan API untuk developer penjual. Jenis aplikasi untuk sistem internal penjual dan syaratnya: Belum terverifikasi (halaman Partner Center hanya bisa dirender dengan JavaScript).

**Finance API (judul dan ringkasan halaman resmi lewat mesin pencari, isi halaman belum terbaca)**

- Satu statement per hari per penjual, satu statement untuk satu pembayaran, nominal kecil bisa digabung. ([Finance API overview](https://partner.tiktokshop.com/docv2/page/finance-api-overview))
- Transaksi per order (`/finance/202501/orders/{order_id}/statement_transactions`) memberi rincian per SKU untuk penjualan, biaya, komisi, ongkir, pajak, dan refund, dengan medan `settlement_amount`. Data hanya tersedia setelah 2023-07-01. ([Partner Center, dokumen transaksi per order](https://partner.tiktokshop.com/docv2/page/6789a057b59cf903096d991b))
- Transaksi per statement versi 202501 memuat transaksi order, penyesuaian, dan transaksi terkait dana cadangan untuk satu statement. ([Get Transactions by Statement 202501](https://partner.tiktokshop.com/docv2/page/get-transactions-by-statement-202501))
- Transaksi belum terselesaikan memberi perkiraan biaya yang masih bisa berubah sebelum settlement. ([Get Unsettled Transactions 202507](https://partner.tiktokshop.com/docv2/page/get-unsettled-transactions-202507))

**Medan finansial**

| Medan | Status |
| --- | --- |
| Penjualan, biaya, komisi, ongkir, pajak, refund per SKU | API (ringkasan resmi), nama medan Belum terverifikasi |
| Jumlah settlement | API (`settlement_amount`) |
| Tanggal statement dan pembayaran | API (statement harian), nama medan Belum terverifikasi |
| Komisi affiliate | Belum terverifikasi |
| Diskon penjual dan diskon platform | Belum terverifikasi |
| Order, status, pembatalan | Belum terverifikasi |

**Yang perlu dipastikan:** jenis aplikasi untuk penjual yang membangun sistem sendiri, cara toko mengotorisasi aplikasi, nama medan komisi affiliate dan diskon, dan apakah Partner API juga mencakup TikTok GO (tidak disebut di sumber mana pun yang terbaca).

## 8. TikTok Dining Voucher (TikTok GO)

**Nama resmi dan hubungan dengan Tokopedia**

- Dokumentasi developer menamai produknya "TikTok GO Dining", terdiri dari "TikTok GO Dining SaaS" (API) dan "Merchant Portal". Halaman voucher berjudul "Voucher Management - ID Merchants" dan menyebut "Indonesian Merchant APIs". ([Dining Overview](https://developers.tiktok.com/docs/en/tiktok-go-dining-overview), [Voucher Management ID](https://developers.tiktok.com/docs/en/voucher-management))
- Merchant Portal "only available to merchants in Indonesia by invitation". Panduan onboarding merujuk "Tokopedia Go for Dining", dan kasir "needs to download the Tokopedia app and log into their cashier account". ([Set up Merchant Portal account](https://developers.tiktok.com/docs/en/set-up-merchant-portal-account))
- Layanan ini diperkenalkan di Indonesia sebagai TikTok GO by Tokopedia pada 29 April 2026 (berita, bukan dokumen resmi). ([Kompas Tekno](https://tekno.kompas.com/read/2026/04/30/10250037/tiktok-go-resmi-di-indonesia-mudahkan-cari-tempat-makan-diskon-sekaligus-dapat), [IDN Times](https://www.idntimes.com/tech/trend/tiktok-go-resmi-hadir-c1c2-01-7cxy7-7txnqw))

Mekanisme di brief (kreator, kartu penawaran, beli voucher, kasir memindai QR) cocok dengan dokumen: QR voucher berawalan `TT-` dan kasir memakai aplikasi Tokopedia dengan akun kasir.

**Jenis akses dan pendaftaran:** API partner yang diaktifkan per solusi. Langkahnya: daftar di developers.tiktok.com dengan surel resmi merchant, buat organisasi, buat aplikasi tipe "TikTok Go" (bila tipe ini tidak muncul, hubungi BD partner TikTok), lalu "Request solution activation" yang wajib menyebut nama merchant dan nama lengkap kontak BD di TikTok, dan direview. Untuk "Dining purchasing solutions", scope Vouchers Verification wajib. Biaya tidak disebut. ([Set up Developer Portal account](https://developers.tiktok.com/docs/en/set-up-developer-portal-account))

**Autentikasi:** `POST https://open.tiktokapis.com/merchant/oauth/token/` dengan `client_key`, `client_secret`, `merchant_id`. Token biasanya berlaku 120 jam. ([Obtain access token](https://developers.tiktok.com/docs/en/obtain-access-token-for-apis))

**API dan webhook**

| Nama | Jenis | Kegunaan untuk BI |
| --- | --- | --- |
| Query Voucher, `POST /v2/localservice/saas/fulfill/get_code_item_list/` | Baca | Detail satu kode atau satu QR: `shop_order_id`, `product_name`, `redemption_status`, `redeemed_shop_id`, `crossed_amount` (harga coret), `sale_amount` (harga jual), `pay_amount`, `merchant_discount_amount`, `platform_discount_amount`, `refund_rule_desc`, masa berlaku. 50 QPS |
| Redeem Voucher, `POST /v2/localservice/saas/fulfill/redeem_code/` | **Tulis** | Menebus voucher. **Dilarang brief.** Satu-satunya tempat `actual_tax_list` muncul |
| Webhook after-sale | Event masuk | Pengembalian dana dan after-sale (`RETURN_FUNDS`, `AFTER_SALE_SUCCESS`, `apply_source` termasuk refund otomatis saat kedaluwarsa). Tanpa nominal |
| API outlet dan produk | Kebanyakan tulis | Di luar batas brief |

Sumber tabel: [Voucher Management ID](https://developers.tiktok.com/docs/en/voucher-management), [Integrate with Dining SaaS](https://developers.tiktok.com/docs/en/integrate-with-dining-saas), [Webhooks overview](https://developers.tiktok.com/docs/en/webhooks-overview).

Dokumen menyatakan "certain features are only available through API integration, such as voucher redemption management" dan Merchant Portal tidak mendukung fitur penebusan. ([Integrate with Dining SaaS](https://developers.tiktok.com/docs/en/integrate-with-dining-saas))

**Temuan penting untuk desain BI**

1. **Tidak ada API untuk mendaftar penjualan voucher per tanggal.** Query Voucher butuh kode voucher sebagai masukan. Kode itu hanya dimiliki saat pelanggan menunjukkan QR ke kasir, dan kasir Jangkar memindainya di aplikasi Tokopedia, bukan di sistem Jangkar. Integrasi baca-saja tidak punya cara untuk mengetahui voucher apa saja yang terjual.
2. **Tidak ada webhook penebusan yang terdokumentasi.** Waktu penebusan tidak disebut sebagai medan.
3. **Tidak ada medan komisi kreator, biaya platform, settlement, atau payout** di dokumen dining. Halaman "manage revenue settlement" yang ada di developers.tiktok.com ternyata untuk monetisasi mini app, bukan TikTok GO.
4. **Pajak per voucher hanya muncul di respons API tulis**, sehingga tidak terjangkau tanpa melanggar batas brief.

**Medan finansial**

| Medan | Status |
| --- | --- |
| Voucher terjual, waktu pembelian | Belum terverifikasi (tidak ada API daftar; kemungkinan Merchant Portal) |
| Voucher ditebus, waktu penebusan | Status per kode: API. Waktu: tidak disebut |
| Nilai voucher, harga produk | API per kode (`crossed_amount`, `sale_amount`) |
| Diskon toko, subsidi platform | API per kode (`merchant_discount_amount`, `platform_discount_amount`) |
| Komisi affiliate atau kreator, biaya platform | Belum terverifikasi |
| Refund, voucher kedaluwarsa | Event lewat webhook after-sale, tanpa nominal |
| Settlement, payout | Belum terverifikasi |
| Voucher beredar | Bisa dihitung hanya bila daftar pembelian dan daftar penebusan tersedia dari sumber yang sama |

**Kesimpulan:** sumber data TikTok GO yang realistis untuk pemantauan adalah laporan dari Merchant Portal atau Seller Center, bukan API. Bentuk laporan itu belum diketahui (Q-017, Q-018).

**Yang perlu ditanyakan ke TikTok (lewat kontak BD atau Merchant Portal)**

1. Apakah Merchant Portal Indonesia menyediakan laporan pembelian voucher, penebusan, refund, dan settlement yang bisa diunduh, dan dengan medan apa.
2. Apakah ada API baca untuk daftar order voucher per rentang tanggal dan untuk settlement, tanpa mengambil scope penebusan.
3. Di mana komisi kreator dan biaya platform dicatat, dan kapan dana voucher dicairkan (saat terjual atau saat ditebus).

## 9. Kelengkapan medan finansial lintas platform

`API` dan `Ekspor` berarti terverifikasi dari sumber resmi. `BT` berarti Belum terverifikasi. `-` berarti tidak relevan untuk kanal itu.

| Medan | Mandiri QRIS | GrabFood | ShopeeFood | Shopee | Tokopedia | TikTok GO |
| --- | --- | --- | --- | --- | --- | --- |
| Nominal order | Ekspor | API | BT | BT | BT | API per kode |
| Gross sales | Tidak ada | API | BT | BT | API (ringkasan) | API per kode |
| Harga item | Tidak ada | API | BT | BT | API (ringkasan) | API per kode |
| Jumlah | Tidak ada | API | BT | BT | API (ringkasan) | Satu kode satu item |
| Ongkir | - | API sebagian | BT | BT | API (ringkasan) | - |
| Subsidi ongkir | - | BT | BT | BT | BT | - |
| Diskon toko | - | API | BT | BT | BT | API per kode |
| Diskon platform | - | API sebagian | BT | BT | BT | API per kode |
| Alokasi voucher | - | API (promo toko) | BT | BT | BT | API per kode |
| Komisi platform | - | API | BT | BT | API (ringkasan) | BT |
| Biaya layanan | - | BT | BT | BT | API (ringkasan) | BT |
| Biaya pembayaran | Manual (tarif MDR) | BT | BT | BT | BT | BT |
| Pajak | BT | API | BT | BT | API (ringkasan) | Hanya di API tulis |
| Komisi affiliate | - | - | - | BT | BT | BT |
| Refund | BT | BT | BT | BT | API (ringkasan) | Event tanpa nominal |
| Pembatalan | - | API sebagian | BT | BT | BT | Event tanpa nominal |
| Jumlah settlement | Ekspor | Tidak ada di API | BT | BT | API | BT |
| Tanggal settlement | Ekspor | Tidak ada di API | BT | BT | API (ringkasan) | BT |
| Dana dibayarkan | Ekspor | Tidak ada di API | BT | BT | API (ringkasan) | BT |

Hampir semua sel BT bisa berubah menjadi Ekspor begitu satu contoh laporan resmi dari akun Jangkar diperiksa. Itulah sebabnya Q-018 (contoh laporan ekspor) masuk batch pertama.

## 10. Urutan pendaftaran yang disarankan untuk pemilik

Pendaftaran berjalan paralel dengan pengembangan dan tidak menghalangi website maupun panel.

1. **Kumpulkan contoh laporan** dari keenam kanal untuk satu bulan terakhir (Q-018). Ini tidak butuh pendaftaran apa pun dan membuka paling banyak sel BT.
2. **TikTok Shop | Tokopedia:** buka [partner.tiktokshop.com](https://partner.tiktokshop.com) dengan akun penjual, cari jenis aplikasi untuk penjual yang membangun sistem sendiri.
3. **Shopee:** daftar akun developer di [open.shopee.com](https://open.shopee.com) dan baca panduan jenis aplikasi sebelum memilih.
4. **Mandiri:** tanyakan ke Relationship Manager atau cabang empat pertanyaan di bagian 3. Mandiri API hanya relevan bila Jangkar berbadan usaha (Q-015, Q-016).
5. **Grab:** kirim formulir minat di [developer.grab.com/contact-us](https://developer.grab.com/contact-us) dengan pertanyaan di bagian 4, sambil memeriksa laporan unduhan di GrabMerchant.
6. **TikTok GO:** tanyakan ke kontak BD TikTok pertanyaan di bagian 8.
7. **ShopeeFood:** tanyakan lewat aplikasi Shopee Partner.

Pendaftaran developer tidak otomatis memberi akses ke data toko. Setiap platform tetap meminta otorisasi toko, dan untuk Grab serta TikTok GO, persetujuan bisnis.

## 12. GoFood (ditambahkan tahap 2, 2026-11-26)

**Nama produk:** GoBiz Open API (Gojek). Aplikasi merchant kini bernama GoFood Merchant, dulu GoBiz ([Kontan](https://momsmoney.kontan.co.id/news/dukung-pelaku-umkm-gojek-hadirkan-aplikasi-gofood-merchant)). Dokumentasi resmi di [developer.gobiz.com](https://developer.gobiz.com/docs/api/intro/) dan [panduan portal developer](https://app.gobiz.com/files/static/cpp/docs/index.html). Host API produksi `api.gobiz.co.id`, sandbox `api.partner-sandbox.gobiz.co.id`.

**Jenis akses:** dua jenis integrasi. "Direct Integration" untuk merchant GoBiz yang ingin memakai fitur Gojek dari sistemnya sendiri, dan "Facilitator" untuk POS atau agregator yang harus menjadi GoBiz Partner lewat penilaian tim Gojek. Portal menyebut integrasi Direct tersedia untuk semua merchant GoBiz di Indonesia dan Vietnam, butuh peran owner, dan hanya mendukung GoFood API untuk merchant GoFood. ([Direct Integration](https://developer.gobiz.com/docs/api/auth/direct-integration/), [portal developer](https://app.gobiz.com/files/static/cpp/docs/index.html))

**Pendaftaran Direct:** masuk portal sebagai owner GoBiz, buat integrasi API, buat App ID dan Secret, uji di sandbox, lalu pakai kredensial produksi. Langkah persetujuan produksi tidak dijelaskan. Scope baca yang relevan ada: `gofood:order:read` ("To read GoFood order data") dan `partner:outlet:read`; apakah kredensial bisa dibatasi ke scope baca saja tidak disebut.

**Autentikasi:** OAuth2 client credentials, `POST {OAUTH_URL}/oauth2/token`, token berlaku 3600 detik.

**Data pesanan:** tidak ditemukan endpoint untuk mendaftar pesanan per tanggal. Pesanan didorong lewat webhook yang didaftarkan dengan `POST /integrations/partner/v1/notification-subscriptions`. Event yang relevan: `gofood.order.created`, `gofood.order.merchant_accepted`, `gofood.order.completed`, `gofood.order.cancelled`. Dokumen meminta penerima menangani duplikasi. ([Event list](https://developer.gobiz.com/docs/api/event-list))

**Medan finansial**

| Medan | Status | Nama medan resmi |
| --- | --- | --- |
| Nominal pesanan | API (webhook) | `order.order_total` |
| Harga item, jumlah | API (webhook) | `order.order_items[].price`, `quantity`. Harga menu sudah termasuk pajak menurut FAQ portal |
| Biaya bawa pulang | API (webhook) | `order.takeaway_charges` |
| Diskon toko dan diskon platform | API sebagian | Promo `sku_v2`: `redeemed_amount` dan `merchant_budget_share_percentage`. Promo cakupan keranjang dan ongkir: pembagiannya tidak disebut |
| Komisi, biaya layanan, biaya pembayaran | Tidak ada di API | Tidak disebut |
| Pajak per pesanan | Tidak ada di API | Hanya keterangan bahwa harga menu sudah termasuk pajak |
| Pembatalan | API (webhook) | `gofood.order.cancelled`, `cancellation_detail.reason` |
| Refund | Tidak ditemukan | Tidak ada event refund |
| Jumlah, tanggal, dan dana pencairan | Tidak ada di API untuk GoFood | Endpoint transaksi pembayaran yang ada adalah untuk QRIS milik GoBiz, bukan pencairan GoFood |

**Akibat untuk BI:** pesanan yang terlewat saat penerima webhook tidak menjawab tidak bisa diambil ulang lewat API, dan riwayat sebelum integrasi tidak ada. Laporan GoFood Merchant tetap sumber utama untuk komisi, pencairan, dan riwayat, dan pesanan dari kedua jalur digabung lewat nomor pesanan (`docs/domain/rules.md` R-014, R-071).

**Risiko terhadap batas baca saja:** dokumen menyebut penerimaan manual otomatis ditolak setelah 3 menit tanpa reaksi, dan penerimaan otomatis hanya tersedia untuk integrasi Direct. Belum terverifikasi apakah memasang integrasi Direct memindahkan tanggung jawab menerima pesanan dari aplikasi GoFood Merchant ke sistem Jangkar. Kalau ya, integrasi itu melanggar input §12.1 dan tidak dipakai.

**Yang perlu ditanyakan ke Gojek (lewat Pusat Bantuan GoFood Merchant)**

1. Apakah integrasi Direct dengan scope `gofood:order:read` saja mengubah alur penerimaan pesanan di aplikasi GoFood Merchant?
2. Laporan apa yang bisa diunduh dari GoFood Merchant (transaksi, komisi, pencairan), formatnya, dan rentang tanggalnya.
3. Jadwal pencairan dana GoFood untuk akun Jangkar.

## 13. Sumber

Resmi:

- Bank Mandiri: [Mandiri API](https://www.bankmandiri.co.id/en/mandiri-api), [S&K Mandiri API](https://www.bankmandiri.co.id/mandiri-api/syarat-dan-ketentuan), [QRIS](https://www.bankmandiri.co.id/en/qris), [Livin' Merchant](https://www.bankmandiri.co.id/en/livin-merchant), [Pencairan](https://www.bankmandiri.co.id/en/livin-merchant/pencairan-hasil-usaha), [S&K Badan Usaha](https://www.bankmandiri.co.id/en/livin-merchant/syarat-dan-ketentuan/badan-usaha), [Mandiri DevSite](https://developer.bankmandiri.co.id)
- Grab: [GrabFood API v1.1.3](https://developer.grab.com/docs/grabfood/api/v1-1-3), [Contact us](https://developer.grab.com/contact-us), [grabfood-api-sdk-go](https://github.com/grab/grabfood-api-sdk-go), [GrabMerchant Indonesia](https://merchant.grab.com/id-id)
- Shopee: [Shopee Open Platform](https://open.shopee.com), [Shopee Partner di Google Play](https://play.google.com/store/apps/details?id=com.shopeepay.merchant.id), [Bantuan ShopeeFood Merchant Malaysia](https://help.shopee.com.my/4/article/182136-%5BShopeeFood-Merchant%5D-How-do-I-check-the-daily-settlement-via-Partner-Web-Portal)
- TikTok Shop | Tokopedia: [Partner Center](https://partner.tiktokshop.com), [Finance API overview](https://partner.tiktokshop.com/docv2/page/finance-api-overview), [transaksi per order](https://partner.tiktokshop.com/docv2/page/6789a057b59cf903096d991b), [Get Transactions by Statement 202501](https://partner.tiktokshop.com/docv2/page/get-transactions-by-statement-202501), [Get Unsettled Transactions 202507](https://partner.tiktokshop.com/docv2/page/get-unsettled-transactions-202507), [Platform Commission Fee](https://seller-id.tokopedia.com/university/essay?knowledge_id=5411650459305729&lang=en), [TikTok Shop developer updates](https://developers.tiktok.com/blog/tiktok-shop-developer-updates)
- TikTok GO: [Dining Overview](https://developers.tiktok.com/docs/en/tiktok-go-dining-overview), [Voucher Management ID](https://developers.tiktok.com/docs/en/voucher-management), [Integrate with Dining SaaS](https://developers.tiktok.com/docs/en/integrate-with-dining-saas), [Developer Portal account](https://developers.tiktok.com/docs/en/set-up-developer-portal-account), [Merchant Portal account](https://developers.tiktok.com/docs/en/set-up-merchant-portal-account), [Access token](https://developers.tiktok.com/docs/en/obtain-access-token-for-apis), [Webhooks](https://developers.tiktok.com/docs/en/webhooks-overview), [Error codes](https://developers.tiktok.com/docs/en/local-service-error-codes), [Sample code](https://developers.tiktok.com/docs/en/dining-saas-sample-code)
- GoFood: [GoBiz API Reference](https://developer.gobiz.com/docs/api/intro/), [Direct Integration](https://developer.gobiz.com/docs/api/auth/direct-integration/), [Objects Glossary](https://developer.gobiz.com/docs/api/objects-glossary/), [Event list](https://developer.gobiz.com/docs/api/event-list), [Panduan portal developer](https://app.gobiz.com/files/static/cpp/docs/index.html)
- Pajak (dibaca tahap 2): [Perda Kota Palembang 4/2023](https://perpajakan.ddtc.co.id/sumber-hukum/peraturan-daerah/perda-kota-palembang-4-tahun-2023), [PMK 37/2025 di pajak.go.id](https://www.pajak.go.id/id/artikel/pmk-372025-bisnis-makin-praktis-bebas-ribet-potongan-pajak-otomatis-di-marketplace)

Berita (konteks peluncuran, bukan dasar teknis): [Kompas Tekno](https://tekno.kompas.com/read/2026/04/30/10250037/tiktok-go-resmi-di-indonesia-mudahkan-cari-tempat-makan-diskon-sekaligus-dapat), [IDN Times](https://www.idntimes.com/tech/trend/tiktok-go-resmi-hadir-c1c2-01-7cxy7-7txnqw), [The Jakarta Post](https://www.thejakartapost.com/business/2025/06/09/tokopedia-sellers-bemoan-faulty-tiktok-shop-linkup)

Pihak ketiga (bukan bukti, hanya petunjuk arah): [Klikit](https://klikit.io/id/learn/gofood-grabfood-shopeefood-api-own-pos), [apis.io Shopee](https://apis.io/providers/shopee/)
