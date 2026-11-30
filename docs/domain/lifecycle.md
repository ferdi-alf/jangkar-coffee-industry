# Lifecycle dan status: Jangkar Coffee Industry, Business Intelligence

| | |
| --- | --- |
| Status | Draf, menunggu review |
| Tahap pipeline | 2. Domain discovery |
| Tanggal | 2026-11-26, diperbarui dengan jawaban dialog tahap 2 pada hari yang sama |
| Aturan | [`rules.md`](rules.md). Istilah di [`glossary.md`](glossary.md) |

**Prinsip yang berlaku di semua entitas data platform.** Status pesanan, voucher, dan pencairan adalah **cermin** dari data platform. Tidak ada pengguna Jangkar yang memicu transisinya, karena integrasi hanya membaca (R-006). Pemicunya selalu "data platform", yaitu sinkronisasi API atau batch impor. Bila sumber melaporkan transisi yang tidak ada di tabel, sistem **tidak menerapkannya diam-diam**: pesanan ditandai "transisi tidak dikenal" dan masuk daftar periksa owner (terkonfirmasi, Q-050).

**Cara status disimpan (tahap 4, `02-system-design.md`).** Tiga status yang berubah hanya karena waktu tidak disimpan sebagai kolom, karena hosting tidak punya jadwal tengah malam yang tepat waktu (ADR-0001): `late` pada settlement dihitung dari umur dan batas kanal saat dibaca; `scheduled`, `active`, dan `superseded` pada versi isian owner dihitung dari tanggal berlaku dan tanggal WIB hari ini, dan yang disimpan hanya penghapusannya (`voided_at`); bulan buku tanpa baris berarti `open`. Artinya dan transisinya tetap seperti tabel di bawah.

Uang tidak mengikuti status. Status hanya menjelaskan apa yang terjadi; angka keuangan datang dari baris keuangan yang dibuat pada transisi tertentu (R-015). Kolom "Baris keuangan" di setiap tabel menyebut baris apa yang dibuat.

## Pesanan

Berlaku untuk semua sumber data kanal. Pembayaran QRIS hanya memakai `paid`, `partially_refunded`, dan `refunded`; dua yang terakhir hanya dari refund yang dicatat owner (R-024, Q-048 dijawab 2026-11-26).

### Status

| Kode | Label | Arti | Status akhir? |
| --- | --- | --- | --- |
| `created` | Dibuat | Pesanan ada di platform tapi belum dibayar | tidak |
| `paid` | Dibayar | Pembeli sudah membayar. Peristiwa pengakuan di semua kanal (R-016) | tidak |
| `completed` | Selesai | Pesanan diterima pembeli atau ditutup platform | tidak |
| `cancelled` | Batal | Dibatalkan oleh pembeli, merchant, pengemudi, atau platform | ya |
| `partially_refunded` | Refund sebagian | Sebagian nilai dikembalikan ke pembeli | tidak |
| `refunded` | Refund penuh | Seluruh nilai dikembalikan ke pembeli | ya |

### Transisi

