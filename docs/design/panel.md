# Panel admin: sistem, komposisi, dan peta halaman (F-10 sampai F-24)

Ditulis 2026-12-07 (Opus 5.5, effort medium). Keputusan Ferdi: SATU arah, tanpa pilihan dan tanpa slice
pembanding. Dasarnya arah A "Lantai sangrai" (`docs/design/direction.md`) dan token crest yang sudah ada di
`apps/web/app/admin.css`. Ketepatan datang dari pemetaan: inventaris kode (bagian 1), tangkapan keadaan
sekarang di `.screenshots/panel/*-sebelum.png` (1440 dan 390, login sungguhan ke API :4000, alat
`tools/web/capture-panel.mjs`), lalu sistem (bagian 2), pola (bagian 4), dan tabel per halaman (bagian 5).
Login L1 tidak disentuh.

Urutan kerja: dokumen ini, lalu dua halaman acuan di kode produksi (Ringkasan situs dan Menu utama), gate visual
setuju atau revisi, lalu spec panel lewat `/wb-feature` dengan gelombang per jenis halaman.

## 1. Temuan inventaris yang mengubah rencana

Dari laporan `codebase-explorer` 2026-12-07 (rujukan baris ada di laporan; ringkasan di sini):

| No | Temuan | Akibat bagi redesign |
| --- | --- | --- |
| T1 | API menegakkan peran lewat `requireRole`, bukan `requirePermission`. Matriks `permissions.ts` hanya dipakai `/auth/me` dan penyaring sidebar | Panel menyembunyikan aksi lewat `useSession().can(...)`; pagar tetap di server. Tidak mengubah API |
| T2 | Web tidak menyembunyikan satu pun tombol tulis untuk staff, kecuali hapus pesan. Staff melihat Tambah, Ubah, Hapus di Kategori, Menu, Produk roastery, Outlet, lalu menerima 403 | Setiap aksi di bagian 5 dipasangi izinnya. Staff yang membuka alamat halaman owner melihat keadaan "tanpa akses", bukan form |
| T3 | Staff tidak punya jalur UI untuk tanda habis (F-16, alur 4). `useToggleSoldOut` dan `PATCH /products/:id/sold-out` sudah ada, tidak dipakai | Sakelar Tersedia atau Habis di tiap baris Menu utama, untuk owner dan staff. Dibangun di halaman acuan |
| T4 | Form Kategori punya medan slug wajib yang bisa disunting; di mode ubah server membuangnya diam-diam (R-081) | Medan slug dicabut dari form Kategori (gelombang daftar) |
| T5 | Panel Timeline menulis "tahun akhir kosong = sampai kini", situs membacanya SATU tahun | Teks bantuan Timeline diganti (gelombang daftar) |
| T6 | Galat muat tampil sebagai tabel kosong "Belum ada ..." di sebelas halaman | `DataTable` menerima keadaan galat; galat tidak pernah tampil sebagai kosong |
| T7 | `AdminShell` menampilkan layar kosong pada galat selain 401 dan 403 | Kerangka menampilkan keadaan galat dengan tombol coba lagi |
| T8 | Sidebar ponsel tanpa Escape, tanpa `inert`, tanpa perangkap fokus | Diperbaiki di gelombang kerangka |
| T9 | `MediaUploadField` menghapus berkas dari storage sebelum form disimpan | Penghapusan ditunda sampai simpan (gelombang form) |
| T10 | Pemetaan galat server ke medan berbeda per halaman (tiga pola), toast menampilkan pesan API mentah | Satu pola: kode galat ke kamus, ke medannya, tab bahasa bertanda jumlah galat |
| T11 | Dashboard: warna grafik abu dingin hardcode, kode aksi audit mentah (`create`, `login`), teks galat menyebut nama variabel lingkungan, negara kecil di luar enam teratas tidak tampil di mana pun | Dibangun ulang di halaman acuan |

Yang tetap benar dan dipertahankan: empat overlay memegang `onClose` lewat ref, `useWatch` di `ProductImageField`,
sonner kanan atas, sidebar satu grup dropdown dengan `useSyncExternalStore`, peta choropleth SVG, `trackingConfigured`.

## 2. Sistem panel

### 2.1 Gagasan

Panel adalah meja kerja di roastery yang sama dengan halaman masuk L1: kertas putih hangat, garis rambut, angka
yang dicetak rapi seperti lembar sangrai. Tesis arah A ("katalog teknik yang dicetak rapi") dibawa ke data: tiap
angka punya satuan dan pertanyaan, tiap daftar terbaca seperti lembar catatan. Resep `minimalism`: kartu datar
bergaris, tanpa bayangan kecuali overlay.

### 2.2 Kerangka

