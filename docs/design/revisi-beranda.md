# Blueprint revisi beranda dan login (masukan owner 2026-12-01)

| | |
| --- | --- |
| Status | E1 selesai 2026-12-01: aset, enam slice, gate. Pilihan Ferdi: P1, H2 dengan mesin (dibesarkan ke 200 px), L1, S1 (`docs/gate-log.md`). Tugas T18 sampai T27 di `docs/features/01-beranda.md`; berikutnya E2 `/wb-build` |
| Fitur | F-01 (gate visual dibuka ulang), catatan cakupan F-05 |
| Ditulis | 2026-12-01, Opus 5.5, tier strong, effort max, "design intelligence mode: ultra" atas permintaan Ferdi |
| Dieksekusi oleh | Sesi berikutnya dengan effort lebih rendah: ikuti langkah apa adanya (mode guided). Bila satu langkah tidak jelas atau bertentangan dengan kode yang ditemukan, tanyakan, jangan menebak |

Ferdi, 2026-12-01: "anda disini hanya merencanakan dan menyusun blueprint lengkap, eksekusi dan orchestration akan saya jalankan di sesi berikutnya". Dokumen ini menggantikan `creative-brief.md` untuk revisi ini: isinya brief, enam arah, rencana aset, rencana slice, naskah gate, dan tugas build sesudah pilihan.

**Alur.**
1. **E1, sesi berikutnya.** Buat aset (§9), bangun enam slice di `/arah/revisi` (§10), ukur sekali, tunjukkan ke Ferdi dan catat pilihannya (§11), lalu perbarui dokumen dan tulis tugas build (§12). Beranda dan login produksi TIDAK disentuh.
2. **E2.** `/wb-build` tugas baru F-01 (T18 dst., §12.2).
3. Sesudah revisi lulus gate visual: `/wb-feature` F-02 (Produk), kecuali Ferdi berkata lain.

**Sudah selesai di sesi perencanaan.** Migrasi `20261201_0200_home_about_chain.sql` dijalankan atas persetujuan Ferdi dan terverifikasi (8 medan rantai, 16 terjemahan, `about.body` dan `about.proofs` terhapus, urutan 66 sampai 84 rapat; geseran diubah dari +7 ke +6 sebelum dijalankan supaya tidak ada celah). Uji alat aset lolos (`docs/design/asset-tools.json`, 2026-12-01: blender, freecad, image-generator, cutout, depth, upscaler, ffmpeg). Masukan owner tercatat di `docs/gate-log.md`, `docs/design/direction.md`, `docs/features/01-beranda.md`, dan PRD F-05.

## 1. Nilai mesin

| Hal | Nilai |
| --- | --- |
| Branch | `revamp-situs` (belum digabung ke `main`, Q-070). Jangan merge, jangan deploy |
| Akar proyek | `C:\Users\User\Desktop\jangkar-coffee-industry` |
| API lokal | dari `apps/api`: `npx tsx src/server.ts` (port 4000, `.env` sudah terisi) |
| Web untuk Ferdi | nyalakan API dulu (data nyata saat build; tanpa API halaman jatuh ke kamus dan konstanta), matikan server web lama, lalu dari akar `npm run build -w apps/web`, lalu dari `apps/web`: `node ../../node_modules/next/dist/bin/next start -p 3200` (jalankan di latar, catat PID) |
| Web untuk mengukur | dari `apps/web`: `node ../../node_modules/next/dist/bin/next dev -p 3300`. Mode dev tidak mem-prefetch tautan, jadi `check-layout` tidak macet di tautan header ke halaman yang belum ada (Q-070). Matikan sebelum build |
| Mematikan server | PowerShell: `Get-NetTCPConnection -LocalPort <port> -State Listen \| Select-Object OwningProcess`, lalu `Stop-Process -Id <pid> -Force`. Port 3100 dari sesi lama mungkin masih hidup: matikan. Jangan pernah `next start` lama berdampingan dengan build baru di `.next` yang sama |
| Generator gambar | `node .workbench/skills/creative-mode/scripts/generate-image.mjs --prompt "<teks>" --out <png> --width W --height H --seed S` (lokal, Z-Image-Turbo Q4_K, 8 langkah, Apache-2.0; sisi kelipatan 16). Tiap keluaran membuat `<png>.json` asal-usulnya |
| Alat gambar | `node .workbench/skills/creative-mode/scripts/image-tools.mjs cutout\|depth\|upscale\|grade ...` (BiRefNet lite, Depth Anything V2 Small, Real-ESRGAN x4plus) |
| Python | `python` sistem (Pillow dan numpy ada) untuk skrip `tools/web/revisi_assets.py` (§9.3) |
| Pemeriksaan tata letak | `node .workbench/skills/visual-qa/scripts/check-layout.mjs --url <url> --widths 1440,390 --laptops none --slice --out .screenshots/<nama>.md --json docs/design/slices/<nama>.json` terhadap server dev 3300 |
| Grup slice | `apps/web/app/(arah)/`: layout akar sendiri (`<html lang="id">`, Archivo, Geist); `proxy.ts` meloloskan segmen `arah` |
| Token situs | `apps/web/modules/navigation/site-shell.css`, terlingkup di kelas `.aa` (bukan `body`), jadi pembungkus `<div className="aa">` cukup |
| Font situs | `app/(site)/[locale]/layout.tsx`: Geist `--font-sans`, Geist Mono `--font-mono` (`preload: false`), Archivo `--font-display` (sumbu `wdth`) |
| Sumber logo | `jangkar-coffee-reference/logo.png` (597 x 597, jangkar hitam dengan daun, tiga ceri, dan dahan; di luar git). `logo-2.PNG` adalah logo Jangkar Keliling, bukan jangkar |
| Render mesin realistis | `docs/design/assets/roaster-final.png` (3600 x 2400, alfa, Cycles 1024 sampel) |

## 2. Masukan, arahan, dan pembatas

### 2.1 Masukan owner 2026-12-01 (lewat Ferdi, apa adanya)

1. Sinematik pembuka "terlalu menjual mesin roaster, terlalu menunjukkan mesin, seolah menjual mesin roaster". Animasi tetap boleh, tapi beranda cukup versi singkat yang keren. Proses roasting yang panjang (babak corong, drum, bak, siklon) pindah ke halaman Tentang untuk menunjukkan proses sangrai.
2. Seksi "Dari satu roastery" (hub, satu pusat dan empat kartu): terlalu kaku, kotak-kotak, monoton.
3. Login kurang polish: hanya mesin roaster tanpa pemanis lain.
4. Beranda kurang elemen pendukung; situs hanya bergantung pada aset logo, grinder, dan mesin roaster. Gambar HD dibuat dengan generator lokal.

### 2.2 Arahan Ferdi untuk revisi ini (apa adanya)

- "Pembuka singkat: fokus ke kopi dan Jangkar sebagai industri (biji, sangrai, cangkir, asal), mesin boleh tampil tapi bukan bintang tunggal dan tidak seperti iklan mesin. Durasi dan jumlah babak diusulkan dengan alasan. Mode statis (reduced motion, Save-Data, tanpa WebGL) tetap wajib."
- "Slice dan tata letak yang sudah saya setujui tetap acuan; perubahan di luar tiga butir di atas harus dibawa ke saya dulu, kecuali cacat jelas."
- "Q-028 tetap berlaku: gambar AI tidak boleh menggambarkan tempat, produk, kemasan, armada, atau orang Jangkar. Yang boleh: biji kopi generik, tekstur (karung goni, kayu, kertas), uap, ceri kopi dan daun, latar abstrak cahaya dan bayangan sesuai palet. Setiap gambar dicatat di docs/design/asset-manifest.md (prompt, model, seed, lisensi model) dan dikonversi ke webp berukuran wajar untuk LCP di 4G."
- "design intellegence mode: ultra": rantai penalaran `design-intelligence.md` dijalankan penuh untuk tiap arah (§4).

### 2.3 Pembatas yang mengikat semua arah (must)

1. Palet crest dan token arah A: tinta netral hangat `#1F1A18`, maroon `#320505` hanya di lambang dan teks tombol, emas antik `#B08A16` untuk garis, penanda, dan isi tombol utama berteks maroon, emas cerah `#E8C244` untuk hover. Di atas tanah terang, garis yang membawa makna memakai `--aa-gold-text` (`#7F630E`, 4,15:1 di `--aa-void`, 4,84:1 di plester), karena `#B08A16` hanya 2,36:1 di `--aa-void`.
2. Archivo (display, 800 dan 300, lebar), Geist (body), Geist Mono (label kecil). Tanpa serif.
3. Pembuka di ruang kosong cahaya dan bayangan (`--aa-void`, `.aa-glow`), tanpa dinding atau lantai nyata (koreksi Ferdi 2026-12-01).
4. DOM hanya menganimasikan `transform` dan `opacity`. Tidak ada loop pada kontrol. Loop latar ditandai `data-motion="ambient"`, mulai sepertiga layar sebelum terlihat, berhenti di luar layar dan di tab tersembunyi, diam saat reduced motion.
5. Segmen yang mengunci gulir memakai pemutar berkecepatan tetap yang sudah ada (`HomeJourney.tsx`: satu gerakan sama dengan satu babak, gulir ditelan selama putar, batas aman pelepasan 2.700 ms).
6. Ponsel: selama animasi berjalan tidak ada teks atau tombol di atas subjek yang bergerak; hanya keterangan pendek di sudut (Ferdi, 2026-11-27).
7. Mode statis (reduced motion, Save-Data, tanpa WebGL): gambar diam, gulir tidak pernah dikunci, tanpa galat konsol.
8. LCP di bawah 2,5 s di 4G, CLS di bawah 0,1, kode kreatif dimuat sesudah paint pertama, DPR paling tinggi 2 (1,5 di ponsel), tanpa latar WebGL dari reactbits.
9. Q-028 (§2.2). Tidak ada nama klien, logo, atau orang di prompt.
10. Seksi yang sudah disetujui (produk bento, menu dengan grinder, rantai Tentang, pita Kontak, header, footer) tidak ditata ulang. Tambahan pada seksi itu hanya lewat keputusan S (§8), yang dibawa ke Ferdi.
11. Copy pembuka yang ada tetap (label tempat, h1 dua bobot, lede, dua aksi, tiga fakta desktop). Teks baru menjadi kunci `home.*` lewat migrasi tambah saja di E2, sesudah Ferdi membaca SQL-nya.
12. Satu h1 per halaman; `data-form` dan `data-motion-mode` di setiap seksi; `data-motion-plan` di akar halaman.

### 2.4 Keputusan perencanaan (kelas C, dengan alasan)

- **Cangkir tidak digenerate.** Ia tidak ada di daftar Q-028 yang boleh, dan cangkir kopi di situs Jangkar terbaca sebagai minuman Jangkar. "Cangkir" diwakili uap (boleh) dan seksi menu yang sudah ada.
- **Foto kemasan klien bukan subjek pembuka.** `public/roastery/*.webp` adalah komposit pemasaran bertulisan dengan latar sendiri, 864 sampai 1024 px: tidak bisa dipotong bersih dan tidak HD di ukuran pembuka. Tetap di seksi produk.
- **Mesin keluar dari pembuka di kedua arah.** Ia tetap di Tentang (F-05) dan, di H2, sebagai still kecil penanda Roastery Sako yang bisa dimatikan Ferdi.
- **Penilaian material 3D putaran 51e0e35 pindah ke F-05**, satu-satunya tempat model 3D mesin tetap dipakai (arahan Ferdi: nilai material di bentuk barunya saja).
- **Tanpa reviewer independen.** Ferdi reviewer alpha: satu kali ukur dengan alat dan satu lembar kontak (gate tahap 6). Ini menyimpang dari langkah reviewer skill design-direction atas keputusan Ferdi.
- **Aset lama tanpa asal-usul tidak dipakai.** `public/hero/ranting-kopi.webp`, `biji-sangrai.webp`, `buah-matang.webp`, `public/rantai/kebun-semendo.webp` masuk lewat commit awal 2026-09-03 tanpa catatan manifest. Arah baru memakai hasil generator yang tercatat; ranting kopi login diganti.
- **Tidak ada arah gelap untuk pembuka.** Arah A terang dan Ferdi sudah menolak B (Bara) sebagai seluruh halaman. Nada gelap hanya ditawarkan untuk satu pita (H1) dan panel login (L2), sebagai pilihan.

