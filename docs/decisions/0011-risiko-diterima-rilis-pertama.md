---
id: ADR-0011
title: Risiko yang diterima untuk rilis pertama revamp (Vercel Hobby, batas laju per instance, kata sandi bocor)
status: accepted
date: 2026-12-09
---

# ADR-0011: Risiko yang diterima untuk rilis pertama revamp

## Konteks

Audit produksi tahap 8 (`docs/release-checklist.md`, 2026-12-09) mengangkat tiga keputusan yang bukan perbaikan kode:

1. **Q-069.** Syarat layanan Vercel membatasi paket Hobby untuk pemakaian pribadi atau non-komersial. Jangkar adalah usaha.
2. **Batas laju per instance.** `express-rate-limit` menyimpan hitungan di memori proses. Di Vercel Functions setiap instance
   punya hitungannya sendiri, jadi batas percobaan masuk berlaku per instance, bukan per penyerang.
3. **Perlindungan kata sandi bocor (HaveIBeenPwned) mati** di Supabase Auth (advisor WARN, dibaca 2026-12-09). Menurut
   dokumentasi Supabase fitur ini ada di paket Pro ke atas; proyek ini di paket Free.

## Keputusan

1. Rilis pertama tetap di **Vercel Hobby**; risiko akun dibatasi Vercel diterima (Ferdi, gate tahap 8: "Tetap Hobby,
   risiko diterima").
2. Batas laju tetap di memori; **tidak ada store bersama** untuk rilis pertama (Ferdi: "Terima di ADR").
3. HaveIBeenPwned dinyalakan bila dashboard mengizinkannya di paket Free; bila tidak, risikonya diterima.
4. Syarat penerimaan butir 2 dan 3: satu-satunya akun panel adalah owner, dan kata sandinya diganti ke kata sandi unik
   yang panjang sebelum atau pada hari rilis (`docs/release-checklist.md` langkah 6), lalu `ADMIN_BOOTSTRAP_PASSWORD`
   dihapus dari `apps/api/.env`.
5. Cek ulang ketiganya sebelum rilis BI (F-30 ke atas), saat akun staff pertama dibuat, atau bila Vercel menegur akun.

## Status

`accepted`. Dipilih Ferdi di gate tahap 8, 2026-12-09.

## Alternatif yang dipertimbangkan

| Alternatif | Kelebihan | Kekurangan | Alasan tidak dipilih |
| --- | --- | --- | --- |
| Vercel Pro | Sesuai syarat layanan untuk usaha | Biaya bulanan per anggota | Ferdi memilih Hobby untuk rilis pertama |
| Upstash Redis untuk batas laju | Batas berlaku lintas instance | Layanan dan akun baru, satu rahasia lagi | Satu akun owner dengan kata sandi kuat dinilai cukup |
| Supabase Pro untuk HaveIBeenPwned | Kata sandi bocor ditolak saat dibuat atau diubah | Biaya bulanan; batas laju tetap per instance | Kata sandi owner diganti manual ke yang unik |

## Konsekuensi

- `DEPLOY.md` bagian "Keterbatasan yang diketahui" tetap berlaku dan merujuk ADR ini.
- Peringatan batas laju yang dicetak API saat start di produksi tetap ada.
- Advisor Supabase akan terus melaporkan `auth_leaked_password_protection` sampai fitur itu menyala.
- Q-069 berstatus dijawab, dengan risiko diterima; jawabannya tidak mengubah rancangan (ADR-0001).
- Tambahan hari rilis (Ferdi, 2026-12-09): **tanpa pg_dump**. Satu-satunya perubahan basis data hari rilis, yaitu penghapusan
  sembilan seksi isi lama, dicadangkan lewat arsip `docs/discovery/isi-lama.md` (67 medan dua bahasa). Tidak ada cadangan
  menyeluruh basis data; paket Free Supabase tidak menyediakan cadangan yang bisa diunduh. Tinjau ulang bersama butir 5.