- **Sidebar** 248 px plester (`--a-sidebar`), tetap. Urutan grup tetap (Ringkasan, Navigasi menu sebagai
  satu-satunya grup dropdown, Katalog, Isi situs, Akun). Label grup Geist 600 huruf kapital 0.08em, bukan mono.
  Penanda halaman aktif tiga lapis (latar, garis emas kiri 2 px, bobot), sudah ada. Kaki sidebar: nama, peran,
  tombol Keluar. Pengalih "Kelola situs" dan "Bisnis" menunggu halaman BI pertama.
- **Ponsel** (di bawah 1024 px): sidebar menjadi laci kiri 264 px dengan scrim, Escape menutup, `inert` saat
  tertutup, fokus kembali ke tombol menu (T8). `data-check="nav-toggle"` dan `"nav-menu"`,
  `data-nav-pattern="drawer"`.
- **Kepala halaman** lengket: judul Archivo 800 lebar 112, 1.35rem di desktop dan 1.1rem di ponsel, satu kalimat
  tujuan di bawahnya, dan SATU aksi utama di kanan (`data-check="primary-action"`), hanya bila peran boleh. Di
  ponsel aksi utama tetap di kanan kepala dengan label pendek ("Tambah"), tinggi 44 px.
- **Badan**: padding 28 px desktop, 16 px ponsel; lebar konten maksimal 1320 px, rata kiri.

### 2.3 Grid

- Baris (`adm-row`) dengan rasio bervariasi: `1`, `70-30`, `60-40`, `30-70`, `stat`. Semua anggota satu baris
  sama tinggi; isinya yang menggulung (`data-fixed`).
- Di bawah 1100 px baris rasio menjadi satu kolom kecuali yang ditandai `data-keep="2"` (dua kartu kecil yang
  tetap berdampingan sampai 560 px).

### 2.4 Kepadatan tabel

- Baris 48 px di desktop (padding 10 dan 14 px, teks 0.84rem), 56 px di layar sentuh karena kontrol 44 px.
- Kepala tabel lengket, Geist 600 huruf kapital 0.06em 0.7rem, latar `--a-surface-2`.
- Kolom angka rata kanan dan `tabular-nums`. SKU Geist Mono. Teks panjang dipotong satu baris dengan judul penuh
  di `title`.
- Aksi baris berupa tombol ikon yang terlihat di setiap baris, dengan `aria-label` dan tooltip; tanpa menu "⋯".
  Klik baris membuka form ubah bagi yang boleh mengubah; bagi yang tidak boleh, baris tidak bisa diklik.
- Daftar kecil (di bawah 100 baris, seperti menu outlet 36 item) dimuat utuh lalu dikelompokkan dan disaring di
  klien; daftar yang tumbuh (pesan) tetap berhalaman 20.

### 2.5 Tipografi angka

- Angka kunci: Archivo 800 lebar 112, `tabular-nums`, 2.25rem di desktop dan 1.9rem di ponsel, satuan di
  sampingnya dalam Geist 500 0.8rem warna teks sekunder ("3.056 muat halaman").
- Angka di tabel dan daftar: Geist 500 `tabular-nums`. Rupiah ditulis "Rp 12.000"; catatan harga ("19k / 100gr")
  tampil apa adanya.
- Tanggal di dalam `<time>`; tanggal pendek "07 Des", dengan jam "07 Des, 21.46".

### 2.6 Satu aksen per layar

Emas antik `--a-accent` hanya untuk: isi tombol utama (satu per layar), tab bahasa terpilih, dan seri utama grafik.
Sejak polish putaran 1 halaman aktif sidebar tidak lagi bergaris emas; penandanya chip ikon tinta (bagian 10).
Seri kedua grafik memakai tinta (`--a-text`) bergaris putus, bukan emas kedua. Lencana memakai nada semantis (ok,
warn, danger, muted); kategori dan kelompok memakai muted. Maroon hanya di lambang. Satu ubin gelap (tinta) paling
banyak per layar, untuk hal yang sedang terjadi.

### 2.7 Keadaan

| Keadaan | Tampilan | Komponen |
| --- | --- | --- |
| Memuat | Kerangka berbentuk isinya (baris tabel, angka, grafik), tanpa angka "..." | `adm-skel` |
| Kosong | `StateIllustration` dari workbench (polish putaran 1): map berkertas, atau adegan per halaman (keranjang untuk menu dan produk, papan klip untuk kategori dan isi, kalender untuk timeline, orang untuk pengguna, kotak masuk untuk pesan, grafik untuk kunjungan dan asal pengunjung); judul, satu kalimat, paling banyak satu aksi | `EmptyState` (`illustration`), `ListBoard` (`empty.illustration`) |
| Tidak ada hasil | Kalimat dengan kata kunci dan tombol "Hapus saringan" | `EmptyState` varian cari |
| Galat | Map dengan kertas sobek dan tanda seru merah, kalimat sehari-hari tanpa nama variabel atau kode, tombol "Coba lagi" yang memanggil ulang kueri | `ErrorState` |
| Tanpa izin | Halaman owner yang dibuka staff: "Halaman ini khusus owner", tautan ke Ringkasan situs. Form tidak dirender | `NoAccess` baru, dipasang lewat prop `permission` di `AdminShell` |
| Galat kerangka | Sesi gagal dimuat selain 401: kalimat dan tombol "Muat ulang", bukan layar kosong | `AdminShell` |

