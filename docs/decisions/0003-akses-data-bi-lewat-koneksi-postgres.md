---
id: ADR-0003
title: Modul BI mengakses basis data lewat koneksi Postgres langsung
status: accepted
date: 2026-11-26
---

# ADR-0003: Modul BI mengakses basis data lewat koneksi Postgres langsung

## Konteks

Semua modul API yang berjalan memakai `@supabase/supabase-js` dengan kunci rahasia, dari lapisan repository saja (`CLAUDE.md`, bagian Backend). Klien itu bicara lewat PostgREST: satu permintaan satu pernyataan, tanpa transaksi yang mencakup beberapa pernyataan, dan tanpa `GROUP BY` kecuali lewat fungsi Postgres (pola yang sudah dipakai untuk `visits_by_day`).

BI butuh hal yang tidak bisa dilakukan dengan satu pernyataan:

- Komit batch impor menulis ratusan sampai ribuan pesanan, item, baris keuangan, dan nilainya, semuanya atau tidak sama sekali (R-014, R-065).
- Penutupan bulan dan setiap tulisan bertanggal harus saling mengunci supaya tulisan tidak jatuh di bulan yang baru saja ditutup (R-064).
- Laporan menjumlah menurut tanggal WIB, kanal, dan status kualitas.

Profil stack workbench (`references/architecture/nextjs-express.md`) memakai Prisma. Proyek ini sudah punya lapisan data sendiri, dan aturan proyek berada di atas profil stack, jadi Prisma tidak dipakai. Konflik ini dilaporkan di gate.

## Keputusan

1. Modul BI (`apps/api/src/modules/bi-*`) memakai koneksi Postgres langsung lewat Supavisor **mode transaksi** (port 6543), dengan driver Postgres untuk Node yang dipilih di tahap 6 lewat `search-first` (calon: `postgres` atau `pg`). Pool berukuran satu koneksi per instance function, prepared statement dimatikan sesuai syarat mode transaksi.
2. Hanya repository yang mengimpor driver ini, sama seperti aturan klien Supabase sekarang. Service tidak pernah melihat SQL maupun objek `Request`.
3. Semua SQL memakai parameter terikat. Tidak ada SQL yang disusun dari string masukan.
4. Modul yang berjalan (katalog, isi situs, akun, kontak, kunjungan) tetap memakai `supabase-js`. Tidak ada migrasi lapisan data untuk modul lama.
5. Satu env baru: `DATABASE_URL` (string koneksi pooler, hanya di proyek API, tidak pernah `NEXT_PUBLIC_`).

## Status

`accepted`. Disetujui Ferdi di gate tahap 4, 2026-11-26 ("Setujui dengan catatan"; catatannya tentang laporan QRIS dan ShopeeFood, tidak mengubah ADR ini).

## Alternatif yang dipertimbangkan

| Alternatif | Kelebihan | Kekurangan | Alasan tidak dipilih |
| --- | --- | --- | --- |
| Fungsi Postgres (plpgsql) dipanggil lewat `supabase.rpc()` | Satu klien saja, transaksi di dalam fungsi | Aturan bisnis terbelah antara TypeScript dan SQL; setiap laporan dan setiap tulisan butuh fungsi baru di migrasi; uji service tanpa basis data jadi sulit | Mesin hitung BI besar dan harus bisa diuji tanpa server |
| Prisma 7 seperti profil stack | Sesuai workbench, migrasi bertipe | Lapisan kedua untuk skema yang sudah dikelola migrasi SQL; langkah generate di build Vercel | Menambah alat tanpa menambah kemampuan yang dibutuhkan |
| Tetap `supabase-js` tanpa transaksi | Tidak ada env baru | Komit batch bisa setengah jadi; penutupan bulan berlomba dengan impor | Melanggar R-014 dan R-064 |

## Konsekuensi

- Transaksi, `SELECT ... FOR UPDATE`, dan agregasi ditulis langsung di repository BI.
- Migrasi tetap berkas SQL di `supabase/migrations/`, satu-satunya sumber skema.
- Uji repository BI berjalan terhadap Postgres sungguhan di lokal (tahap 6 memilih caranya).
- Batas koneksi Supabase Free untuk pooler cukup untuk pemakai panel yang satu atau dua orang; dicek ulang di tahap 8.