## 3. Tujuan halaman (diperbarui)

1. **Yang harus dipahami pengunjung:** Jangkar adalah industri kopi Palembang yang jantungnya roastery sendiri di Sako: kopi dari sembilan daerah disangrai di sana, dikemas untuk dibawa pulang, dan diseduh di outlet HQ serta Jangkar Keliling.
2. **Satu tindakan:** Lihat produk (`/id/produk`).
3. **Satu gagasan visual (baru):** kopinya sendiri yang berubah di tangan Jangkar, dari biji hijau sembilan daerah menjadi biji sangrai Sako. Mesin adalah alat, bukan subjek.

Tesis arah A tetap: katalog teknik yang dicetak rapi, tenang, terang, jujur. Yang berubah adalah subjeknya: kopi, bukan mesin. Gerakan khas yang dipakai ulang: garis rambut emas sebagai penghubung, anotasi mono kecil, judul dua bobot, turun satu nada permukaan per seksi, subjek menembus bingkainya.

**Inventaris yang dipertahankan (redesign):** palet dan token, tiga font, header dan menu ponsel `overlay`, pengalih bahasa berbendera, inventaris CTA (`direction.md`), copy pembuka, urutan seksi 3 sampai 7, tata letak seksi yang disetujui. Arah yang mengubah salah satunya menyebutnya di pesan gate.

## 4. Jejak keputusan (rantai penalaran)

Satu baris per langkah per butir. Detail per arah ada di §5 sampai §8.

| Langkah | Pembuka | Hub | Login |
| --- | --- | --- | --- |
| 0 Kata gaya | P1: hangat, hidup, presisi. P2: tenang, teliti, hangat. Dasar: makanan dan minuman (hangat, natural), arah A (teliti), permintaan "keren" | H1: hangat, dalam. H2: teratur, hidup | L1: hangat, natural. L2: tenang, berkelas |
| 1 Kata jadi keputusan | Tema terang, strategi `neutral`. P1 lapisan sinematik intensitas sedang (satu bentuk partikel), pola `opening`. P2 modern still, pola `none` | H1 pita gelap sebagai jeda ritme (color break). H2 tetap terang dengan garis | L1 terang berbahan foto. L2 panel gelap dengan bentuk partikel |
| 2 Struktur | Proses keluar ke F-05; pembuka langsung bertemu seksi produk | Isi dan tautan sama; bentuk `graph` dipertahankan karena relasinya satu pusat ke empat jalan | Form dan fungsinya sama |
| 3 Blok utama | Komposisi split yang disetujui; subjek baru dari kopi; panggung ruang kosong bercahaya | Tanpa kotak; anatomi simpul berbeda menurut isinya | Panel seni kiri, form kanan; ponsel pita atas dan lembar form (pola tahap 6) |
| 4 Polish | Satu aksi utama, keterangan sudut, tanpa label di tepi | Satu gaya tautan, penanda simpul konsisten, tanpa duplikat logo | Kicker mono, tekstur kertas, satu aturan radius |
| 5 Sentuhan khas | P1: biji menyusun lambang jangkar dan tersangrai. P2: tangga sangrai di lembar sampel | H1: riak dari pusat. H2: biji berjalan di jalur | L1: jejak biji dari hijau ke sangrai. L2: jangkar dari biji yang bernapas |
| Ditolak | Biji makro raksasa tunggal (rasa template kedai kopi, `CLAUDE.md`); cangkir AI (Q-028); label sembilan daerah yang terbang (teks bergerak saat dibaca); mesin di latar pembuka (owner); foto kemasan sebagai subjek (§2.4) | Bento hub (tetap kotak); peta Palembang dengan rute keliling (tidak ada data titik henti, peta palsu dilarang); orbit berputar (teks bergerak) | Lambang Cap Jangkar 999 besar (menonjolkan Semendo, bertentangan dengan positioning); mesin kecil di pojok (owner) |
| 6 Kritik diri | §5.1 dan §5.2, baris Risiko | §6.1 dan §6.2 | §7.1 dan §7.2 |

Jarak dari referensi: P1 mengambil hanya teknik "partikel membentuk identitas yang tetap hidup" (taste S-51, L-03 Auralis), jarak lepas. P2 mengambil hanya resep plate, subjek, kelompok baca, penyatuan (L-12, IMG_4983), jarak lepas. Hub dan login tidak memakai referensi. Uji salin lolos: tidak ada komposisi, palet, atau pasangan huruf referensi yang dipakai.

## 5. Pembuka singkat

> **Status 2026-12-01: diganti oleh `docs/design/pembuka-cangkir.md`.** Ferdi mengganti subjek pembuka menjadi cangkir kaca 2.5D sebelum P1 dibangun. Isi bagian ini sejarah.

### 5.0 Sama di kedua arah

- Copy tetap: `hero.place`, `hero.strong`, `hero.light`, `hero.lede`, `hero.primary`, `hero.secondary`, tiga fakta (desktop saja, keputusan Ferdi 2026-12-01).
- Kelompok baca: kiri sekitar 5 dari 12 kolom di desktop; di ponsel label tempat dan h1 di atas, lede dan aksi di bawah (pola `fitPhoneOpening`: subjek dipasang di pita antara bawah h1 dan atas teks bawah, diukur ulang saat font dimuat).
- Masuk h1 tetap: dua baris naik dari balik topeng, 900 ms, jeda 120 ms; lede dan aksi 600 ms, jeda 80 ms.
- Seksi proses sangrai (enam babak) keluar dari beranda; seksi produk tepat sesudah pembuka.
- Tanah: `--aa-void` dengan `.aa-glow`. Butiran halus tetap.
- Mesin tidak tampil. Elemen LCP: teks (h1 atau lede) atau gambar diam, tidak pernah kanvas.

### 5.1 P1 "Biji jadi jangkar" (rekomendasi)

**Gagasan.** Biji hijau datang dari sembilan arah, satu arah untuk satu daerah asal, berkumpul membentuk lambang Jangkar (jangkar dengan daun dan ceri kopi di mahkotanya), lalu warnanya berubah dari hijau ke cokelat tua: biji itu disangrai di tempat yang lambangnya ia bentuk. Gulir pertama menuang biji ke seksi produk.

**Tesis.** Lambang Jangkar benar-benar tersusun dari kopi yang ia sangrai; asal, sangrai, dan kemasan diceritakan dalam satu gerak, tanpa menunjukkan mesin.

**Keluarga dan gerak.** Lapisan sinematik, intensitas sedang (satu bentuk partikel). Rencana gerak halaman `opening`: pembuka `sequence` (satu segmen putar), seksi lain `regular`.

**Komposisi desktop (1440 x 900).**

| Lapisan (belakang ke depan) | Isi | Ukuran dan posisi | Gerak |
| --- | --- | --- | --- |
| 1 | `--aa-void`, `.aa-glow` di belakang lambang, butiran | Layar penuh, tetap (`position: fixed`) selama pembuka terlihat | Kolam cahaya menghangat saat sangrai (opasitas 0,25 ke 0,6 ke 0,3) |
| 2 | Bayang daun kopi (G6) | Sudut kanan atas, sekitar 55 persen lebar, `mix-blend-mode: multiply`, opasitas 0,16 | Hanyut 12 px dalam 14 s, ambient |
| 3 | Kanvas biji (`BeanStage`) | Layar penuh, tetap, transparan. Pusat lambang di 68 persen lebar dan 54 persen tinggi; tinggi lambang `min(0,62 x tinggi layar, 0,40 x lebar)` (558 px di 1440 x 900) | §10.3 |
| 4 | Uap (G5) di atas mahkota lambang | Dua sampai tiga gumpal, lebar 18 persen tinggi lambang | Naik 40 px dan memudar dalam 7 s, bergiliran, ambient, mulai di 2,6 s |
| 5 | Kelompok baca (`HeroCopy` yang ada) | Kiri, 5 dari 12 kolom | Tetap seperti sekarang |
| 6 | Keterangan sudut | Kanan bawah, mono 12 px huruf kapital, `--aa-gold-text`: "9 daerah · 1 roastery · Sako" | Memudar masuk sesudah sangrai selesai |

Lambang diputar 14 derajat pada sumbu tegak menghadap judul, dengan kedalaman acak tipis per biji, sehingga goyang pointer (paling banyak 3 derajat) menunjukkan bahwa ia benda, bukan gambar.

**Komposisi ponsel (360 x 740).**

| Bagian | Inti | Penempatan | Alasan |
| --- | --- | --- | --- |
| Lambang biji | Ya | Muat (`fit`) di pita antara h1 dan teks bawah; tinggi `min(0,92 x tinggi pita, 0,84 x lebar)` | Subjek utuh dan dominan (S-52) tanpa ditimpa teks |
| Label tempat dan h1 | Ya | Susun (`stack`) di atas pita | Sama dengan pembuka yang disetujui |
| Lede dan dua aksi | Ya | Susun di bawah pita | Aksi di jangkauan jempol |
| Tiga fakta | Tidak | Hapus (`hide`) | Keputusan Ferdi 2026-12-01 |
| Gugus awal sembilan daerah | Ya | Muat: gugus mulai dari tepi kiri dan kanan layar di dalam pita, jadi lintasannya tidak melewati teks | Aturan ponsel: tidak ada animasi yang lewat di bawah teks |
| Keterangan sudut | Tidak | Muat di kanan bawah; saat menuang berganti "Lalu dikemas untuk dibawa pulang." | Satu-satunya teks selama animasi, di sudut |
| Bayang daun | Tidak | Jadi latar (`background`), berkas ponsel sendiri (G6 ponsel) | Atmosfer |

**Babak dan durasi.**

| Bagian | Pemicu | Durasi | Mengunci gulir | Isi |
| --- | --- | --- | --- | --- |
| Asal | Kanvas siap (sesudah paint pertama) | 0,15 sampai 2,4 s | Tidak | Sembilan gugus biji hijau bergerak melengkung ke titik tujuannya di lambang |
| Sangrai | Sambungan langsung | 1,25 sampai 2,9 s | Tidak | Gelombang panas naik dari bawah lambang ke mahkota: hijau, cokelat muda, cokelat tua; tepi gelombang berpendar emas tipis |
| Diam | Sesudah 3,0 s | Terus | Tidak | Biji bernapas (geser 0,6 px, siklus 7 s per biji), uap naik, pointer mendorong biji di radius 70 px (desktop) |
| Tuang | Gerakan gulir pertama di pembuka | 1.300 ms desktop, 1.100 ms ponsel | Ya, satu segmen putar | Teks keluar dalam 30 persen pertama; biji lepas dari bawah ke atas dan jatuh ke arah seksi produk; halaman tergulir ke puncak seksi produk; kunci lepas di akhir |
| Balik | Gulir naik dari puncak seksi produk | Sama | Ya | Biji naik dan menyusun lambang lagi, teks kembali |

Alasan jumlah dan durasi: cerita butuh tiga gagasan (asal, sangrai, kemasan). Dua yang pertama diputar sendiri saat halaman dibuka, tanpa mengunci gulir, sehingga pengunjung yang tidak menggulir tetap melihat seluruh cerita dalam 3 detik dan halaman bisa dipakai sejak awal. Gagasan ketiga adalah satu-satunya babak gulir, dan babak itu sekaligus mengantar pengunjung ke seksi satu tindakan (Produk). Waktu terkunci turun dari sekitar 12 s (tujuh babak x 1,7 s) menjadi 1,3 s.

**Mode statis.** Gambar diam lambang biji yang sudah tersangrai (`p1-poster.webp` dan `p1-poster-ponsel.webp`, ditangkap dari kanvas di mode poster dev, transparan) di posisi lambang, satu gumpal uap diam, tanpa kanvas, tanpa kunci. Di produksi (E2) kanvas penuh juga diberi poster awal sebaran biji hijau yang sama persis dengan bingkai pertama kanvas.

