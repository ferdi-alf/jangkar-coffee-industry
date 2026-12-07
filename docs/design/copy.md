# Copy deck: beranda (F-01) dan login

Tahap 5 menulis pembuka, seksi mesin, dan login untuk slice. Tahap 7 (F-01, 2026-12-01) melengkapi seluruh beranda dalam dua bahasa: produk, menu, Coffee Industry, Tentang, kontak, header, dan footer. Copy halaman lain ditulis di fitur masing-masing (F-02 sampai F-06).

Setiap baris beranda di bawah punya kunci isi (`home.<jalur>`). Kunci itu menjadi baris `page_content` seksi `home` (migrasi F-01) dan entri kamus cadangan `home` di `apps/web/i18n/dictionaries/{id,en}.ts`. Nilai basis data menimpa kamus menurut jalur bertitik, seperti seksi lain (`site-dictionary.ts`).

## Message house

- **Janji:** kopi yang kami sangrai sendiri di Sako, sepuluh kopi dari sembilan daerah di Indonesia, siap diseduh di rumah.
- **Alasan percaya:**
  1. Sepuluh kopi dari sembilan daerah, dari owner: enam robusta (Pagar Alam, Kerinci, Gayo, Temanggung, Sidikalang, Bengkulu) dan empat arabika (Gayo, Wamena, Toraja Sapan, Semendo). Gayo muncul dua kali (robusta dan arabika), jadi daerahnya sembilan, bukan sepuluh.
  2. Disangrai di mesin kami sendiri di roastery Sako, batch kecil, profilnya kami atur sendiri (sudah tertulis di situs sekarang, ditulis owner).
  3. Kopinya diseduh juga di outlet HQ Sako dan Jangkar Keliling.
- **Bukti yang bisa dipertanggungjawabkan:** mesin sangrai yang tampil adalah model 3D dari foto mesin asli. Klaim yang dipakai hanya yang owner konfirmasi di Q-022: batch kecil, kemasan berkatup satu arah, pelopor kopi keliling di Palembang. Tidak ada tahun berdiri, kapasitas, jumlah batch, ulasan, atau sertifikat halal (Q-022, Q-036).
- **Satu tindakan:** Lihat produk (`/id/produk`).

## Suara

Kata ganti: **kami** untuk Jangkar, pembaca tidak disapa langsung di judul. Kalimat aktif, kata sehari-hari. Inggris: "we" untuk Jangkar, kalimat pendek, nama daerah dan produk tidak diterjemahkan.

| Kami terdengar | Contoh | Kami tidak pernah terdengar | Contoh |
| --- | --- | --- | --- |
| Kokoh dan konkret | "Drum berputar di atas api." | Melebih-lebihkan | "Kopi terbaik se-Sumatera" |
| Hangat, bangga pada alat kerja | "di mesin kami sendiri" | Teknis tanpa perlu | "profil Maillard 9 menit" |
| Jelas soal asal | "dari Pagar Alam sampai Wamena" | Menggurui | "Kamu harus tahu bedanya" |

## Tiga opsi headline

| | Sudut | Headline (maks. 8 kata) | Baris bawah (maks. 20 kata) | Aksi |
| --- | --- | --- | --- | --- |
| **1 (dipakai)** | Produk dan asal | Disangrai di Sako, dari Gayo sampai Wamena. | Kami menyangrai sepuluh kopi robusta dan arabika dari sembilan daerah di mesin kami sendiri, lalu mengemasnya untuk diseduh di rumah. | Lihat produk |
| 2 | Hasil untuk pembeli | Kopi sangrai sendiri, siap diseduh di rumah. | Biji dan bubuk dari roastery Jangkar di Sako: sepuluh kopi robusta dan arabika dari sembilan daerah. | Lihat produk |
| 3 | Masalah yang dihilangkan | Tahu asal biji dan siapa yang menyangrainya. | Sembilan daerah asal, satu roastery di Sako, dan mesin yang kami jalankan sendiri dari corong sampai kemasan. | Lihat produk |

Opsi 1 sudah tayang di slice yang lulus gate tahap 5 dan 6. Ia paling konkret, memuat dua alasan percaya sekaligus (tempat dan rentang asal kopi dari Aceh sampai Papua), dan sejalan dengan positioning roastery 80 persen tanpa menonjolkan Semendo.

## Beranda per seksi

Kolom Jenis mengikuti `page_content.kind`: `text` satu baris, `longtext` paragraf, `list` satu butir per baris. Teks dalam kurung kurawal diisi kode dari data (`{count}`, `{hours}`).

### 1. Pembuka (`home.hero`)

Pertanyaan pengunjung: ini tempat apa, dan apa yang bisa saya dapat?

| Kunci | Jenis | Indonesia | English |
| --- | --- | --- | --- |
| `hero.place` | text | Roastery Jangkar · Sako, Palembang | Jangkar roastery · Sako, Palembang |
| `hero.strong` | longtext | Jangkar (baris baru) Coffee Industry (Ferdi 2026-12-01, migrasi 0300) | Jangkar (new line) Coffee Industry |
| `hero.light` | text | dari Gayo sampai Wamena. | from Gayo to Wamena. |
| `hero.lede` | longtext | Kami menyangrai sepuluh kopi robusta dan arabika dari sembilan daerah di mesin kami sendiri, lalu mengemasnya untuk diseduh di rumah. | We roast ten robusta and arabica coffees from nine regions on our own machine, then pack them for brewing at home. |
| `hero.primary` | text | Lihat produk | See products |
| `hero.secondary` | text | Lihat menu outlet | See the outlet menu |
| `hero.facts.origins.value` | text | 6 robusta, 4 arabika | 6 robusta, 4 arabica |
| `hero.facts.origins.label` | text | dari sembilan daerah | from nine regions |
| `hero.facts.batch.value` | text | Batch kecil | Small batches |
| `hero.facts.batch.label` | text | profil sangrai kami atur sendiri | roast profiles we set ourselves |
| `hero.facts.served.value` | text | Outlet dan Keliling | Outlet and Keliling |
| `hero.facts.served.label` | text | diseduh di Sako dan di jalan | brewed in Sako and on the street |
| `hero.machineAlt` | text | Mesin sangrai Jangkar dilihat dari bawah sisi kanan: badan hitam, corong kerucut di atas, emblem jangkar emas di pelat depan, bak pendingin stainless di depannya | The Jangkar roasting machine seen from low on its right side: black body, cone hopper on top, gold anchor emblem on the front plate, stainless cooling tray in front |

