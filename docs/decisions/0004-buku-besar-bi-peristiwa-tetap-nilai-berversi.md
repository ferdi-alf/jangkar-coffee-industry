---
id: ADR-0004
title: Buku besar BI dengan peristiwa tetap, nilai berversi, dan potret bulan tertutup
status: accepted
date: 2026-11-26
---

# ADR-0004: Buku besar BI dengan peristiwa tetap, nilai berversi, dan potret bulan tertutup

## Konteks

Aturan domain menuntut tiga hal yang tampak saling bertentangan:

- Baris penjualan tidak pernah diubah atau dihapus, dan angka laporan adalah jumlah baris keuangan (R-015).
- Selama bulannya terbuka, komponen pesanan dihitung ulang dari data terbaru dan isian owner terbaru, dengan jejak (R-022, R-063).
- Bulan yang ditutup tidak berubah; perubahan sesudahnya menjadi penyesuaian periode lalu di bulan terbuka (R-064).

Volume 1.000 sampai 5.000 transaksi per bulan (Q-013) di Supabase Free yang dibatasi 500 MB (ADR-0001) juga melarang model satu baris per komponen per pesanan: di volume teratas itu sekitar 1,8 juta baris dalam tiga tahun.

## Keputusan

1. **Pesanan adalah proyeksi dari catatan mentah.** `raw_record` tidak pernah ditimpa. `sales_order`, `sales_order_item`, `voucher`, dan pencairan dibangun ulang dari catatan mentah yang masih hidup, dengan prioritas sumber per komponen (R-008).
2. **Peristiwa keuangan tetap.** `financial_entry` mencatat satu peristiwa (penjualan, pembatalan, refund, voucher kedaluwarsa, penyesuaian, penyesuaian periode lalu) dengan tanggal pengakuan dan tanggal laporannya. Barisnya tidak pernah diubah.
3. **Nilai berversi.** Angka setiap peristiwa ada di `financial_entry_value`, satu baris lebar per versi hitungan: setiap komponen uang punya kolom nilainya sendiri dan kolom label sumbernya (R-007). Hitung ulang menyisipkan versi baru dan menandai versi lama `superseded_at`. Versi lama tetap ada sebagai jejak.
4. **Bulan tertutup dibekukan dua kali.** Saat ditutup, laporan bulan itu disimpan utuh di `accounting_period_snapshot`. Hitung ulang tidak pernah menyisipkan versi nilai untuk peristiwa di bulan tertutup; selisihnya menjadi peristiwa `prior_period_adjustment` bertanggal hari hitung (WIB), dengan `origin_period` bulan asalnya.
5. **Laporan dibaca dari satu tempat.** Bulan terbuka: jumlah versi nilai yang aktif. Bulan tertutup: potretnya.

## Status

`accepted`. Disetujui Ferdi di gate tahap 4, 2026-11-26 ("Setujui dengan catatan"; catatannya tentang laporan QRIS dan ShopeeFood, tidak mengubah ADR ini).

## Alternatif yang dipertimbangkan

| Alternatif | Kelebihan | Kekurangan | Alasan tidak dipilih |
| --- | --- | --- | --- |
| Satu baris per komponen (`money_component`) seperti di glosarium | Fleksibel menambah komponen | Sekitar 1,8 juta baris dalam tiga tahun ditambah indeks UUID, melewati 500 MB | Batas Supabase Free |
| Hitung saat dibaca, tanpa nilai tersimpan | Tidak ada hitung ulang | Setiap laporan menggabung semua versi isian owner menurut tanggal; penyesuaian periode lalu sulit dibekukan | Lambat dan sulit diuji |
| Nilai di kolom `jsonb` | Satu kolom, fleksibel | Nama kunci terulang di setiap baris, agregasi lebih lambat, tanpa pemeriksaan tipe | Kolom bertipe lebih aman dan lebih kecil |

## Konsekuensi

- Glosarium menyebut `money_component.component` dan `money_component.value_source`. Kodenya tetap (`gross_sales`, `api_actual`, dan seterusnya), tetapi wujudnya menjadi pasangan kolom `<komponen>` dan `<komponen>_source` di `financial_entry_value`. Glosarium diperbarui di tahap ini.
- Menambah komponen baru berarti migrasi yang menambah dua kolom. Komponen di R-033 sampai R-043 sudah lengkap untuk delapan kanal.
- Menghapus batch impor menghapus catatan mentahnya; pesanan yang tidak lagi punya catatan mentah ikut terhapus beserta peristiwanya, sedangkan pesanan yang masih punya sumber lain dihitung ulang (R-065, R-068). Batch yang menyentuh bulan tertutup ditolak sampai bulan itu dibuka.