**Aset dan maknanya.**

| Benda | Bentuk | Bahan | Jumlah | Mewakili |
| --- | --- | --- | --- | --- |
| Biji | Biji kopi tunggal, sprite dari foto makro | Permukaan hijau, cokelat muda, cokelat tua (foto) | 4.800 desktop, 2.400 ponsel; sembilan gugus awal | Kopinya sendiri; sembilan gugus adalah sembilan daerah asal; perubahan warna adalah sangrai di Sako |
| Lambang | Jangkar Jangkar: jangkar, daun kopi, tiga ceri, dahan | Hanya biji | Satu | Jangkar adalah tempat semua biji itu berkumpul |
| Uap | Gumpal tipis | Putih hangat tembus | Dua sampai tiga sekaligus | Kopinya baru keluar dari sangrai, siap diseduh |
| Bayang daun | Bayangan daun kopi | Cahaya di plester | Satu lapis | Siang di roastery; menggemakan daun di lambang |

**Copy baru (kunci `home`).** `hero.caption.origin`: "9 daerah · 1 roastery · Sako" / "9 regions · 1 roastery · Sako". `hero.caption.pour`: "Lalu dikemas untuk dibawa pulang." / "Then packed to take home."

**Performa.** Tidak ada GLB, Draco, atau peta lingkungan di beranda (hemat sekitar 1,7 MB). Yang dimuat sesudah paint pertama: chunk three.js yang sudah ada, atlas biji WebP 512 x 384 (di bawah 100 KB), titik lambang (sekitar 72 KB biner). Satu draw call `Points`. Tier: 4.800 titik di desktop, 2.400 di ponsel atau `deviceMemory <= 4` atau `hardwareConcurrency <= 4`, turun ke 1.400 bila rata-rata 60 bingkai pertama di atas 22 ms. Render hanya saat pembuka terlihat dan tab aktif; berhenti total sesudah tuang selesai.

**Risiko dan mitigasi (inversi).**
1. Terbaca sebagai animasi logo kosong: biji adalah sprite dari foto makro HD dengan cahaya yang sama, ukuran 9 sampai 15 px, dan keterangan sudut menyebut maknanya; h1 dan lede tetap bercerita.
2. Ponsel lemah membuat lambang telat muncul: teks adalah LCP; poster sebaran di produksi; tier turun otomatis.
3. Gulir pertama terasa dibajak: hanya satu babak 1,3 s; gulir ditelan hanya selama putar; mode statis tanpa kunci.
4. Bagian tipis lambang (cincin, dahan, urat daun) hilang di resolusi biji: topeng dilebarkan 1 px saat sampling; bentuk mosaik diterima sebagai karakter.

**Entri selera yang diikuti.** S-15, S-19, S-22, S-29, S-31 (tuang menyambung pembuka ke produk), S-42, S-44, S-45 (biji hijau jadi lambang jadi aliran), S-47, S-51 (bentuk partikel sebagai identitas, tetap hidup), S-52, S-53.

### 5.2 P2 "Tangga sangrai"

**Gagasan.** Lembar sampel roaster di atas meja: lima tumpuk kopi berjajar menanjak dari ceri kopi ke biji hijau, menguning, kecokelatan, sampai siap dikemas, disambung satu garis rambut emas dengan label mono di tiap tumpuk. Perubahan kopi diceritakan dalam ruang, bukan dalam waktu.

**Tesis.** Keahlian roastery ditunjukkan seperti lembar kerja yang rapi: pelan, teliti, dan bisa dibaca sekali pandang.

**Keluarga dan gerak.** Modern still berlapis gambar (resep plate, subjek, kelompok baca, penyatuan). Rencana gerak halaman `none`: pembuka `interactive` di desktop (paralaks pointer per kedalaman), `regular` di ponsel; tanpa babak gulir dan tanpa kunci. Ini arah tanpa sekuens yang diwajibkan gate untuk model `sections` (ADR-0054).

**Komposisi desktop (1440 x 900).**

| Lapisan | Isi | Ukuran dan posisi | Gerak |
| --- | --- | --- | --- |
| 1 | `--aa-void`, `.aa-glow`, butiran | Layar penuh | Diam |
| 2 | Lembar kertas (G11) | Persegi 760 x 520 px diputar -5 derajat, pusat di 72 persen lebar dan 52 persen tinggi, melewati tepi kanan layar sekitar 6 persen; bayangan lembut di bawahnya | Ada di paint pertama |
| 3 | Lima tumpuk (G4 ceri, G7 hijau, G8 kuning, G9 cokelat, G10 matang) | Pusat menanjak dari (52 persen, 74 persen) ke (89 persen, 26 persen); lebar 170, 180, 190, 205, 225 px; ranting ceri keluar dari tepi atas lembar (subjek menembus bingkai) | Masuk satu per satu, lalu paralaks pointer |
| 4 | Garis rambut `--aa-gold-text` melalui pusat tumpuk, dengan tik kecil | Polyline SVG | Tergambar dari ujung ceri |
| 5 | Label mono di bawah tiap tumpuk | 12 px huruf kapital `--aa-gold-text`: "Ceri", "Biji hijau", "Menguning", "Kecokelatan", "Siap dikemas" | Memudar masuk bergiliran |
| 6 | Uap (G5) di atas tumpuk terakhir | Dua gumpal | Ambient |
| 7 | Kelompok baca | Kiri, 5 dari 12 kolom | Tetap |

**Komposisi ponsel (360 x 740).**

| Bagian | Inti | Penempatan | Alasan |
| --- | --- | --- | --- |
| Tangga lima tumpuk | Ya | Muat di pita antara h1 dan teks bawah, diagonal dari kiri bawah ke kanan atas selebar layar; lebar 76 sampai 108 px | Urutan tetap terbaca, subjek utuh |
| Lembar kertas | Tidak | Jadi latar, melewati kedua tepi | Panggung |
| Lima label | Tidak | Ringkas atau gabung: label pertama dan terakhir tetap di tumpuknya, tiga di tengah menjadi satu baris keterangan di bawah pita: "Dari ceri dan biji hijau sampai siap dikemas" | 12 px di samping tumpuk 80 px saling menimpa |
| Garis rambut | Ya | Muat, dihitung ulang mengikuti pusat tumpuk ponsel | Relasinya membawa urutan |
| Uap | Tidak | Muat, satu gumpal | Atmosfer |
| h1, lede, aksi | Ya | Susun di atas dan di bawah pita | Sama dengan yang disetujui |

**Babak dan durasi.** Nol babak gulir. Masuk sekali saat dimuat, berurutan seperti sangrai yang maju: lembar di paint pertama; tumpuk mulai 250 ms, tiap tumpuk 520 ms (`clip-path: inset(100% 0 0 0)` ke `inset(0)` dan naik 14 px, `--ease-out-soft`), jeda 120 ms; garis mulai 600 ms, 700 ms; label mulai 900 ms, 300 ms, jeda 60 ms; uap mulai 1.300 ms. Selesai sekitar 2,1 s. Paralaks pointer desktop: faktor kedalaman 0,3, 0,45, 0,6, 0,8, 1,0 dikali 10 px, redaman 0,08 per bingkai. Alasan: tanpa kunci gulir sama sekali adalah versi paling singkat; urutan masuk sendiri sudah membawa cerita sangrai.

**Mode statis.** Bingkai akhir apa adanya (semua tumpuk, garis, label, satu gumpal uap diam).

**Aset dan maknanya.**

| Benda | Bentuk | Bahan | Jumlah | Mewakili |
| --- | --- | --- | --- | --- |
| Ranting ceri | Ranting dengan daun dan ceri merah | Foto | Satu | Kebun, awal semua kopi |
| Tumpuk biji | Tumpukan kecil, sudut tiga perempat atas | Foto, satu tingkat sangrai per tumpuk | Empat | Satu batch yang sama di empat saat berbeda di drum |
| Lembar kertas | Kertas katun | Foto tekstur | Satu | Lembar sampel roaster: ketelitian |
| Garis dan label | Garis rambut dan mono | Kode | Satu garis, lima label | Jalan satu batch |
| Uap | Gumpal tipis | Putih hangat | Dua | Baru keluar dari drum |

**Copy baru (kunci `home`).** `hero.ladder.cherry` "Ceri" / "Cherry", `hero.ladder.green` "Biji hijau" / "Green bean", `hero.ladder.yellow` "Menguning" / "Yellowing", `hero.ladder.brown` "Kecokelatan" / "Browning", `hero.ladder.done` "Siap dikemas" / "Ready to pack", `hero.ladder.summary` (ponsel) "Dari ceri dan biji hijau sampai siap dikemas" / "From cherry and green bean to ready to pack".

**Performa.** Tanpa three.js di beranda sama sekali. Gambar: lima potongan WebP sekitar 60 sampai 90 KB, lembar sekitar 150 KB, uap sekitar 40 KB; total sekitar 600 KB, `fetchPriority="low"`, teks adalah LCP.

**Risiko dan mitigasi.**
1. Terasa kurang "keren" dibanding film: masuk berurutan, paralaks, dan uap memberi hidup; S-53 terpenuhi (satu gerak bercerita).
2. Tumpuk hasil generator tidak seragam: satu templat prompt dan satu seed untuk keempatnya, lalu `grade --tint` ke arah plester.
3. Sudut pandang tumpuk (dari atas) berbeda dengan judul (frontal): dipilih sudut tiga perempat atas, dan lembar diputar supaya terbaca sebagai meja.

**Entri selera yang diikuti.** S-19, S-23 (gambar diolah ke kedalaman), S-26 (diagonal), S-28, S-29, S-35, S-46 (modern tanpa film), S-53, L-12.

### 5.3 Perbandingan pembuka

| Kriteria | P1 Biji jadi jangkar | P2 Tangga sangrai |
| --- | --- | --- |
| Menjawab owner (tidak menjual mesin) | Ya, mesin tidak tampil | Ya, mesin tidak tampil |
| "Versi singkat yang keren" | Kuat: transformasi hidup 3 s, satu babak gulir | Sedang: tenang dan rapi, tanpa babak gulir |
| Asal, sangrai, cangkir, industri | Asal (sembilan gugus), sangrai (warna), kemasan (tuang ke produk), uap | Ceri (kebun), sangrai (tangga), siap dikemas, uap |
| Ponsel | Lambang utuh di pita, satu keterangan sudut | Tangga di pita, label diringkas |
| Biaya bangun | Tinggi: shader partikel, data titik, pemutar satu babak | Rendah: gambar dan CSS |
| Performa | three.js sesudah paint, tanpa GLB | Tanpa WebGL |
| Rekomendasi | **Ya**: paling dekat dengan "keren" dan cerita industri, dan menyambung ke seksi Produk | Cadangan tenang bila Ferdi ingin tanpa film |

## 6. Hub "Dari satu roastery, empat jalan ke cangkir"

### 6.0 Sama di kedua arah

- Isi, kunci, dan tautan tetap (`industry.*`, `hoursSentence`, `wholesaleHref`, `pathFor`): pusat Roastery Sako; Outlet HQ Sako (jam, tanpa tautan), Jangkar Keliling (tautan menu keliling, logo), Grosir dan reseller (WhatsApp berpesan, jatuh ke telepon), Shopee dan Tokopedia (tautan cara membeli). Kosong yang aman (K10) tetap.
- `data-form="graph"` (relasi satu pusat ke empat jalan), `data-motion-mode="regular"`.
- Tidak ada kotak berbingkai. Setiap simpul punya anatomi sesuai isinya: Outlet membawa kalimat jam; Keliling memakai logonya sebagai penanda; Grosir membawa tautan WhatsApp; Marketplace memakai dua glif marketplace yang sudah ada (`components/ui/marketplace-icons.tsx`, `public/marketplace/tokopedia.webp`).
- Teks simpul tidak pernah bergerak saat dibaca; yang bergerak hanya garis, cincin, dan titik.

### 6.1 H1 "Riak dari Sako"

