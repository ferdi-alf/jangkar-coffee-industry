---
id: ADR-0008
title: Tahan shadcn di 4.23.0 sampai 4.23.1 berumur tujuh hari
status: proposed
date: 2026-11-26
---

# ADR-0008: Tahan shadcn di 4.23.0 sampai 4.23.1 berumur tujuh hari

## Konteks

Perbaikan hasil `npm install` pada 2026-11-26 menurunkan temuan `npm audit` dari 27 (2 critical, 11 high, 14 moderate) menjadi 4 moderate. Keempatnya satu rantai: `shadcn` 4.23.0 memakai `ts-morph ^26`, yang menarik `@ts-morph/common` dengan `minimatch` 10.2.6 (GHSA-g3hv-75wg-m249, denial of service lewat pola glob).

Satu-satunya perbaikan adalah `shadcn` 4.23.1, yang pindah ke `ts-morph ^28`. Versi itu rilis 2026-11-25, jadi umurnya baru satu hari. `rules/global/dependency-currency.md` butir 4 melarang rilis yang umurnya kurang dari tujuh hari, kecuali tambalan keamanan untuk kerentanan yang benar-benar mengenai proyek.

Proyek tidak terkena. Di runtime, `apps/web` hanya memakai `shadcn` lewat `@import "shadcn/tailwind.css"` di `app/globals.css`, yaitu berkas CSS. Kode CLI-nya (`ts-morph`, MCP SDK, dotenvx) tidak pernah dijalankan aplikasi dan tidak ikut di bundle. Polanya baru berbahaya kalau CLI menerima glob dari pihak yang tidak dipercaya, dan CLI hanya dijalankan pengembang di mesinnya sendiri.

## Keputusan

1. `shadcn` tetap di 4.23.0. Rentang `^4.19.0` di `apps/web/package.json` tidak diubah.
2. Cek ulang pada **2026-12-02**, saat 4.23.1 genap tujuh hari: `npm install shadcn@4.23.1 -w apps/web`, lalu `npm audit` harus kosong.
3. Kalau sebelum tanggal itu ada advisory baru yang mengenai `shadcn/tailwind.css` atau jalur runtime lain, pengecualian tambalan keamanan berlaku dan versinya naik saat itu juga.

## Status

`proposed`. Menunggu persetujuan Ferdi.

## Alternatif yang dipertimbangkan

| Alternatif | Kelebihan | Kekurangan | Alasan tidak dipilih |
| --- | --- | --- | --- |
| Pasang 4.23.1 sekarang | `npm audit` langsung nol | Rilis sehari, belum lewat masa tunggu | Melanggar aturan tujuh hari tanpa paparan nyata |
| `overrides` paksa `minimatch` 11 di bawah `@ts-morph/common` | Tanpa menunggu | Lompat major di dependensi orang lain, bisa merusak CLI tanpa tanda | Risiko lebih besar dari kerentanannya |
| Pindahkan `shadcn` ke `devDependencies` | Jelas bukan dependensi produksi | Audit tetap menghitungnya; Vercel tetap memasang devDependencies untuk build | Tidak menyelesaikan apa pun |

## Konsekuensi

- `npm install` menampilkan "4 moderate severity vulnerabilities" sampai 2026-12-02. Itu disengaja, bukan kelalaian.
- Pemeriksaan dependensi tahap 6 (`check-deps.mjs`) akan menangkapnya kalau tanggal itu terlewat.
