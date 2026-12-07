# Arah desain: Jangkar Coffee Industry (tahap 5, sebelum gate)

Status: **arah A dipilih Ferdi pada 2026-11-27.** B disimpan di `/arah/b` sebagai bahan evaluasi. Berkas ini sengaja hanya memuat isi sebelum gate (ADR-0063 K5): tesis dan gerakan khas, palet dengan strategi warnanya, font sungguhan, dan referensi terdekat per arah. Bagian lengkap dari `templates/design-direction.md` (inventaris CTA, tabel kontras, "Catatan selera") ditulis setelah Ferdi memilih, untuk arah terpilih saja.

Model dan tier: Opus 5.5, strong, effort xhigh.

## Yang sudah ditetapkan Ferdi dan klien

- Peta navigasi `02-system-design.md` disetujui apa adanya (gate log, 2026-11-26).
- Isi tiap arah: pembuka beranda, satu seksi mesin sangrai, dan halaman login panel (gate log, 2026-11-26).
- Logo Jangkar, logo Jangkar Keliling, dan palet Cap Jangkar 999 tetap; tata letak, tipografi, foto, dan gerak boleh diperbarui (Q-029).
- Tidak ada font serif (CLAUDE.md proyek, taste S-34).
- Gambar AI tidak menggambarkan tempat, produk, atau orang Jangkar. Mesin sangrai dan grinder dimodelkan 3D dari foto asli (Q-028).
- Positioning 80 persen roastery, 20 persen coffee industry; Semendo tidak lagi jadi identitas utama (input §3).
- Beranda memuat pratinjau Tentang, Produk, Menu, dan Kontak dengan tautan ke halamannya, bukan satu halaman panjang (input §4).
- Pagar performa proyek: tanpa latar WebGL dari reactbits, LCP di bawah 2,5 detik di 4G, uji di 360 px, `prefers-reduced-motion` wajib jadi halaman statis bersih.

## Tujuan halaman

1. **Yang harus dipahami pengunjung:** Jangkar adalah roastery di Sako, Palembang, yang menyangrai robusta dan arabika dari sepuluh daerah asal di mesinnya sendiri, mengemasnya untuk dibawa pulang, dan menyajikannya di outlet dan armada keliling.
2. **Satu tindakan:** membuka halaman Produk (`/id/produk`) untuk membeli kopi kemasan.
3. **Satu gagasan visual (revisi 2026-12-01, P1):** kopinya sendiri yang berubah di tangan Jangkar. Biji hijau dari sembilan daerah menyusun lambang Jangkar dan tersangrai di Sako; mesin adalah alat, bukan subjek. Gagasan lama, "mesin sangrai Jangkar itu sendiri", kini milik halaman Tentang (proses sangrai, F-05).

Analisis singkat. Pengunjung: pembeli biji dan bubuk, pelanggan outlet dan armada, calon mitra. Mayoritas lewat ponsel Android kelas menengah. Kompleksitas rendah, kepadatan sedang. Kepribadian merek: kokoh, hangat, bangga pada alat kerjanya. Perjalanan utama: beranda ke Produk, beranda ke Menu, beranda ke Kontak.

## Arketipe

Brief tidak memuat kata pemicu ADR-0063 K3 ("real-time", "interactive 3D", "konfigurator", "simulator", "visualisasi interaktif"); "3D elements" dan "interactive visual elements" bukan pemicu. Model halaman kedua arah: `sections`, karena beranda wajib memuat pratinjau empat halaman dan pengunjung butuh beberapa jawaban berurutan. Mesin sangrai jadi seksi khas di dalamnya, bukan model `stage` untuk seluruh halaman.

## Inventaris yang dipertahankan

Palet crest (`--paper` maroon, `--red` gold antik, `--red-deep` gold cerah, ground putih hangat), logo, label navigasi, pengalih bahasa dengan bendera, dan rute. Font berubah: Geist tetap untuk body, display baru per arah.

## Aset bersama

| Aset | Alat | Dipakai |
| --- | --- | --- |
| Model mesin sangrai (GLB) | Blender 5.2.3, `tools/blender/roaster.py`, dari 8 foto dan blueprint Ferdi | Kedua arah, panggung 3D hidup |
| Model grinder (GLB) | Blender 5.2.3, `tools/blender/grinder.py`, dari 3 foto dan papan referensi Ferdi | Kedua arah, di alas pamer samping mesin |
| Still mesin 3/4 depan kiri, terang | Blender, model yang sama | Arah A, poster pembuka (bingkai identik dengan kamera 3D) dan login |
| Still mesin, cahaya studio, bingkai sama persis dengan kamera pembuka 3D | Blender, model yang sama | Arah B, poster sebelum kanvas siap dan cadangan tanpa WebGL, reduced motion, atau Save-Data |
| Logo, foto kemasan | Berkas klien di `public/` | Kedua arah |

## Arah A: Lantai sangrai

**Gagasan.** Pengunjung seperti berdiri di roastery Sako pada siang hari: mesin di depannya, cahaya dari atas, setiap bagian diberi nama. Halaman membuktikan "roastery dulu" dengan menunjukkan alatnya dan cara kerjanya, tenang dan teliti.

**Tesis.** Terasa seperti katalog teknik yang dicetak rapi: tenang, terang, dan jujur tentang alatnya, karena kepercayaan pembeli kopi sangrai datang dari tahu siapa dan bagaimana kopinya disangrai.