**Gagasan.** Seperti tetes kopi yang jatuh ke cangkir: semuanya mulai dari satu titik di Sako dan menyebar dalam cincin. Makin dekat cincinnya, makin dekat ke roastery: outlet di tempat, keliling di kota, grosir untuk usaha, marketplace daring.

**Tanah.** Pita gelap hangat: `#1F1A18` dengan cahaya radial `#2B221D` di pusat cincin, butiran. Satu-satunya seksi gelap di beranda, sebagai jeda ritme. Tinta `#FBF7F2` (16,15:1), sekunder `#D9C9C2` (10,73:1), tautan `#E8C244` (10,03:1), garis `#B08A16` (5,33:1, UI lolos).

**Komposisi desktop.** Judul dua bobot kiri atas (copy yang ada). Pusat cincin di 62 persen lebar dan 56 persen tinggi seksi. Empat cincin `#B08A16`, jari-jari 11, 22, 33, 44 persen lebar seksi; opasitas 0,7, 0,6, 0,45, 0,35; cincin terluar terpotong tepi kanan dan bawah seksi dengan sengaja. Pusat: titik emas 14 px berpendar dan "Roastery Sako" dengan kalimatnya. Simpul di cincinnya pada sudut berbeda (layar, searah jarum jam dari kanan): Outlet di cincin 1 sudut 210, Keliling di cincin 2 sudut 300, Grosir di cincin 3 sudut 150, Marketplace di cincin 4 sudut 340. Penanda simpul titik 8 px di cincin (Keliling: logonya 40 px); blok teks di sisi luar penanda, lebar paling banyak 280 px. Label cincin mono 12 px huruf kapital `#E8C244` di puncak tiap cincin (SVG `textPath`): "Di roastery", "Di kota", "Untuk usaha", "Daring".

**Ponsel (360).**

| Bagian | Penempatan | Alasan |
| --- | --- | --- |
| Cincin | Muat, dihitung ulang menjadi busur seperempat lingkaran berpusat di kiri atas area simpul, jari-jari 25, 50, 75, 100 persen lebar area | Relasi jarak tetap terbaca |
| Pusat | Susun di kiri atas, di bawah judul | Sumber dibaca pertama |
| Empat simpul | Susun berurutan cincin 1 sampai 4, tiap blok tepat di bawah titik busurnya memotong margin kiri | Urutan baca sama dengan urutan jangkauan |
| Label cincin | Ringkas: menjadi kicker mono di atas judul simpul | `textPath` 12 px terlalu kecil di busur kecil |
| Riak | Sama, lebih kecil | Gerak cerita tetap |

**Gerak.** Saat masuk (puncak seksi di 78 persen tinggi layar): titik pusat jatuh masuk (skala 0,6 ke 1 dan opasitas, 500 ms); cincin melebar dari skala 0,2 ke 1 satu per satu (700 ms, jeda 140 ms, `--ease-out-soft`, `transform-origin` di pusat); tiap simpul naik dan memudar saat cincinnya tiba. Ambient (gerak cerita): setiap 9 s satu riak emas tipis (opasitas 0,35 ke 0) melebar dari pusat melewati cincin 4 dalam 4,5 s. Reduced motion: semua tampil, tanpa riak.

**Aset.** Tanpa gambar generator; cincin dan riak dari kode. Copy baru: `industry.rings.near` "Di roastery" / "At the roastery", `industry.rings.city` "Di kota" / "In the city", `industry.rings.business` "Untuk usaha" / "For businesses", `industry.rings.online` "Daring" / "Online".

**Makna.** Cincin: jangkauan dari roastery, empat karena empat jalan. Riak: kopi yang terus menyebar dari Sako. Tanah gelap: permukaan kopi.

**Risiko.** Nada gelap baru untuk arah A (dibawa ke gate sebagai perubahan ritme); tabrakan teks dan cincin di 1024 sampai 1280 px (di bawah 1100 px pakai tata letak ponsel yang dilebarkan); klaim "Daring" untuk marketplace aman karena tidak menyebut cakupan pengiriman.

### 6.2 H2 "Peta jalur" (rekomendasi)

**Gagasan.** Judulnya dibaca harfiah: "empat jalan ke cangkir". Roastery Sako adalah stasiun pusat, empat jalur keluar darinya dengan belokan 45 derajat seperti peta transit, dan tiap jalur berakhir di tempat kopi bisa didapat. Panjang jalur menyandi jangkauan: outlet paling pendek, marketplace keluar dari peta.

**Tanah.** Plester terang (`--aa-plaster`) dengan tekstur kertas G11 opasitas 0,35 dan butiran. Garis `--aa-gold-text` 3 px, ujung bundar (4,84:1 di plester). Satu hue.

**Komposisi desktop (viewBox 0 0 1200 560, sketsa).**

```
  Dari satu roastery,                         ┌ Jangkar Keliling
  empat jalan ke cangkir.          ╭─────────╯  (logo) menu inti...
                                   │             Lihat menu keliling
   [still mesin kecil, opsional]   │
   Roastery Sako  ●════════════════╪══════════════════════╮ ─ ─ ─ ─ ▸ (keluar peta)
   Tempat semua kopi               │                      │  Shopee dan Tokopedia
   kami disangrai.                 ╰──╮                   ╰──╮
                                      ● Outlet HQ Sako       ● Grosir dan reseller
                                        Buka ...               Tanya lewat WhatsApp
```

- Stasiun pusat S di sekitar (300, 280): cincin `--aa-gold-text` 18 px dengan isi plester, label "Roastery Sako" dan kalimatnya di kiri S. Opsional: still mesin realistis 160 px di atas label (dari `roaster-final.png`), satu-satunya kemunculan mesin di beranda, tampil hanya bila Ferdi memilihnya di gate (rekomendasi: tanpa mesin).
- Jalur Outlet: S turun lalu belok 45 derajat ke kanan bawah, panjang sekitar 200 unit. Jalur Keliling: naik 45 derajat, mendatar, naik lagi ke terminal kanan atas, sekitar 380 unit. Jalur Grosir dan Marketplace keluar bersama ke kanan sebagai dua garis sejajar berjarak 14 unit (koridor bersama), Grosir turun 45 derajat ke terminal kanan bawah (sekitar 680 unit), Marketplace terus ke tepi kanan lalu putus-putus memudar keluar peta (daring).
- Terminal: lingkaran putih 16 px bergaris 3 px; Keliling memakai logonya 40 px. Blok teks di samping terminal, tanpa kotak; jarak bebas paling sedikit 24 px dari garis mana pun.
- Koordinat di atas adalah titik awal; eksekutor menyetelnya sampai tidak ada teks yang menimpa garis di 1280, 1440, dan 1920.

**Ponsel (360).**

| Bagian | Penempatan | Alasan |
| --- | --- | --- |
| Stasiun pusat | Susun di atas, kiri; still mesin opsional 72 px | Sumber dibaca pertama |
| Jalur | Muat, dihitung ulang: satu batang tegak di selokan kiri (x 28 px) dari stasiun ke bawah, empat cabang keluar ke kanan dengan belokan 45 derajat pada kedalaman berbeda; cabang marketplace keluar dari tepi kanan dan memudar | Relasi dan panjang tetap |
| Empat terminal dan teks | Susun di kanan batang, lebar sekitar 260 px | Teks satu kalimat terbaca penuh |

**Gerak.** Saat masuk: jalur tergambar dari stasiun keluar, 900 ms, jeda 120 ms. Hub F-01 pernah tampil putus-putus di Chrome saat digambar dengan `stroke-dashoffset` di SVG `preserveAspectRatio="none"`, jadi: SVG berskala seragam (`xMidYMid meet`, tanpa `pathLength`), panjang tiap jalur dari `getTotalLength()` dalam satuan viewBox, `stroke-dasharray: L L` dan `stroke-dashoffset` dari L ke 0. Periksa sekali di Chrome; bila tetap putus-putus, ungkap tiap segmen lurus berurutan dengan `clip-path: inset()` pada pembungkus segmennya (setiap segmen monoton di satu sumbu). Terminal muncul (skala 0 ke 1, 300 ms) saat jalurnya tiba; teks naik dan memudar. Ambient (gerak cerita): satu titik emas 6 px ("biji") berjalan di tiap jalur dari stasiun ke terminal setiap sekitar 7 s, jeda antarjalur 1,7 s, lewat CSS `offset-path` dengan data path yang sama; pada Marketplace titik keluar peta lalu memudar. Reduced motion: semua tampil, tanpa titik berjalan.

**Aset.** Tekstur kertas G11; still mesin opsional dari render Cycles yang ada (bukan AI). Tanpa copy baru.

**Makna.** Garis: jalan kopi dari roastery; empat karena empat jalan; panjang: jangkauan. Titik berjalan: kopi yang keluar dari roastery. Stasiun pusat: semua jalan berangkat dari satu tempat.

**Risiko.** Bisa terasa seperti aplikasi transportasi bila garisnya tebal: tebal 3 px, warna emas tua, sudut membulat; geometri di 1024 sampai 1280 px (di bawah 1100 px pakai tata letak ponsel yang dilebarkan).

### 6.3 Perbandingan hub

| Kriteria | H1 Riak | H2 Peta jalur |
| --- | --- | --- |
| Kaku dan kotak-kotak | Hilang: lingkaran organik, tanpa kotak | Hilang: jalur asimetris, tanpa kotak |
| Monoton | Pita gelap memecah ritme halaman | Tetap terang; gerak titik membuatnya hidup |
| Membaca judul | "Dari satu roastery" (pusat) | "Empat jalan ke cangkir" (harfiah) |
| Ponsel | Busur seperempat, urutan jangkauan | Batang dan cabang, urutan jangkauan |
| Copy baru | Empat label cincin | Tidak ada |
| Rekomendasi | Pilihan berani bila Ferdi ingin jeda gelap | **Ya**: paling setia pada judul, tetap dalam identitas terang, tanpa medan baru |

## 7. Login

### 7.0 Sama di kedua arah

- Fungsi form tidak berubah (pesan galat tunggal, `next` yang divalidasi, Suspense, muat dokumen penuh). Mesin keluar dari panel seni.
- Polish form: kicker mono "Panel Jangkar" 12 px huruf kapital `--aa-gold-text` di atas h1 dengan aturan emas 48 x 1 px di atasnya; kartu di atas kertas (G11, opasitas 0,35 di atas `--a-bg`) dengan butiran; tombol utama emas berteks maroon (token yang ada); jarak antarmedan 16 px; catatan lupa sandi dan tautan kembali tetap.
- Tata letak: split 11fr dan 9fr; ponsel pita seni di atas dan lembar form naik menumpanginya (pola tahap 6).
- Rantai di kaki panel seni (Kebun, Roastery Sako, Bar outlet, Jangkar Keliling) tetap.

### 7.1 L1 "Meja sampel" (rekomendasi)

**Gagasan.** Meja kerja orang yang menjalankan Jangkar: ranting kopi dari kebun, setumpuk biji hijau, setumpuk biji sangrai yang masih beruap, dan jejak biji di antaranya yang warnanya berubah dari hijau ke cokelat tua.

**Panel seni desktop (sekitar 792 x 900).**

| Lapisan | Isi | Posisi | Gerak |
| --- | --- | --- | --- |
| 1 | Kertas (G11) penuh, bayang daun (G6) `multiply` 0,22 | Penuh | Bayang hanyut 12 px dalam 14 s, ambient |
| 2 | Ranting ceri dan daun (G4) | Kanan atas, lebar 46 persen, diputar 18 derajat, keluar dari tepi atas dan kanan | Masuk dari sudut 900 ms (seperti sekarang) |
| 3 | Tumpuk hijau (G7) | (22 persen, 72 persen), lebar 26 persen | Naik masuk 600 ms |
| 4 | Tumpuk matang (G10) | (66 persen, 66 persen), lebar 30 persen | Naik masuk 600 ms, jeda 120 ms |
| 5 | Jejak tujuh biji (sprite atlas: 2 hijau, 2 sedang, 3 gelap) | Busur dari tumpuk hijau ke tumpuk matang, 34 sampai 40 px, rotasi beragam | Muncul berurutan hijau ke gelap, jeda 60 ms |
| 6 | Uap (G5) | Di atas tumpuk matang, dua gumpal | Ambient |
| 7 | Logo dan rantai | Kiri atas dan kaki (yang ada) | Tetap |

