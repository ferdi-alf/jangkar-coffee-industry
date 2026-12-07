# Komposisi halaman Kontak (F-06 dan F-09, T4)

Dibuat lewat `design-composition` langkah 1 sampai 4, 2026-12-04, Opus 5.5 (strong). Arah A "Lantai sangrai", resep `minimalism`. Rencana gerak `regular`: tanpa sequence, tanpa WebGL, tanpa loop latar. Bentuk tiap seksi sudah dikunci di spec (`split`, `split`, `editorial`, `form`, `band`); dokumen ini menentukan susunan di dalam bentuk itu. Keputusan kelas C: diputuskan, dibangun, dilaporkan di gate visual.

## 1. Brief

Pengunjung yang mengetuk Kontak di header, "Hubungi kami" di beranda dan Tentang, atau "Lihat lokasi dan kontak" di Produk dan Menu. Satu hal yang harus terbawa: **saya tahu cara menghubungi mereka dan cara ke sana, tanpa mencari.**

Inventaris isi:

| Isi | Sumber | Jumlah hari ini |
| --- | --- | --- |
| Label tempat, judul dua bobot, lede, dua aksi | `contacts.head`, `site_contact` | WhatsApp dan telepon terisi |
| Alamat, jam buka, titik peta, tombol arah | `outlet` HQ, `contacts.visit` | 1 outlet, koordinat perkiraan |
| Tanya jawab | `contacts.faq`, alamat dan jam dari `outlet` | 5 pasangan |
| Form pesan | `contacts.form` (dipindah dari `contact`) | 3 medan, 1 honeypot |
| Sosial dan toko | `site_social_link` | Instagram, TikTok; toko kosong |
| Surel resmi | `site_contact.email` | kosong, tidak tampil |
| Aset S1 | `bayang-daun.webp`, `bayang-daun-ponsel.webp` (pita kontak beranda) | 2, tanpa aset baru (Q-028) |

Relasi:

- Kepala: **satu nomor, dua cara memakainya.** Nomor yang sama melayani WhatsApp dan telepon. Bukti paling ringkas bahwa mereka bisa dihubungi adalah nomornya sendiri, ditulis besar.
- Lokasi: **fakta dan tempat.** Dua fakta pendek (alamat, jam) dan satu titik di peta; tombol arah menghubungkan keduanya.
- Tanya jawab: **daftar setara**, lima pasangan pendek yang dibaca sekilas.
- Form: **satu tugas berurutan**, tiga medan lalu kirim.
- Kanal: **daftar tautan**, dua hari ini, paling banyak sepuluh.

## 2. Bentuk kandidat

| Relasi | Bentuk | Primitif |
| --- | --- | --- |
| Satu nomor, dua cara | split, teks kiri, plakat nomor kanan | angka display lebar, garis rambut emas, bayang daun |
| Fakta dan tempat | split, fakta kiri, peta kanan | `<dl>` bergaris rambut, kotak peta bertinggi tetap |
| Daftar setara | editorial, judul menempel kiri, `<dl>` kanan | garis rambut antar pasangan |
| Satu tugas | form di kolom kanan, judul dan lede kiri | label di atas medan, tombol emas |
| Daftar tautan | pita plester, judul kiri, tautan berikon kanan | ikon `aria-hidden` dan nama terbaca |

## 3. Arah

**A. Nomor di depan (dipilih).** Kepala menaruh nomor telepon sebagai plakat tipografi di kanan, di atas bayang daun pita kontak beranda, jadi halaman Kontak membuka dengan jawaban, bukan dengan gambar. Lokasi langsung sesudahnya, karena "Lihat lokasi dan kontak" dari Produk dan Menu mendarat di sana. Tanya jawab SEBELUM form: judulnya sendiri berbunyi "Sebelum bertanya, mungkin jawabannya sudah di sini", jadi ia harus dibaca sebelum orang menulis pesan. Pita kanal menutup halaman tepat di atas footer.

**B. Peta di kepala.** Peta selebar layar di atas h1. Ditolak: peta tidak boleh menahan LCP (spec, Leaflet dimuat malas) dan pengunjung yang ingin bertanya harus menggulir melewati peta dulu.

**C. Form di kepala.** Form di samping h1. Ditolak: aksi utama adalah WhatsApp (IA, "the realistic conversion"); form untuk pesan panjang, dan menaruhnya di atas menjadikannya aksi utama.

Urutan akhir berbeda dari tabel spec (tanya jawab dan form bertukar). Alasan di atas; dilaporkan di gate visual.