Keadaan berjalan (simpan, hapus, ubah tanda habis) diumumkan toast sonner kanan atas; perubahan sakelar
dioptimistis dan kembali bila server menolak, dengan toast yang menyebut itemnya.

### 2.8 Gerak

Tenang. Overlay masuk dengan keyframe yang sudah ada; sakelar habis bergeser 160 ms. Polish putaran 1 menambah
gerak yang dirancang, semuanya sekali dan tanpa loop: pil aktif sidebar meluncur 220 ms ke tautan baru, jempol
segmen meluncur 240 ms, ilustrasi keadaan naik sekali (900 ms) dan mengipas saat bloknya disorot atau difokus, kartu
Hari ini masuk sekali di bawah 900 ms (bagian 10). Tidak ada loop latar di panel (aturan dashboard-signature).
`prefers-reduced-motion` mematikan semuanya dan menampilkan keadaan akhir.

## 3. Komposisi Ringkasan situs (design-composition)

### 3.1 Brief

Owner dan staff membuka panel di sini setiap hari. Yang harus mereka bawa: apa yang perlu ditindak sekarang, lalu
apakah situs dikunjungi dan isinya lengkap.

Isi nyata (`GET /stats/overview`, dibaca 2026-12-07): pesan baru 2 dari 3; produk 40, tayang 40, roastery 4, habis 0;
kategori, outlet 1; kunjungan per hari 30 hari (muat halaman dan pengunjung berbeda; total 3.056, puncak 860 pada
01/12, hari ini 330); kunjungan per negara 47 negara, "tidak diketahui" 1.373; kelengkapan terjemahan per entitas
(produk 40 dari 40, kategori, outlet); item per kanal (outlet 38, keliling 10); 10 jejak perubahan terbaru (masuk
panel, buat, ubah, hapus); `trackingConfigured`. Nama pengguna dan peran dari `/auth/me`.

Hubungan di dalam isi: (a) urutan waktu (kunjungan per hari); (b) satu angka kunci (kunjungan 30 hari) dan satu
"sekarang" (hari ini); (c) sebaran tempat (negara); (d) bagian dari keseluruhan (terjemahan EN dari total, item per
kanal); (e) peristiwa berurutan (jejak); (f) daftar tindakan (pesan baru, item habis, terjemahan kurang, pencatat
mati).

### 3.2 Arah

| | A. Meja pagi | B. Lembar sangrai | C. Peta dulu |
| --- | --- | --- | --- |
| Gagasan | Pembuka berkata-kata: tanggal, sapaan, satu kalimat keadaan, daftar "perlu perhatian" dengan aksi; di bawahnya bento angka dan grafik menurut peringkat | Seluruh halaman satu lembar bergaris tanpa kartu: pita angka dipisah garis rambut, grafik selebar lembar, catatan di kolom kanan seperti log sangrai | Peta dunia besar sebagai pembuka, angka negara mengelilinginya, sisanya di bawah |
| Makna | Tiap blok menjawab pertanyaan peran; daftar perhatian adalah satu-satunya tempat angka tindakan | Kuat secara merek, tetapi semua angka sama bobot; tidak ada yang menunjuk tindakan | Negara adalah data paling sekunder bagi staff; menonjolkan yang paling jarang ditindak |
| Kejelasan | Fokus jelas: perhatian dulu | Rapi, fokus lemah | Fokus salah |
| Ponsel | Tumpuk alami, daftar perhatian di atas | Lembar jadi daftar panjang tanpa pengelompokan | Peta kecil tak terbaca di 360 |
| Biaya | Sedang, memakai recharts dan peta yang ada | Sedang | Rendah |

**Pilihan: A "Meja pagi"**, dengan bahasa visual B (garis rambut, angka tercetak) di dalam kartunya. Alasannya: kedua
peran datang ke sini untuk tahu apa yang harus dikerjakan; staff tidak membaca peta, ia membaca "2 pesan baru" dan
"0 item habis". B dipakai sebagai tekstur, bukan sebagai tata letak, dan C ditolak karena menaruh data paling jarang
ditindak di tempat paling mahal. Kelas C, diputuskan di sini tanpa ditanyakan (keputusan Ferdi).

### 3.3 Cetak biru

Peringkat: (1) perlu perhatian, (2) kunjungan 30 hari dan hari ini, (3) asal pengunjung, (4) kesiapan isi (terjemahan
dan kanal), (5) jejak perubahan.

