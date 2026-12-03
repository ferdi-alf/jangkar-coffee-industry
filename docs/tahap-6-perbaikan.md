# Perbaikan sebelum gate tahap 6

Gate tahap 6 (2026-11-30): Ferdi memilih "Perbaiki dulu". Gerbang kualitas sudah hijau; yang ditolak adalah rasa beranda 3D arah A (`/arah/a`, fondasi F-01) dan halaman login. Sesi berikutnya mengerjakan daftar ini, lalu kembali ke gate tahap 6. Kutipan lengkap ada di `docs/gate-log.md` dan `docs/design/direction.md` bagian "Catatan selera".

## Cara review (wajib, Ferdi 2026-11-30)

Ferdi menjadi reviewer alpha. Agen hanya boleh memeriksa **sekali jalan**, lewat kode atau alat ukur, atau satu set gambar. Jangan mengambil dan menilai tangkapan layar berulang kali karena boros token. Review besar Ferdi sendiri yang pegang. Karena itu rancang perbaikan dulu dengan teliti sebelum menulis kode, lalu serahkan ke Ferdi di localhost.

## Daftar perbaikan

Berkas utama: `apps/web/modules/arah/a/JourneyA.tsx`, `arah-a.css`, `apps/web/modules/arah/shared/machine/MachineStage.tsx`, `scene.ts`, model `tools/blender/roaster.py` dan `grinder.py`, still dari `tools/blender/export_stills.py`, login `apps/web/app/(admin)/login/page.tsx` dan `app/admin.css`.

| # | Keluhan Ferdi (diringkas) | Arah perbaikan yang perlu dirancang |
| --- | --- | --- |
| 1 | Di desktop gulir masih patah-patah | Ukur dulu sumbernya (frame time saat scrub, render 3D per frame, layout thrash). Kandidat: gulir halus (Lenis atau `scrub` GSAP dengan smoothing), render hanya saat kamera berubah, DPR dibatasi |
| 2 | Gerak gulir kaku, monoton, hambar; kamera kurang sinematik; kurang efek kinetik; filosofi "mesin terurai" tidak sampai | Kamera berbusur dengan easing dan sedikit dolly atau roll, tempo berbeda per babak, efek kinetik pendukung (teks, garis, angka). Uraian mesin harus punya makna yang terbaca: tiap bagian yang lepas menjelaskan satu tahap sangrai, bukan sekadar terpisah |
| 3 | Saat animasi gulir berakhir dan masuk seksi berikutnya, 3D tiba-tiba hilang | Beri pijakan akhir: scrub berakhir di pose sandar (mesin utuh kembali atau pose akhir yang tenang) yang bertahan, lalu keluar dengan transisi, bukan lenyap |
| 4 | Kedalaman 3D, bayangan, dan ruang kurang terasa; latar putih polos; tekstur mesin seperti plastik atau kartun | Ruang sungguhan (lantai, dinding, cahaya berarah, kontak shadow dan AO), material PBR yang lebih jujur (logam sikat, cat hitam doff, krom), lingkungan HDRI untuk pantulan. Tetap di dalam anggaran performa ponsel |
| 5 | Di ponsel ruang 3D di bagian bawah terlalu sempit dan tertutup mask; pembuka boleh sedikit lebih besar di ponsel | Perbesar area panggung di ponsel, kurangi atau hapus mask di area mesin. Aturan lama tetap: teks tidak boleh melintas di atas 3D yang sedang beranimasi |
| 6 | Grinder: bayangan aneh, ada kubus kotak di bawahnya | Periksa `grinder.py`: alas atau penanda yang bocor ke ekspor, bayangan grinder |
| 7 | Grinder punya dua tanda: jangkar dan bentuk "lupis" (segitiga) | Dari foto Ferdi 2026-11-30: lencana **segitiga perak bertuliskan MANGKOCAK** dengan gambar gunung di sisi badan silinder hitam, dan **emblem jangkar krom bertali** di leher depan, di bawah badan. Modelkan keduanya, lalu atur sudut pandang kamera supaya keduanya terlihat |
| 8 | Animasi pendukung teks: kemunculan elemen dan komponen perlu ditingkatkan | Rancang ulang masuknya teks dan komponen per seksi (`motion-design`, `design-engineering`), satu perlakuan masuk per seksi, tetap hormat pada reduced motion |
| 9 | Semua harus siap dari awal: saat pertama dibuka bayangan tampil lalu hilang sepersekian detik dan tekstur 3D berubah | Muat GLB, tekstur, HDRI, dan Draco lebih dulu (preload), tampilkan kanvas hanya setelah semuanya siap, dan samakan poster dengan render pertama supaya tidak ada lompatan bayangan atau tekstur |
| 10 | Login jangan cuma mesin roaster, supaya Jangkar tidak terlihat terlalu memamerkan mesinnya | Ganti atau perkaya panel kiri: misalnya rantai Jangkar (biji, sangrai, kemasan, cangkir), kemasan produk, atau komposisi beberapa aset; mesin boleh tetap ada sebagai salah satu unsur, bukan satu-satunya |

