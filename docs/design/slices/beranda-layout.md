# Beranda produksi: pemeriksaan tata letak dan kualitas (F-01, T15)

Tanggal 2026-12-01. Build produksi lokal (`next build`, `next start -p 3207`) dengan API lokal hidup dan basis data sesudah migrasi `20261201_0100_home_content.sql`. Satu kali jalan per pemeriksaan, sesuai cara review Ferdi (`docs/tahap-6-perbaikan.md`).

## Cara menjalankan

`check-layout.mjs` dijalankan lewat pembungkus kecil yang memblokir prefetch RSC ke `/id/produk`, `/id/menu`, `/id/tentang`, `/id/kontak` dan pasangan Inggrisnya. Halaman itu belum ada (F-02 sampai F-06, Q-070), respons 404 prefetch-nya tidak pernah selesai, dan skrip menunggu `networkidle` tanpa batas. Pembungkusnya ada di scratchpad sesi, bukan di repo; tanpa pembungkus pemeriksaan berhenti dengan timeout, bukan dengan temuan. Setelah F-06 selesai, jalankan skrip apa adanya.

Hasil mentah: `docs/design/beranda-layout-check.json`, ringkasan: `.screenshots/beranda-layout-check.md`.

## Hasil check-layout (putaran pertama, sebelum perbaikan)

| Lebar | Butir | Hasil | Tindak lanjut |
| --- | --- | --- | --- |
| 1440, 390 | Kontras tombol utama dengan latarnya (2,36:1) | gagal | Diperbaiki: tepi 1 px `--aa-gold-text` di `.aa-btn` (4,3:1 terhadap `--aa-void`) |
| 1440, 390 | Teks hero di atas latarnya, label tempat 4,1 dan 4,3:1 | gagal | Diperbaiki: label tempat pembuka `#6b5309` |
| 1440 | Sambungan Coffee Industry ke Tentang, potongan keras | gagal | Diperbaiki: gradien Coffee Industry berakhir di `#f4efe7`, warna awal Tentang |
| 1440, 390 | Ukuran subjek di hero 100 dan 143 persen | gagal | Penyimpangan beralasan: mesin besar di tengah layar ponsel adalah arahan Ferdi 2026-11-27 dan lolos gate tahap 6 |
| 1440, 390 | Resolusi poster 1,33x dan 1,16x untuk layar 2x | gagal | Penyimpangan beralasan: poster adalah elemen pembuka yang dimuat pertama; render ulang lebih besar menambah bobot LCP. Diputuskan Ferdi di gate visual |
| 1440, 390 | Gulir cepat ke akhir dalam 5 detik | gagal | Penyimpangan beralasan: pemutar babak berkecepatan tetap (Ferdi 2026-12-01, "seberapa cepat orang scroll, jalannya animasi tetap sama") butuh sekitar 12 detik untuk enam babak |
| 1920 | Lebar isi: proses 23 persen, menu 63 persen | gagal | Proses: kartu babak sengaja sempit di samping mesin. Menu: dibiarkan, dicatat untuk gate visual |
| 1440, 390 | CTA `/id/produk` lewat tiga label | peringatan | Disengaja: tautan header, aksi utama pembuka, dan pengulangan di akhir seksi produk |
| 390 | Kartu babak melayang, pemisahan 1,31:1 | peringatan | Keterangan kanan bawah bawaan slice; dicatat untuk gate visual |

Tiga perbaikan diterapkan sesudah putaran pertama; skrip tidak dijalankan ulang (aturan sekali jalan). Ferdi menilai sisanya di gate visual.

## Pemeriksaan perilaku (Playwright, sekali jalan)