```
1440 (badan 1130 px)
┌ Pembuka (data-check=opening) ───────────────────────────────────────────────┐
│ SENIN, 7 DESEMBER 2026                          │ Perlu perhatian            │
│ Selamat malam, Pemilik                          │ ● 2 pesan baru      Baca → │
│ Dua pesan menunggu dibaca. Menu lengkap.        │ ○ Item habis: tidak ada    │
│ [Baca pesan]  (primary-action)    bayang daun ▒ │ ○ Terjemahan EN lengkap    │
└─────────────────────────────────────────────────┴────────────────────────────┘
┌ Kunjungan situs (chart, 70) ────────────────────┐ ┌ Hari ini (ubin tinta) ───┐
│ 3.056 muat halaman · 30 hari                    │ │ 330 muat halaman         │
│ ─── garis emas muat, putus tinta pengunjung     │ │ 41 pengunjung berbeda    │
│ batas: muat halaman, bukan orang                │ │ ▁▂▁▃▁▇▂ 7 hari           │
│                                                 │ ├ Menu per kanal ──────────┤
│                                                 │ │ Outlet   ████████ 38     │
│                                                 │ │ Keliling ██ 10           │
└─────────────────────────────────────────────────┘ └──────────────────────────┘
┌ Asal pengunjung (60) ────────────────────────────┐ ┌ Kesiapan isi (40) ───────┐
│ peta choropleth          │ 1 Tidak diketahui 1.373│ │ Produk   40/40 EN ▮▮▮▮▮  │
│                          │ 2 Amerika Serikat  …  │ │ Kategori  6/6 EN         │
│ legenda                  │ … semua negara, gulir │ │ Outlet    1/1 EN         │
└──────────────────────────┴───────────────────────┘ │ Katalog: 40 tayang dari  │
                                                     │ 40, 4 roastery, 1 outlet │
┌ Perubahan terakhir (1) ───────────────────────────┴──────────────────────────┐
│ 07 Des, 21.46  Masuk panel     elmaritza@…                                    │
└──────────────────────────────────────────────────────────────────────────────┘
```

| Elemen | Peran | Anatomi (`data-widget`) | Alasan |
| --- | --- | --- | --- |
| Pembuka | jangkar | `opening` | Sapaan, tanggal, kalimat keadaan, aksi utama yang berubah menurut keadaan (Baca pesan bila ada pesan baru, selain itu Buka menu utama) |
| Perlu perhatian | anggota pembuka | daftar tindakan | Satu-satunya tempat angka pesan baru dan item habis. Baris hanya tampil bila relevan kecuali dua baris tetap (pesan, habis) supaya "tidak ada" juga terbaca. Pencatat mati muncul di sini sebagai baris danger |
| Kunjungan situs | angka kunci dan tren | `chart` | Total 30 hari di kepala kartu, garis emas muat halaman, garis tinta putus pengunjung berbeda. Dua batas R-086 tertulis di kakinya |
| Hari ini | ubin gelap satu-satunya | `sparkline` | Hal yang sedang terjadi: muat halaman dan pengunjung berbeda hari ini, tujuh batang hari terakhir tanpa sumbu |
| Menu per kanal | bagian keseluruhan | `pill-bars` | Dua nilai tanpa sumbu; batang dari panjang relatif, angka tertulis |
| Asal pengunjung | sebaran | `chart` (peta) dan daftar | Peta choropleth tetap; daftar semua negara bergulir di sampingnya, termasuk yang terlalu kecil digambar, sehingga catatan "lihat daftar" benar |
| Kesiapan isi | bagian keseluruhan | `divider-stat` | Terjemahan per entitas "40 dari 40 punya versi EN" dengan bilah, nama entitas dalam bahasa manusia; di bawahnya ringkasan katalog satu kalimat |
| Perubahan terakhir | peristiwa | `activity` | Daftar, bukan tabel: waktu, kalimat aksi dalam bahasa Indonesia ("Masuk panel", "Mengubah produk"), pelaku. Tidak meluap di ponsel |

Lapisan: latar halaman, kartu, dan satu dekorasi: bayang daun (`/kopi/bayang-daun.webp`) di sudut kanan pembuka,
opasitas 0.12, memudar ke tepi, `aria-hidden`. Makna: meja yang sama dengan halaman masuk L1. Tanpa gerak.

Ponsel 390 dan 360:

| Elemen | Penempatan | Alasan |
| --- | --- | --- |
| Pembuka | `stack`: tanggal, sapaan, kalimat, aksi selebar layar, lalu daftar perhatian | Tindakan tetap di layar pertama |
| Bayang daun | `fit`, dipotong tepi kanan atas | Tetap di bawah teks, kontras teks utuh |
| Kunjungan | `fit` selebar layar, tinggi grafik 200 px, angka di atas | Inti |
| Hari ini dan Menu per kanal | `fit` berdampingan dua kolom di 390, bertumpuk di 360 | Dua blok kecil sama tinggi |
| Asal pengunjung | `stack`: peta, lalu daftar negara bergulir setinggi 240 px | Daftar adalah pembawa makna |
| Kesiapan isi | `fit` | |
| Perubahan terakhir | `condense`: dua baris per peristiwa (kalimat; waktu dan pelaku) | Tabel empat kolom meluap di 390 (tangkapan sebelum) |