**Gerakan khas** (diulang dengan variasi di tiap seksi):
1. Anotasi sebagai tekstur: garis rambut emas antik menamai bagian mesin (corong, drum, bak pendingin, siklon).
2. Subjek menembus panggung: mesin berdiri di depan panel plester bertingkat, corongnya melewati tepi atas panel.
3. Judul dua bobot: baris berat lalu baris tipis dalam satu keluarga sans lebar.
4. Garis penghubung: satu garis emas menelusuri jalan biji, corong ke drum ke bak pendingin, dan menyambung ke seksi berikutnya.
5. Horizon bersambung: lantai roastery di pembuka menjadi tepi atas seksi anatomi.

**Lingkungan.** Ground netral putih hangat dengan kolam cahaya galeri di atas mesin, dinding dan lantai dengan horizon sekitar 68 persen, butiran halus. Seksi anatomi turun satu nada ke plester yang sedikit lebih gelap. Peralihan: horizon bersambung, lalu garis bersama.

**Palet, strategi `neutral`.** Ground `#FBFAF8` dan plester `#F1ECE4`, tinta netral hangat `#1F1A18` (chroma OKLCH di bawah 0,03), teks sekunder `#5C524D`. Maroon `#320505` hanya di lambang dan label kecil; gold antik `#B08A16` untuk garis, penanda, dan isi tombol utama dengan teks maroon. Gold cerah `#E8C244` untuk hover.

**Tipografi.** Display Archivo (lebar 118, bobot 800 dan 300), body Geist 400 dan 500, label Geist Mono. Satu ekstrem saja: lebar.

**Gerak.** Tenang dan presisi. Judul naik dari balik topeng sekali. Model 3D hidup menggantikan poster dengan memudar; label menempel di bagian mesin dan ikut bergerak. Seksi anatomi: gulir mengurai mesin per bagian (exploded view: corong naik, pelat depan maju, panel bergeser keluar, bak maju, siklon mundur), kamera singgah di tiap bagian, lalu beralih ke grinder di alas pamernya. Reduced motion dan tanpa WebGL: poster diam dan kartu teks.

**Navigasi.** Desktop: bar terpisah, logo kiri, tautan tengah, bahasa kanan, tanpa tombol aksi di header (Produk diberi penekanan). Ponsel: bar yang menyingkir saat gulir turun dan kembali saat gulir naik (`autohide`), dengan kata "Menu"; menu layar penuh (`overlay`) dengan tautan besar dan mesin diredupkan di belakangnya. Alasan: RP5 memakai bar tetap dan bottom sheet; pembuka A butuh layar penuh untuk mesin.

**Referensi terdekat.**
- REF-0052 (IMG_4789, moped di panggung bertingkat): memberi "subjek menembus panggung", panggung bertingkat, dan informasi di sudut. Yang ditinggalkan: warna dan produk.
- REF-0059 (Soda GetLayers): hanya prinsip subjek dominan dengan pose; tanpa bahan melayang dan tanpa judul script.

**Risiko.** Kedua arah kini memuat three.js dan dua model (sekitar 2,5 MB), dimuat setelah poster; label 3D harus tetap terbaca di 360 px.

## Arah B: Bara

**Gagasan.** Momen sangrai di roastery yang gelap: mesin hitam disinari panasnya sendiri, emas di atas maroon seperti lambang Cap Jangkar 999. Halaman menunjukkan bahwa menyangrai itu soal api dan ketepatan waktu, dan Jangkar memegang keduanya.

**Tesis.** Terasa hangat, dramatis, dan berkelas seperti lambang crest, karena sangrai adalah satu-satunya tahap yang mengubah biji jadi kopi, dan Jangkar ingin dikenal karena tahap itu.

**Gerakan khas:**
1. Tipe di belakang subjek: judul besar di belakang mesin, mesin menutupi sebagian baris terakhirnya.
2. Cahaya dari subjek: sorot bara emas dari arah drum, satu-satunya sumber cahaya halaman.
3. Keterangan tepi: sepuluh daerah asal sebagai daftar kecil di tepi kanan, seperti etiket.
4. Baris bukti bergaris pemisah tipis.
5. Bara yang hidup: titik panas kecil naik pelan dari bak pendingin.

**Lingkungan.** Ground strategi `field`: maroon crest yang pekat, dengan sorot bara di belakang mesin dan butiran. Seksi babak sangrai menjadi panggung gelap yang menyambung tanpa garis, horizon lantai roastery menghilang ke gelap.

**Palet, strategi `field`.** Ground maroon `#320505` ke `#1E0303`, tinta putih hangat `#FBF7F2` dan sekunder `#D9C9C2`, satu aksen gold cerah `#E8C244` untuk tombol utama (teks maroon), garis, dan cahaya tepi. Gold antik `#B08A16` hanya di material mesin.

**Tipografi.** Display Bricolage Grotesque (bobot 800 dan 400, optical size), body Geist, label Geist Mono. Satu ekstrem: bobot 800.

**Gerak.** Sinematik tapi berbabak, mesin selalu utuh (berbeda dari A yang mengurai). Pembuka: model 3D hidup (GLB 1,7 MB, Draco) menggantikan poster dengan memudar tanpa lompatan karena bingkainya identik, kamera bergoyang tipis mengikuti pointer, tanpa memutar 360 derajat. Seksi babak: panggung 3D tersemat, gulir menggerakkan kamera lewat lima babak (corong, drum, bak pendingin, siklon, grinder); kaca drum menyala saat babak drum, lengan pengaduk berputar saat babak bak, babak terakhir mendarat di grinder pada alas gelap. Reduced motion: poster diam dan daftar babak biasa.

