# Analisis referensi: arah A, Lantai sangrai

Tiga rekaman terdekat dari pustaka referensi workbench (dibaca di tempat, hanya baca). Referensi adalah bahan belajar, bukan templat (taste S-50). Temuan ditandai teramati, disimpulkan, atau tidak diketahui.

| Rekaman | Yang terlihat | Aspek yang diambil untuk A | Yang ditinggalkan |
| --- | --- | --- | --- |
| REF-0052, IMG_4789: moped di panggung bertingkat | Subjek menembus tepi atas panel bertingkat (teramati); informasi kecil di sudut (teramati); aksen diambil dari produk (teramati) | Panel plester bertingkat di belakang mesin, mesin menembus tepi atasnya; label bagian di sekitar subjek; emas aksen diambil dari emblem jangkar di mesin | Warna, produk, dan tata letak toko |
| REF-0059, Soda GetLayers: produk 3D dengan bahan melayang | Produk 3D dominan dengan pose (teramati); lapisan kedalaman (teramati) | Prinsip subjek dominan berpose, dan untuk A versi teknisnya: bagian mesin sendiri yang "melayang" saat diurai, bukan bahan dekoratif | Judul script, kartu varian, bahan melayang dekoratif, ground gelap |
| REF-0008, earbuds duotone | Baris bukti bergaris pemisah tipis (teramati); keterangan di tepi (teramati) | Baris tiga fakta bergaris pemisah di pembuka | Ground satu hue pekat (dipakai B, bukan A), wajah huruf campur |

Pola baru dari proyek ini yang layak dicatat learning loop:

- **Exploded view berlabel yang digerakkan gulir**: model dikelompokkan per bagian di Blender (empty `grup-*`), diurai bergiliran di three.js, label HTML diproyeksikan dari titik 3D tiap frame dan ikut bergeser bersama bagiannya.
- **Poster identik dengan kamera 3D**: still Blender dirender dengan kamera yang sama (azimuth, elevasi, lensa, jarak dari radius), zoom lewat fov dan geser lewat `setViewOffset`, sehingga peralihan poster ke kanvas hanya memudar.
- **Teks pembuka ponsel keluar menjauh dari objek**: judul ke atas, teks bawah ke bawah (diimbangi gulirnya sendiri), sehingga tidak pernah melintasi objek yang sedang beranimasi.