Paralaks pointer desktop per kedalaman (paling banyak 8 px).

**Ponsel.** Pita 38dvh: ranting kanan atas (Muat, 52 persen), tumpuk matang dan uap di tengah kanan (Muat), tumpuk hijau kiri (Muat, lebih kecil), jejak menjadi empat biji (Ringkas), rantai disembunyikan (keputusan tahap 6), lembar form naik.

**Aset.** G4, G5, G6, G7, G10, G11, atlas biji (semua dipakai bersama arah lain). Tanpa WebGL.

**Makna.** Ranting: kebun. Dua tumpuk: sebelum dan sesudah sangrai. Jejak: sangrai di antaranya. Uap: baru selesai. Kertas: meja kerja.

### 7.2 L2 "Jangkar dari biji, malam di roastery"

**Gagasan.** Panel gelap yang tenang: lambang Jangkar tersusun dari biji sangrai yang bernapas pelan, uap naik dari mahkotanya. Tanda tangan merek yang sama dengan P1.

**Panel seni.** Tanah `#1F1A18` dengan cahaya radial `#2B221D` di 40 dan 45 persen; `BeanStage` mode `login`: 2.600 biji gelap saja (tanpa perubahan warna), masuk dari bawah seperti panas naik dalam 1,6 s, lalu bernapas; pointer mendorong biji di radius 60 px (desktop); uap CSS; rantai di kaki berwarna `#FBF7F2` dengan titik `#B08A16`. Ponsel: pita gelap 34dvh, 1.000 biji. Statis: gambar diam `l2-poster.webp`.

**Biaya.** three.js dimuat dinamis hanya di `/login`; bergantung pada modul partikel P1 (§10.3). Bila Ferdi memilih P2, L2 tetap bisa dibangun dengan modul yang sama, tetapi biayanya tidak terbagi.

### 7.3 Perbandingan login

| Kriteria | L1 Meja sampel | L2 Jangkar dari biji |
| --- | --- | --- |
| "Pemanis lain" | Langsung: ranting, biji, uap, bayang daun | Bentuk merek yang hidup |
| Rasa | Terang, hangat, natural | Gelap, tenang, berkelas |
| Biaya | Rendah, tanpa WebGL | Sedang, three.js di login |
| Rekomendasi | **Ya**: jawaban paling langsung untuk owner, tetap terang | Bila Ferdi memilih P1 dan ingin tanda tangan yang sama |

## 8. Elemen pendukung lintas seksi (keputusan S)

Owner butir 4 menyentuh seksi yang sudah disetujui, jadi ini dibawa ke Ferdi sebagai keputusan sendiri. Semua tambahan bersifat aditif: tidak ada seksi yang ditata ulang.

**S1 "Satu keluarga: biji, daun, uap" (rekomendasi).** Benda hanya dari satu cerita (tanaman kopi dan bijinya); atmosfer (uap, bayang daun, kertas) tidak dihitung sebagai benda.

| Seksi | Tambahan | Posisi | Gerak | Makna |
| --- | --- | --- | --- | --- |
| Produk (bento) | Sebaran tujuh biji hijau (`s1-hijau.webp`, 160 px desktop, 96 px ponsel) | Sudut kanan atas sel daftar asal, menembus tepi sel 12 px | Masuk bersama sel | Sepuluh kopi itu datang sebagai biji hijau |
| Menu (grinder) | Tumpuk biji matang kecil (G10, 180 px desktop, 120 px ponsel) | Di kaki grinder, kiri depan, sebagian di belakang tag | Masuk bersama grinder | Biji yang digiling grinder |
| Tentang (rantai) | Spesimen kecil di atas tiap titik: Kebun ceri (potongan G4, 56 px), Roastery Sako satu biji gelap (atlas, 40 px), Outlet HQ uap (potongan G5, 48 px), Jangkar Keliling tanda Keliling (32 px); logo Keliling 64 px di bawah rantai dicabut supaya tidak ganda | Di atas titik, sejajar garis | Muncul saat garis lewat titiknya | Tiap titik rantai punya bendanya |
| Kontak (pita) | Bayang daun (G6) di tanah pita, `multiply` 0,2 | Penuh | Hanyut 16 s, ambient | Cahaya siang di outlet yang bisa dikunjungi |

**S2 "Hanya di tiga butir".** Tambahan hanya di pembuka, hub, dan login; seksi produk, menu, Tentang, dan Kontak tetap persis seperti yang disetujui.

## 9. Rencana aset

### 9.1 Aturan

- Lokal saja (`generate-image.mjs` tanpa `--cloud`). Cloud tidak dipakai tanpa persetujuan Ferdi.
- Q-028: tiap gambar diperiksa: tidak ada tempat, kemasan, armada, orang, teks, atau logo. Gambar yang melanggar dibuang, tidak disunting.
- Mentah (PNG dan `.json` asal-usul) di `tools/assets-raw/revisi/`, tambahkan `tools/assets-raw/` ke `.gitignore`. Berkas web di `apps/web/public/revisi/` (dikomit). Sesudah pilihan, berkas pemenang dipindah ke jalur akhir (§12).
- HD dulu: tiap gambar dibuat atau diperbesar sampai paling sedikit dua kali ukuran tampilnya, lalu WebP dengan kualitas yang tidak terlihat turun di 100 persen.
- Gagal dua kali untuk satu aset (galat atau hasil ditolak inspeksi): seed berikutnya sekali lagi dengan prompt sama; masih gagal, catat dan laporkan di gate. Jangan mengganti dengan placeholder.

### 9.2 Pekerjaan generator

Akhiran gaya bersama untuk G1 sampai G3 (tempel di akhir prompt): `, macro product photography, soft natural daylight from the upper left, plain warm off-white background, soft contact shadow, sharp focus, high detail, photorealistic, no text, no logo, no people`

| ID | Berkas mentah (`tools/assets-raw/revisi/`) | Ukuran | Seed | Prompt | Dipakai |
| --- | --- | --- | --- | --- | --- |
| G1a sampai d | `biji-hijau-1.png` sampai `-4.png` | 1024 x 1024 | 1101, 1102, 1103, 1104 | `a single green unroasted coffee bean, pale grey-green colour, matte dry surface, the centre crease visible` + akhiran | Atlas (P1, L1, L2, S1) |
| G2a sampai d | `biji-sedang-1.png` sampai `-4.png` | 1024 x 1024 | 1101 sampai 1104 | `a single medium roasted coffee bean, cinnamon brown colour, dry matte surface, the centre crease visible` + akhiran | Atlas |
| G3a sampai d | `biji-gelap-1.png` sampai `-4.png` | 1024 x 1024 | 1101 sampai 1104 | `a single dark roasted coffee bean, deep chocolate brown with a faint oily sheen, the centre crease visible` + akhiran | Atlas, S1 Tentang |
| G4 | `ceri-daun.png` | 1536 x 1024 | 1201 (cadangan 1202) | `a small branch of a coffee plant with five glossy dark green leaves and a cluster of ripe red coffee cherries, isolated on a plain warm off-white background, botanical studio photography, soft natural daylight from the upper left, soft shadow, sharp focus, high detail, photorealistic, no text, no people` | P2, L1, S1 Tentang |
| G5a | `uap-tegak.png` | 1024 x 1536 | 1301 | `thin wisps of white steam rising and curling, soft and delicate, isolated on a pure black background, studio photography, high detail, no objects, no text` | P1, P2, L1, L2, S1 |
| G5b | `uap-lebar.png` | 1536 x 1024 | 1302 | sama dengan G5a | Cadangan bentuk lebar |
| G6a | `bayang-daun.png` | 1920 x 1088 | 1401 | `soft dappled shadows of coffee leaves cast by afternoon sunlight on a smooth warm off-white plaster wall, minimal, calm, abstract light and shadow, no plants visible, no objects, no text` | P1, L1, S1 Kontak |
| G6b | `bayang-daun-ponsel.png` | 1088 x 1920 | 1402 | sama dengan G6a | Ponsel |
| G7 | `tumpuk-hijau.png` | 1024 x 1024 | 1501 | `a small heap of green unroasted coffee beans seen from a high three-quarter angle, on a plain warm off-white paper surface, soft natural daylight from the upper left, soft contact shadow, sharp focus, high detail, photorealistic, no text, no logo, no people` | P2, L1 |
| G8 | `tumpuk-kuning.png` | 1024 x 1024 | 1501 | sama, ganti `green unroasted` dengan `yellowish tan, lightly roasted` | P2 |
| G9 | `tumpuk-cokelat.png` | 1024 x 1024 | 1501 | sama, ganti dengan `medium roasted cinnamon brown` | P2 |
| G10 | `tumpuk-matang.png` | 1024 x 1024 | 1501 | sama, ganti dengan `dark roasted deep brown, slightly oily` | P2, L1, S1 Menu |
| G11 | `kertas.png` | 1536 x 1536 | 1601 | `flat texture of warm off-white handmade cotton paper with subtle fibers, even soft light, top view, high detail, no text` | P2, H2, login |

Jumlah: 22 gambar. Perkiraan waktu di RTX 4050: sekitar 20 menit (1024 x 1024 sekitar 45 s, 1536 x 864 62 s, 1920 x 1088 114 s, terukur 2026-11-10). Jalankan satu per satu di latar, berurutan (satu GPU), dan periksa berkasnya ada sesudah tiap perintah.

### 9.3 Pascaproses

Tulis `tools/web/revisi_assets.py` (Python, Pillow dan numpy) dengan subperintah di bawah. Lalu jalankan:

| Langkah | Perintah | Keluaran |
| --- | --- | --- |
| Potong biji | `image-tools.mjs cutout <G1..G3> --out tools/assets-raw/revisi/cut/<nama>.png --trim 6` (12 kali) | 12 potongan |
| Atlas | `python tools/web/revisi_assets.py atlas --in tools/assets-raw/revisi/cut --out apps/web/public/revisi/biji-atlas.webp` | WebP 512 x 384, sel 128 px, kolom pose 1 sampai 4, baris hijau, sedang, gelap; sisi terpanjang biji 120 px, di tengah sel; kualitas 90 dengan alfa; plus `biji-atlas.json` (`cols`, `rows`, `cell`, `rowNames`) |
| Titik lambang | `python tools/web/revisi_assets.py anchor --in jangkar-coffee-reference/logo.png --count 6000 --seed 999 --out apps/web/public/revisi/jangkar-titik.bin` | Float32 little-endian x, y, z per titik (6.000 x 3), plus `.json` (`count`, `aspect`, `seed`, `source`). Cara: alfa di atas 128 jadi topeng, lebarkan 1 px, sampel berjitter per sel (ukuran sel `sqrt(luas/count)`, kecilkan 3 persen sampai cukup), acak dengan seed, ambil `count`; normalkan ke tinggi kotak: `x = (px - cx) / H`, `y = -(py - cy) / H`; `z = (acak - 0,5) x 0,05`, ditambah `(acak - 0,5) x 0,05` bila titik masih di dalam topeng yang dikikis 3 px |
| Uap | `python tools/web/revisi_assets.py steam --in <G5> --out apps/web/public/revisi/uap-tegak.webp --height 768` | RGBA: warna putih hangat (250, 246, 240), alfa = luminansi dengan gamma 1,2, di bawah 12 jadi 0; kualitas 85 |
| Ranting | `image-tools.mjs cutout <G4> --out tools/assets-raw/revisi/cut/ceri-daun.png --trim 24`, lalu `revisi_assets.py webp --in ... --out apps/web/public/revisi/ceri-daun.webp --width 1200 --quality 88` | Potongan alfa |
| Tumpuk | `cutout --trim 16` lalu `webp --width 640 --quality 88` untuk G7 sampai G10 | `tumpuk-*.webp`, masing-masing di bawah 90 KB |
| Bayang daun | `webp --width 1920 --quality 82` (G6a) dan `--width 1088` (G6b) | `bayang-daun.webp`, `bayang-daun-ponsel.webp`, masing-masing di bawah 150 KB |
| Kertas | `webp --width 1536 --quality 80` | `kertas.webp` di bawah 220 KB |
| Sebaran S1 | `python tools/web/revisi_assets.py scatter --atlas apps/web/public/revisi/biji-atlas.webp --row 0 --count 7 --seed 7 --out apps/web/public/revisi/s1-hijau.webp --size 360x240` | Tujuh biji hijau berotasi acak, saling menumpuk sedikit |
| Mesin H2 (opsional) | `revisi_assets.py webp --in docs/design/assets/roaster-final.png --out apps/web/public/revisi/roaster-final.webp --width 800 --quality 88` (pertahankan alfa) | Still realistis yang ada, bukan AI |
| Lembar kontak | `python tools/web/revisi_assets.py sheet --in tools/assets-raw/revisi --out .screenshots/revisi-aset.png --row 200` (juga dipakai §10.4 dengan `--in .screenshots/revisi-slice`) | Satu PNG: semua gambar dalam baris setinggi 200 px dengan nama berkas di bawahnya |

