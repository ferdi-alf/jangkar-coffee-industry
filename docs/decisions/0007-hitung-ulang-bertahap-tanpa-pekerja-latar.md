---
id: ADR-0007
title: Hitung ulang bertahap lewat penanda pesanan, tanpa pekerja latar
status: accepted
date: 2026-11-26
---

# ADR-0007: Hitung ulang bertahap lewat penanda pesanan, tanpa pekerja latar

## Konteks

Banyak aksi owner mengubah angka pesanan yang sudah ada: versi modal, harga cadangan, persentase modal QRIS, potongan owner, parameter PBJT, pemetaan produk, penanda QRIS, penghapusan versi, dan penghapusan batch (R-022, R-063, R-068, R-076). Mengganti perlakuan PBJT bisa menyentuh semua pesanan di bulan terbuka, sekitar 10.000 pesanan bila dua bulan masih terbuka.

Hosting tidak punya antrean atau pekerja latar, cron hanya sekali sehari, dan satu permintaan paling lama 300 detik (ADR-0001). Menghitung ulang semuanya di dalam satu permintaan berisiko terpotong di tengah. Menunggu cron harian membuat angka basi sampai besok pagi.

## Keputusan

1. Setiap aksi yang mengubah dasar hitung menandai pesanan yang terdampak dengan `sales_order.needs_recompute = true`, **di transaksi yang sama** dengan aksinya. Penandaan memakai kueri set, bukan perulangan per pesanan.
2. Permintaan yang sama lalu menghitung ulang pesanan bertanda per potongan 500 pesanan, sampai habis atau sampai anggaran waktu 20 detik terpakai, dan menjawab berapa yang tersisa.
3. Panel melanjutkan sisanya dengan `POST /sales-orders/recompute` berulang sambil menampilkan kemajuannya. Jadwal harian menghabiskan sisa yang tertinggal, misalnya bila owner menutup tab.
4. Selama masih ada pesanan bertanda di suatu periode, setiap angka periode itu membawa keterangan "N pesanan sedang dihitung ulang", dan bulan itu tidak bisa ditutup (`RECOMPUTE_PENDING`). Tidak ada angka basi yang tampil tanpa keterangan.
5. Hitung ulang satu pesanan bersifat deterministik: hasilnya hanya bergantung pada catatan mentah yang hidup dan isian owner yang berlaku pada tanggal laporannya. Menjalankannya dua kali memberi hasil yang sama, dan versi nilai baru hanya disisipkan bila angkanya berubah.

## Status

`accepted`. Disetujui Ferdi di gate tahap 4, 2026-11-26 ("Setujui dengan catatan"; catatannya tentang laporan QRIS dan ShopeeFood, tidak mengubah ADR ini).

## Alternatif yang dipertimbangkan

| Alternatif | Kelebihan | Kekurangan | Alasan tidak dipilih |
| --- | --- | --- | --- |
| Hitung semua di satu permintaan | Paling sederhana | Bisa terpotong batas 300 detik dan meninggalkan angka setengah baru | Tidak aman di Hobby |
| Antrean terkelola (Vercel Queues atau Upstash QStash) | Benar-benar di latar | Layanan atau fitur baru, mungkin berbayar | Tidak perlu untuk volume ini |
| Hanya jadwal harian | Tidak ada kerja di permintaan | Angka basi sampai besok pagi setelah owner mengubah modal | Owner tidak melihat akibat isiannya |

## Konsekuensi

- Satu index parsial `sales_order (id) where needs_recompute`.
- Mesin hitung harus bisa dipanggil untuk satu pesanan dan untuk satu potongan, dan diuji tanpa server (aturan lapisan di `CLAUDE.md`).