**Navigasi.** Desktop: pil kaca menyala mengambang di atas panggung. Ponsel: bar yang membawa perjalanan (`progress`, nama babak tampil saat di seksi babak) dan laci kaca dari samping (`drawer`) yang menyisakan mesin terlihat. Alasan: panggung adalah identitas arah ini.

**Referensi terdekat.**
- REF-0059 (Soda GetLayers): memberi produk 3D dominan dengan lapisan kedalaman; bahan melayang diganti bara dan sekam yang punya arti. Yang ditinggalkan: judul script dan kartu varian.
- REF-0008 (earbuds duotone): memberi ground satu hue pekat, baris bukti bergaris pemisah, dan keterangan tepi.

**Risiko.** Three.js menambah sekitar 200 KB JavaScript dan model 3D untuk ponsel kelas menengah; dimuat setelah poster tampil supaya LCP tetap gambar. Ground gelap jauh dari situs sekarang yang terang.

## Model mesin

Permintaan Ferdi 2026-11-26: 3D tidak boleh tampil sekadar gambar, roaster dan grinder harus dipamerkan di kedua arah. A memakai exploded view dan label 3D; B perjalanan kamera lima babak; grinder di alas pamer di kedua arah. Koreksi Ferdi selama tahap 5 yang sudah masuk model: siklon di belakang tengah dengan motor biru di puncaknya, tanpa pipa fleksibel perak, kotak panel kendali menempel di sisi kiri mesin (bukan berdiri sendiri), muka panel miring sekitar 7 derajat ke belakang, dan tutup belakang panel berprofil jajar genjang yang meruncing di bawah. Render di RTX 4050 (Cycles OptiX, 1024 sampel, 2400 px, HDRI studio CC0).

## Pengukuran

Pemeriksaan tata letak (`check-layout.mjs --slice`, 1440 dan 390): kedua arah lolos tanpa gagal, masing-masing 3 peringatan. Laporan di `docs/design/slices/arah-a-layout.md` dan `arah-b-layout.md`, JSON di samping keduanya.

## Setelah pilihan

Semua bagian di bawah ini untuk arah A saja.

### Pilihan Ferdi

Arah **A, Lantai sangrai**, dipilih 2026-11-27 setelah Ferdi melihat kedua arah di localhost, termasuk ukuran ponsel. B tidak dihapus: Ferdi meminta B disimpan sebagai bahan evaluasi, jadi `/arah/b` dan berkasnya tetap ada. Ini menyimpang dari langkah 10 skill (hapus arah yang kalah) atas keputusan Ferdi.

Pelipatan ke `/` (langkah 10) belum dilakukan. Beranda produksi `app/(site)/[locale]/page.tsx` membaca isinya dari basis data dan menjadi fitur F-01 di loop fitur (tahap 7, lewat `build-landing-page`). Slice A di `/arah/a` adalah fondasi visualnya. Tahap 6 menerapkan token dan shell arah ini ke seluruh aplikasi.

### Catatan selera

Kata-kata Ferdi, verbatim, untuk learning loop:

- Pilihan: "langsung saja saya pilih A, tetapi saya tau disini saya mengarahkan web jangkar ini pada awalnya bercinematic dan berstory telling, tapi itu dulu, anda kalau mau mempertahankan cinematic boleh tapi jangan halaman utamanya cinematic semua seperti ini, terkait pilihan B biarkan untuk bahan evaluasi".
- Struktur beranda: "website ini mempunya section about atau section lainnya sebagian dan section khusus halaman awal selain cinematic ini, saya tahu disinu 3d preview dijadikan cinematic karena ia main object web ini tapi ga semuanya harus ke situ dihalaman awal, menerapkan main object atau assets yang sudah ada juga boleh, mesin roaster dan grinder itu hanya salah dua main object atau \"main icon\" web ini, tetapi penempatannya haruslah ditempat yang sesuai untuk digunakan ataupun menjadikannya 2.5".
- Ponsel (kritis): "ketika scroll dimulai dan mesin turun, text section dan kelompok text termasuk button di hero menutupi mesin itu be, dan itu tidak boleh dan kalau tujuanmu menjadikan 3d object dianimasi scroll cinematic difokuskan, di ukuran hp hanya boleh memunculkan text pendek disisibawah kanan layar atau disudut2 layar, tidak boleh menutupi animasi scroll yang sedang berjalan, perbaiki juga dari segi animasi, pergerakan dan posisi kamera, cara animasi berjalan".
- 3D tidak boleh sia-sia: "pastikan 3d yang kita buat tidak sia sia yang tampil hanya seolah gambar antara mesin roadter dan grindernya, dari kedua arah gunakan creative design intellegence anda meletakkannya".
- Realisme model: "harap pastikan hasil 3d mesin itu realistis dari bentuk dan texture, manfaatkan nvidia rtx 4050 saya"; "periksa gambar foto saya dengan seksama untuk bentuknya, blueprint hanya menggambarkan secara garis besarnya saja"; koreksi siklon, motor biru, pipa perak, panel menempel dan miring, tutup panel jajar genjang meruncing.

- Ruang dan gerak (2026-12-01): "ruang tersebut bermain di cahaya dan bayangan kedalaman, tidak ada dinding dan lain lain dan warnanya menyesuaikan dengan warna utama web ini"; "pov kamera pertama bawah serong sisi kanan roaster, jangan membuat cinematic yang memisahkan komponent mesin roaster, cukup memainkan dikamera dan gerak saja"; "kunci kecepatannya agar seberapa cepat orang scroll, jalannya animasi tetap sama".