Keadaan: memuat dengan kerangka per kartu; galat satu `ErrorState` di atas, kartu tidak dirender kosong; tanpa
kunjungan "Belum ada kunjungan tercatat" dengan ilustrasi; pencatat mati baris danger di perhatian dan catatan di
kartu kunjungan. Tanda layout check: `data-page="dashboard"`, `data-check="opening"`, `data-check="widget"` dengan
`data-widget` di tiap kartu. Angka muncul sekali: total 30 hari hanya di kartu kunjungan, hari ini hanya di ubin,
pesan baru hanya di perhatian.

## 4. Pola per jenis halaman

### 4.1 Daftar (Kategori, Menu utama, Menu keliling, Produk roastery, Outlet, Timeline, Pengguna)

- Kepala halaman: judul, kalimat tujuan, aksi utama "Tambah ..." (owner).
- Kartu daftar mengisi sisa layar (`data-fixed="fill"`). Bilah alat: cari, saringan cepat sebagai tombol bersegmen
  dengan jumlah ("Semua 36", "Habis 0", "Tanpa kategori 1"), tanpa tombol aksi kedua.
- Daftar yang punya kelompok di situs dikelompokkan sama di panel (menu outlet per kategori menurut urutan
  kategori; menu keliling Coffee dan Non-Coffee); kepala kelompok lengket dengan jumlah.
- Ponsel: baris tabel menjadi baris daftar dua tingkat (nama dan angka di baris pertama, keterangan di baris kedua),
  kontrol utama baris di kanan 44 px, ubah lewat ketuk baris, hapus pindah ke kaki form ubah. Tidak ada gulir
  samping.

### 4.2 Form (Outlet ubah, SEO, Kontak dan sosial, Profil)

- Halaman form berupa kartu-kartu bagian dengan judul dan satu kalimat, satu kolom 720 px, label di atas medan,
  contoh di placeholder.
- Satu bilah simpan di bawah badan (bukan `adm-drawer-foot` di dalam kartu); tombol Simpan adalah aksi utama layar.
  Bilah lengket hanya selama ada perubahan; bilah bersih duduk di tempatnya di bawah form, dan tombolnya yang
  nonaktif netral bergaris tepi selebar isinya, bukan emas pucat selebar penuh (T27, catatan gate 2026-12-08).
- Form yang hanya boleh dilihat (staff di Outlet) memakai `fieldset disabled`: medan berlatar redup, bertepi
  putus-putus, kursor larangan, tanpa bilah simpan.
- Medan dari kanan ke kiri tidak pernah berdampingan di ponsel.

### 4.3 Form dua bahasa dengan `LocaleTabs` (Kategori, produk, Outlet, Timeline, SEO, Isi situs)

- Tab Indonesia dan English selalu di atas medan yang bergantung bahasa; medan yang tidak bergantung bahasa selalu
  di bawah tab dalam blok "Berlaku untuk dua bahasa" (termasuk tahun Timeline, T10).
- Tab yang memuat galat membawa jumlah galat ("English · 1") dan galat pertama mendapat fokus, karena galat di tab
  tersembunyi kini tidak terlihat.
- Isi situs: label manusiawi dari kamus label medan, kunci mentah (`home.hero.lede`) hanya sebagai teks kecil di
  bawahnya; daftar seksi dikelompokkan per halaman situs (Beranda, Produk, Menu, Tentang, Kontak), seksi lama yang
  menunggu dihapus saat rilis ditandai "Arsip, dihapus saat rilis".
- Overlay: `FormDrawer` kanan untuk form produk, kategori, outlet; `FormDialog` untuk form lebih dari tiga medan
  yang pendek (Timeline, sosial, pengguna); `ConfirmDialog` sampai tiga medan dan konfirmasi.

### 4.4 Pesan

- Daftar berhalaman 20, baris baru bertitik dan tebal (dua penanda, bukan warna saja), saringan status bersegmen
  dengan jumlah, cari.
- Ketuk baris membuka `DetailDrawer` bawah 85 % (aturan proyek), menandai dibaca, aksi status bersegmen dan "Balas
  lewat email" sebagai aksi utama drawer. Hapus hanya owner.

## 5. Tabel per halaman

Kolom "Aksi per peran": O = owner, S = staff. Semua aksi tulis yang tidak boleh untuk peran itu TIDAK dirender.