### 1a. Keterangan sudut pembuka P1 (kunci baru, revisi 2026-12-01, migrasi T18)

| Kunci | id | en | Catatan |
| --- | --- | --- | --- |
| `home.hero.caption.origin` (tidak dipakai sejak 2026-12-01: pembuka cangkir tanpa keterangan, T18 dibatalkan) | 9 daerah · 1 roastery · Sako | 9 regions · 1 roastery · Sako | Mono 12 px kanan bawah, sesudah sangrai |
| `home.hero.caption.pour` (tidak dipakai sejak 2026-12-01) | Lalu dikemas untuk dibawa pulang. | Then packed to take home. | Ponsel saja, selama tuang |

### 2. Proses sangrai (`home.process`), pindah ke Tentang (F-05)

Revisi 2026-12-01: seksi ini keluar dari beranda. Medannya tetap di basis data tanpa pembaca sampai F-05 memindahkannya ke seksi isi Tentang.

Pertanyaan pengunjung: bagaimana kopinya disangrai, dan benarkah mereka menyangrai sendiri?

| Kunci | Jenis | Indonesia | English |
| --- | --- | --- | --- |
| `process.strong` | text | Satu batch, | One batch, |
| `process.light` | text | dari corong sampai siklon. | from hopper to cyclone. |
| `process.intro` | longtext | Mesin sangrai kami di roastery Sako, kami telusuri per bagian mengikuti jalan biji. | Our roasting machine at the Sako roastery, part by part, along the path of the beans. |
| `process.steps.corong.label` | text | Corong biji | Bean hopper |
| `process.steps.corong.title` | text | Biji hijau masuk lewat corong | Green beans go in through the hopper |
| `process.steps.corong.body` | longtext | Biji hijau robusta dan arabika dari sembilan daerah dituang ke corong, lalu turun ke drum lewat gerbang biji. | Green robusta and arabica beans from nine regions are poured into the hopper, then drop into the drum through the bean gate. |
| `process.steps.drum.label` | text | Drum dan kaca intip | Drum and sight glass |
| `process.steps.drum.title` | text | Drum berputar di atas api | The drum turns over the flame |
| `process.steps.drum.body` | longtext | Biji diaduk terus di dalam drum panas. Lewat kaca intip dan sonde suhu, kami menentukan kapan sangrai selesai. | The beans keep tumbling inside the hot drum. Through the sight glass and the temperature probe, we decide when the roast is done. |
| `process.steps.bak.label` | text | Bak pendingin | Cooling tray |
| `process.steps.bak.title` | text | Turun ke bak pendingin | Down to the cooling tray |
| `process.steps.bak.body` | longtext | Pintu drum dibuka, biji jatuh ke bak dan diaduk lengan berputar supaya cepat dingin dan matangnya berhenti. | The drum door opens, the beans fall into the tray, and a turning arm stirs them so they cool fast and stop roasting. |
| `process.steps.siklon.label` | text | Siklon dan kipas | Cyclone and fan |
| `process.steps.siklon.title` | text | Siklon menarik sekam dan asap | The cyclone draws off chaff and smoke |
| `process.steps.siklon.body` | longtext | Kipas bermotor biru di puncak siklon menarik asap dan kulit ari yang lepas saat sangrai. Sekamnya jatuh ke wadah di bawah siklon, jadi yang masuk kemasan hanya bijinya. | A fan with a blue motor on top of the cyclone draws off the smoke and the chaff that comes loose while roasting. The chaff falls into a bin under the cyclone, so only the beans go into the pack. |
| `process.end.label` | text | Sesudah sangrai | After roasting |
| `process.end.title` | text | Lalu dikemas untuk dibawa pulang | Then packed to take home |
| `process.end.body` | longtext | Biji yang sudah dingin dan bersih dari sekam kami kemas utuh atau giling bubuk, untuk dibeli di outlet dan toko daring kami. | Once cool and free of chaff, the beans are packed whole or ground, for sale at our outlet and in our online stores. |

Kartu "Sesudah sangrai" di slice punya tautan "Lihat produk kemasan". Di beranda produksi tautan itu dicabut: seksi produk datang tepat sesudahnya, jadi tautan itu mengulang aksi utama tanpa alasan dari alur (taste S-54).

### 3. Produk (`home.products`)

Pertanyaan pengunjung: apa yang bisa saya beli untuk dibawa pulang, dan berapa harganya?

| Kunci | Jenis | Indonesia | English |
| --- | --- | --- | --- |
| `products.place` | text | Untuk dibawa pulang | To take home |
| `products.strong` | text | Kopi sangrai kami, | Our roasted coffee, |
| `products.light` | text | dalam kemasan. | in a pack. |
| `products.originsTitle` | text | Sepuluh kopi, sembilan daerah | Ten coffees, nine regions |
| `products.robusta` | list | Pagar Alam, Kerinci, Gayo, Temanggung, Sidikalang, Bengkulu (satu per baris) | sama |
| `products.arabika` | list | Gayo, Wamena, Toraja Sapan, Semendo (satu per baris) | sama |
| `products.robustaLabel` | text | Robusta | Robusta |
| `products.arabikaLabel` | text | Arabika | Arabica |
| `products.cta` | text | Lihat semua produk | See all products |

Nama, harga, dan gambar kemasan datang dari katalog (`/products?ecommerce=true`), bukan dari copy ini.

### 4. Menu outlet (`home.menu`)

Pertanyaan pengunjung: apa yang bisa saya pesan di outlet, dan berapa harganya?