| Dari | Ke | Pemicu | Siapa | Baris keuangan | Syarat / aturan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| (baru) | `created` | Pesanan pertama kali terbaca dari sumber | Data platform | tidak ada | R-014 | terkonfirmasi |
| (baru) | `paid` | Pesanan pertama kali terbaca sudah dibayar, termasuk setiap pembayaran QRIS | Data platform | penjualan | R-014, R-016 | terkonfirmasi |
| `created` | `paid` | Pembayaran dikonfirmasi | Data platform | penjualan | R-016 | terkonfirmasi |
| `created` | `cancelled` | Batal sebelum dibayar | Data platform | tidak ada | R-017 | turunan |
| `paid` | `completed` | Pesanan selesai | Data platform | tidak ada | R-016 | terkonfirmasi |
| `paid` | `cancelled` | Batal setelah dibayar | Data platform | pembalik penuh pada tanggal batal | R-015 | terkonfirmasi |
| `paid` | `partially_refunded` | Sebagian item batal atau direfund sebelum selesai | Data platform | pembalik sebesar refund | R-021 | turunan |
| `completed` | `partially_refunded` | Refund sebagian setelah selesai | Data platform | pembalik sebesar refund | R-021 | turunan |
| `completed` | `refunded` | Refund penuh setelah selesai | Data platform | pembalik sisa nilai | R-015 | terkonfirmasi |
| `partially_refunded` | `partially_refunded` | Refund sebagian berikutnya | Data platform | pembalik sebesar refund | R-021 | turunan |
| `partially_refunded` | `refunded` | Sisa nilai direfund | Data platform | pembalik sisa nilai | R-015 | terkonfirmasi |
| `partially_refunded` | `completed` | Pesanan dengan refund sebagian selesai | Data platform | tidak ada | R-021 | turunan |
| `paid` atau `partially_refunded` | `refunded` | Refund QRIS dicatat owner dan jumlah refund mencapai nominal bayar | Owner | pembalik berlabel konfigurasi owner | R-024 | terkonfirmasi (Q-048) |
| `paid` atau `partially_refunded` | `partially_refunded` | Refund QRIS dicatat owner dengan nominal di bawah sisa bayar | Owner | pembalik sebesar nominal, berlabel konfigurasi owner | R-024 ("tanggal, nominal, dan alasan") | turunan (tahap 4) |
| `refunded` atau `partially_refunded` | status dari refund yang tersisa | Owner menghapus refund QRIS yang salah, di bulan terbuka | Owner | pembalik refund itu ikut hilang | R-068 (refund QRIS ditambahkan di gate tahap 4) | terkonfirmasi (gate tahap 4, 2026-11-26) |

Transisi yang tidak tercantum di tabel ini tidak diizinkan. Khususnya: `cancelled` dan `refunded` tidak pernah kembali ke status lain, dan owner tidak bisa mengubah status pesanan platform kecuali refund QRIS di tiga baris terakhir. Penghapusan refund QRIS di baris paling akhir disetujui Ferdi di gate tahap 4: itu satu-satunya jalan keluar dari `refunded`, dan hanya untuk refund yang dicatat owner sendiri.

Owner tidak memicu transisi lain karena tidak ada rekening per orang di BI. Pertanyaan "apakah pelaku bisa pemilik rekening" dari modul money tidak relevan (R-066).

```mermaid
stateDiagram-v2
  [*] --> created
  [*] --> paid
  created --> paid
  created --> cancelled
  paid --> completed
  paid --> cancelled
  paid --> partially_refunded
  paid --> refunded: refund QRIS oleh owner
  paid --> partially_refunded: refund QRIS sebagian oleh owner
  completed --> partially_refunded
  completed --> refunded
  partially_refunded --> partially_refunded
  partially_refunded --> refunded
  partially_refunded --> completed
  cancelled --> [*]
  refunded --> [*]
```

## Voucher TikTok GO

Input §11 memisahkan pembelian dan penebusan, jadi voucher punya **dua status** yang berjalan bersamaan. Status pembayaran dana ke Jangkar ada di bagian Status settlement pesanan.

### Status pembelian

| Kode | Label | Arti | Status akhir? |
| --- | --- | --- | --- |
| `purchased` | Terjual | Pembeli membayar voucher. Peristiwa pengakuan (Q-032) | tidak |
| `refunded` | Direfund | Dana dikembalikan ke pembeli, termasuk refund otomatis saat kedaluwarsa | ya |
| `cancelled` | Dibatalkan | Pembelian dibatalkan platform setelah dibayar | ya |

### Status penebusan

| Kode | Label | Arti | Status akhir? |
| --- | --- | --- | --- |
| `unused` | Belum dipakai | Masuk voucher beredar | tidak |
| `redeemed` | Ditebus | Kasir memindai QR di aplikasi Tokopedia | ya |
| `expired` | Kedaluwarsa | Masa berlaku habis tanpa ditebus | ya |

### Transisi