| Halaman | Tujuan | Di atas lipatan (1440) | Komponen | Aksi per peran | Keadaan khusus | Ponsel 390 dan 360 |
| --- | --- | --- | --- | --- | --- | --- |
| Ringkasan situs `/dashboard` (F-13) | Tahu apa yang perlu ditindak, lalu kunjungan dan kesiapan isi | Pembuka dengan perhatian, kunjungan, hari ini, kanal | Bagian 3 | O dan S: lihat; aksi utama ke Pesan atau Menu | Pencatat mati sebagai baris perhatian | Bagian 3.3 |
| Kategori `/category` (F-14) | Mengatur kelompok menu dan urutannya | Daftar kategori menurut urutan dengan jumlah item | Daftar, `FormDrawer` dua bahasa tanpa slug (T4) | O: tambah, ubah, hapus. S: lihat | Kategori kosong ditandai "Belum ada item"; hapus menyebut jumlah item yang jadi tanpa kategori | Baris daftar: nama dan jumlah, status di baris kedua |
| Menu utama `/menu` (F-15, F-16) | Mengatur menu outlet; menandai habis | Saringan cepat, kelompok kategori pertama dengan sakelar habis | Daftar berkelompok, sakelar habis, `FormDrawer` produk | O: tambah, ubah, hapus, tanda habis. S: tanda habis | Kelompok "Tanpa kategori, tidak tampil" di urutan pertama dengan penjelasan (R-079); baris habis dicoret dan berlabel (R-078) | Halaman acuan, bagian 6 |
| Menu keliling `/keliling` (F-17) | Menyusun item armada | Kelompok Coffee dan Non-Coffee dengan jumlah, aksi Keluarkan | Daftar berkelompok, `ImportFromMenuDialog` sebagai `FormDialog` berdaftar | O: impor, keluarkan, buat, ubah. S: impor, keluarkan, sakelar habis | Kelompok dari slug `non-coffee` (R-080), dijelaskan sekali di kepala | Baris daftar, Keluarkan sebagai tombol ikon 44 px berlabel |
| Produk roastery `/ecommerce` (F-18) | Mengatur produk kemasan dan tautan toko | Kartu daftar dengan gambar kecil, harga, tautan toko | Daftar bergambar (identitas entitas), `FormDrawer` dengan gambar dan tautan | O: tambah, ubah, hapus. S: lihat | Tanpa tautan: "Tombol toko di situs tidak aktif" (R-082); harga kosong ditulis "Belum ada harga", bukan Rp 0 | Baris dengan gambar 48 px |
| Outlet `/outlet` (F-19) | Menjaga data HQ benar | Form HQ langsung (satu baris data), bukan daftar | Form halaman dua bahasa, peta pratinjau statis dari koordinat | O: ubah, tambah outlet. S: lihat (form baca saja) | Koordinat perkiraan: catatan bahwa tombol arah memakai alamat (R-083) | Satu kolom, bilah simpan lengket |
| Isi situs `/content` (F-20) | Menyunting teks dan gambar per halaman situs | Daftar seksi per halaman di kiri, editor di kanan | Daftar dan form dua bahasa, label manusiawi | O: simpan per seksi. S: tanpa akses | Seksi arsip ditandai; simpan hanya mengirim medan yang berubah | Daftar seksi menjadi pemilih di atas editor |
| Timeline `/timeline` (F-21) | Mengatur tonggak perjalanan | Daftar tonggak urut tahun | Daftar, `FormDialog` dua bahasa, tahun di blok bersama | O: semua. S: tanpa akses | Teks bantuan "tahun akhir kosong berarti satu tahun" (T5) | Baris daftar |
| SEO `/seo` (F-22) | Metadata pencarian | Kartu teks dua bahasa | Form halaman dua bahasa, tiga unggah gambar | O: simpan. S: tanpa akses | Izin indeks mati: peringatan danger di atas bilah simpan | Satu kolom |
| Kontak dan sosial `/kontak` (F-23) | Nomor, surel, alamat, tautan | Kartu kontak, kartu sosial | Form halaman, daftar sosial dengan ikon platform | O: semua. S: tanpa akses | Toko Shopee dan Tokopedia di kelompok sendiri, terpisah dari sosial | Satu kolom |
| Pesan `/pesan` (F-24) | Membaca pesan masuk | Daftar pesan, baru di atas | Bagian 4.4 | O: baca, status, hapus. S: baca, status | Kosong: "Belum ada pesan" dengan ilustrasi | Baris dua tingkat: pengirim dan waktu; potongan pesan |
| Profil `/profil` (F-11) | Nama dan kata sandi sendiri | Kartu nama, kartu kata sandi | Form halaman | O dan S | Kata sandi lama wajib hanya bila mengganti (R-084) | Satu kolom |
| Pengguna `/pengguna` (F-12) | Mengelola akun panel | Daftar akun dengan inisial, peran, status | Daftar dengan identitas (inisial), `FormDialog` | O: semua kecuali yang dilindungi R-084. S: tanpa akses | Aksi terlarang tampil mati dengan alasan tertulis, bukan hanya `title` | Baris dua tingkat |