| Kunci | Jenis | Indonesia | English |
| --- | --- | --- | --- |
| `menu.place` | text | Menu outlet | Outlet menu |
| `menu.strong` | text | Digiling sesaat | Ground moments |
| `menu.light` | text | sebelum diseduh. | before brewing. |
| `menu.lede` | longtext | Biji yang sama dari roastery kami, digiling di bar outlet HQ Sako. {count} item di menu outlet. | The same beans from our roastery, ground at the bar of our HQ Sako outlet. {count} items on the outlet menu. |
| `menu.soldOut` | text | Habis | Sold out |
| `menu.grinderAlt` | text | Grinder di bar outlet Jangkar: badan hitam doff, corong kaca gelap, lencana segitiga MANGKOCAK di rumah motor, dan emblem jangkar krom bertali di kolomnya | The grinder at the Jangkar outlet bar: matte black body, dark glass hopper, a triangular MANGKOCAK badge on the motor housing, and a corded chrome anchor emblem on its column |
| `menu.cta` | text | Lihat menu outlet | See the outlet menu |

Minuman yang tampil: kategori pertama menurut urutan kategori di panel (hari ini Signature Series), paling banyak enam, dengan harga. Item habis dicoret dan dilabeli "Habis" (R-078).

### 5. Coffee Industry (`home.industry`)

Pertanyaan pengunjung: di mana saja saya bisa mendapat kopi Jangkar, dan bisakah saya membeli dalam jumlah besar? Input §4 dan Q-023: outlet, keliling, grosir dan reseller lewat WhatsApp, marketplace. Tanpa jasa sangrai untuk pihak lain.

| Kunci | Jenis | Indonesia | English |
| --- | --- | --- | --- |
| `industry.place` | text | Jangkar Coffee Industry | Jangkar Coffee Industry |
| `industry.strong` | text | Dari satu roastery, | From one roastery, |
| `industry.light` | text | empat jalan ke cangkir. | four ways to the cup. |
| `industry.hubTitle` | text | Roastery Sako | The Sako roastery |
| `industry.hubBody` | text | Tempat semua kopi kami disangrai. | Where all our coffee is roasted. |
| `industry.outlet.title` | text | Outlet HQ Sako | HQ outlet, Sako |
| `industry.outlet.body` | text | Menu lengkap diseduh setiap hari. Buka {hours}. | The full menu, brewed every day. Open {hours}. |
| `industry.keliling.title` | text | Jangkar Keliling | Jangkar Keliling |
| `industry.keliling.body` | text | Menu inti kami dibawa armada ke titik-titik kota. Jadwal titik henti menyusul. | Our core menu travels the city by fleet. Stop schedules are coming. |
| `industry.keliling.cta` | text | Lihat menu keliling | See the Keliling menu |
| `industry.wholesale.title` | text | Grosir dan reseller | Wholesale and resellers |
| `industry.wholesale.body` | text | Biji dan bubuk dalam jumlah besar. Tanya harga dan jumlahnya lewat WhatsApp. | Beans and ground coffee in bulk. Ask about prices and quantities on WhatsApp. |
| `industry.wholesale.cta` | text | Tanya lewat WhatsApp | Ask on WhatsApp |
| `industry.wholesale.message` | text | Halo Jangkar, saya ingin bertanya soal pembelian grosir atau reseller. | Hello Jangkar, I would like to ask about wholesale or reseller orders. |
| `industry.marketplace.title` | text | Shopee dan Tokopedia | Shopee and Tokopedia |
| `industry.marketplace.body` | text | Kopi kemasan kami juga dijual di toko daring. | Our packaged coffee is also sold online. |
| `industry.marketplace.cta` | text | Lihat cara membeli | See how to buy |

"Lihat cara membeli" menuju `/id/produk#cara-membeli`, bagian cara membeli di halaman Produk (F-02). Tautan per toko daring hidup di halaman itu, mengikuti R-082. `{hours}` diambil dari data outlet HQ; bila kosong, kalimat kedua tidak tampil.

### 6. Tentang (`home.about`)

Pertanyaan pengunjung: siapa Jangkar, dan bisakah saya percaya pada mereka?

| Kunci | Jenis | Indonesia | English |
| --- | --- | --- | --- |
| `about.place` | text | Tentang Jangkar | About Jangkar |
| `about.strong` | text | Roastery dulu, | Roastery first, |
| `about.light` | text | lalu sampai ke gelas. | then on to the glass. |
| `about.chain.kebun.title` / `.body` | text | Kebun / Biji hijau dari sembilan daerah, robusta dan arabika. | Farms / Green beans from nine regions, robusta and arabica. |
| `about.chain.roastery.title` / `.body` | text | Roastery Sako / Disangrai batch kecil di mesin kami sendiri. | Sako roastery / Roasted in small batches on our own machine. |
| `about.chain.outlet.title` / `.body` | text | Outlet HQ / Diseduh setiap hari di Jln Siaran, Sako. | HQ outlet / Brewed every day on Jln Siaran, Sako. |
| `about.chain.keliling.title` / `.body` | text | Jangkar Keliling / Menu inti dibawa armada ke titik kota. | Jangkar Keliling / Our fleet takes the core menu around the city. |
| `about.cta` | text | Kenali Jangkar | Get to know Jangkar |

Seksi ini kembali ke rantai slice `/arah/a` atas pilihan Ferdi (2026-12-01); `about.body` dan `about.proofs` dicabut (migrasi `20261201_0200_home_about_chain.sql`). Teks rantai diambil dari slice. Klaim Q-022 ("Pelopor kopi keliling", "berkatup satu arah") pindah ke halaman Tentang (F-05).

### 7. Kontak (`home.contact`)

Pertanyaan pengunjung: di mana tempatnya, kapan buka, dan bagaimana menghubungi?

| Kunci | Jenis | Indonesia | English |
| --- | --- | --- | --- |
| `contact.strong` | text | Mampir ke roastery | Visit our roastery |
| `contact.light` | text | dan outlet kami. | and outlet. |
| `contact.address` | text | Alamat | Address |
| `contact.hours` | text | Buka | Open |
| `contact.phone` | text | Telepon dan WhatsApp | Phone and WhatsApp |
| `contact.social` | text | Instagram | Instagram |
| `contact.cta` | text | Hubungi kami | Contact us |