| Dari | Ke | Pemicu | Siapa | Baris keuangan | Syarat / aturan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| (baru) | `purchased` + `unused` | Voucher terbaca sudah dibeli | Data platform | penjualan | R-015, Q-032 | terkonfirmasi |
| `unused` | `redeemed` | Penebusan di outlet | Data platform | tidak ada | R-018 | terkonfirmasi |
| `unused` | `expired` | Masa berlaku habis | Data platform | pembalik penuh pada tanggal kedaluwarsa | R-020 | terkonfirmasi |
| `purchased` | `refunded` | Refund sebelum dipakai, atau refund otomatis setelah kedaluwarsa | Data platform | pembalik penuh, kecuali sudah dibalik oleh `expired` | R-015, R-020 | terkonfirmasi |
| `purchased` | `cancelled` | Pembatalan oleh platform | Data platform | pembalik penuh | R-015 | terkonfirmasi |
| `redeemed` dan `purchased` | `refunded` | Refund setelah ditebus (after-sale) | Data platform | pembalik penuh | R-015 | asumsi (Q-018): belum diketahui apakah TikTok GO mengizinkannya |

Transisi yang tidak tercantum di tabel ini tidak diizinkan. Voucher `redeemed` tidak pernah kembali ke `unused`.

Satu voucher **tidak pernah punya dua pembalik**. Bila kedaluwarsa (`expired`) lalu platform mencatat refund otomatisnya (`refunded`), pembalik dibuat sekali pada peristiwa yang terbaca lebih dulu, dan peristiwa kedua hanya mengubah status (turunan dari R-015 dan R-020).

```mermaid
stateDiagram-v2
  state "Pembelian" as P {
    [*] --> purchased
    purchased --> refunded
    purchased --> cancelled
  }
  state "Penebusan" as R {
    [*] --> unused
    unused --> redeemed
    unused --> expired
  }
```

## Status settlement pesanan

Satu status per pesanan yang sudah punya baris penjualan.

### Status

| Kode | Label | Arti | Status akhir? |
| --- | --- | --- | --- |
| `pending` | Tertunda | Belum masuk pencairan mana pun; masuk settlement tertunda | tidak |
| `late` | Terlambat | Tertunda melewati batas kanal | tidak |
| `matched` | Cocok | Masuk pencairan, selisih nol atau pembulatan | ya |
| `difference` | Ada selisih | Masuk pencairan, selisih belum dijelaskan | tidak |
| `explained` | Selisih dijelaskan | Owner memberi alasan atas selisih | ya |
| `not_applicable` | Tidak ada pencairan | Pesanan dibalik penuh sebelum cair, sehingga tidak ada yang ditunggu | ya |
| `unavailable` | Data pencairan tidak ada | Kanal belum punya sumber data pencairan | tidak |

### Transisi

| Dari | Ke | Pemicu | Siapa | Syarat / aturan | Status |
| --- | --- | --- | --- | --- | --- |
| (baru) | `pending` | Baris penjualan dibuat dan kanal punya sumber pencairan | Sistem (rekonsiliasi) | R-042 | terkonfirmasi (Q-052) |
| (baru) | `unavailable` | Baris penjualan dibuat dan kanal belum punya sumber pencairan | Sistem (rekonsiliasi) | R-040 | terkonfirmasi |
| `unavailable` | `pending` | Sumber pencairan kanal itu mulai tersedia | Sistem (rekonsiliasi) | R-045 | terkonfirmasi |
| `pending` | `late` | Umur melewati batas kanal | Sistem (dihitung saat dibaca, tahap 4) | R-042 | terkonfirmasi (Q-052) |
| `pending` atau `late` | `matched` | Pencairan memuat pesanan, selisih dalam batas pembulatan | Sistem (rekonsiliasi) | R-041 | terkonfirmasi (Q-051) |
| `pending` atau `late` | `difference` | Pencairan memuat pesanan, selisih di luar batas | Sistem (rekonsiliasi) | R-041 | terkonfirmasi (Q-051) |
| `difference` | `explained` | Owner menulis alasan | Owner | R-041, R-067 | terkonfirmasi (Q-051) |
| `difference` | `matched` | Data baru menghapus selisih (misalnya penyesuaian platform) | Sistem (rekonsiliasi) | R-022 | terkonfirmasi |
| `pending` atau `late` | `not_applicable` | Pesanan dibalik penuh sebelum cair | Sistem (rekonsiliasi) | R-015 | turunan |

