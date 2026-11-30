---
id: ADR-0006
title: Kredensial platform disimpan terenkripsi oleh aplikasi
status: accepted
date: 2026-11-26
---

# ADR-0006: Kredensial platform disimpan terenkripsi oleh aplikasi

## Konteks

F-46 (prioritas **nanti**) menghubungkan akun kanal lewat jalur otorisasi resmi platform. Hasilnya berupa token akses, token penyegar, atau client secret per kanal: GoBiz (OAuth2 client credentials, R-071), TikTok Shop dan TikTok GO (OAuth merchant), Shopee Open Platform, dan Grab bila Jangkar diterima sebagai partner. Input §13G dan NFR Integrasi melarang kredensial tampil atau dikirim ke peramban. F-45 hanya menampilkan status koneksinya.

Basis data dicadangkan secara manual ke luar Supabase (ADR-0002), jadi isi basis data bisa berada di laptop dan Drive. Token yang tersimpan polos ikut tersalin ke sana.

## Keputusan

1. Tabel `channel_credential`, satu baris per sumber data kanal, menyimpan kredensial sebagai teks terenkripsi AES-256-GCM (nonce acak per tulisan, tag autentikasi disimpan) dengan kunci dari env `CREDENTIAL_ENCRYPTION_KEY` di proyek API. Kolom `key_version` memungkinkan rotasi kunci.
2. Hanya repository BI yang mendekripsi, dan hanya tepat sebelum memanggil platform. Tidak ada endpoint yang mengembalikan isi kredensial; respons hanya memuat ada tidaknya, waktu terhubung, waktu kedaluwarsa, dan siapa yang menghubungkan.
3. Memutus koneksi menghapus isi terenkripsi dan mengisi `revoked_at`; jejaknya masuk `finance_audit_log` tanpa isi (R-067).
4. Tabel ini dibuat bersama F-46, bukan di migrasi BI pertama.

## Status

`accepted`. Disetujui Ferdi di gate tahap 4, 2026-11-26 ("Setujui dengan catatan"; catatannya tentang laporan QRIS dan ShopeeFood, tidak mengubah ADR ini). Kunci enkripsinya dibuat Ferdi saat F-46 dibangun (`docs/external-services.md`).

## Alternatif yang dipertimbangkan

| Alternatif | Kelebihan | Kekurangan | Alasan tidak dipilih |
| --- | --- | --- | --- |
| Supabase Vault | Enkripsi di basis data | Masih tahap alpha publik menurut daftar fitur Supabase; kunci dan data di tempat yang sama | Belum stabil |
| Kredensial di env Vercel | Tidak di basis data sama sekali | Token OAuth berubah saat disegarkan dan tidak bisa ditulis balik ke env | Tidak cocok untuk OAuth |
| Teks polos dengan RLS | Paling sederhana | Ikut tercetak di setiap cadangan manual | Bocor lewat cadangan |

## Konsekuensi

- Kehilangan `CREDENTIAL_ENCRYPTION_KEY` berarti setiap kanal harus dihubungkan ulang; datanya tidak hilang.
- Cadangan manual aman disimpan di Drive tanpa membuka token platform.