| V | Hasil |
| --- | --- |
| V1, V4 | `/id` dan `/en` dari build: h1 per bahasa dari basis data, `lang` benar, semua tautan berpasangan (`/en/products`, `/en/about`, `/en/contact`, `/en/menu/keliling`, `/en/products#cara-membeli`), tujuh `data-form`, satu h1 |
| V8 | Tidak terukur andal: di Chromium headless WebGL berjalan di renderer perangkat lunak, `requestAnimationFrame` melambat, dan gerakan mulai di luar jendela ukur. Logika pemutar tidak diubah dari slice yang diukur di tahap 6 (1,7 s desktop, 1,35 s ponsel). Kanvas tetap ada di akhir perjalanan, nol galat konsol |
| V9 | 360 px: menu terbuka, fokus di dalam, Tab terkunci (12 kali), Escape menutup dan fokus kembali ke tombol "Navigasi", memilih tautan menutup menu |
| V10, V13 | Desktop dan 360 px, masing-masing gerak dikurangi, Save-Data, dan WebGL dimatikan: `data-static="on"`, tanpa kanvas, poster tampil, enam kartu terbaca dengan paragrafnya, gulir 300 px tidak dikunci, GLB tidak diunduh, nol galat konsol. Putaran pertama gagal untuk Save-Data dan tanpa WebGL (pemutar tetap mengunci gulir, kartu tersembunyi) dan untuk ponsel dengan gerak dikurangi (paragraf disembunyikan); diperbaiki di `HomeJourney.tsx` dan `journey.css` |
| V11 | 360 px, gulir seluruh halaman: `scrollWidth` maksimum 360 |
| V15 | `/id` dan `/en`: empat tautan halaman, pengalih bahasa berbendera dengan kode dan nama bahasa, logo ke beranda locale, satu-satunya tombol di header adalah "Navigasi" (ponsel), landmark `main` dan `footer` satu, heading tanpa lompatan, semua gambar beralt |
| V17 | Throttling CDP 1,6 Mbps, RTT 150 ms, CPU 4x: 360 px FCP dan LCP 1.468 ms, 1440 px 1.436 ms, CLS 0, GLB dan chunk three.js diminta sekitar 3,6 s. Elemen LCP adalah lede pembuka, bukan poster atau h1 seperti tertulis di K17. Lighthouse tidak terpasang di repo; menambahnya dependency baru |

## Checklist kualitas landing

| Butir | Hasil |
| --- | --- |
| Satu aksi utama di header dan pembuka, diulang di akhir | ok dengan penyimpangan beralasan: header tanpa tombol (S-54), Produk ditekankan bobot dan garis emas; aksi diulang di akhir seksi produk |
| h1 menyatakan hasil untuk pengunjung | ok: "Disangrai di Sako, dari Gayo sampai Wamena." |
| Setiap seksi menjawab satu pertanyaan | ok: tabel urutan seksi di spec |
| check-layout tanpa `gagal` | gagal: lihat tabel di atas; tiga diperbaiki, lima penyimpangan untuk gate visual |
| Seksi dari isi yang bisa ditampilkan, pratinjau tiap halaman | ok: enam seksi isi, pratinjau Produk, Menu, Menu keliling, Tentang, Kontak |
| Header menaut setiap halaman | ok |
| Menu ponsel berisi tautan yang sama | ok |
| Tanpa label, pita, atau marquee di tepi pembuka | ok: marquee lama dicabut |
| Tanpa nomor urut di kartu | ok |
| Tombol utama menonjol, 3:1 dan teks 4,5:1 | ok sesudah perbaikan tepi tombol; teks maroon di atas emas 5,6:1 |
| Tanpa testimoni, logo, angka, atau sertifikat karangan | ok: hanya klaim Q-022 |
| Dicek di 360, 768, 1024, 1440; tanpa gulir samping di 360 | sebagian: 360, 390, 1440, 1920 diukur; 768 dan 1024 belum |
| Target sentuh 40 px, menu ponsel | ok: tautan header 44 px, tombol 52 px, V9 |
| Teks tidak di bawah 14 px | ok untuk kalimat; label huruf kapital 12 px (label, bukan kalimat, sesuai `sections/beranda.md`) |
| Tabel jadwal | tidak relevan |
| Satu h1, heading berurutan, landmark | ok |
| Setiap gambar beralt | ok |
| Kontras gaya | ok untuk token (`tokens.json`); teks di atas poster diperiksa check-layout dan diperbaiki |
| Keyboard dan cincin fokus | ok: fokus `2px solid --aa-signal` di `.aa`, emas cerah di footer gelap |
| `prefers-reduced-motion` | ok: V10 |
| `lang`, judul, deskripsi | ok: dari setelan SEO, cadangan kamus |
| Elemen LCP h1 atau gambar pembuka | gagal kecil: lede terukur sebagai LCP; waktunya 1,47 s |
| Gambar lain lazy dengan ukuran | ok: `next/image` di seksi tenang, CLS 0 |
| Maksimal 2 keluarga font | gagal: Geist, Archivo, dan Geist Mono dimuat layout; Geist Mono tidak dipakai beranda baru (`.aa-mono` memakai Geist). Usulan: `preload: false` untuk Geist Mono sampai halaman lain memakainya |
| Tanpa peta atau video di atas lipatan | ok |
| Blur terbatas | ok: hanya header saat tergulir |
| Lighthouse ≥ 90 | tidak dijalankan: tidak terpasang; V17 diukur dengan CDP |
| Title dan deskripsi unik | ok: dari panel SEO |
| Open Graph | ok: dari panel SEO, cadangan `opengraph-image.jpg` |
| Kontak sebagai teks | ok: alamat, jam, telepon di seksi Kontak dan footer |