Transisi yang tidak tercantum di tabel ini tidak diizinkan. Owner hanya memicu `difference` ke `explained`, dan alasannya tidak mengubah angka apa pun (R-065).

```mermaid
stateDiagram-v2
  [*] --> pending
  [*] --> unavailable
  unavailable --> pending
  pending --> late
  pending --> matched
  pending --> difference
  late --> matched
  late --> difference
  pending --> not_applicable
  late --> not_applicable
  difference --> explained
  difference --> matched
  matched --> [*]
  explained --> [*]
  not_applicable --> [*]
```

## Batch impor

### Status

| Kode | Label | Arti | Status akhir? |
| --- | --- | --- | --- |
| `uploaded` | Diunggah | Berkas diterima, belum diurai | tidak |
| `rejected` | Ditolak | Format tidak dikenali atau berkas rusak; tidak ada baris yang dibawa | ya |
| `previewed` | Pratinjau | Terurai; owner melihat jumlah pesanan baru, yang sudah ada, dan galat | tidak |
| `discarded` | Dibuang | Owner membatalkan sebelum komit | ya |
| `committed` | Dikomit | Pesanan dan baris keuangannya masuk angka | tidak |
| `voided` | Dihapus | Batch yang sudah dikomit dihapus owner utuh beserta semua barisnya | ya |

### Transisi

| Dari | Ke | Pemicu | Siapa | Syarat / aturan | Status |
| --- | --- | --- | --- | --- | --- |
| (baru) | `uploaded` | Owner mengunggah berkas laporan resmi | Owner | R-066 | terkonfirmasi (Q-001 dijawab 2026-11-26) |
| `uploaded` | `rejected` | Pengurai gagal | Sistem | R-009 | terkonfirmasi |
| `uploaded` | `previewed` | Pengurai berhasil | Sistem | R-014 | terkonfirmasi |
| `previewed` | `committed` | Owner menyetujui pratinjau | Owner | R-014, R-066 | terkonfirmasi (Q-001 dijawab 2026-11-26) |
| `previewed` | `discarded` | Owner membatalkan | Owner | R-066 | terkonfirmasi (Q-001 dijawab 2026-11-26) |
| `committed` | `voided` | Owner menghapus batch | Owner | R-065, R-067, R-068. Bila batch menyentuh bulan tertutup, bulan itu dibuka dulu (R-064) | terkonfirmasi (Q-003 dijawab 2026-11-26) |

Transisi yang tidak tercantum di tabel ini tidak diizinkan. Batch `voided` tidak bisa dikomit lagi; berkas yang benar diunggah sebagai batch baru.

```mermaid
stateDiagram-v2
  [*] --> uploaded
  uploaded --> rejected
  uploaded --> previewed
  previewed --> committed
  previewed --> discarded
  committed --> voided
  rejected --> [*]
  discarded --> [*]
  voided --> [*]
```

## Sinkronisasi API

### Status

| Kode | Label | Arti | Status akhir? |
| --- | --- | --- | --- |
| `running` | Berjalan | Sedang mengambil data | tidak |
| `succeeded` | Berhasil | Semua halaman data terambil | ya |
| `partial` | Sebagian | Sebagian halaman terambil, sisanya gagal | ya |
| `failed` | Gagal | Tidak ada data terambil | ya |

### Transisi

| Dari | Ke | Pemicu | Siapa | Syarat / aturan | Status |
| --- | --- | --- | --- | --- | --- |
| (baru) | `running` | Jadwal tiba, owner menekan "ambil ulang", atau webhook masuk | Jadwal, Owner, atau Data platform | R-006. Jadwal sekali sehari pukul 04.00 WIB untuk data hari sebelumnya (Q-005) | terkonfirmasi (Q-005 dijawab 2026-11-26) |
| `running` | `succeeded` | Selesai tanpa galat | Sistem | R-014 | terkonfirmasi |
| `running` | `partial` | Sebagian gagal | Sistem | R-014: data yang terambil tetap disimpan, yang gagal diambil ulang lain kali | terkonfirmasi |
| `running` | `failed` | Galat autentikasi, batas laju, atau platform mati | Sistem | input §13G | terkonfirmasi |