Yang ditolak: beranda yang seluruhnya sinematik (berlaku juga untuk B), teks atau tombol yang melintas di atas objek 3D yang sedang beranimasi di ponsel, 3D yang hanya tampil seperti gambar diam, ruang 3D yang meniru ruangan sungguhan (lantai beton, dinding, jendela), mesin yang diurai per bagian, dan animasi gulir yang mengikuti kecepatan jari atau roda.

### Pola per halaman utama

| Halaman | Komposisi | Pola layout | Catatan |
| --- | --- | --- | --- |
| Beranda | Pembuka split (teks kiri, lambang Jangkar dari biji kanan di ruang kosong bercahaya, P1), satu babak tuang ke Produk, lalu seksi biasa | `sections`; rencana gerak `opening` | Urutan revisi (2026-12-01): pembuka, produk, menu dengan grinder, Coffee Industry (peta jalur H2 dengan still mesin), Tentang (rantai), kontak. Proses sangrai enam babak pindah ke Tentang (F-05). Elemen pendukung S1 di produk, menu, Tentang, kontak |
| Produk | Bento produk dengan satu produk unggulan, daftar asal kopi | Grid bervariasi | Diturunkan dari seksi produk beranda |
| Menu | Panggung grinder 2.5D dan daftar minuman berharga | Split | Tab Outlet dan Keliling (Q-027) |
| Tentang | Rantai Jangkar bergaris penghubung | Linimasa | Tahun timeline masih karangan (CLAUDE.md) |
| Kontak | Pita fakta dan satu aksi | Band | Peta outlet memakai Leaflet yang sudah ada |
| Login panel | Split: meja sampel (ranting ceri, tumpuk biji hijau dan sangrai, jejak biji, uap, kertas, bayang daun), form di kartu berkertas dengan kicker "Panel Jangkar" (L1, revisi 2026-12-01) | Split | Mesin keluar dari login. Panel lain mengikuti tahap 6 |

### Palet dan kontras

Strategi `neutral`: ground putih hangat, tinta netral hangat, maroon dan emas crest di material, label, dan aksi utama. Token di `docs/design/tokens.json`.

| Pasangan | Rasio | Lolos |
| --- | --- | --- |
| Tinta #1F1A18 di dinding #FBFAF8 | 16.51:1 | ya (min 4.5) |
| Tinta #1F1A18 di plester #F1ECE4 | 14.65:1 | ya (min 4.5) |
| Teks sekunder #5C524D di dinding #FBFAF8 | 7.27:1 | ya (min 4.5) |
| Teks sekunder #5C524D di plester #E8E0D3 | 5.79:1 | ya (min 4.5) |
| Label emas #7F630E di dinding #FBFAF8 | 5.45:1 | ya (min 4.5) |
| Label emas #7F630E di plester #F1ECE4 | 4.84:1 | ya (min 4.5) |
| Teks tombol maroon #320505 di emas #B08A16 | 5.60:1 | ya (min 4.5) |
| Teks tombol maroon #320505 di emas hover #E8C244 | 10.55:1 | ya (min 4.5) |
| Tombol emas #B08A16 terhadap dinding #FBFAF8 (UI) | 3.10:1 | ya (min 3) |
| Fokus #6B2218 di dinding #FBFAF8 (UI) | 10.78:1 | ya (min 3) |
| Maroon merek #320505 di dinding #FBFAF8 | 17.36:1 | ya (min 4.5) |

### Tipografi, radius, dan mode gelap

Dua keluarga: Archivo (display, lebar 104 sampai 118, bobot 800 dan 300) dan Geist (body 400 dan 500, label kecil 600 huruf kapital berjarak 0.08em). Tanpa serif. Radius kecil dan tegas: 3 px tombol, 4 px kartu dan panel, pil hanya untuk label dan pengalih bahasa. Mode gelap tidak ada di situs publik.

### Zwicky box dan decision matrix

| Parameter | A, Lantai sangrai (dipilih) | B, Bara |
| --- | --- | --- |
| Ground dan cahaya | Dinding putih hangat, kolam cahaya galeri, plester bertingkat | Field maroon, sorot bara |
| Strategi warna | `neutral` | `field` |
| Tipografi | Archivo lebar | Bricolage Grotesque berat |
| Peran 3D | Exploded view berlabel di anatomi | Perjalanan kamera lima babak |
| Campuran sumber pembuka | Still Blender sebagai poster, GLB hidup, panel CSS | Still Blender sebagai poster, GLB hidup, bara kanvas 2D |
| Navigasi desktop | Bar terpisah, tanpa aksi di header | Pil kaca menyala |
| Navigasi ponsel | `autohide` dengan kata "Navigasi", menu `overlay` | `progress`, menu `drawer` |
| Beranda sesudah sinematik | Produk, menu dengan grinder 2.5D, rantai, kontak | Tidak ada (bahan evaluasi) |

Matriks (1 sampai 5): kesesuaian dengan positioning roastery 80 persen (A 5, B 4), keterbacaan isi (A 5, B 4), biaya performa ponsel (A 4, B 3), kedekatan dengan situs dan panel yang ada (A 5, B 2), daya kejut visual (A 3, B 5). A unggul pada empat dari lima, dan Ferdi memilihnya.

### Inventaris CTA

Diperbarui untuk beranda produksi (F-01, 2026-12-01). Kartu akhir proses tidak lagi menaut ke Produk: seksi produk datang tepat sesudahnya.