Bila tumpuk tampak tidak seragam di atas plester, satukan dengan `image-tools.mjs grade <potongan> --out <sama>.webp --tint "#E4DBCE" --tint-strength 0.15`.

### 9.4 Inspeksi dan manifest

- Satu lembar kontak dari ke-22 gambar mentah (Pillow, tinggi baris 200 px), dibaca sekali. Tolak: lebih dari satu biji di gambar biji tunggal, warna salah tingkat, artefak teks, bentuk aneh, latar yang tidak bisa dipotong.
- Periksa satu potongan per jenis pada 100 persen (tepi, halo gelap).
- Tambah bagian "Revisi beranda 2026-12 (slice)" di `docs/design/asset-manifest.md`: satu baris per berkas web dengan berkas mentah, prompt lengkap, model (`Z-Image-Turbo Q4_K (stable-diffusion.cpp)`), lisensi (`Apache-2.0 (models), MIT (stable-diffusion.cpp)`), seed, ukuran, alat pascaproses dan lisensinya (BiRefNet lite, Real-ESRGAN BSD-3-Clause bila dipakai), dan pemakainya. Salin dari `<png>.json`.

### 9.5 Aset non-AI yang dipakai

Logo Jangkar (`jangkar-coffee-reference/logo.png` untuk sampling, `public/brand/jangkar-mark.webp`), tanda dan logo Jangkar Keliling (`public/brand/`), glif marketplace (`components/ui/marketplace-icons.tsx`, `public/marketplace/tokopedia.webp`), render mesin Cycles (`docs/design/assets/roaster-final.png`, H2 opsional), still grinder (`public/arah/grinder-kanan.webp`, seksi menu, tidak berubah).

## 10. Rencana slice (E1)

### 10.1 Struktur berkas

```
apps/web/app/(arah)/arah/revisi/
  layout.tsx            font seperti layout situs (Geist --font-sans, Geist Mono --font-mono, Archivo --font-display wdth),
                        impor "../../../globals.css" dan "@/modules/navigation/site-shell.css",
                        bungkus anak dengan <div className={cn(...variabel font, "aa")} data-slice>
  page.tsx              indeks: enam tautan, satu kalimat per arah, tanda "rekomendasi"
  pembuka-1/page.tsx    P1 + seksi produk asli di bawahnya
  pembuka-2/page.tsx    P2 + seksi produk asli di bawahnya
  hub-1/page.tsx        MenuPreview asli, H1, AboutPreview asli
  hub-2/page.tsx        MenuPreview asli, H2, AboutPreview asli
  login-1/page.tsx      L1 utuh (form visual saja)
  login-2/page.tsx      L2 utuh (form visual saja)
apps/web/modules/arah/revisi/
  beans/                BeanStage.tsx, shaders.ts, data.ts, timeline.ts, timeline.test.ts   (P1, L2)
  pembuka-1/            OpeningP1.tsx, opening-p1.css
  pembuka-2/            OpeningP2.tsx, opening-p2.css
  hub-1/                HubRipple.tsx, hub-ripple.css
  hub-2/                HubTransit.tsx, hub-transit.css
  login-1/              LoginSample.tsx
  login-2/              LoginBeans.tsx
  shared/               useAmbient.ts (IntersectionObserver rootMargin "33% 0px", visibilitychange,
                        reduced motion; set data-playing), SliceNote.tsx (label kecil "Slice arah, bukan produksi")
apps/web/public/revisi/  aset web (§9)
tools/web/revisi_assets.py
tools/web/capture-revisi-poster.mjs   salinan capture-poster.mjs untuk p1-poster dan l2-poster
tools/web/capture-revisi-sheet.mjs    tangkapan enam slice di dua lebar untuk satu lembar kontak (§10.4)
```

Data halaman slice diambil seperti `app/(site)/[locale]/page.tsx`: `getSiteDictionary("id")`, `getEcommerceProducts("id")`, `getOutletMenu("id")`, `getHeadquarters("id")`, `getSiteSettings("id")`, lalu `pickProducts`, `pickDrinks`, `countMenuItems`. Semua slice berbahasa Indonesia. Metadata `robots: { index: false }` sudah dari layout akar `(arah)`.

Header: slice pembuka memakai `SiteHeader` asli supaya komposisi pembuka benar. Mode dev (port 3300) tidak mem-prefetch, jadi `check-layout` aman. Slice login tidak memakai header situs.

Login slice: baca `app/(admin)/layout.tsx` dan tiru pembungkusnya (atribut `data-admin`, impor `@/app/admin.css`, font panel) di dalam halaman slice. Form hanya visual: medan dan tombol yang sama, `onSubmit` mencegah kirim dan tidak memanggil API.

### 10.2 Yang dibangun per slice

| Slice | Isi | Selesai bila |
| --- | --- | --- |
| `pembuka-1` | `OpeningP1` (hero 100lvh, tanah dan kanvas `position: fixed` di bawah seksi berikutnya, kelompok baca `HeroCopy` asli, keterangan sudut, uap, bayang daun) lalu `ProductsPreview` asli dengan tanah plester opak dan `z-index` di atas kanvas. Pemutar satu babak disalin dari `HomeJourney.tsx` (fungsi `go`, `releases`, `ready`, `onWheel`, `onTouchStart`, `onTouchMove`, `onTouchEnd`, `onKey`, `align`, deteksi `staticMode`) dengan `LAST = 1`, `PLAY_MS = { desktop: 1300, phone: 1100 }`, tanda `k` 0 di pembuka dan 1 di puncak seksi produk. Lapisan tetap disembunyikan (`visibility: hidden`) dan render berhenti saat pembuka keluar layar | Lambang terbentuk dan tersangrai dalam 3 s di 1440 dan 390; satu roda memutar tuang 1,3 s lalu gulir lepas di seksi produk; gulir naik membentuk lambang lagi; `?static=1` (atau reduced motion) menampilkan `p1-poster`, tanpa kunci; tanpa galat konsol; `scrollWidth` 390 |
| `pembuka-2` | `OpeningP2` sesuai §5.2 lalu `ProductsPreview` asli | Masuk selesai sekitar 2,1 s; bingkai akhir sama dengan mode statis; uap berhenti di luar layar; tanpa kunci gulir; tanpa three.js di jaringan |
| `hub-1` | `MenuPreview`, `HubRipple`, `AboutPreview` | Tanpa kotak; cincin dan riak sesuai §6.1; tata letak ponsel busur; riak ditandai ambient dan diam saat reduced motion; teks tidak menimpa cincin di 1280, 1440, 390 |
| `hub-2` | `MenuPreview`, `HubTransit`, `AboutPreview` | Jalur tergambar tanpa putus-putus di Chrome; titik berjalan lewat `offset-path`; ponsel batang dan cabang; teks tidak menimpa garis di 1280, 1440, 390; bawaannya tanpa mesin, `?mesin=1` menampilkan still mesin untuk dibandingkan |
| `login-1` | `LoginSample` | Lapisan dan gerak sesuai §7.1; form visual tidak mengirim; ponsel pita dan lembar |
| `login-2` | `LoginBeans` memakai `BeanStage` mode `login` | Biji naik membentuk lambang 1,6 s, bernapas; statis menampilkan `l2-poster` |

### 10.3 Modul partikel biji (`modules/arah/revisi/beans/`)

**Teknologi.** `@react-three/fiber` dan `three` yang sudah terpasang (r187, satu salinan lewat `overrides`). Satu `<Canvas>` transparan (`gl={{ alpha: true, antialias: false }}`, `dpr={[1, phone ? 1.5 : 2]}`, `frameloop="demand"`); penggerak bingkai dari `useAmbient`: selama terlihat dan tab aktif memanggil `invalidate()` tiap `requestAnimationFrame`. Dimuat dengan `dynamic(() => import(...), { ssr: false })` sesudah paint pertama (`requestIdleCallback`, batas 1.200 ms), seperti `HomeJourney`.

**Data (`data.ts`).** Muat `jangkar-titik.bin` (Float32Array) dan `biji-atlas.webp` (`TextureLoader`, `colorSpace = SRGBColorSpace`, `flipY` sesuai atlas). PRNG `mulberry32(999)`. Per titik i dari 0 sampai N-1 (N menurut tier, ambil N pertama dari berkas):
- `aTarget` (vec3): dari berkas, dikali tinggi lambang dalam satuan dunia.
- `aSeed` (vec4): empat bilangan acak r0 sampai r3.
- `aCluster` (float): `c = i mod 9`.
- `aStart` (vec3): pusat gugus c ditambah sebaran acak berjari-jari 0,12 x tinggi lambang. Pusat gugus pada jarak 1,15 x tinggi lambang dari pusat lambang, sudut (derajat, berlawanan jarum jam dari kanan): desktop 120, 90, 60, 30, 0, -30, -60, -90, -120 (tidak ada yang datang dari arah teks); ponsel 0, 18, -18, 180, 162, -162, 36, 144, -36 dengan jarak 0,9 x tinggi lambang dan dijepit di dalam lebar layar (lintasan tetap di pita).
- Mode `login`: `aStart` di bawah lambang (y = -0,9 x tinggi, x acak selebar lambang), tanpa gugus.

**Uniform.** `uT` (detik sejak intro mulai), `uPour` (0 sampai 1 dari pemutar), `uTime` (detik, untuk bernapas), `uH` (tinggi lambang dunia), `uFall` (tinggi layar dunia), `uPointer` (vec2 dunia) dan `uPointerOn` (0 atau 1), `uSize` (piksel dasar x DPR), `uAtlas`, `uRoastMode` (0 = intro hijau ke gelap, 1 = selalu gelap).

**Vertex shader (logika).** `perp(d) = normalize(vec3(-d.y, d.x, 0))`; `bezier2(a, m, b, t) = (1-t)^2 a + 2(1-t)t m + t^2 b`; `easeOutCubic(t) = 1 - (1-t)^3`.
```
yn      = aTarget.y / uH + 0.5                       // 0 bawah, 1 atas
delay   = 0.15 + aCluster * 0.07 + aSeed.x * 0.25
p       = easeOutCubic(clamp((uT - delay) / 1.45, 0, 1))
mid     = mix(aStart, aTarget, 0.5) + perp(aTarget - aStart) * (aSeed.y - 0.5) * 0.35 * uH
pos     = bezier2(aStart, mid, aTarget, p)
roast   = uRoastMode > 0.5 ? 1.0
        : clamp((uT - (1.25 + yn * 0.85 + aSeed.z * 0.12)) / 0.7, 0, 1)
heat    = smoothstep(0.15, 0.45, roast) * (1 - smoothstep(0.45, 0.8, roast))   // pendar tepi gelombang
breath  = vec3(sin(uTime * 0.9 + aSeed.x * 6.283), cos(uTime * 0.8 + aSeed.y * 6.283), 0) * 0.004 * uH * p
push    = uPointerOn * (1 - smoothstep(0, 0.13 * uH, distance(pos.xy, uPointer))) * 0.06 * uH
pos.xy += normalize(pos.xy - uPointer + 1e-4) * push * p
qs      = (1 - yn) * 0.4 + aSeed.w * 0.1
q       = clamp((uPour - qs) / 0.5, 0, 1)
pos    += vec3((aSeed.y - 0.5) * 0.18 * uH * q, -q * q * 1.3 * uFall, 0)
pos    += breath * (1 - q)
angle   = aSeed.y * 6.283 + p * (aSeed.w - 0.5) * 3 + q * (aSeed.w - 0.5) * 4
size    = uSize * (0.8 + aSeed.z * 0.5) * perspektif(mvPosition.z)
vRoast = roast; vHeat = heat; vAngle = angle; vPose = floor(aSeed.x * 4); vShade = 0.85 + 0.15 * yn
```
Ukuran dasar: biji sekitar 12 px di desktop (lambang 558 px) dan sekitar 6,5 px di ponsel (lambang sekitar 300 px), di DPR 1.