Label tempat seksi ini adalah "HQ {nama outlet}" dari data outlet. Alamat, jam, telepon, dan Instagram datang dari data outlet dan setelan kontak, bukan dari copy ini.

### Header dan footer (kamus kode, bukan basis data)

Label navigasi dan teks footer tetap di kode (`CLAUDE.md`, status proyek).

| Kunci kamus | Indonesia | English |
| --- | --- | --- |
| `nav.products` | Produk | Products |
| `nav.menu` | Menu | Menu |
| `nav.about` | Tentang | About |
| `nav.contact` | Kontak | Contact |
| `nav.open` | Navigasi | Navigation |
| `nav.close` | Tutup | Close |
| `nav.home` | Jangkar Coffee Industry, ke beranda | Jangkar Coffee Industry, go to home |
| `footer.tagline` | Roastery kopi di Sako, Palembang. | A coffee roastery in Sako, Palembang. |
| `footer.pages` | Halaman | Pages |
| `footer.visit` | Kunjungi | Visit |
| `footer.follow` | Ikuti | Follow |
| `footer.rights` | © {year} Jangkar Coffee Industry | © {year} Jangkar Coffee Industry |

Footer lama memuat Semendo dan kata berjalan (marquee). Keduanya keluar dari beranda baru (Q-025; aturan visual 12).

## Login

"Masuk ke panel" / "Kelola isi situs, menu, dan angka bisnis Jangkar." / Email / Kata sandi / Masuk / "Lupa kata sandi? Minta owner mengatur ulang dari halaman Pengguna." (Q-057) / "Kembali ke situs".

## Hasil uji

| Uji | Hasil |
| --- | --- |
| Lima detik | Lolos: roastery, di Sako, kopi kemasan, tombol Lihat produk |
| Tanpa animasi | Lolos: semua teks berdiri sendiri, termasuk kartu proses saat reduced motion |
| Tanpa meta-copy | Lolos: tidak ada kalimat tentang halaman atau efeknya. `process.intro` menyebut mesinnya, bukan animasinya |
| Benar hari ini | Lolos dengan catatan: "kaca intip dan sonde suhu", "kipas di puncak siklon", dan "grinder di bar outlet" dibaca dari foto. Ditanyakan ke owner di Q-073 |
| Klaim (R-085) | Lolos: "batch kecil" di pembuka dan rantai Tentang; tanpa halal, tahun, angka penjualan, atau "specialty" |
| Bahasa alami | Lolos: kalimat Indonesia, huruf kapital kalimat. Versi Inggris draf dari developer, tidak memuat klaim baru |
| Label EN di panel mesin (DRUM TEMP, AIR FLOW) | Ditiru dari foto panel asli, bukan copy situs |

## Asal biji (seksi roda, Ferdi 2026-12-01)

Seksi sesudah Produk. Daftar asal dibaca dari `products.robusta` dan `products.arabika`; hanya judul yang baru. Migrasi `20261201_0400_home_origins.sql`.

| Kunci | Jenis | Indonesia | Inggris |
| --- | --- | --- | --- |
| `origins.place` | text | Asal biji hijau | Where the green beans grow |
| `origins.strong` | text | Biji hijau kami | Our green beans |
| `origins.light` | text | datang dari sini. | come from here. |
| `origins.lede` | longtext | Enam robusta dan empat arabika, dari kebun di sembilan daerah. Semuanya kami sangrai sendiri di Sako. | Six robusta and four arabica, from farms in nine regions. We roast every one of them ourselves in Sako. |

## Halaman Produk (`products`, F-02, disetujui di gate spec 2026-12-03)

Pertanyaan pengunjung: apa yang bisa saya beli untuk dibawa pulang, berapa harganya, dan di mana membelinya? Satu tindakan: membeli kopi kemasan (tombol toko daring per produk). Seksi isi baru `products` (kunci bersarang, seperti `home`), cadangannya kamus `products`. Nama, harga, gambar, tautan toko, dan status habis datang dari katalog, bukan dari copy ini. Klaim hanya dari Q-022 (kemasan berkatup satu arah); tanpa "terbaik", tahun, atau angka karangan (R-085).