## 4. Cetak biru arah A

Semua seksi memakai kerangka `.aa-sec`, judul `h2.aa-display` dua bobot dengan `.aa-mline`, label `.aa-place`. Satu aksen per layar: emas hanya di tombol utama dan garis rambut. Tanpa grid kartu.

### 4.1 Kepala (`ContactHead`, `split`, `data-motion-mode="regular"` tanpa masuk)

```
1440
| — KONTAK                              |  ┌ bayang daun ──────────────┐ |
| TANYA LANGSUNG,                       |  │ — WHATSAPP DAN TELEPON     │ |
| kami di Sako.                         |  │ 0899 999 3030              │ |
| lede ...                              |  │ ─────────────────────────  │ |
| [Chat WhatsApp →]  Telepon            |  │ Jln Siaran No 745B, Sako   │ |
|                                       |  └────────────────────────────┘ |
```

- Kolom 7fr dan 5fr, rata bawah. h1 `clamp(2.6rem, 5vw, 4.6rem)`, elemen LCP. Tanpa animasi masuk (pola kepala Menu dan Tentang).
- Plakat: latar plester `--aa-plaster`, bayang daun statis (opacity 0,22, tanpa hanyut: loop latar tidak dibutuhkan halaman yang tugasnya fakta), nomor dalam Archivo lebar 800 `clamp(2rem, 3.6vw, 3.2rem)`, label `aa-place`, alamat satu baris di bawah garis rambut emas. Plakat `aria-hidden` TIDAK dipakai: nomor dan alamat adalah teks nyata, dibaca pembaca layar. Plakat hanya tampil bila telepon terisi.
- Aksi: tombol `aa-btn` WhatsApp (ikon WhatsApp `aria-hidden` di kiri teks) dan `aa-link` telepon. WhatsApp kosong: telepon menjadi tombol (K3). Keduanya kosong: tanpa aksi.
- Ponsel (360): satu kolom; place, h1, lede, tombol selebar layar 52 px, tautan telepon, lalu plakat selebar layar. Plakat di bawah aksi supaya aksi tetap di layar pertama. Di bawah 1024 px plakat tanpa bayang daun: di ponsel gambar itu menjadi elemen LCP (terukur 2,4 s di 360, sesudahnya 0,89 s). Nomor `min(6.8vw, 2.6rem)` supaya tetap satu baris di 360.

### 4.2 Kunjungi HQ (`VisitSection`, `split`, `id="lokasi"`, `data-enter`)

```
1440
| — KUNJUNGI KAMI                       |  ┌──────────────────────────┐ |
| MAMPIR KE HQ SAKO,                    |  │                          │ |
| roastery dan outlet kami.             |  │         peta 460 px      │ |
| ───────────── ALAMAT                  |  │            ●             │ |
| Jln Siaran No 745B, Sako, Palembang   |  │                          │ |
| ───────────── JAM BUKA                |  └──────────────────────────┘ |
| Buka Setiap Hari, 08.00 sampai 20.00  |  catatan: titik masih perkiraan |
| [Buka di Google Maps ↗]               |                                 |
```

- Kolom 5fr dan 7fr. Fakta dalam `<dl>` bergaris rambut emas di atas tiap kelompok (bahasa pita kontak beranda). Jam ditulis apa adanya dari `/outlet` (Q-081).
- Tombol arah `aa-btn` (aksi utama seksi ini), tab baru. URL memakai `maps_query` selama `coordsApproximate` menyala, `lat,lng` sesudahnya (R-083).
- Peta: kotak bertinggi tetap (460 px desktop, 300 px ponsel), latar plester sebagai plester tunggu, sudut 3 px, `isolation: isolate` supaya z-index Leaflet terkurung di kotaknya. Leaflet dipasang `LazyMap`: pengamat dipasang sesudah `load` dan waktu senggang (tidak bersaing dengan LCP), bereaksi pada kotak yang terlihat sebelum gulir pertama (di 1440x900 kotak sudah mengintip di layar pertama), lalu berjarak satu layar sesudah gulir pertama. Ubin disaring ke palet seperti peta lama. Catatan perkiraan di bawah kotak, 14 px tinta kedua.
- Ponsel: judul, fakta, tombol selebar layar, peta, catatan.
- `scroll-margin-top: 96px` pada setiap seksi berjangkar (`#lokasi`, `#tanya`, `#pesan`, `#kanal`).

### 4.3 Tanya jawab (`FaqSection`, `editorial`, `id="tanya"`, `data-enter`)