| Label | Lokasi | Jenis | Tujuan | Fungsi | Alasan bila mengulang |
| --- | --- | --- | --- | --- | --- |
| Logo Jangkar | Header | link | `/id` (beranda; slice: `/arah/a`) | Kembali ke atas atau beranda | Pengecualian logo |
| Produk | Header | link | `/id/produk` | Halaman produk kemasan | - |
| Menu | Header | link | `/id/menu` | Menu outlet dan keliling | - |
| Tentang | Header | link | `/id/tentang` | Profil roastery | - |
| Kontak | Header | link | `/id/kontak` | Lokasi dan kanal | - |
| ID / EN | Header | link | pasangan halaman yang sama (`site-routes.ts`) | Pengalih bahasa | - |
| Navigasi | Header ponsel | button | Membuka menu layar penuh | Navigasi ponsel | - |
| Lihat produk | Pembuka | link (tombol utama) | `/id/produk` | Aksi utama beranda | Mengulang tautan header Produk: satu tindakan halaman ini adalah membeli kopi kemasan, dan pembuka harus menawarkannya tanpa membuka menu |
| Lihat menu outlet | Pembuka | link | `/id/menu` | Aksi kedua untuk pelanggan outlet | Mengulang tautan header Menu: pengunjung outlet adalah jalur kedua yang nyata, labelnya menyebut tujuannya dengan tepat |
| Lihat semua produk | Seksi produk | link (tombol) | `/id/produk` | Lanjut dari pratinjau tiga produk ke katalog | Pengulangan ketiga ke Produk, sengaja: muncul setelah pengunjung melihat produk, di akhir seksinya |
| Lihat menu outlet | Seksi menu | link | `/id/menu` | Lanjut dari empat minuman unggulan ke menu lengkap | Akhir seksi menu |
| Lihat menu keliling | Seksi Coffee Industry | link | `/id/menu/keliling` | Menu armada | - |
| Tanya lewat WhatsApp | Seksi Coffee Industry | link | `wa.me` dengan pesan grosir; tanpa WhatsApp jatuh ke `tel:` | Grosir dan reseller | - |
| Lihat cara membeli | Seksi Coffee Industry | link | `/id/produk#cara-membeli` | Marketplace | Label menjanjikan cara membeli, jadi menaut ke bagiannya, bukan puncak halaman Produk |
| Kenali Jangkar | Seksi Tentang | link | `/id/tentang` | Lanjut ke profil | Akhir seksi |
| 0899 999 3030 | Seksi kontak | link `tel:` | Telepon HQ | Kontak langsung | - |
| @jangkarkeliling.id | Seksi kontak | link | Instagram | Kanal sosial | - |
| Hubungi kami | Seksi kontak | link (tombol) | `/id/kontak` | Halaman kontak dan form | Mengulang header Kontak di akhir halaman, tempat pengunjung yang sudah membaca semuanya mencari langkah berikutnya |
| Masuk | Login | button | Kirim form | Masuk panel | - |
| Kembali ke situs | Login | link | Beranda | Keluar dari login | - |

Halaman Produk (F-02, 2026-12-03). Header sama dengan beranda, kecuali bahasa aktif kini penanda `<span aria-current>`, bukan tautan (dua kontrol ke satu tujuan di halaman selain beranda, ADR-0057).

| Label | Lokasi | Jenis | Tujuan | Fungsi | Alasan bila mengulang |
| --- | --- | --- | --- | --- | --- |
| Kopi kemasan, Biji per asal, Cara membeli | Kepala | link (indeks) | `#kemasan`, `#biji`, `#cara-membeli` | Lompat ke seksi; tautan seksi kosong tidak dirender | - |
| Beli di Shopee | Kemasan unggulan | link (tombol utama, terisi tinta) | tautan toko produk, tab baru | Aksi utama halaman: membeli kopi kemasan | - |
| Beli di Tokopedia | Kemasan unggulan | link (tombol, terisi tinta) | tautan toko produk, tab baru | Toko kedua | Pasangan Shopee, bukan pengulangan |
| Beli di Shopee / Tokopedia | Baris kemasan lain | link (tombol bergaris) | tautan toko tiap produk | Membeli produk itu | Satu pasang per produk: tujuannya berbeda |
| Belum ada di {toko} | Kemasan | teks tidak aktif (`span aria-disabled`) | - | Toko yang belum ditautkan (R-082) | - |
| Ke kopi kemasan | Cara membeli, Toko daring | link | `#kemasan` | Kembali ke tombol toko | Mengulang indeks kepala: muncul di akhir halaman, tempat pengunjung memutuskan |
| Kunjungi toko {toko} | Cara membeli, Toko daring | link | halaman toko di `/kontak` (`stores`), tab baru | Toko Jangkar di marketplace; hanya bila diisi | - |
| Lihat lokasi dan kontak | Cara membeli, Roastery Corner | link | `/id/kontak#lokasi` (F-06 T12) | Alamat dan peta | Mengulang header Kontak: menyebut alasan membukanya |
| Tanya lewat WhatsApp | Cara membeli, Grosir | link | `wa.me` berpesan grosir; tanpa WhatsApp jatuh ke `tel:` | Grosir dan reseller | Sama dengan beranda; halaman ini tujuan langsung pembeli besar |

Halaman Menu (F-03 dan F-04, 2026-12-03). Header sama dengan Produk; Menu di header aktif di kedua tab. Halaman baca tanpa tombol berisi warna: check-layout mencatat "Tombol utama ditandai" gagal, dibawa ke gate visual.