Transisi yang tidak tercantum di tabel ini tidak diizinkan. Sinkronisasi tidak pernah diulang di tempat; percobaan ulang adalah sinkronisasi baru.

```mermaid
stateDiagram-v2
  [*] --> running
  running --> succeeded
  running --> partial
  running --> failed
  succeeded --> [*]
  partial --> [*]
  failed --> [*]
```

## Versi isian owner

Berlaku untuk modal per produk, harga cadangan, persentase modal QRIS, potongan owner, batas terlambat per kanal, status PKP, perlakuan PBJT per kanal (R-077), dan target margin (R-087). Dua yang terakhir ditambahkan di tahap 3.

### Status

| Kode | Label | Arti | Status akhir? |
| --- | --- | --- | --- |
| `scheduled` | Terjadwal | Tanggal berlaku di masa depan | tidak |
| `active` | Berlaku | Versi yang dipakai untuk tanggal hari ini | tidak |
| `superseded` | Digantikan | Versi baru berlaku setelahnya; versi ini tetap dipakai untuk tanggal yang dicakupnya | tidak |
| `voided` | Dihapus | Versi salah yang dihapus owner, tidak dipakai untuk tanggal mana pun; nilainya tetap terbaca di jejak audit | ya |

### Transisi

| Dari | Ke | Pemicu | Siapa | Syarat / aturan | Status |
| --- | --- | --- | --- | --- | --- |
| (baru) | `scheduled` | Owner menyimpan versi bertanggal berlaku di masa depan | Owner | R-063, R-047 | terkonfirmasi (Q-001 dijawab 2026-11-26) |
| (baru) | `active` | Owner menyimpan versi bertanggal hari ini atau lampau | Owner | R-064: tanggal lampau hanya di bulan terbuka | terkonfirmasi (Q-001 dijawab 2026-11-26) |
| `scheduled` | `active` | Tanggal berlaku tiba, 00.00 WIB | Sistem (jadwal) | R-047 | turunan |
| `active` | `superseded` | Versi lain mulai berlaku | Sistem | R-063 | terkonfirmasi |
| `scheduled` | `voided` | Owner menghapus sebelum berlaku | Owner | R-067, R-068 | terkonfirmasi (Q-003 dijawab 2026-11-26) |
| `active` atau `superseded` | `voided` | Owner menghapus versi yang salah | Owner | R-064, R-067, R-068: hanya bila semua tanggal yang dicakupnya di bulan terbuka | terkonfirmasi (Q-001 dijawab 2026-11-26) |

Transisi yang tidak tercantum di tabel ini tidak diizinkan. Nilai versi tidak pernah diubah; perubahan selalu versi baru (R-063).

```mermaid
stateDiagram-v2
  [*] --> scheduled
  [*] --> active
  scheduled --> active
  scheduled --> voided
  active --> superseded
  active --> voided
  superseded --> voided
  voided --> [*]
```

## Bulan buku

Ditetapkan oleh Q-046 (dijawab Ferdi 2026-11-26). Pelakunya owner (Q-001, dijawab 2026-11-26).

### Status

| Kode | Label | Arti | Status akhir? |
| --- | --- | --- | --- |
| `open` | Terbuka | Angka masih bisa berubah oleh data baru dan isian bertanggal mundur | tidak |
| `closed` | Ditutup | Angka disimpan sebagai potret; perubahan menjadi penyesuaian periode lalu di bulan terbuka | tidak |

### Transisi

| Dari | Ke | Pemicu | Siapa | Syarat / aturan | Status |
| --- | --- | --- | --- | --- | --- |
| (baru) | `open` | Bulan kalender dimulai, 00.00 WIB tanggal 1 | Sistem (jadwal) | R-025, R-064 | terkonfirmasi |
| `open` | `closed` | Owner menutup bulan | Owner | R-064: hanya bulan yang sudah berakhir | terkonfirmasi |
| `closed` | `open` | Owner membuka kembali dengan alasan wajib | Owner | R-064, R-067 | terkonfirmasi |

Transisi yang tidak tercantum di tabel ini tidak diizinkan. Bulan yang sedang berjalan tidak bisa ditutup.

```mermaid
stateDiagram-v2
  [*] --> open
  open --> closed
  closed --> open
```
