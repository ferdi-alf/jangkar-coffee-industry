---
id: ADR-0010
title: Tahan runtime di Node 24 walau Node 26 sudah LTS
status: accepted
date: 2026-11-30
---

# ADR-0010: Tahan runtime di Node 24 walau Node 26 sudah LTS

## Konteks

Pemeriksaan dependensi tahap 6 (2026-11-30) melaporkan Node.js 26.13.1 sebagai LTS terbaru, sementara proyek menyatakan `engines.node: 24.x` dan `.nvmrc` 24. Vercel sudah menerima `26.x` lewat `engines.node`. Naik versi berarti Ferdi harus memasang Node 26 di laptopnya, yang juga dipakai proyek lain, supaya lokal dan produksi memakai runtime yang sama.

## Keputusan

1. Runtime tetap Node 24: `engines.node` `24.x`, `.nvmrc` 24, `@types/node` `^24` di kedua app.
2. Keputusan Ferdi di gate tahap 6: "Tahan di Node 24 lewat ADR".
3. Cek ulang pada **2026-12-31**, atau saat Ferdi siap memasang Node 26 di laptop. Naik versi saat itu: ubah `engines.node`, `.nvmrc`, dan `@types/node` ke 26 bersamaan, lalu jalankan gerbang kualitas penuh.

## Status

`accepted`. Dipilih Ferdi di gate tahap 6, 2026-11-30.

## Alternatif yang dipertimbangkan

| Alternatif | Kelebihan | Kekurangan | Alasan tidak dipilih |
| --- | --- | --- | --- |
| Naik ke Node 26 sekarang | Sesuai aturan runtime LTS terbaru | Memasang runtime baru di laptop yang dipakai proyek lain | Ferdi memilih menahan |
| Node 26 hanya di Vercel | Produksi mutakhir | Lokal dan produksi berbeda runtime, galat bisa muncul hanya di salah satunya | Lebih berisiko dari tertinggal satu LTS |

## Konsekuensi

- `check-deps.mjs` terus melaporkan Node.js dan `@types/node` sebagai tertinggal sampai tanggal cek ulang, dirujuk ke ADR ini.
- Node 24 masih dalam masa dukungan LTS, jadi tambalan keamanan tetap datang.