## 6. Halaman acuan kedua: Menu utama

Dipilih karena paling padat dan dipakai staff setiap hari (alur 4).

- **Data**: `GET /products?ecommerce=false&perPage=100` (36 item, satu permintaan) dan `GET /categories?perPage=100`
  untuk nama dan urutan kategori (respons produk hanya membawa `categorySlug`). Pencarian dan saringan di klien.
- **Kepala**: "Menu utama", "Daftar yang dipesan di gerai. Tanda habis langsung tampil di situs." Aksi utama
  "Tambah item menu" (owner).
- **Bilah alat**: cari; saringan bersegmen "Semua", "Habis", "Tanpa kategori", "Belum tayang" dengan jumlah.
- **Kelompok**: "Tanpa kategori" pertama (bila ada) dengan kalimat "Tidak tampil di situs sampai diberi kategori",
  lalu kategori menurut urutannya, kepala kelompok lengket "Signature Series · 4 item".
- **Baris** (desktop): sakelar Tersedia atau Habis (tombol `aria-pressed`, label teks, 44 px), nama dengan lencana
  Favorit dan Signature, SKU mono, kanal (Outlet, Keliling sebagai teks kecil), harga rata kanan, status bila bukan
  Tayang, aksi Ubah dan Hapus (owner). Baris habis: nama dicoret dan lencana "Habis".
- **Ponsel**: baris dua tingkat (nama dan harga; SKU, kanal, status), sakelar di kanan; ketuk baris membuka form
  ubah (owner); hapus ada di kaki form ubah.
- **Keadaan**: memuat kerangka baris; kosong ilustrasi tumpuk hijau dan aksi Tambah (owner); tanpa hasil dengan
  "Hapus saringan"; galat `ErrorState`; sakelar gagal kembali dan toast.

## 7. Penyimpangan dari workbench yang disengaja

| Aturan workbench | Penyimpangan | Alasan |
| --- | --- | --- |
| dashboard-signature: radius kartu 28 sampai 32 px | 14 px kartu, 10 px kontrol, pil untuk lencana (polish putaran 1) | Ferdi: "panel saja, sedang", "tidak semuanya harus se-industri itu". Menyimpang juga dari arah A (radius 3 dan 4 px), tetapi HANYA di panel: situs publik tetap arah A |
| ui-behavior: `DetailDrawer` adalah laci samping | Laci bawah 85 % untuk Pesan | Aturan proyek di CLAUDE.md |
| dashboard-composition: admin paling sedikit empat grup dan tiga grafik | Empat grup, dua grafik bersumbu ditambah peta dan dua anatomi tanpa sumbu | Grafik hanya dari data nyata (CLAUDE.md); tidak ada data ketiga yang layak bersumbu |

## 8. Status halaman (2026-12-08)

Gate visual 13 halaman owner dan staff di 1440 dan 390 LULUS 2026-12-08 (`docs/gate-log.md`,
`.screenshots/panel/*-final-*.png`). Tiga detail dari gate dirapikan di T27: tombol simpan nonaktif, medan staff
yang tampak bisa disunting, celah di bawah form Kontak di 390.

| Halaman | Status |
| --- | --- |
| Ringkasan situs `/dashboard` | Selesai, acuan (bagian 3) |
| Menu utama `/menu` | Selesai, acuan (bagian 6), sakelar habis owner dan staff |
| Produk roastery `/ecommerce`, Menu keliling `/keliling`, Kategori `/category`, Timeline `/timeline`, Pengguna `/pengguna` | Selesai, `ListBoard` |
| Outlet `/outlet` | Selesai, form halaman dengan pratinjau peta (T29); staff baca saja |
| Isi situs `/content` | Selesai, editor seksi dua bahasa |
| SEO `/seo`, Kontak dan sosial `/kontak`, Profil `/profil` | Selesai, form halaman dengan `SaveBar` |
| Pesan `/pesan` | Selesai, daftar berhalaman dan laci bawah |

Ditunda di gate 2026-12-08 lalu dikerjakan di polish putaran 1: lebar konten yang tidak seragam, kartu Katalog yang
melar, daftar negara di desktop. Masih ditunda: pengelompokan Isi situs. Sisi Bisnis (BI) menunggu halaman BI pertama.

## 9. Catatan untuk learning loop workbench

- **`check-layout --storage <berkas>`**: penyesuaian proyek di `.workbench/skills/visual-qa/scripts/check-layout.mjs`
  (2026-12-07) supaya halaman di balik login bisa diperiksa dengan storageState Playwright. Kandidat untuk
  workbench: opsi resmi, dengan peringatan bahwa berkasnya berisi cookie dan tidak boleh di repo.