## Gate visual (2026-12-01)

Ferdi: "setujui dengan catatan". Lima penyimpangan di tabel check-layout diterima apa adanya (ukuran subjek, resolusi poster, gulir cepat, lebar proses dan menu di 1920). Elemen LCP lede diterima dengan mengubah K17. Geist Mono `preload: false`.

Ditemukan saat gate, sebelum Ferdi menilai: di 360x740 lede dan judul menimpa mesin pembuka (390x844 tumpang tipis di baris pertama lede). Penyebabnya mesin ponsel berukuran tetap (0,38 tinggi layar, di tengah), sedangkan teks bawah setinggi 300 sampai 355 px. Perbaikan: `fitPhoneOpening` memasang mesin di pita antara judul dan teks bawah, diukur ulang saat font dimuat; mesin tidak pernah melintasi teks di layar setinggi apa pun.

Catatan Ferdi yang dikerjakan di sesi yang sama: baris fakta di ponsel dihapus supaya mesin membesar (sampai 1,45x, dibatasi lebar), tombol Navigasi emas, DPR kanvas sampai 2 dan peta pantulan 512 untuk keluhan "tidak HD". Keluhan "kartun monoton" belum diubah di material atau cahaya, menunggu Ferdi melihat hasil HD di Chrome-nya.

## Pemeriksaan revisi E2b (T26, 2026-12-01)

check-layout `/id` 1440 dan 390, server dev port 3300 (`.screenshots/e2b/layout-check.md`): 6 gagal, 4 peringatan sesudah satu perbaikan (loop bayang daun Kontak kini `data-motion="ambient"` dan berhenti di luar layar).

| Lebar | Cek | Hasil | Catatan |
| --- | --- | --- | --- |
| 1440 | Resolusi media 2x | gagal | `bayang-daun.webp` 1,3x; bayang buram pada opasitas 0,2, perbedaan tidak terlihat. Diterima kecuali Ferdi minta |
| 1440, 390 | Teks hero di atas latar | gagal | 1:1 artefak tangkapan `fullPage`, sama dengan gate E2a |
| 390 | Hero ponsel berlapis | gagal | Pita cangkir di antara h1 dan lede (keputusan pembuka cangkir), sama dengan E2a |
| 390 | Tombol utama tertimpa | gagal | Indikator dev Next.js, tidak ada di build produksi |
| 1920 | Lebar isi | gagal | Menu 27 persen, penyimpangan gate F-01 |
| 1440 | Section konten | peringatan | 4 terhitung; roda asal baru menambah satu seksi |

Ukur build produksi (profil V17, 1,6 Mbps, RTT 150 ms, CPU 4x): `/id` 360 LCP 2,10 s, 1440 LCP 2,06 s (elemen poster cangkir), CLS paling banyak 0,0003, tanpa GLB. Terbuka: `/id` 360 gerak dikurangi LCP 4,99 s; `/login` 1440 LCP 3,84 s (lapisan bayang daun). `scrollWidth` sama dengan lebar layar di 390 dan 1440.