| Kunci | Jenis | Indonesia | English |
| --- | --- | --- | --- |
| `products.meta.title` | text | Produk | Products |
| `products.meta.description` | text | Biji per asal dan kopi kemasan yang disangrai di roastery Jangkar di Sako, Palembang. Beli di Shopee, Tokopedia, Roastery Corner outlet Sako, atau grosir lewat WhatsApp. | Beans by origin and packaged coffee roasted at the Jangkar roastery in Sako, Palembang. Buy on Shopee, Tokopedia, at the Roastery Corner in our Sako outlet, or wholesale via WhatsApp. |
| `products.head.place` | text | Roastery Sako | Sako roastery |
| `products.head.strong` | text | Kopi untuk dibawa pulang, | Coffee to take home, |
| `products.head.light` | text | dari mesin sangrai kami. | from our own roaster. |
| `products.head.lede` | longtext | Kopi kemasan dan biji per asal yang kami sangrai sendiri di Sako. Beli di toko daring, di Roastery Corner outlet Sako, atau dalam jumlah besar lewat WhatsApp. | Packaged coffee and beans by origin, roasted by us in Sako. Buy online, at the Roastery Corner in our Sako outlet, or in bulk via WhatsApp. |
| `products.packs.title` | text | Kopi kemasan | Packaged coffee |
| `products.packs.lede` | text | Bubuk dan biji sangrai dalam kemasan berkatup satu arah. | Ground and whole roasted coffee in one-way valve packs. |
| `products.packs.buyAt` | text | Beli di {store} | Buy on {store} |
| `products.packs.unavailable` | text | Belum ada di {store} | Not on {store} yet |
| `products.packs.outlet` | text | Juga ada di Roastery Corner outlet Sako. | Also at the Roastery Corner, Sako outlet. |
| `products.packs.noPrice` | text | Harga tertera di toko daring. | Price shown in the online store. |
| `products.beans.title` | text | Biji per asal | Beans by origin |
| `products.beans.lede` | text | Dijual per 100 gram di Roastery Corner outlet Sako. | Sold per 100 grams at the Roastery Corner, Sako outlet. |
| `products.beans.robustaLabel` | text | Robusta | Robusta |
| `products.beans.arabikaLabel` | text | Arabika | Arabica |
| `products.beans.otherLabel` | text | Biji lain | Other beans |
| `products.beans.soldOut` | text | Habis | Sold out |
| `products.buy.title` | text | Cara membeli | How to buy |
| `products.buy.online.title` | text | Toko daring | Online stores |
| `products.buy.online.body` | text | Kopi kemasan kami ada di Shopee dan Tokopedia. Tombolnya ada di setiap produk di atas. | Our packaged coffee is on Shopee and Tokopedia. Each product above has its own buttons. |
| `products.buy.online.cta` | text | Ke kopi kemasan | Go to packaged coffee |
| `products.buy.online.store` | text | Kunjungi toko {store} | Visit our {store} store |
| `products.buy.outlet.title` | text | Roastery Corner, outlet Sako | Roastery Corner, Sako outlet |
| `products.buy.outlet.body` | text | Biji per asal dan kopi kemasan dijual langsung di outlet, {address}. Buka {hours}. | Beans by origin and packaged coffee are sold at the outlet, {address}. Open {hours}. |
| `products.buy.outlet.cta` | text | Lihat lokasi dan kontak | See location and contact |
| `products.buy.wholesale.title` | text | Grosir dan reseller | Wholesale and resellers |
| `products.buy.wholesale.body` | text | Biji dan bubuk dalam jumlah besar. Tanya harga dan jumlahnya lewat WhatsApp. | Beans and ground coffee in bulk. Ask about prices and quantities on WhatsApp. |
| `products.buy.wholesale.cta` | text | Tanya lewat WhatsApp | Ask on WhatsApp |
| `products.buy.wholesale.message` | text | Halo Jangkar, saya ingin bertanya soal pembelian grosir atau reseller. | Hello Jangkar, I would like to ask about wholesale or reseller purchases. |

`{store}` diisi "Shopee" atau "Tokopedia" (nama merek, tidak diterjemahkan). `products.buy.online.store` tampil per toko yang URL-nya terisi di `/kontak` (usulan disetujui 2026-12-03). `{address}` dan `{hours}` dari outlet HQ; bila jam kosong, kalimat kedua tidak tampil (fungsi `hoursSentence` beranda). Tautan "Lihat lokasi dan kontak" menuju `/id/kontak` (F-06).

## Halaman Menu (`menus`, F-03 dan F-04, disetujui di gate spec 2026-12-03)

Pertanyaan pengunjung: apa yang bisa saya pesan di outlet HQ Sako dan di armada Jangkar Keliling, dan berapa harganya? Satu halaman dengan dua tab yang masing-masing punya alamat sendiri: tab Outlet di `/id/menu`, tab Keliling di `/id/menu/keliling` (`site-routes.ts`). Seksi isi baru `menus` (kunci bersarang seperti `products`; kunci `menu` dan `keliling` dipakai seksi lama, Q-077), cadangannya kamus `menus`. Nama, harga, kategori, tanda favorit, dan status habis datang dari katalog, bukan dari copy ini. "Harga sama dengan outlet" benar menurut konstruksinya: satu produk punya satu harga untuk kedua kanal. Tanpa klaim "pertama" atau "pelopor" (R-085, jawaban owner di `brand-analysis.md` §6), tanpa jumlah armada, titik henti, atau jadwal (F-04, `CLAUDE.md` bagian Keliling).

| Kunci | Jenis | Indonesia | English |
| --- | --- | --- | --- |
| `menus.meta.title` | text | Menu | Menu |
| `menus.meta.description` | text | Menu outlet HQ Sako dan menu armada Jangkar Keliling di Palembang, lengkap dengan harganya. Diseduh dari kopi yang kami sangrai sendiri. | The menu of our HQ Sako outlet and the Jangkar Keliling fleet in Palembang, with prices. Brewed from coffee we roast ourselves. |
| `menus.kelilingMeta.title` | text | Menu Jangkar Keliling | Jangkar Keliling menu |
| `menus.kelilingMeta.description` | text | Menu armada Jangkar Keliling di Palembang: kopi dan non-kopi dengan harga yang sama dengan outlet. | The Jangkar Keliling fleet menu in Palembang: coffee and non-coffee at the same prices as the outlet. |
| `menus.tabs.label` | text | Pilih menu | Choose a menu |
| `menus.tabs.outlet` | text | Outlet HQ Sako | HQ Sako outlet |
| `menus.tabs.keliling` | text | Jangkar Keliling | Jangkar Keliling |
| `menus.soldOut` | text | Habis | Sold out |
| `menus.favourite` | text | Favorit | Favourite |
| `menus.outlet.place` | text | Outlet HQ Sako | HQ Sako outlet |
| `menus.outlet.strong` | text | Dipesan di bar, | Ordered at the bar, |
| `menus.outlet.light` | text | diseduh dari biji kami. | brewed from our beans. |
| `menus.outlet.lede` | longtext | Menu lengkap outlet HQ Sako, {count} item. Kopinya dari biji yang kami sangrai di Sako, digiling di bar sesaat sebelum diseduh. | The full menu of our HQ Sako outlet, {count} items. The coffee comes from beans we roast in Sako, ground at the bar just before brewing. |
| `menus.outlet.grinderAlt` | text | Grinder di bar outlet Jangkar: badan hitam doff, corong kaca gelap, lencana segitiga MANGKOCAK di rumah motor, dan emblem jangkar krom bertali di kolomnya | The grinder at the Jangkar outlet bar: matte black body, dark glass hopper, a triangular MANGKOCAK badge on the motor housing, and a corded chrome anchor emblem on its column |
| `menus.outlet.notesTitle` | text | Tambahan | Extras |
| `menus.outlet.notes` | list | (disalin dari medan owner `menu.notes`; hari ini "Gratis extra shot") | (copied from the owner field `menu.notes`) |
| `menus.outlet.roastery.title` | text | Biji dan kopi kemasan | Beans and packaged coffee |
| `menus.outlet.roastery.body` | text | Roastery Corner di outlet ini juga menjual biji per asal dan kopi kemasan untuk dibawa pulang. Daftar dan harganya ada di halaman Produk. | The Roastery Corner at this outlet also sells beans by origin and packaged coffee to take home. The list and prices are on the Products page. |
| `menus.outlet.roastery.cta` | text | Lihat biji dan harganya | See beans and prices |
| `menus.outlet.visit.title` | text | Datang ke outlet | Visit the outlet |
| `menus.outlet.visit.body` | text | {address}. Buka {hours}. | {address}. Open {hours}. |
| `menus.outlet.visit.cta` | text | Lihat lokasi dan kontak | See location and contact |
| `menus.keliling.place` | text | Jangkar Keliling | Jangkar Keliling |
| `menus.keliling.strong` | text | Menu inti kami, | Our core menu, |
| `menus.keliling.light` | text | dibawa armada ke kota. | carried across the city. |
| `menus.keliling.lede` | longtext | {count} minuman dari menu outlet dibawa armada Jangkar Keliling ke titik-titik di Palembang, dengan harga yang sama. | {count} drinks from the outlet menu, taken across Palembang by the Jangkar Keliling fleet, at the same prices. |
| `menus.keliling.logo` | image | (disalin dari medan owner `keliling.logo`; hari ini `/brand/keliling-logo.webp`) | (copied from `keliling.logo`) |
| `menus.keliling.logoAlt` | text | Logo Jangkar Keliling | Jangkar Keliling logo |
| `menus.keliling.coffeeLabel` | text | Coffee | Coffee |
| `menus.keliling.nonCoffeeLabel` | text | Non-Coffee | Non-Coffee |
| `menus.keliling.schedule.title` | text | Di mana armada hari ini? | Where is the fleet today? |
| `menus.keliling.schedule.body` | text | Jadwal titik henti menyusul. | Stop schedules are coming. |