**Fragment shader (logika).**
```
uv     = rotate(gl_PointCoord - 0.5, vAngle) + 0.5          // buang di luar 0..1
cell   = vec2(vPose, baris) dengan baris 0 hijau, 1 sedang, 2 gelap
a      = tekstur(cell hijau), b = tekstur(cell sedang), c = tekstur(cell gelap)
col    = mix(mix(a, b, smoothstep(0.0, 0.5, vRoast)), c, smoothstep(0.5, 1.0, vRoast))
if (col.a < 0.35) discard
rgb    = col.rgb * vShade + vec3(0.9, 0.55, 0.15) * vHeat * 0.25
```
Material: `ShaderMaterial` dengan `transparent: false`, `depthWrite: true`, `depthTest: true` (alphaTest lewat `discard`), sehingga biji saling menutup menurut kedalaman seperti tumpukan.

**Kamera.** `PerspectiveCamera` fov 20 derajat, jarak dihitung supaya tinggi lambang sama dengan target piksel; objek titik diputar Y -14 derajat (desktop) atau 0 (ponsel); goyang pointer desktop paling banyak 3 derajat yaw dan 2 derajat pitch, redaman 0,08 per bingkai. Pusat lambang di layar: desktop (68 persen, 54 persen); ponsel pusat pita (ukur dari DOM seperti `fitPhoneOpening`).

**Tier.** `full` 4.800 titik; `compact` 2.400 (lebar di bawah 1024 px, `deviceMemory <= 4`, atau `hardwareConcurrency <= 4`); bila rata-rata 60 bingkai pertama di atas 22 ms, `geometry.setDrawRange(0, 1400)`. Mode `login` 2.600 desktop dan 1.000 ponsel.

**Pengendali.** `BeanStage` menerima `mode`, `onReady`, dan `ref` imperatif dengan `startIntro()`, `setPour(v)`, `setPointer(x, y | null)`. `timeline.ts` memuat fungsi murni yang sama dengan shader (`introProgress`, `roastAt`, `pourAt`) supaya bisa diuji Vitest: titik di bawah lambang tersangrai lebih dulu, tuang melepas titik bawah lebih dulu, `uT` 10 menghasilkan semua titik di tujuan dan gelap.

**Poster.** Mode poster dev: `?poster=final` memasang `uT = 10`, `uPour = 0`, menghentikan waktu, lalu menandai `data-poster="ready"`. `tools/web/capture-revisi-poster.mjs` (salinan `capture-poster.mjs`) memotret kanvas transparan ke `public/revisi/p1-poster.webp` (desktop) dan `p1-poster-ponsel.webp`, dan untuk `login-2` ke `l2-poster.webp`.

### 10.4 Mengukur, sekali

1. Server dev 3300. `check-layout.mjs ... --slice` untuk keenam slice (perintah §1), keluaran `.screenshots/revisi-<slice>.md` dan `docs/design/slices/revisi-<slice>.json`. Kegagalan yang bisa diperbaiki di dalam slice diperbaiki paling banyak dua putaran; sisanya dicatat untuk gate.
2. Satu lembar kontak: `tools/web/capture-revisi-sheet.mjs` (pola `capture-poster.mjs`: `import { chromium } from "playwright"`, dependensi dev akar) membuka keenam slice di 1440 x 900 dan 390 x 844, menunggu 3,5 s supaya masuk selesai, menyimpan PNG ke `.screenshots/revisi-slice/`, lalu `revisi_assets.py sheet` menggabungnya menjadi `.screenshots/revisi-kontak.png`, dibaca SEKALI. Jangan memotret ulang untuk "memeriksa lagi" dan jangan memanggil agen visual-reviewer (Ferdi reviewer alpha).
3. Konsol: tanpa galat di keenam slice; `pembuka-1` di 390 dengan CPU 4x: catat rata-rata waktu bingkai dari konsol dev.
4. Matikan dev, build, `next start -p 3200` untuk Ferdi.

### 10.5 Yang tidak dilakukan di E1

Tidak mengubah beranda, login, atau komponen produksi; tidak ada migrasi; tidak menghapus `/arah/b`; tidak memasang dependensi baru (three, R3F, Pillow sudah ada); tidak merge atau deploy.

## 11. Gate di E1

### 11.1 Pesan gate (bahasa sederhana, satu blok per butir)

Kirim ke Ferdi sesudah server 3200 hidup, dengan tautan `http://localhost:3200/arah/revisi`. Per arah: dua sampai tiga kalimat, rencana gerak dalam kata biasa, penempatan di ponsel dengan istilah baku (Muat, Tumpang sebagian, Tumpang penuh, Jadi latar, Susun, Ringkas atau gabung, Hapus), gambar yang dibuat dengan jumlahnya, dan satu kalimat kritik sendiri. Contoh untuk P1:

> **P1 Biji jadi jangkar (rekomendasi).** Saat halaman dibuka, biji hijau datang dari sembilan arah (sembilan daerah asal), menyusun lambang Jangkar, lalu berubah warna menjadi biji sangrai, sekitar 3 detik tanpa mengunci gulir. Gulir pertama menuang biji ke seksi produk dalam 1,3 detik; itu satu-satunya babak. Mesin tidak tampil; proses panjangnya pindah ke Tentang. Ponsel: judul di atas (Susun), lambang di tengah (Muat), teks dan tombol di bawah (Susun), saat menuang hanya keterangan pendek di kanan bawah. Gambar dibuat: 12 foto biji tunggal, 2 uap, 2 bayang daun. Kelemahannya: biayanya paling tinggi, dan di ponsel sangat lemah jumlah biji diturunkan otomatis. Buka `/arah/revisi/pembuka-1`.

Tambahkan juga: hasil `check-layout` per slice (lolos, peringatan, gagal yang tersisa), dan aset yang ditolak inspeksi.

### 11.2 Dialog

Satu panggilan AskUserQuestion, empat pertanyaan, opsi rekomendasi di urutan pertama dengan "(Recommended)". Pratinjau ASCII per opsi (diambil dari sketsa §5 sampai §8). Pertanyaan harus berdiri sendiri karena teks di atasnya mungkin tidak terlihat:

1. **Pembuka** "Pembuka beranda mana yang dipakai? Keduanya tanpa mesin; proses sangrai panjang pindah ke Tentang." Opsi: "P1 Biji jadi jangkar (Recommended)": film singkat 3 s saat dibuka, satu babak gulir 1,3 s menuang ke Produk. "P2 Tangga sangrai": tanpa film gulir; lima tumpuk kopi dari ceri sampai siap dikemas masuk berurutan.
2. **Hub** "Seksi 'Dari satu roastery, empat jalan ke cangkir' diganti dengan bentuk mana? Semuanya tanpa kotak." Opsi: "H2 Peta jalur, tanpa mesin (Recommended)": stasiun Roastery Sako dan empat jalur, titik emas berjalan di jalur, tetap terang; tanpa mesin karena owner menilai situs terlalu menonjolkan mesin. "H2 Peta jalur, dengan still mesin kecil": sama, ditambah render mesin 160 px di atas label Roastery Sako. "H1 Riak dari Sako": pita gelap, empat cincin jangkauan, riak tiap 9 s.
3. **Login** "Panel kiri halaman login diganti dengan yang mana? Mesin keluar dari login." Opsi: "L1 Meja sampel (Recommended)": ranting kopi, biji hijau dan sangrai, uap, terang. "L2 Jangkar dari biji": panel gelap, lambang dari biji yang bernapas.
4. **Elemen pendukung** "Boleh menambah elemen kecil di seksi yang sudah Anda setujui (tanpa menata ulang)?" Opsi: "S1 Satu keluarga biji, daun, uap (Recommended)": biji hijau di sel asal Produk, tumpuk biji di kaki grinder, spesimen di rantai Tentang (logo Keliling ganda dicabut), bayang daun di Kontak. "S2 Hanya di tiga butir": seksi yang disetujui tetap persis.

Pratinjau per opsi (isi medan `preview`, salin apa adanya):

```
P1 Biji jadi jangkar
+--------------------------------------------+
| Roastery Jangkar · Sako      .  :  .       |
| Disangrai di Sako,         : JANGKAR :     |
| dari Gayo sampai Wamena.   ' DARI BIJI '   |
| [Lihat produk]  Lihat menu    '  :  '      |
|                     9 daerah · 1 roastery  |
+--------------------------------------------+
biji hijau dari 9 arah, membentuk lambang, tersangrai (3 s)
gulir pertama: biji tertuang ke seksi Produk (1,3 s)

P2 Tangga sangrai
+--------------------------------------------+
| Roastery Jangkar · Sako             (o)    |
| Disangrai di Sako,            (o) siap     |
| dari Gayo sampai Wamena.  (o) kecokelatan  |
| [Lihat produk]       (o) menguning         |
|                 ceri  biji hijau           |
+--------------------------------------------+
lima tumpuk masuk berurutan, tanpa kunci gulir

H2 Peta jalur, tanpa mesin
Dari satu roastery,            o Jangkar Keliling
empat jalan ke cangkir.     ,--'
Roastery Sako  O===========+=========> Shopee, Tokopedia
               |            '--,
               '--o Outlet HQ   o Grosir dan reseller
titik emas berjalan di tiap jalur

H2 Peta jalur, dengan still mesin kecil
sama dengan di atas, ditambah [mesin 160 px] di atas "Roastery Sako"

H1 Riak dari Sako
(pita gelap)
Dari satu roastery,      (  (  ( o )  )  )
empat jalan ke cangkir.  di roastery: Outlet HQ
                         di kota: Keliling
                         untuk usaha: Grosir
                         daring: Shopee, Tokopedia
riak emas tiap 9 s

L1 Meja sampel
+----------------------+---------------+
| JANGKAR      ranting |  PANEL JANGKAR|
|           ceri, daun |  Masuk ke     |
|  biji hijau . . o o  |  panel        |
|  (tumpuk)     matang |  [email]      |
|              ~ uap ~ |  [sandi]      |
| Kebun, Roastery, ... |  [Masuk]      |
+----------------------+---------------+

L2 Jangkar dari biji
+----------------------+---------------+
| (gelap)              |  PANEL JANGKAR|
|     . : JANGKAR : .  |  Masuk ke     |
|     : DARI BIJI   :  |  panel        |
|        ~ uap ~       |  [email]      |
| Kebun, Roastery, ... |  [Masuk]      |
+----------------------+---------------+

S1 Satu keluarga biji, daun, uap
Produk:  sel asal + sebaran biji hijau di sudutnya
Menu:    grinder + tumpuk biji matang di kakinya
Tentang: ceri    biji    uap    tanda Keliling
         o-------o-------o-------o
Kontak:  bayang daun samar di pita

S2 Hanya di tiga butir
Produk, Menu, Tentang, Kontak tetap persis seperti yang disetujui
```

Baca setiap jawaban teks bebas untuk perubahan cakupan, dan catat kata-kata Ferdi apa adanya.

### 11.3 Mencatat

- `docs/gate-log.md`: satu baris "Pilihan arah revisi F-01" dengan kutipan pilihan Ferdi, model dan effort sesi E1.
- `docs/design/direction.md`: tambahkan di "Catatan selera, masukan owner 2026-12-01" apa yang dipilih, yang ditolak, dan kata-katanya.

## 12. Sesudah pilihan

