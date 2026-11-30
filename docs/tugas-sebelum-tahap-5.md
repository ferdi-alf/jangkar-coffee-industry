# Tugas sebelum tahap 5: foto mesin dan daftar kopi

| | |
| --- | --- |
| Untuk | Ferdi |
| Batas | Selesai sebelum tahap 5 (design direction) dimulai |
| Dasar | Q-028, diubah Ferdi 2026-11-26: "saya hanya akan memberikan mesin sangrai, grinder yang mungkin kamu bisa buat 3d atau 2.5d dan 10 jenis kopi (ini ttext aja karena hanya nama dan asal daerah)" |
| Status | **selesai 2026-11-26.** 11 foto asli (8 mesin sangrai, 3 grinder) dan 2 blueprint buatan Ferdi, di `jangkar-roaster-grinder/` |

Foto mesin sangrai dan grinder menjadi bahan model 3D atau 2.5D yang mengikuti bentuk mesin aslinya, bukan gambar AI bebas. Pilihan 3D atau 2.5D diputuskan di tahap 5 bersama anggaran performanya: 3D di peramban berat untuk ponsel kelas menengah, sedangkan 2.5D (ilustrasi isometrik) jauh lebih ringan.

## 1. Foto mesin sangrai

- [ ] Tampak depan, belakang, kiri, kanan, dan atas.
- [ ] Tampak serong 45 derajat dari depan kiri dan depan kanan.
- [ ] Detail: corong biji (hopper), drum, panel kendali, bak pendingin, dan cerobong.
- [ ] Ukuran kasar mesin (tinggi, lebar, panjang), bila diketahui, supaya proporsi modelnya benar.
- [ ] Merek dan tipe mesin, bila diketahui.

## 2. Foto grinder

- [ ] Tampak depan, samping, belakang, dan atas.
- [ ] Tampak serong 45 derajat.
- [ ] Detail: corong biji, pengatur kehalusan, dan lubang keluar bubuk.
- [ ] Ukuran kasar, merek, dan tipe, bila diketahui.

## 3. Daftar 10 jenis kopi (teks saja)

| No | Nama | Asal daerah |
| --- | --- | --- |
| 1 | Robusta Pagar Alam | Sumatera Selatan |
| 2 | Robusta Kerinci | Jambi |
| 3 | Robusta Gayo | Aceh |
| 4 | Robusta Temanggung | Jawa Tengah |
| 5 | Robusta Sidikalang | Sumatera Utara |
| 6 | Robusta Bengkulu | Bengkulu |
| 7 | Arabika Gayo | Aceh, Takengon |
| 8 | Arabika Papua Wamena | Papua, Lembah Baliem |
| 9 | Arabika Toraja Sapan | Sulawesi Selatan |
| 10 | Arabika Semendo | Sumatera Selatan |

Diberikan Ferdi dari owner, 2026-11-26. Empat origin belum ada di katalog panel: Robusta Pagar Alam, Robusta Gayo, Robusta Temanggung, dan Arabika Semendo. Arabika Semendo sejalan dengan Q-025 (Semendo sebagai origin dan produk heritage).

Sebagai rujukan, panel sekarang memuat enam biji per origin: Arabika Toraja Sapan, Arabika Papua Wamena, Arabika Gayo, Robusta Kerinci, Robusta Sidikalang, dan Robusta Bengkulu. Bila daftar 10 jenis ini berbeda, katalog di panel ikut diperbarui.

## Cara mengambil dan mengirim foto

- [ ] Cahaya merata, tanpa bayangan keras. Latar polos bila bisa.
- [ ] Kirim **berkas asli** lewat Google Drive atau kabel, bukan lewat WhatsApp, karena WhatsApp memperkecil dan menurunkan kualitas foto.
- [ ] Simpan di folder `jangkar-coffee-reference/foto-mesin/`. Folder ini di luar git, sama seperti aset merek lain.

## Yang tidak ada foto barunya

Outlet, armada keliling, proses sangrai, biji, dan kemasan tidak mendapat foto baru. Tahap 5 memakai aset yang sudah ada (foto di situs sekarang dan di `jangkar-coffee-reference/`, misalnya `biji-master.png` dan foto produk ecommerce), ilustrasi, dan tipografi. Aturan Q-028 tetap berlaku: gambar AI tidak dipakai untuk menggambarkan tempat, produk, atau orang Jangkar.

## Setelah selesai

- [ ] Ubah status di atas menjadi "selesai", dengan tanggal dan jumlah foto.
- [ ] Mulai tahap 5 dengan `/wb-start lanjut`.

## Hasil (2026-11-26)

| Folder | Isi | Catatan |
| --- | --- | --- |
| `jangkar-roaster-grinder/roaster/` | `front.jpeg`, `front-1.jpeg`, `front-3.jpeg`, `back.jpeg`, `left.jpeg`, `right-top.jpeg`, `right-center.jpeg`, `right-bottom.jpeg` (2268 x 4032 piksel), dan `JANGKAR Coffee Roaster Blueprint Sheet.png` | Blueprint buatan Ferdi "agak kurang sempurna"; foto asli dipakai untuk menyempurnakannya |
| `jangkar-roaster-grinder/grinder/` | tiga foto (2268 x 4032 piksel) dan `Coffee Grinder Technical Reference Board.png` | Sama |

Foto dikirim lewat WhatsApp tapi resolusinya penuh, jadi tidak turun kualitas. Folder ini ditambahkan ke `.gitignore` seperti `jangkar-coffee-reference/`. Kelengkapan sudut (atas, serong 45 derajat, detail corong, drum, panel, bak pendingin, cerobong) diperiksa di awal tahap 5 saat foto dibaca; ukuran, merek, dan tipe mesin belum diberikan.