| Label | Lokasi | Jenis | Tujuan | Fungsi | Alasan bila mengulang |
| --- | --- | --- | --- | --- | --- |
| Outlet HQ Sako / Jangkar Keliling | Kepala, tab | link, `aria-current` pada tab aktif | `/id/menu`, `/id/menu/keliling` | Pindah menu | Tab aktif menaut ke halaman sendiri sebagai penanda tempat, bukan aksi |
| Lihat biji dan harganya | Pita outlet, Roastery Corner | link | `/id/produk#biji` | Biji dan kemasan dijual di outlet | Mengulang header Produk: mendarat langsung di papan biji |
| Lihat lokasi dan kontak | Pita outlet, kunjungan | link | `/id/kontak` | Alamat dan peta | Sama dengan Produk |

Halaman Tentang (F-05, 2026-12-03). Header sama dengan Produk; Tentang aktif. Satu tombol utama berisi tinta di penutup.

| Label | Lokasi | Jenis | Tujuan | Fungsi | Alasan bila mengulang |
| --- | --- | --- | --- | --- | --- |
| Lewati proses sangrai | Sebelum seksi proses | link, tampil saat fokus | `#perjalanan` (tanpa tonggak: `#rantai`) | Melompati pemutar babak dengan papan ketik | - |
| Lihat asal biji | Rantai, kebun | link | `/id/produk#biji` | Daftar biji per asal | - |
| Lihat prosesnya | Rantai, roastery | link | `#proses` | Kembali ke proses di halaman ini | - |
| Lihat produk | Rantai, kemasan | link | `/id/produk` | Kopi kemasan | Mengulang header Produk di mata rantai kemasan, satu-satunya tempat halaman ini menyebut produk kemasan |
| Lihat menu outlet | Rantai, outlet | link | `/id/menu` | Menu outlet | Mengulang header Menu, di mata rantai yang ia jelaskan |
| Lihat menu keliling | Rantai, keliling | link | `/id/menu/keliling` | Menu armada | - |
| Tanya lewat WhatsApp | Rantai, grosir | link | `wa.me` pesan grosir yang sama dengan Produk; tanpa WhatsApp `tel:` | Grosir dan reseller | - |
| Hubungi kami | Penutup | link (tombol utama, tinta) | `/id/kontak` | Mampir ke outlet | Mengulang header Kontak di akhir halaman |

Halaman Kontak (F-06 dan F-09, 2026-12-04). Header sama dengan Produk; Kontak aktif. Cetak biru `docs/design/sections/kontak.md`. Tautan "Lihat lokasi dan kontak" di Produk dan Menu kini menuju `#lokasi`.

| Label | Lokasi | Jenis | Tujuan | Fungsi | Alasan bila mengulang |
| --- | --- | --- | --- | --- | --- |
| Chat WhatsApp | Kepala | link (tombol utama, emas) | `wa.me` berpesan `contacts.head.whatsappMessage`, tab baru; tanpa WhatsApp jatuh ke `tel:` | Aksi utama halaman | - |
| Telepon {nomor} | Kepala | link | `tel:` | Telepon langsung | Hanya bila tombol utama WhatsApp; tanpa WhatsApp telepon menjadi tombol utama |
| Buka di Google Maps | Kunjungi HQ | link (tombol, emas) | Google Maps: alamat teks selama koordinat perkiraan, `lat,lng` sesudahnya (R-083), tab baru | Petunjuk arah | - |
| Kirim pesan | Form | tombol kirim | `POST /api/contact` | Pesan panjang ke kotak masuk `/pesan` | - |
| WhatsApp | Status gagal form | link | `wa.me` yang sama dengan kepala | Jalan keluar saat kirim gagal | Mengulang tombol kepala hanya saat form gagal |
| {Platform} {handle} | Kanal lain, Sosial media | link, tab baru | tautan sosial `https:` dari `/kontak` | Sosial media yang terisi | - |
| Kunjungi toko {toko} | Kanal lain, Toko daring | link, tab baru | halaman toko `https:` | Hanya bila diisi | Sama dengan Produk; halaman ini daftar semua kanal |


### Treatment dan sumber UI

Resep: **minimalism** (permukaan datar, garis rambut, satu aksen), disinkronkan dengan `sync-to-project.mjs --style minimalism`. Claude Design: tidak. Penyisiran tercatat di `docs/design/source-sweep.json` (lima pustaka per slot).