## Koreksi Ferdi 2026-12-01 (sesi lanjutan)

Sesi sebelumnya dihentikan Ferdi karena melenceng: ruang 3D dibuat seperti ruangan sungguhan (lantai beton, dua dinding, jendela berjeruji) dan mesin masih diurai. Pesan lengkap di `input.md`. Yang berlaku sekarang, menggantikan arah butir 2 dan 4 di tabel atas:

| Koreksi | Keputusan | Status |
| --- | --- | --- |
| Ruang | Ruang kosong tanpa dinding, hanya cahaya dan bayangan, warna situs. Latar dan kolam cahaya di CSS (`--aa-void`, `.aa-glow`), kanvas transparan hanya membawa mesin, kolam cahaya lantai, dan bayangannya (sejak revisi gate F-05: lantai studio lengkung dengan bayangan panggang menggantikan kolam cahaya dan bayangan kontak, lihat baris revisi di bawah) | Selesai |
| Kamera | Pembuka dari bawah, serong, lebih dekat di desktop (sisi kamera diubah di putaran 2, lihat bawah). Mesin tidak diurai; cerita lewat kamera dan gerak (biji ke corong, api di drum, pengaduk di bak) | Selesai |
| Batas warna di bawah layar ponsel | Panggung dikunci ke tinggi layar kecil, jadi saat bilah alamat menyusut terbuka pita latar lain yang bergetar. Panggung kini `100lvh`, latar perjalanan dan awal seksi berikutnya sewarna `--aa-void` | Selesai |
| Kecepatan terkunci | Pemutar babak di `JourneyA.tsx`: satu gerakan gulir (roda, usapan, tombol) = satu babak dengan durasi tetap (1,7 s desktop, 1,35 s ponsel), gulir selama babak berputar ditelan, ujung dilepas ke gulir biasa. Lenis dicabut | Selesai |
| Grinder: sudut pandang dan logo | Still lama sudah memuat kedua logo, tetapi berkas berganti isi dengan nama yang sama sehingga cache gambar Next menyajikan versi lama. Dirender ulang menghadap sisi berlogo (AZIMUTH 56) sebagai `grinder-kanan.webp` | Selesai |
| Putaran 2 (Ferdi, 2026-12-01): bayangan aneh | Bayangan lampu sorot memanjang jadi garis tipis di belakang teks dan bertepi keras di ponsel. Diganti bayangan kontak lembut (ContactShadows, dihitung sekali), tanpa peta bayangan | Selesai |
| Putaran 2: POV pembuka "kurang cocok" | Mesin di kanan layar menghadap keluar layar. Kamera pindah ke depan sisi +X (azimuth 40, elevasi -5), muka mesin menghadap judul; ponsel sedikit lebih tinggi supaya kolam cahaya lantai tidak memipih jadi garis | Selesai |
| Putaran 2: biji hijau ke corong | Dicabut | Selesai |
| Putaran 2: navbar keluar-masuk saat animasi | Header membaca dua frame bernilai sama di ujung babak sebagai berhenti turun. Arah kini dihitung sesudah 8 px | Selesai |
| Revisi gate F-05 (Ferdi, 2026-12-03): "ciptakan kedalaman ruangan sehingga mesin tak terlihat mengambang dan juga memiliki bayangan rill" | Tetap tanpa dinding, jendela, atau beton, dan tanpa bayangan waktu nyata. Kedalaman dibangun seperti studio foto: lantai melengkung naik jadi latar (cyclorama) sewarna ruang di dalam adegan three.js, memudar ke transparan di keempat tepi layar dan di puncak lengkungan, jadi latar CSS tetap tampil tanpa garis. Bayangan dan AO lantai dipanggang Cycles (`tools/blender/roaster_floor.py`, `lantai-bayangan.webp` 5 KB), lampu kunci web dinaikkan ke 58 derajat searah matahari panggang. Kolam cahaya lantai dan ContactShadows dicabut. Varian A (lengkungan) dipilih Ferdi atas B (lantai datar) | Selesai |
| Model roaster profesional | Stainless cermin di rumah drum dan kisi udara 3x3 di sisi kanan (foto right-center), logam tahan panas di pipa bakar, weighted normals di 219 bagian, render final Cycles OptiX dan `.blend` di `tools/blender/out/` (tidak di git) | Selesai |

## Yang sudah selesai di tahap 6, tidak perlu diulang

Matriks izin dan `/auth/me` berisi permission, sidebar per permission, token arah A di panel dan situs, login berlayout arah A (isi panel kirinya yang diperbaiki di butir 10), `.env.example`, Vitest dan Supertest, kenaikan dependensi (ADR-0008, 0009, 0010 menahan sisanya), `proxy.ts`. Lihat memori `jangkar-revamp-pipeline` dan commit tahap 6.