```
1440
| — TANYA JAWAB           | Di mana alamat Jangkar Coffee Industry?         |
| SEBELUM BERTANYA,       | Jln Siaran No 745B, Sako, Palembang             |
| mungkin jawabannya      | ─────────────────────────────────────────────── |
| sudah di sini.          | Jam berapa outlet HQ Sako buka?                 |
| (menempel saat gulir)   | Setiap Hari, 08.00 sampai 20.00                 |
|                         | ─────────────────────────────────────────────── |
```

- Kolom 4fr dan 7fr; kepala menempel (`position: sticky; top: 112px`) di 1024 ke atas. `<dl>` tanpa akordeon: `dt` 19 px 700 tinta, `dd` 17 px 400 tinta kedua, lebar baca 62ch, garis rambut `--aa-line` di antara pasangan. Latar `--aa-ground`.
- Ponsel: satu kolom, kepala tidak menempel.

### 4.4 Kirim pesan (`MessageSection`, `form`, `id="pesan"`, `data-enter`)

```
1440
|                         | Nama ________________  Email ________________  |
| KIRIM PESAN             | Pesan                                          |
| form.lede ...           | ______________________________________________ |
|                         | [Kirim pesan]   status aria-live               |
|                         | privasi 14 px                                  |
```

- Latar `--aa-plaster` (patahan warna dari tanya jawab). Kolom 4fr dan 7fr. Judul seksi memakai `form.heading` sebagai baris tebal; tanpa baris terang dan tanpa label tempat (copy deck tidak punya keduanya, dan label "Kirim pesan" hanya akan mengulang judulnya). `form.lede` sebagai `.aa-sec-lede`.
- Form: label 14 px 600 di atas medan, input 16 px (iOS tidak memperbesar), tinggi 52 px, latar `--aa-void-light`, tepi 1 px `--aa-ink-2` (3:1 terhadap latar untuk batas komponen), sudut 3 px, fokus cincin `--aa-signal`. Nama dan surel 50/50 di 768 ke atas, satu kolom di ponsel. Tombol `aa-btn` dengan lebar minimum tetap supaya "Mengirim" tidak menggeser tata letak. Galat teks 14 px `--aa-signal` di bawah medan. Kalimat privasi di bawah tombol.
- Honeypot `website` di luar layar (`position: absolute; left: -10000px`), `aria-hidden`, `tabIndex={-1}`.
- Ponsel: judul, lede, medan satu kolom, tombol selebar layar 52 px.

### 4.5 Kanal lain (`ChannelsBand`, `band`, `id="kanal"`, `data-enter`)

```
1440
| — KANAL LAIN            | SOSIAL MEDIA                                   |
| TEMUKAN KAMI            | [ig] Instagram  @jangkarcoffeeindustry  ↗      |
| di tempat lain.         | [tt] TikTok     @kupijangkar            ↗      |
```

- Latar turun dari plester ke `--aa-void`, sewarna footer di bawahnya (pola pita kontak beranda). Kolom 4fr dan 7fr. Tiap tautan satu baris 56 px: ikon 20 px `aria-hidden`, nama platform 600, handle 400 tinta kedua, panah keluar; garis rambut emas di atas tiap baris. `aria-label` tidak perlu karena nama platform adalah teks terlihat.
- Kelompok toko hanya bila ada toko `https:`; teks "Kunjungi toko {toko}". Tanpa sosial dan tanpa toko: seksi tidak dirender.
- Ponsel: satu kolom, tiap baris selebar layar.

## 5. Gerak

Rencana `regular`. Kepala tanpa masuk. Seksi 2 sampai 5 masuk sekali lewat `HomeReveal` (`data-enter`): judul naik dari balik topeng, label dan lede menyusul, lalu isi kanan (fakta, pasangan, medan, baris tautan) bergiliran 70 ms naik 16 px. `prefers-reduced-motion`: tanpa keadaan tersembunyi, tanpa transisi. Tanpa loop latar (bayang daun statis), jadi `useAmbient` tidak dibutuhkan.

## 6. Inventaris CTA Kontak

| Asal | Teks | Tujuan |
| --- | --- | --- |
| Header dan menu ponsel | Kontak / Contact | `/id/kontak`, `/en/contact` |
| Beranda, pita kontak | Hubungi kami | kepala |
| Tentang, penutup | Hubungi kami | kepala |
| Produk, cara membeli | Lihat lokasi dan kontak | `#lokasi` (T12) |
| Menu, pita outlet | Lihat lokasi dan kontak | `#lokasi` (T12) |
| Footer | Kontak | kepala |
