---
id: ADR-0002
title: Cadangan basis data lewat ekspor manual mingguan
status: accepted
date: 2026-11-26
---

# ADR-0002: Cadangan basis data lewat ekspor manual mingguan

## Konteks

Owner menolak biaya bulanan untuk cadangan (Q-006), dan proyek memakai Supabase Free (ADR-0001), yang tidak punya cadangan otomatis. Begitu data keuangan masuk, kehilangan basis data berarti kehilangan isian owner (modal, potongan, parameter, pemetaan, alasan selisih) dan seluruh pesanan dari API, yang sebagian tidak bisa diambil ulang: GrabFood hanya 30 hari ke belakang (R-070) dan GoFood tidak punya endpoint riwayat (R-071).

## Keputusan

1. Satu skrip di repositori, `npm run backup:db -w apps/api`, membuat salinan logis seluruh skema `public` dengan `supabase db dump` (atau `pg_dump` yang setara), lalu mengenkripsinya dengan kunci yang dipegang Ferdi.
2. Ferdi menjalankannya **seminggu sekali** dari laptop dan menyimpan hasilnya di luar Supabase (Google Drive atau penyimpanan lain milik Ferdi atau owner). Simpan paling sedikit delapan salinan mingguan terakhir.
3. Salinan pertama dibuat **sebelum data keuangan pertama masuk**. Fitur impor tidak dinyatakan siap produksi sebelum satu pemulihan percobaan ke basis data lokal berhasil.
4. Berkas impor asli yang diunggah owner ada di bucket privat `import-files` dan ikut disalin oleh skrip yang sama, karena cadangan basis data tidak memuat isi Storage.
5. Langkahnya ditulis di `DEPLOY.md` saat fitur impor pertama dibangun.
6. Setelah salinan berhasil, skrip mencatat satu baris di `backup_run`, dan daftar periksa owner menampilkan "cadangan terakhir lebih dari 7 hari" bila baris terbaru lebih tua dari itu (disetujui Ferdi di gate tahap 4, 2026-11-26).

## Status

`accepted`. Ferdi memilih "Ekspor manual mingguan" di dialog tahap 4, 2026-11-26.

## Alternatif yang dipertimbangkan

| Alternatif | Kelebihan | Kekurangan | Alasan tidak dipilih |
| --- | --- | --- | --- |
| GitHub Actions tiap malam, berkas terenkripsi disimpan 90 hari | Otomatis, gratis untuk repositori privat | Alamat koneksi basis data menjadi secret di GitHub | Ferdi memilih cara manual |
| Supabase Pro | Cadangan harian otomatis 7 hari | Biaya bulanan | Ditolak di Q-006 |
| Tanpa cadangan | Tidak ada kerja | Satu kesalahan menghapus semua data keuangan | Melanggar kebutuhan Q-006 |

## Konsekuensi

- Data yang masuk sejak salinan terakhir bisa hilang, paling banyak tujuh hari. Pesanan API yang masih dalam jendela riwayat platform bisa diambil ulang; isian owner tidak.
- Cadangan berhenti diam-diam bila satu minggu terlewat. Risiko ini tercatat di `02-system-design.md` dan diulas lagi di tahap 8. Pilihan otomatis lewat GitHub Actions tetap tersedia tanpa biaya bila Ferdi berubah pikiran.
