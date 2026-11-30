# Manifest aset (tahap 5, slice arah A dan B)

Setiap subjek pembuka ditandai `data-asset="<jalur dari akar repo>"` di halamannya. Tidak ada gambar AI yang menggambarkan tempat, produk, atau orang Jangkar (Q-028).

| Berkas | Isi | Sumber | Alat | Lisensi | Dipakai |
| --- | --- | --- | --- | --- | --- |
| `apps/web/public/arah/roaster.glb` | Model 3D mesin sangrai Jangkar | Dimodelkan dari 8 foto asli (`jangkar-roaster-grinder/roaster/`), blueprint Ferdi, dan foto sisi kiri yang dikirim Ferdi di sesi tahap 5 (2026-11-26) | Blender 5.2.3, `tools/blender/roaster.py` lewat `blender-model.mjs` | Milik proyek | Kedua arah, panggung 3D (bagian dikelompokkan untuk exploded view arah A) |
| `apps/web/public/arah/grinder.glb` | Model 3D grinder Jangkar di bar outlet | Dimodelkan dari 3 foto asli (`jangkar-roaster-grinder/grinder/`) dan papan referensi Ferdi (garis besar saja) | Blender 5.2.3, `tools/blender/grinder.py` (memakai helper `roaster.py`), Draco dan tekstur WebP | Milik proyek. Logo segitiga pabrikan grinder tidak ditiru | Kedua arah, babak terakhir dan pembuka |
| `apps/web/public/arah/roaster-34.webp` | Still mesin 3/4 depan kiri, studio terang, alfa | Model yang sama | Blender Cycles di RTX 4050 (OptiX), 1024 sampel, 2400 px, lalu `tools/blender/export_stills.py` | Milik proyek | Arah A: poster pembuka (bingkai sama dengan kamera 3D), menu ponsel, login |
| `apps/web/public/arah/roaster-dark.webp` | Still mesin, cahaya studio, bingkai sama dengan kamera pembuka 3D (nama berkas mengikuti halaman gelap tempat ia dipakai) | Model yang sama | Blender Cycles, 1024 sampel, tidak dipotong | Milik proyek | Arah B: poster pembuka, cadangan tanpa WebGL, login |
| `apps/web/public/arah/studio_small_09_1k.hdr` | HDRI studio untuk pantulan logam di three.js | Poly Haven, "Studio Small 09", Sergej Majboroda, https://polyhaven.com/a/studio_small_09, diperiksa 2026-11-26 | Unduhan langsung | CC0 (https://polyhaven.com/license) | Arah B |
| `tools/blender/hdri/studio_small_09_2k.hdr` | HDRI yang sama, 2k, untuk render Blender (di luar git) | Poly Haven, https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/studio_small_09_2k.hdr, md5 `b056fea247bc84b81d2e0987d44c87d8` (cocok dengan API Poly Haven), sha256 `36724313c0fc66dab126ff90f081b85a0b1ef47be65eda1417bd20b033f0573f` | Unduhan langsung | CC0 | Render still |
| `apps/web/public/arah/draco/` | Decoder Draco (wasm dan wrapper) untuk GLB terkompresi | Disalin dari `node_modules/three/examples/jsm/libs/draco/gltf/` (three 0.185.1) | - | MIT (three.js), Apache-2.0 (Draco) | Arah B |
| `apps/web/public/brand/jangkar-mark.webp` | Logo Jangkar | Berkas klien yang sudah ada | - | Milik klien | Header dan login kedua arah |
| `apps/web/public/flags/id.svg`, `us.svg` | Bendera pengalih bahasa | Sudah ada di proyek | - | Sudah ada | Kedua arah |

## Catatan model

- Ukuran mesin dalam milimeter adalah perkiraan dari foto; merek, tipe, dan ukuran pasti belum diberikan (`docs/tugas-sebelum-tahap-5.md`).
- Koreksi Ferdi selama tahap 5 yang sudah diterapkan: siklon di belakang tengah dengan motor biru di puncaknya, pipa fleksibel perak tidak dimodelkan, kotak panel kendali menempel di sisi kiri mesin (bukan berdiri sendiri), muka panel miring sekitar 7 derajat ke belakang, tutup belakang panel berprofil jajar genjang yang meruncing di bawah, isi panel mengikuti foto. Merek pembuat panel yang tercetak di foto tidak ditiru.
- Label kecil di panel (DRUM TEMP, BEAN TEMP, LAMPU, AIR FLOW, AGITATOR, COOLING, BURNER) ditiru dari foto panel asli.