| Slot | Kandidat (demo) | Dipilih | Alasan |
| --- | --- | --- | --- |
| hero-subject | `@react-bits/ModelViewer-TS-TW` (reactbits.dev), `@magicui/floating-3d-particles` (magicui.design/docs/components/floating-3d-particles), `@react-bits/AnimatedContent-TS-TW` (reactbits.dev) | Tulis sendiri: `modules/arah/shared/machine/MachineStage.tsx` | ModelViewer adalah penampil GLB umum dengan orbit bebas; panggung ini butuh bingkai yang sama persis dengan poster Blender, uraian per grup, babak gulir dengan jeda, dan label yang menempel di titik 3D |
| text-effect | `@react-bits/BlurText-TS-TW`, `@magicui/text-reveal`, `@magicui/dia-text-reveal` | Tulis sendiri: topeng baris CSS | BlurText menganimasikan filter (dilarang motion.md aturan 6); text-reveal memudarkan per kata saat gulir, bukan sekali saat dimuat |
| section-background | `@react-bits/LightRays-TS-TW`, `@magicui/light-rays`, `@react-bits/LightPillar-TS-TW` | Tulis sendiri: gradien CSS statis (kolam cahaya, plester) | Kandidat bergerak atau WebGL; CLAUDE.md proyek menolak latar WebGL dan arah ini tenang |
| card | `@magicui/bento-grid` (magicui.design/docs/components/bento-grid), `@react-bits/MagicBento-TS-TW`, `@react-bits/BounceCards-TS-TW` | Acuan `@magicui/bento-grid`, ditulis dengan grid CSS | Butuh satu produk unggulan dan daftar asal di sel bawah; MagicBento membawa sorot dan partikel yang tidak sesuai tesis |
| cta | `@magicui/shimmer-button`, `@magicui/pulsating-button`, `@react-bits/FuseButton-TS-TW` | Tulis sendiri: tombol emas datar | Kilau dan denyut adalah loop pada kontrol (motion.md aturan 4 melarang) |
| annotation | `@magicui/pointer`, `@react-bits/ThoughtLine-TS-TW`, `@react-bits/LineSidebar-TS-TW` | Tulis sendiri: label HTML yang diproyeksikan dari titik 3D | Tidak ada kandidat yang mengikuti titik pada objek 3D |

### Rencana aset

Lihat `docs/design/asset-manifest.md`. Halaman lain memakai aset yang sudah ada dulu: foto kemasan untuk Produk, still grinder untuk Menu, logo Jangkar Keliling untuk tab Keliling, still mesin untuk login. Yang belum ada dan perlu dari owner: foto outlet HQ untuk Kontak dan Tentang (Q-028 menyebut tidak ada foto baru, jadi halaman itu memakai tipografi dan peta). Tidak ada gambar AI untuk tempat, produk, atau orang Jangkar.

### Catatan komposisi dan motion

- Rencana gerak beranda `mixed`: pembuka `interactive` (goyang tipis mengikuti pointer, desktop saja), anatomi `sequence`, seksi sesudahnya `regular` (satu perlakuan masuk).
- Timeline anatomi bersegmen: tiap babak diam dulu 30 persen (label tegak, teks terbaca), lalu kamera berpindah dengan easing menyusuri busur di sekitar titik bidik, tidak menembus mesin. Bagian terurai bergiliran (corong, pelat, panel, bak, siklon). Tempo sama secepat apa pun gulirnya (S-42); lompatan jauh langsung dipindah.
- Ponsel: pembuka memakai still dalam alur (2.5D) sehingga teks tidak pernah melintasi mesin; panggung 3D memudar masuk setelah teks pembuka lewat; selama animasi hanya keterangan pendek tetap di kanan bawah; panggung memudar keluar di akhir anatomi.
- Grinder tidak lagi di panggung 3D A; tempatnya di seksi menu sebagai still 2.5D, karena difoto di bar outlet.
- Reduced motion, Save-Data, dan tanpa WebGL: poster diam dan kartu teks.
- Rincian per komponen di `docs/design/component-mapping.md`.

### Catatan selera, gate tahap 6 (2026-11-30)

Ferdi melihat beranda `/arah/a` dan login di localhost, lalu memilih "Perbaiki dulu". Kata-katanya, verbatim:

"saya sudah melihat dari web utamanya dan login, yang kurang itu di ukuran desktop scroll masih patah patah, kedua animasi pergerakan scroll terlalu kaku dan monoton (terasa hambar) - pergerakan kamera kurang cinematic dan effeck kinetik atau effect yang lain, termasuk filosofi mesin terlepas itu apa? agak kurang, ketika animasi scroll ketika berhakhir dan memasuki section tetap scroll 3d tiba tiba menghilang, buatlah animasi scroll memiliki pijakan scrub akhir sandar ketika animasi berakhir agar ketika animasi berakhir kelihatan tidak aneh, ke empat, kedalaman antara 3d, bayangan dan ruangan kurang terasa feelnya, hanya berlatar putih begitu dan bayangan lalu texture mesin seperti plastik/kartun, ke 5 di ukuran hp ruang untuk 3d (diarea bawah) terlalu sedikit dan tertutup mask, untuk hero agak dilebihkan sedikit di ukuran hp tak apa, pada bagian grinder - bayanga grinder aneh, lalu seperti ada kubus kotak di bawah grinder yang entah apa itu, lalu di grinder itu ada logo, coba lihat ada logo jangkar dan ada bentuk seperti lupis, aturlah pov agar keduanya terlihat, lalu dibagian animasi support pendukung di text, munculnya elemen/component harus di tingkatkan, terakhir pastikan semuanya siap diawal, karena saya tadi coba lihat bagian contoh 3d itu saat web pertama dibuka memuat bayangan dan sepersekian detik bayangan itu hilang dan 3d object beruba texturenya, nah maka dari itu pastikan semuanya siap dari awal untuk animasi resource dan data lainnyya, lalu dibagian login juga bisa ga di akalain biar ga mesin roaster doang, ditambahin atau diganti atau di polis gimana gitu biar ga terlalu keliat kalau \"jangkar ini terlalu memamerkan mesin roasternya\""

Yang ditolak: gulir yang patah dan kaku, 3D yang lenyap di akhir babak, latar putih polos tanpa ruang, material yang tampak plastik, mask yang menutup mesin di ponsel, bayangan yang berkedip saat muat, dan login yang hanya memamerkan mesin. Rincian perbaikan: `docs/tahap-6-perbaikan.md`.

