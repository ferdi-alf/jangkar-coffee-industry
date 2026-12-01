# Sebelum dan sesudah: beranda (F-01)

Tanggal 2026-12-01, branch `revamp-situs`. Beranda yang tayang di produksi masih yang lama sampai F-01 sampai F-06 digabung ke `main` (Q-070).

| Aspek | Sebelum (06 Arus) | Sesudah (arah A, Lantai sangrai) |
| --- | --- | --- |
| Pembuka | Film tersemat dengan aurora CSS, foto ranting, judul dipecah per kata, kartu rantai di atasnya | Mesin sangrai 3D dari foto mesin asli di ruang kosong cahaya dan bayangan, judul dua bobot, satu aksi "Lihat produk" |
| Gerak | Sinematik di pembuka, reveal di semua seksi | Sinematik hanya di proses sangrai (enam babak, kecepatan tetap); seksi lain satu koreografi masuk sekali |
| Urutan | Rantai, Tentang, Menu, Roastery, Outlet, Keliling, Asal, Kontak dalam satu halaman | Pembuka, proses, Produk, Menu outlet, Coffee Industry, Tentang, Kontak; setiap seksi pratinjau yang menaut ke halamannya |
| Header | Dock mengambang dengan tautan jangkar `#menu`, `#roastery` | Bar terpisah dengan tautan halaman, pengalih bahasa ke pasangan halaman, tanpa tombol aksi; ponsel `autohide` dan menu layar penuh |
| Marquee dan Semendo | Kata berjalan dan Semendo di footer | Dicabut (Q-025, aturan visual 12) |
| Isi | Kamus seksi lama ditimpa basis data | Seksi isi `home` (78 medan) ditimpa basis data; produk, menu, outlet, kontak dari tabelnya |
| Gerak dikurangi | Halaman statis | Halaman statis, kini juga untuk Save-Data dan WebGL gagal |
| CSS | `globals.css` 3.024 baris dimuat di semua halaman | `globals.css` sekitar 1.850 baris; gaya beranda per seksi |

## Yang dibawa ke hari rilis

- Arsipkan nilai seksi `hero` dan `chain` ke `docs/discovery/isi-lama.md`, lalu hapus kedua seksi dengan migrasi pada hari rilis (Q-072).
- Komponen seksi lama di `modules/home/components/` tidak dirender lagi; hapus yang tidak dipakai F-02 sampai F-06 beserta CSS-nya di `globals.css`.
- `/arah/a` dihapus setelah Ferdi menyetujui tampilan beranda (T17); `/arah/b` tetap.