- **Celah pemeriksa "teks menimpa teks"**: teks yang langsung berada di elemen terpotong (`.adm-sr` dengan `clip`,
  isi `.adm-ellipsis` dengan `overflow: hidden`) terhitung menimpa, karena pemeriksa mengklip kotak teks hanya lewat
  induk teksnya, bukan elemen teks itu sendiri. Di proyek ini teksnya dibungkus `span`; perbaikan sebenarnya di alat.
- **`check-feature-spec` `relations-complete`** gagal untuk laci detail atas entitas tanpa foreign key
  (`contact_message`), karena entitas itu tidak pernah ada di erDiagram. Batas alat, diterima di gate spec panel.
- **Bilah simpan lengket dan tangkapan halaman penuh**: elemen `position: sticky` di tangkapan halaman penuh
  tercetak di posisi viewport dan meninggalkan tempat alurnya kosong. Pola: lengket hanya saat ada perubahan.
- **Butir "Kontras tombol utama dengan latarnya" tidak membebaskan tombol nonaktif** dan hanya membaca warna isi:
  tombol utama nonaktif bergaris tepi gagal 1:1, sedangkan tombol emas dengan `opacity: 0.5` lolos 3,1:1 padahal
  tampilannya pucat. Usul untuk alat: lewati `:disabled` dan `aria-disabled`, dan hitung `opacity` serta tepi.
- **Pemeriksa "Status terpilih terlihat jelas" mengukur elemen terpilih itu sendiri** (isi, tepi 2 px, `::before`,
  warna teks). Penanda yang bergeser sebagai elemen saudara (pil sidebar, jempol segmen) tidak terhitung. Pola panel:
  penanda bergeser hanya tampil selama berpindah (`moving`), lalu elemen terpilih membawa penandanya sendiri (`rest`).
- **Audit perataan sel** (`tools/web/panel-align.mjs`, modul `--interact` untuk `capture-panel`): kandidat pemeriksa
  workbench untuk tabel dan daftar.

## 10. Polish putaran 1 (2026-12-08)

Koreksi Ferdi sesudah T27, tugas P1 sampai P9 di `docs/features/10-panel.md`.

- **Radius panel**: `--a-radius` 14 px (kartu, laci, dialog, bilah simpan), `--a-radius-sm` 10 px (tombol, medan,
  segmen, tautan sidebar), `--a-radius-pill` (lencana, hitungan, chip bulat), `--a-radius-xs` 4 px (tanda kecil).
  Nol radius angka mentah di CSS panel. Situs publik tidak disentuh.
- **Bingkai halaman**: `AdminShell width` `wide` 1180 px (Ringkasan, daftar, Pesan, Isi situs) atau `form` 760 px
  (Outlet, SEO, Kontak, Profil). Kepala dan badan satu bingkai di tengah (`.adm-frame`, `--a-frame`, `--a-pad`), jadi
  tepi kiri judul sama dengan tepi kiri isi. `ListBoard` mengisi bingkai; batas 800 px T4 dicabut.
- **Sidebar**: tanpa garis tepi kiri. Aktif = pil putih bertepi `--a-line-strong`, chip ikon tinta dengan ikon emas
  terang, teks 600; pilnya meluncur dari tautan halaman sebelumnya. Pil hitungan Pesan (belum dibaca) dan Menu utama
  (habis) dari kueri ringkasan bersama (`useOverview`, `staleTime` 60 s; mutasi produk dan pesan membatalkannya); nol
  tidak tampil. Kaki: kartu akun (inisial, nama, surel, chip peran, Keluar).
- **Kartu Hari ini**: angka besar menghitung naik, kalimat "naik/turun N dari kemarin" dengan panah, tujuh kolom
  berujung bulat berlabel hari (hari ini emas), nilai hari ini dan puncak, garis rata-rata putus-putus berlabel,
  garis lengkung dari tujuh nilai yang sama di atas grid titik yang menggambar diri. Entrance hanya bila kartu terlihat
  saat dipasang; di bawah lipatan (ponsel) langsung keadaan akhir. Fungsi murni teruji: `dayChange`, `weekAverage`,
  `weekdayShort`, `arcPath`.
- **Katalog** empat ubin 2x2 setinggi isinya. **Asal pengunjung** 10 teratas plus "Tampilkan semua N negara"
  (`aria-expanded`), peta dan daftar sejajar atas (`originRows`).
- **Segmen** pil dengan jempol tinta; **sakelar Tersedia** tanpa bingkai (kenop dan kata); tab bahasa terpilih
  bertepi 2 px emas gelap.
- **Ilustrasi keadaan**: `shared/components/StateIllustration.tsx` + `state-illustration.css` (port workbench, CSS
  `adm-ill-`). Tumpuk biji tidak lagi dipakai panel kecuali adegan login L1.