`{count}` dihitung dari item yang tampil (tab Outlet tanpa Roastery Corner, karena kartu itu menaut ke Produk). Bila 0, kalimat jumlah tidak tampil. `{address}` dan `{hours}` dari outlet HQ; jam kosong membuang kalimat kedua (`hoursSentence` beranda). "Lihat biji dan harganya" menuju `/id/produk#biji`; "Lihat lokasi dan kontak" menuju `/id/kontak` (F-06). Label kelompok Coffee dan Non-Coffee ditulis dalam bahasa Inggris di kedua bahasa, mengikuti poster armada; owner bisa mengubahnya di `/content` tanpa memindahkan item (R-080, R-081).

## Panggung best seller (`menus.best`, revisi F-03 dan F-04, 2026-12-04)

Pertanyaan pengunjung: minuman apa yang paling sering dipesan, dan berapa harganya? Seksi di kedua tab Menu, di antara kepala dan papan. Klaim "best seller" dan daftar tiga minuman bersumber dari Ferdi, 2026-12-04 (R-085: klaim bersumber, bukan karangan). Nama, harga, dan status habis datang dari katalog menurut slug, bukan dari copy ini. Migrasi `20261204_0100_menus_best.sql`, `sort_order` 33 sampai 45. Tata letak templat Soda (revisi Ferdi 2026-12-07): judul dan lede di kiri atas, nama minuman besar di kanan bawah.

| Kunci | Jenis | Indonesia | English |
| --- | --- | --- | --- |
| `menus.best.place` | text | Best seller | Best sellers |
| `menus.best.strong` | text | Tiga yang paling | The three |
| `menus.best.light` | text | sering dipesan. | most ordered. |
| `menus.best.lede` | longtext | Kopi susu, latte keemasan, dan matcha. Paling banyak dipesan di outlet HQ Sako dan armada Jangkar Keliling. | Iced milk coffee, a golden latte, and matcha. The most ordered at the HQ Sako outlet and on the Jangkar Keliling fleet. |
| `menus.best.available` | text | Ada di outlet dan Jangkar Keliling | At the outlet and Jangkar Keliling |
| `menus.best.pick` | text | Pilih minuman | Choose a drink |
| `menus.best.prev` | text | Sebelumnya | Previous |
| `menus.best.next` | text | Berikutnya | Next |
| `menus.best.pause` | text | Jeda gerak | Pause motion |
| `menus.best.play` | text | Putar gerak | Play motion |
| `menus.best.alt.kopiSusu` | text | Kopi Susu Jangkar dalam gelas plastik bening berlogo jangkar hitam, susu dengan guratan kopi dan es | Kopi Susu Jangkar in a clear plastic cup with a black anchor logo, milk streaked with coffee and ice |
| `menus.best.alt.goldLatte` | text | Jangkar Gold Latte dalam gelas plastik bening berlogo jangkar emas, karamel keemasan dengan serpih emas dan es | Jangkar Gold Latte in a clear plastic cup with a gold anchor logo, golden caramel with gold flakes and ice |
| `menus.best.alt.matcha` | text | Matcha Latte dalam gelas plastik bening berlogo jangkar hitam, matcha hijau pucat dengan es | Matcha Latte in a clear plastic cup with a black anchor logo, pale green matcha with ice |

## Halaman Tentang (`company`, F-05, disetujui di gate spec 2026-12-03)

Pertanyaan pengunjung: siapa Jangkar Coffee Industry, bagaimana kopinya disangrai, dari mana ia mulai, dan apa saja yang dikerjakannya? Seksi isi baru `company` (kunci `about` dipakai seksi lama berisi teks owner, Q-080), cadangannya kamus `company`. Tiga sumber teks:

- **Dipindah** dari `home.process.*` (18 medan, §2 "Proses sangrai" di atas): kuncinya tetap `process.*`, hanya pindah seksi. Tidak diulang di tabel ini.
- **Disalin** dari teks owner di seksi lama `about`: `about.heading.line1` ke `company.craft.strong`, `about.heading.line2` ke `company.craft.light`, `about.body` ke `company.craft.body` (tiga paragraf tentang profil sangrai per asal). Ditulis owner, dipakai apa adanya (Q-022).
- **Baru** (38 medan, tabel di bawah).

