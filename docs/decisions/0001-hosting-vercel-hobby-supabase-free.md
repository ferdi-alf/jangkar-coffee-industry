---
id: ADR-0001
title: Rancangan muat di Vercel Hobby dan Supabase Free
status: accepted
date: 2026-11-26
---

# ADR-0001: Rancangan muat di Vercel Hobby dan Supabase Free

## Konteks

Brief keputusan kelas B nomor 7a mencatat hosting Vercel dengan paket yang belum diketahui. BI menambah pekerjaan terjadwal (sinkronisasi harian pukul 04.00 WIB, Q-005), impor berkas, hitung ulang, dan ekspor. Owner menolak biaya bulanan untuk cadangan (Q-006).

Batas yang dibaca dari dokumentasi resmi pada 2026-11-26:

- Vercel Hobby menjalankan cron paling sering sekali sehari. Waktunya tidak tepat: jadwal `0 21 * * *` (04.00 WIB) berjalan antara 04.00 dan 04.59 WIB (`vercel.com/docs/cron-jobs/usage-and-pricing`).
- Durasi satu function di Hobby dengan Fluid compute paling lama 300 detik (`vercel.com/docs/functions/limitations`).
- Body permintaan dan respons function paling besar 4,5 MB (`DEPLOY.md`, keterbatasan 2).
- Syarat layanan Vercel bagian 4: "You shall only use the Services under a Hobby plan for your personal or non-commercial use" (`vercel.com/legal/terms`, diperbarui 19 Oktober 2026).
- Supabase Free tidak punya cadangan otomatis, dan dokumentasinya menyarankan proyek Free mengekspor datanya sendiri (`supabase.com/docs/guides/platform/backups`). Batas basis data 500 MB.

## Keputusan

Setiap bagian rancangan harus berjalan di Vercel Hobby dan Supabase Free:

1. Satu cron per hari di proyek API, `0 21 * * *` UTC, dengan toleransi terlambat sampai 59 menit.
2. Tidak ada proses yang tetap jalan, tidak ada antrean, tidak ada Redis.
3. Setiap permintaan dan setiap putaran jadwal selesai di bawah 240 detik (sisa 60 detik sebagai cadangan dari batas 300). Pekerjaan yang lebih panjang dipecah per potongan (ADR-0007).
4. Unggahan dan respons di bawah 4 MB. Berkas yang lebih besar lewat Supabase Storage.
5. Satu-satunya basis data adalah Supabase `fylxkwqwuaidbfpmdwhu`.

Rancangan yang sama berjalan tanpa perubahan di Vercel Pro dan Supabase Pro bila nanti naik paket.

## Status

`accepted`. Ferdi memilih "Muat di Hobby" dan "Free, tetap gratis" di dialog tahap 4, 2026-11-26.

## Alternatif yang dipertimbangkan

| Alternatif | Kelebihan | Kekurangan | Alasan tidak dipilih |
| --- | --- | --- | --- |
| Vercel Pro | Cron per menit, function sampai 800 detik, sah untuk usaha | Biaya bulanan per anggota tim | Ferdi memilih Hobby |
| VPS dengan Docker | Proses tetap jalan, Redis, antrean | Biaya bulanan, server harus dirawat | Tidak diminta, dan situs sudah di Vercel |
| Supabase Pro | Cadangan harian 7 hari | Biaya bulanan | Owner menolak biaya tambahan (Q-006) |

## Konsekuensi

- Data hari sebelumnya paling lambat tersedia pukul 05.00 WIB, bukan tepat 04.00.
- Hitung ulang besar dan sinkronisasi banyak kanal tidak boleh dikerjakan dalam satu permintaan panjang; polanya di ADR-0007.
- Ukuran basis data perlu dipantau. Perkiraannya ada di `02-system-design.md`, bagian Index dan performa.
- **Risiko terbuka:** situs Jangkar adalah usaha, sedangkan syarat Vercel membatasi Hobby untuk pemakaian pribadi atau non-komersial. Dicatat sebagai Q-069. Keputusan paketnya milik Ferdi dan owner; rancangan ini tidak berubah oleh jawabannya.
