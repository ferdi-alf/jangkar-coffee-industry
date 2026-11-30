---
id: ADR-0009
title: Tahan TypeScript di 6.0 dan ESLint di 9 sampai alat lint mendukung versi berikutnya
status: accepted
date: 2026-11-30
---

# ADR-0009: Tahan TypeScript di 6.0 dan ESLint di 9 sampai alat lint mendukung versi berikutnya

## Konteks

Pemeriksaan dependensi tahap 6 (`check-deps.mjs`, 2026-11-30) meminta dua lompatan major yang belum bisa diikuti alat yang dipakai proyek ini.

**TypeScript 7.0.2.** Paket `typescript` 7 adalah kompiler native: ekspor utamanya hanya `lib/version.cjs`, dan API kompiler JavaScript lama (`ts.createProgram` dan kawan-kawan) tidak ada lagi, hanya jalur `unstable/*`. `typescript-eslint` 8.73.0 maupun 8.74.0 menyatakan peer `typescript >=4.8.4 <6.1.0`, dan lint kedua app bergantung padanya. Versi tertinggi yang diterima adalah 6.0.3, jadi proyek naik dari 5.9.3 ke 6.0.3.

**ESLint 10.** `eslint-config-next` 16.4.6 (versi `next` terbaru) membawa `eslint-plugin-react` 7.37.5 (peer `eslint ^9.7`), `eslint-plugin-import` 2.32.0 (peer sampai `^9`), dan `eslint-plugin-jsx-a11y` 6.10.2 (peer sampai `^9`). Ketiganya versi terbaru dan belum menerima ESLint 10. `apps/api` sebenarnya bisa naik sendiri, tetapi npm workspaces mengangkat satu `eslint` ke akar: dua versi berarti plugin web yang terangkat ke akar bisa memuat ESLint yang salah tanpa pesan apa pun. Satu versi ESLint untuk seluruh repo lebih aman.

## Keputusan

1. `typescript` di kedua app: `~6.0.3`. Versi 7 ditahan.
2. `eslint` dan `@eslint/js` di kedua app: tetap 9 (terbaru di garis 9). Versi 10 ditahan.
3. Cek ulang pada **2026-12-31**, atau lebih awal bila `typescript-eslint` merilis rentang peer yang memuat TypeScript 7 dan `eslint-config-next` membawa plugin yang menerima ESLint 10:
   - `npm view typescript-eslint@latest peerDependencies`
   - `npm view eslint-config-next@latest dependencies` lalu peer tiap plugin React, import, dan jsx-a11y.

## Status

`accepted`. Disetujui Ferdi di gate tahap 6, 2026-11-30 ("Setujui").

## Alternatif yang dipertimbangkan

| Alternatif | Kelebihan | Kekurangan | Alasan tidak dipilih |
| --- | --- | --- | --- |
| TypeScript 7 untuk `tsc --noEmit` saja, 6 untuk lint | Typecheck lebih cepat | Dua kompiler dengan hasil yang bisa berbeda; paket bernama sama tidak bisa dipasang dua versi di satu workspace tanpa alias | Rumit dan rawan beda hasil |
| ESLint 10 hanya di `apps/api` | API lebih mutakhir | Pengangkatan npm bisa membuat plugin web memuat ESLint 10 | Kegagalan diam lebih buruk dari tertinggal satu major |
| `--legacy-peer-deps` atau `overrides` paksa | Semua di versi terbaru | Melawan pernyataan peer penulis plugin; lint bisa salah tanpa galat | Tidak bisa diverifikasi |

## Konsekuensi

- `check-deps.mjs` akan terus melaporkan `typescript` 7 dan `eslint` 10 sebagai `upgrade` sampai tanggal cek ulang. Itu disengaja dan dirujuk ke ADR ini.
- TypeScript 6 sudah membawa perubahan bawaan yang berlaku untuk proyek ini; perbaikannya ada di commit tahap 6.