Tonggak perjalanan datang dari `/timeline`, bukan dari copy ini. Tanpa "pertama", "pelopor", "terbaik", tahun berdiri, atau jumlah karangan di copy baru (R-085). "Sembilan daerah" dan "batch kecil" sudah dipakai beranda atas daftar dan klaim owner (Q-022, Q-024).

| Kunci | Jenis | Indonesia | English |
| --- | --- | --- | --- |
| `company.meta.title` | text | Tentang | About |
| `company.meta.description` | text | Jangkar Coffee Industry di Palembang: roastery di Sako, proses sangrai dari corong sampai siklon, perjalanan kami, dan rantai dari kebun sampai armada keliling. | Jangkar Coffee Industry in Palembang: our roastery in Sako, the roast from hopper to cyclone, our journey, and the chain from farm to the Keliling fleet. |
| `company.head.place` | text | Tentang Jangkar | About Jangkar |
| `company.head.strong` | text | Industri kopi, | A coffee industry, |
| `company.head.light` | text | dari kebun sampai gelas. | from farm to cup. |
| `company.head.lede` | longtext | Kami menyangrai sendiri di Roastery Sako, Palembang, lalu menyeduhnya di outlet dan armada keliling, dan mengemasnya untuk dibawa pulang. | We roast our own coffee at Roastery Sako in Palembang, brew it at our outlet and on the Keliling fleet, and pack it for you to take home. |
| `company.craft.crestAlt` | text | Lambang Cap Jangkar 999: perisai bertulisan Kopi Bubuk Semendo dan Cap Jangkar, jangkar emas berantai, dan pita bertulisan 999 | The Cap Jangkar 999 crest: a shield reading Kopi Bubuk Semendo and Cap Jangkar, a chained gold anchor, and a ribbon reading 999 |
| `company.process.machineAlt` | text | Mesin sangrai Jangkar di Roastery Sako: badan hitam, corong kerucut di atas, emblem jangkar emas di pelat depan, bak pendingin stainless di depannya | The Jangkar roaster at Roastery Sako: black body, conical hopper on top, gold anchor emblem on the front plate, stainless cooling tray in front |
| `company.process.skip` | text | Lewati proses sangrai | Skip the roasting process |
| `company.journey.place` | text | Perjalanan | Our journey |
| `company.journey.strong` | text | Dari satu mesin kecil, | From one small roaster, |
| `company.journey.light` | text | sampai ke jalan kota. | out onto the city streets. |
| `company.journey.aria` | text | Perjalanan Jangkar Coffee Industry | The Jangkar Coffee Industry journey |
| `company.chain.place` | text | Rantai industri | The chain |
| `company.chain.strong` | text | Satu rantai, | One chain, |
| `company.chain.light` | text | dipegang sendiri. | held in our own hands. |
| `company.chain.kebun.title` | text | Kebun | Farms |
| `company.chain.kebun.body` | text | Biji hijau robusta dan arabika dari sembilan daerah. | Green robusta and arabica beans from nine regions. |
| `company.chain.kebun.cta` | text | Lihat asal biji | See the origins |
| `company.chain.roastery.title` | text | Roastery Sako | Roastery Sako |
| `company.chain.roastery.body` | text | Disangrai batch kecil di mesin kami sendiri. | Roasted in small batches on our own machine. |
| `company.chain.roastery.cta` | text | Lihat prosesnya | See the process |
| `company.chain.kemasan.title` | text | Kopi kemasan | Packaged coffee |
| `company.chain.kemasan.body` | text | Bubuk dan biji sangrai dalam kemasan berkatup satu arah. | Ground and whole roasted coffee in one-way valve bags. |
| `company.chain.kemasan.cta` | text | Lihat produk | See the products |
| `company.chain.outlet.title` | text | Outlet HQ Sako | HQ Sako outlet |
| `company.chain.outlet.body` | text | Diseduh setiap hari di Jln Siaran, Sako. | Brewed every day on Jln Siaran, Sako. |
| `company.chain.outlet.cta` | text | Lihat menu outlet | See the outlet menu |
| `company.chain.keliling.title` | text | Jangkar Keliling | Jangkar Keliling |
| `company.chain.keliling.body` | text | Menu inti dibawa armada ke titik-titik kota. | Our core menu, taken by the fleet to spots around the city. |
| `company.chain.keliling.cta` | text | Lihat menu keliling | See the Keliling menu |
| `company.chain.grosir.title` | text | Grosir dan reseller | Wholesale and resellers |
| `company.chain.grosir.body` | text | Biji dan bubuk dalam jumlah besar, dipesan lewat WhatsApp. | Beans and ground coffee in bulk, ordered on WhatsApp. |
| `company.chain.grosir.cta` | text | Tanya lewat WhatsApp | Ask on WhatsApp |
| `company.close.strong` | text | Mampir ke outlet kami, | Visit our outlet, |
| `company.close.light` | text | di Sako, Palembang. | in Sako, Palembang. |
| `company.close.body` | text | Alamat, jam buka, dan WhatsApp ada di halaman Kontak. | Address, opening hours, and WhatsApp are on the Contact page. |
| `company.close.cta` | text | Hubungi kami | Contact us |

Uji kalimat: "dari kebun sampai gelas" memakai rantai yang sudah tampil di beranda, bukan klaim pembelian langsung; "dipegang sendiri" benar untuk roastery, outlet, armada, dan kemasan, dan kebun ditulis sebagai asal biji tanpa klaim kepemilikan. Bila owner ingin "dibeli langsung dari petani" tampil, ia ditulis persis untuk asal yang owner sebut (Q-022).

## Halaman Kontak (`contacts`, F-06 dan F-09, disetujui di gate spec 2026-12-04)

Pertanyaan pengunjung: bagaimana cara tercepat menghubungi Jangkar, di mana dan kapan HQ Sako buka, dan apakah pertanyaan umumnya sudah terjawab? Seksi isi baru `contacts` (kunci `contact` dan `outlet` dipakai seksi lama, Q-082), cadangannya kamus `contacts`. Tiga sumber teks:

