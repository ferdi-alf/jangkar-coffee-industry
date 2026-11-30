---
id: ADR-0005
title: Pembatas laju bersama disimpan di Postgres
status: accepted
date: 2026-11-26
---

# ADR-0005: Pembatas laju bersama disimpan di Postgres

## Konteks

`express-rate-limit` di API memakai memori proses. Di Vercel setiap instance function punya memorinya sendiri, jadi "5 percobaan masuk per menit" sebenarnya 5 per menit per instance (`DEPLOY.md`, keterbatasan 1). Baseline keamanan workbench mewajibkan batas masuk per surel dan IP yang benar-benar berlaku, dan mewajibkan batas yang lebih ketat untuk unggahan (`rules/global/security-baseline.md`, Rate limiting). Perbaikan yang selama ini ditunggu (`rate-limit-redis` dengan Upstash) menambah satu akun layanan luar.

BI menaikkan taruhannya: setelah data keuangan masuk, akun owner adalah satu-satunya pintu ke seluruh angka penjualan.

## Keputusan

1. Satu tabel `rate_limit_counter` (kunci, awal jendela, hitungan) dan satu fungsi Postgres `rate_limit_hit(key, window_seconds, max)` yang menaikkan hitungan secara atomik lewat `INSERT ... ON CONFLICT DO UPDATE` dan mengembalikan sisa kuota serta waktu tunggunya.
2. Store kustom `express-rate-limit` memanggil fungsi itu. Store ini dipakai untuk masuk (kunci surel dan IP, IP lewat `ipKeyGenerator` seperti sekarang), form kontak, unggahan impor, dan ekspor.
3. Bila basis data tidak bisa dihubungi, pembatas **menolak** permintaan masuk (gagal tertutup) dan **mengizinkan** form kontak (gagal terbuka, karena pesan kontak sudah punya `ip_hash` dan batasnya sendiri).
4. Baris kedaluwarsa dibersihkan oleh jadwal harian.
5. Respons 429 tetap membawa `Retry-After`.

## Status

`accepted`. Disetujui Ferdi di gate tahap 4, 2026-11-26 ("Setujui dengan catatan"; catatannya tentang laporan QRIS dan ShopeeFood, tidak mengubah ADR ini).

## Alternatif yang dipertimbangkan

| Alternatif | Kelebihan | Kekurangan | Alasan tidak dipilih |
| --- | --- | --- | --- |
| Upstash Redis paket gratis | Cepat, pustaka resmi `rate-limit-redis` | Akun layanan luar baru, secret baru, satu pihak lagi | Bisa dipilih Ferdi; tidak perlu karena Postgres sudah ada |
| Vercel Firewall rate limiting | Di depan function | Aturan per jalur dan per IP saja, tanpa kunci surel; ketersediaan per paket perlu dicek | Tidak memenuhi "per surel dan IP" |
| Tetap di memori | Tidak ada kerja | Batas tidak berlaku di serverless | Melanggar baseline keamanan |

## Konsekuensi

- Satu kueri tambahan per percobaan masuk, unggahan, dan ekspor. Volume panel kecil, jadi bebannya diabaikan.
- Peringatan "batas laju melemah di serverless" di `DEPLOY.md` dihapus setelah store ini terpasang.