### Catatan selera, masukan owner 2026-12-01 (gate visual F-01 dibuka ulang)

Owner melihat beranda F-01 lewat Ferdi. Kata-katanya, apa adanya seperti disampaikan Ferdi:

1. Sinematik pembuka "terlalu menjual mesin roaster, terlalu menunjukkan mesin, seolah menjual mesin roaster". Animasi tetap boleh, tapi beranda cukup versi singkat yang keren. Proses roasting yang panjang (babak corong, drum, bak, siklon) pindah ke halaman Tentang untuk menunjukkan proses sangrai.
2. Seksi "Dari satu roastery" (hub, satu pusat dan empat kartu): terlalu kaku, kotak-kotak, monoton.
3. Login kurang polish: hanya mesin roaster tanpa pemanis lain.
4. Beranda kurang elemen pendukung; situs hanya bergantung pada aset logo, grinder, dan mesin roaster.

Arahan Ferdi untuk revisinya: pembuka singkat "fokus ke kopi dan Jangkar sebagai industri (biji, sangrai, cangkir, asal), mesin boleh tampil tapi bukan bintang tunggal dan tidak seperti iklan mesin"; gambar pendukung dari generator lokal dalam batas Q-028 (boleh: biji kopi generik, tekstur karung goni, kayu, kertas, uap, ceri kopi dan daun, latar abstrak cahaya dan bayangan sesuai palet); "slice dan tata letak yang sudah saya setujui tetap acuan".

Yang ditolak: pembuka yang menjadikan mesin bintang tunggal dan terasa seperti iklan mesin, sinematik beranda yang panjang, hub berupa pusat dan empat kotak sejajar, login yang hanya berisi mesin, dan beranda yang hanya bersandar pada logo, grinder, dan mesin.

Akibat untuk arah A: tesis katalog teknik dan palet tetap, tetapi gagasan visual "mesin sangrai Jangkar itu sendiri" (Tujuan halaman, butir 3) diusulkan berganti menjadi "kopinya sendiri yang berubah di tangan Jangkar". Usulan, enam arah, dan rekomendasinya di `docs/design/revisi-beranda.md`; pilihan Ferdi dicatat di sini sesudah sesi eksekusi E1.

**Pilihan Ferdi (sesi E1, 2026-12-01).** Enam slice di `/arah/revisi`, dinilai Ferdi di localhost.

- Pembuka: **P1 "Biji jadi jangkar"**. Biji hijau dari sembilan arah menyusun lambang Jangkar dan tersangrai dalam sekitar 3 s, satu babak gulir 1,3 s menuang ke Produk, tanpa mesin. Catatan Ferdi: "tambahkan polish croping di background", diperjelas sebagai tepi bayang daun (bayang daun tidak boleh terbaca sebagai persegi). Ditolak: P2 "Tangga sangrai".
- Hub "Dari satu roastery": **H2 "Peta jalur", dengan mesin**. Catatan Ferdi: "besarkan sedikit mesinnya, lalu juga entah dimana kamu nanti menaruh mesin jangan sampai mesin 3d ini sia sia tidak terpakai". Still mesin dibesarkan ke 200 px (ponsel 88 px). Model 3D mesin dipakai penuh di proses sangrai halaman Tentang (F-05). Ditolak: H1 "Riak dari Sako" (pita gelap) dan H2 tanpa mesin.
- Login: **L1 "Meja sampel"** (ranting ceri, tumpuk biji hijau dan sangrai, jejak biji, uap, kertas). Ditolak: L2 panel gelap dengan lambang dari biji.
- Elemen pendukung: **S1 "Satu keluarga: biji, daun, uap"** di seksi Produk, Menu, Tentang, dan Kontak, aditif tanpa menata ulang. Ditolak: S2.

Gagasan visual arah A berganti dari "mesin sangrai Jangkar itu sendiri" menjadi "kopinya sendiri yang berubah di tangan Jangkar" (Tujuan halaman butir 3). Mesin tetap tampil sebagai penanda Roastery Sako di hub beranda dan sebagai subjek proses di halaman Tentang.

### Catatan selera, pembuka diganti 2026-12-01 (pembuka cangkir)

Sebelum P1 dibangun Ferdi mengganti subjek pembuka. Kata-katanya: "ubahlah main objectnya menjadi 2.5d cangkir kopi transparant HD berlogo jangkar dan seolah kopi itu tertuang keluar"; "animasi idle loop pada cairan kopinya"; susunannya "hampir sama seperti "pure zero" yang cangkir kopi ditengah, tidak ada mesin".

- Subjek: cangkir kaca bening bergagang, kopi hitam tertuang keluar dalam satu gelombang, logo Jangkar emas. HD, detail, kamera dan 2.5D mengikuti mouse, cairan beridle terus.
- Susunan: template Soda "Pure Zero" (referensi workbench L-05 dan S-26): produk besar miring di tengah, teks mengelilingi, bahan pendukung di kedalaman berbeda.
- Tanpa mesin di pembuka; mesin tetap di hub peta jalur dan proses Tentang (F-05). Gulir tidak dikunci.
- **Pengecualian Q-028 atas keputusan Ferdi:** cangkir kaca polos dari generator lokal, logo asli (`jangkar-coffee-reference/logo.png`) ditempel sesudahnya. Tidak ada logo atau merek yang digenerate. Disarankan Ferdi memberi tahu owner.
- Mock suasana dari Ferdi (cangkir putih dengan mesin) hanya contoh, bukan acuan isi.

Blueprint: `docs/design/pembuka-cangkir.md`.