- **Dipindah** dari seksi lama `contact`: 21 medan `form.*` (judul form, label, placeholder, tujuh galat, sukses, gagal, batas laju). Kuncinya tetap `form.*`, hanya pindah seksi. Tidak diulang di tabel ini.
- **Disalin** dari seksi lama `outlet`: `outlet.directions` ke `contacts.visit.directions` ("Buka di Google Maps"), `outlet.mapLabel` ke `contacts.visit.mapLabel`, `outlet.mapPending` ke `contacts.visit.mapPending`.
- **Baru** (32 medan, tabel di bawah).

Alamat, jam buka, telepon, WhatsApp, sosial media, dan toko datang dari `/kontak` dan `/outlet` di panel, bukan dari copy ini. Jawaban tanya jawab alamat dan jam dirangkai dari data outlet; hanya pertanyaannya di sini. Tanpa janji waktu balas, harga grosir, jumlah minimum, atau superlatif (R-085). Kanal pesan antar dari Q-007; grosir dan reseller lewat WhatsApp dari Q-023 dan F-02. Tanya jawab mengikuti Q-064.

| Kunci | Jenis | Indonesia | English |
| --- | --- | --- | --- |
| `contacts.meta.title` | text | Kontak | Contact |
| `contacts.meta.description` | text | Hubungi Jangkar Coffee Industry di Palembang: WhatsApp, telepon, form pesan, alamat dan jam buka HQ Sako, dan tanya jawab singkat. | Contact Jangkar Coffee Industry in Palembang: WhatsApp, phone, message form, the address and opening hours of HQ Sako, and short answers. |
| `contacts.head.place` | text | Kontak | Contact |
| `contacts.head.strong` | text | Tanya langsung, | Ask us directly, |
| `contacts.head.light` | text | kami di Sako. | we are in Sako. |
| `contacts.head.lede` | longtext | Pesanan biji, grosir, reseller, atau sekadar menanyakan menu: tulis ke tim Sako lewat WhatsApp. | Bean orders, wholesale, resellers, or a question about the menu: write to the Sako team on WhatsApp. |
| `contacts.head.whatsapp` | text | Chat WhatsApp | Chat on WhatsApp |
| `contacts.head.whatsappMessage` | text | Halo Jangkar Coffee Industry, saya ingin bertanya. | Hello Jangkar Coffee Industry, I have a question. |
| `contacts.head.call` | text | Telepon | Call |
| `contacts.visit.place` | text | Kunjungi kami | Visit us |
| `contacts.visit.strong` | text | Mampir ke HQ Sako, | Drop by HQ Sako, |
| `contacts.visit.light` | text | roastery dan outlet kami. | our roastery and outlet. |
| `contacts.visit.address` | text | Alamat | Address |
| `contacts.visit.hours` | text | Jam buka | Opening hours |
| `contacts.form.privacy` | text | Nama, email, dan pesan Anda hanya dipakai untuk membalas pesan ini. | Your name, email, and message are used only to reply to this message. |
| `contacts.faq.place` | text | Tanya jawab | Questions |
| `contacts.faq.strong` | text | Sebelum bertanya, | Before you ask, |
| `contacts.faq.light` | text | mungkin jawabannya sudah di sini. | the answer may already be here. |
| `contacts.faq.address.q` | text | Di mana alamat Jangkar Coffee Industry? | Where is Jangkar Coffee Industry? |
| `contacts.faq.hours.q` | text | Jam berapa outlet HQ Sako buka? | When is the HQ Sako outlet open? |
| `contacts.faq.beans.q` | text | Di mana saya bisa membeli kopi Jangkar untuk dibawa pulang? | Where can I buy Jangkar coffee to take home? |
| `contacts.faq.beans.a` | longtext | Kopi kemasan dijual di Shopee dan Tokopedia. Biji sangrai per asal dijual di Roastery Corner outlet HQ Sako. Untuk jumlah besar, lihat pertanyaan grosir. | Packaged coffee is sold on Shopee and Tokopedia. Roasted beans by origin are sold at the Roastery Corner of the HQ Sako outlet. For larger amounts, see the wholesale question. |
| `contacts.faq.wholesale.q` | text | Apakah Jangkar melayani grosir dan reseller? | Do you sell wholesale and to resellers? |
| `contacts.faq.wholesale.a` | longtext | Ya. Biji dan bubuk untuk grosir dan reseller dipesan lewat WhatsApp; jumlah dan harganya dibahas langsung dengan tim Sako. | Yes. Wholesale and reseller orders of beans and ground coffee go through WhatsApp; quantity and price are agreed directly with the Sako team. |
| `contacts.faq.delivery.q` | text | Bisakah menu outlet dipesan antar? | Can I order the outlet menu for delivery? |
| `contacts.faq.delivery.a` | longtext | Bisa, lewat GrabFood, GoFood, dan ShopeeFood. | Yes, through GrabFood, GoFood, and ShopeeFood. |
| `contacts.channels.place` | text | Kanal lain | Elsewhere |
| `contacts.channels.strong` | text | Temukan kami | Find us |
| `contacts.channels.light` | text | di tempat lain. | elsewhere too. |
| `contacts.channels.social` | text | Sosial media | Social media |
| `contacts.channels.stores` | text | Toko daring | Online stores |
| `contacts.channels.storeVisit` | text | Kunjungi toko {toko} | Visit our {toko} store |

Uji kalimat: "kami di Sako" dan "roastery dan outlet kami" mengulang pita kontak beranda yang sudah disetujui ("Mampir ke roastery dan outlet kami."). Jawaban beli kopi memisahkan kemasan (marketplace) dari biji per asal (Roastery Corner) sesuai katalog F-02; WhatsApp hanya disebut untuk grosir karena eceran lewat WhatsApp belum dikonfirmasi. "Kunjungi toko {toko}" hanya tampil bila halaman toko terisi. Kalimat privasi menggambarkan pemakaian yang berjalan (kotak masuk `/pesan`), bukan janji baru.