### 12.1 Dokumen yang diperbarui di E1

| Dokumen | Perubahan |
| --- | --- |
| `docs/design/sections/beranda.md` | Seksi 1 ditulis ulang dari arah pembuka terpilih (§5.1 atau §5.2: komposisi, ponsel, gerak, implementasi, QA). Seksi 2 (Proses) dihapus dengan catatan "pindah ke F-05". Seksi 5 ditulis ulang dari hub terpilih. Bila S1: tambahan per seksi dari §8 di seksi 3, 4, 6, 7. Tabel `data-width` di atas diperbarui |
| `docs/design/motion-spec.md` | Rencana gerak: `opening` (P1) atau `none` (P2). Skor halaman dan timeline bersegmen diganti: P1 empat baris (asal, sangrai, diam, tuang) dengan angka §5.1; P2 tanpa sekuens. Baris elemen per seksi untuk hub dan S1 |
| `docs/features/01-beranda.md` | Tugas T18 dst. (§12.2), kriteria berubah (§12.3), uji V yang terdampak, urutan seksi (proses keluar), Pohon UI (U5, U7, U8 diganti; U15 dan U16 diganti) |
| `docs/design/direction.md` | Pola per halaman (beranda, login), gagasan visual baru di "Tujuan halaman", inventaris CTA bila berubah |
| `docs/design/component-mapping.md` | Baris per komponen baru (alasan, biaya, cadangan) |
| `docs/design/copy.md` | Kunci baru (§5, §6) dua bahasa; bagian Proses diberi catatan "pindah ke Tentang (F-05)" |
| `docs/design/asset-manifest.md` | Baris aset pemenang dengan jalur akhir; aset kalah dihapus barisnya |
| PRD F-05 dan catatan F-05 | Lihat §13 |

### 12.2 Tugas F-01 baru (dipilih sesuai jawaban, ditulis ke Rencana tugas)

Format sama dengan tabel Rencana tugas `01-beranda.md`. Bergantung pada T yang sudah selesai hanya bila perlu.

| T | Tugas | Bergantung pada | File | Pelaksana | Bukti |
| --- | --- | --- | --- | --- | --- |
| T18 | Migrasi tambah saja `supabase/migrations/<YYYYMMDD>_0300_home_revisi.sql` (tanggal hari E2): kunci baru pilihan Ferdi (P1 `hero.caption.*`, atau P2 `hero.ladder.*`; H1 `industry.rings.*`), `on conflict do nothing`; `process.*` TIDAK dihapus (pindah di F-05); dijalankan lewat MCP `supabase` proyek sesudah Ferdi membaca SQL | - | migrasi baru | utama | V2 |
| T19 | Kamus cadangan kunci baru id dan en | T18 | `apps/web/i18n/dictionaries/id.ts`, `en.ts` | builder | V3 |
| T20 | Aset akhir: pindahkan berkas pemenang dari `public/revisi/` ke `public/kopi/` (nama sama), hapus yang kalah, perbarui manifest | - | `apps/web/public/kopi/`, `docs/design/asset-manifest.md` | utama | tidak perlu: diperiksa di gate |
| T21 (P1) | Modul partikel produksi `modules/home/opening/beans/` dari slice, dengan tier, poster sebaran dan poster akhir (`tools/web/capture-poster.mjs` diperluas), uji `timeline.test.ts` | T20 | `apps/web/modules/home/opening/beans/*`, `tools/web/capture-poster.mjs` | utama | V8, V18 |
| T21 (P2) | Komponen tangga produksi `modules/home/opening/LadderStill.tsx` dan CSS | T20 | `apps/web/modules/home/opening/*` | builder | V18 |
| T22 | `HomeOpening` menggantikan `HomeJourney` di beranda: kelompok baca, pita ponsel, pemutar satu babak (P1) atau tanpa pemutar (P2), mode statis; `page.tsx` memakai `HomeOpening`, `data-motion-plan` baru; kode proses lama dipindah utuh ke `modules/about/process/` untuk F-05 (tidak dihapus) | T19, T21 | `apps/web/modules/home/opening/HomeOpening.tsx`, `apps/web/app/(site)/[locale]/page.tsx`, `apps/web/modules/about/process/` | utama | V1, V10, V11, V13 |
| T23 | Hub terpilih menggantikan isi `IndustryHub` (data dan tautan sama) | T19, T20 | `apps/web/modules/home/sections/IndustryHub.tsx`, `industry-hub.css` | utama | V7, V16 |
| T24 | Login terpilih: panel seni dan polish form; L2 memakai modul biji dengan impor dinamis | T20 (L2 juga T21) | `apps/web/app/(admin)/login/page.tsx`, `apps/web/app/admin.css` | utama | V19 |
| T25 (S1) | Tambahan aditif di Produk, Menu, Tentang, Kontak sesuai §8 | T20 | `ProductsPreview.tsx`, `products-preview.css`, `MenuPreview.tsx`, `menu-preview.css`, `AboutPreview.tsx`, `about-preview.css`, `ContactBand.tsx`, `contact-band.css` | builder | V16 |
| T26 | Pemeriksaan: check-layout 1440 dan 390 (server dev), LCP dan CLS (profil V17), mode statis tiga kombinasi, 360 px tanpa gulir samping, satu lembar kontak, gate visual Ferdi | T22 sampai T25 | `docs/design/slices/beranda-layout.md`, `docs/features/01-beranda.md` | utama | V14, V15, V17 |
| T27 | Dokumen: `CLAUDE.md` (pembuka baru, mesin 3D hanya di Tentang, three.js di beranda hanya untuk P1), `before-after.md`; hapus `app/(arah)/arah/revisi/`, `modules/arah/revisi/`, dan `public/revisi/` sesudah gate visual | T26 | `CLAUDE.md`, `docs/design/before-after.md` | utama | V12 |

Uji baru: **V18** (pembuka) P1: lambang terbentuk dan tersangrai dalam 3 s, satu babak tuang 1,3 s dan 1,1 s, balik membentuk lagi, tanpa GLB di jaringan `/id`; P2: masuk sekitar 2,1 s, tanpa three.js di jaringan `/id`. **V19** (login): panel sesuai arah, form tetap masuk dengan akun owner, reduced motion statis.

### 12.3 Kriteria penerimaan yang berubah

- **K1** tetap.
- **K12** diganti. P1: "Satu gerakan gulir di pembuka memutar satu babak tuang dengan durasi tetap (1,3 s desktop, 1,1 s ponsel), lalu gulir lepas di puncak seksi produk; gulir naik membentuk lambang lagi." P2: "Pembuka tidak pernah mengunci gulir; urutan masuk selesai dalam 2,2 s."
- **K13** mode statis: P1 poster lambang tersangrai, tanpa kanvas dan tanpa kunci; P2 bingkai akhir. Tidak ada lagi "kartu proses".
- **K14** ponsel: selama tuang (P1) hanya keterangan kanan bawah; tidak ada teks di atas lambang atau tangga yang sedang bergerak.
- **K17** tetap, ditambah: tidak ada GLB di `/id`; P2 juga tidak ada chunk three.js di `/id`.

### 12.4 Migrasi isi

Hanya menambah kunci baru. Kunci `home.process.*` (19 medan) tidak dihapus di F-01: beranda revisi belum tayang (Q-070), dan F-05 memindahkannya ke seksi isi Tentang. Catat di `01-beranda.md` bahwa sampai F-05 medan itu tidak dibaca komponen mana pun, dengan tanggal, supaya tidak dikira lupa.

## 13. Catatan F-05 (Tentang)

- Proses sangrai panjang (babak uraian, corong, drum, bak pendingin, siklon, utuh) beserta panggung mesin 3D (`modules/machine/`, `HomeStage`, `timeline.ts` `SHOTS`, `ProcessChapters`, pemutar berkecepatan tetap) menjadi isi proses halaman Tentang. PRD F-05 sudah memuat "proses dari biji mentah sampai cangkir".
- Copy `home.process.*` dipindah ke seksi isi halaman Tentang lewat migrasi F-05 (pindah `section_id` dan kunci, tidak dibuat ulang, supaya suntingan owner tidak hilang).
- Penilaian material 3D putaran 51e0e35 dan pilihan Blender (bevel, AO, tekstur permukaan) diputuskan Ferdi di F-05.
- Saran untuk F-05: babak boleh diperpendek atau dipadatkan; tanyakan ke Ferdi di gate F-05.

## 14. Syarat berhenti dan risiko

Berhenti dan laporkan (jangan mengakali) bila:
- Generator atau alat gambar gagal dua kali untuk satu aset (§9.1).
- Gambar menampilkan sesuatu yang mungkin melanggar Q-028 dan tidak bisa dibuang tanpa mengubah arah.
- Slice butuh mengubah komponen produksi atau seksi yang disetujui di luar §8.
- `pembuka-1` di 390 dengan CPU 4x tetap di bawah 45 fps sesudah tier diturunkan ke 1.400 titik.
- Sebuah pemeriksaan gagal dua kali dengan cara yang sama.
- Sesuatu butuh menulis ke basis data, memasang dependensi, merge, atau deploy.

Catatan terbuka di luar sesi ini (jangan dikerjakan, jangan hilang): jam outlet di basis data hanya bahasa Indonesia sehingga `/en` menampilkan "Setiap Hari"; `GET /outlets/public` membalas 500 untuk id bukan uuid (seharusnya 400 atau 404).

## 15. Prompt sesi berikutnya (E1)

Tersimpan juga di sini supaya bisa dibuka ulang. Salin apa adanya.

```
Lanjutan revamp Jangkar di branch revamp-situs: eksekusi blueprint revisi beranda (sesi E1).
Sebutkan model dan tingkat Anda di awal. Sesi ini berjalan dengan effort lebih rendah dari sesi
perencanaan: ikuti docs/design/revisi-beranda.md langkah demi langkah (mode guided). Arah sudah
dirancang di sana; jangan merancang ulang. Bila satu langkah tidak jelas atau bertentangan dengan
kode, tanyakan ke saya, jangan menebak.

Baca dulu: docs/design/revisi-beranda.md §1 dan §2, lalu hanya bagian yang disebut langkahnya.
Memori: jangkar-revamp-pipeline, ferdi-alpha-reviewer-one-pass, ask-blocking-questions-in-chat.

Langkah:
1. Matikan server lama lewat PID (port 3100 dari sesi lama mungkin masih hidup). Tambahkan
   tools/assets-raw/ ke .gitignore.
2. Aset (§9): tulis tools/web/revisi_assets.py, jalankan 22 pekerjaan generator satu per satu
   di latar, pascaproses, satu lembar kontak dibaca sekali, isi asset-manifest.md.
3. Slice (§10): bangun enam slice di /arah/revisi sesuai §10.1 sampai §10.3. Beranda dan login
   produksi tidak disentuh, tanpa migrasi, tanpa dependensi baru.
4. Ukur sekali (§10.4): check-layout --slice di server dev 3300, satu lembar kontak, konsol.
   Jangan memotret ulang dan jangan memakai agen visual-reviewer: saya reviewer alpha.
5. Build, next start -p 3200, lalu gate (§11): pesan bahasa sederhana per arah dan satu dialog
   empat pertanyaan (pembuka, hub, login, elemen pendukung). Tunggu pilihan saya.
6. Catat pilihan (§11.3) dan perbarui dokumen serta tulis tugas T18 dst. (§12). Implementasi
   di sesi sesudahnya lewat /wb-build.

Aturan: satu tahap per sesi; jangan merge atau deploy; jangan menulis ke basis data; jangan
menjadwalkan wakeup, cron, atau loop; berhenti dan lapor sesuai §14. Teks mengikuti aturan tulis
workbench (tanpa em dash). F-02 (/wb-feature Produk) menyusul sesudah revisi beranda selesai.

Server lokal: API (apps/api: npx tsx src/server.ts), build web, lalu next start di port kosong.
Jalankan next lewat node langsung (node ../../node_modules/next/dist/bin/next start -p <port>
dari apps/web), bukan npx, supaya bisa dimatikan lewat PID; matikan server lama sebelum build
ulang karena folder .next dipakai bersama.
```
