# Arsip seksi isi lama (sebelum dihapus di hari rilis)

Dibaca 2026-12-09 dari basis data produksi (`fylxkwqwuaidbfpmdwhu`) lewat `execute_sql` baca saja: `page_section` join
`page_content` join `page_content_translation`. Ada sembilan seksi dan 67 medan, semuanya berstatus `published`. Tidak ada
komponen situs yang membaca seksi-seksi ini sejak revamp arah A. Keputusan penghapusannya: Q-072, Q-076, Q-077, Q-080, Q-082.

Ini **satu-satunya cadangan** untuk penghapusan tersebut. Ferdi memutuskan pada 2026-12-09 bahwa arsip ini cukup, tanpa
pg_dump (lihat ADR-0011). Untuk memulihkan, tulis migrasi yang memasukkan ulang baris `page_section`, `page_content`
(`key`, `kind`, `sort_order`), dan `page_content_translation` (`locale`, `value`) dari tabel di bawah.

Baris baru di dalam nilai ditulis sebagai `<br>`. Nilai aslinya memakai `\n`. Spasi ganda dan spasi di akhir nilai
dipertahankan apa adanya.

## hero (label "Hero", urutan seksi 1, status published), 10 medan

| Medan | Jenis | Urutan | id | en |
| --- | --- | --- | --- | --- |
| eyebrow | text | 1 | Jangkar Coffee Industry | Jangkar Coffee Industry |
| headline.before | text | 2 | Caffein Supply | Caffein Supply |
| headline.accent | text | 3 | and | and |
| headline.after | text | 4 | Micro Roastery | Micro Roastery |
| lede | text | 5 | Setiap daerah membawa ceritanya sendiri, sebagaimana setiap biji kopi menyimpan karakter unik dari tanah, ketinggian, dan udara tempat ia tumbuh. Di tengah riuknya dinamika hari, kita tidak selalu membutuhkan rasa yang sama—kita membutuhkan rasa yang tepat untuk momen yang sedang kita jalani.  Dari kekhasan Robusta dataran tinggi Semendo hingga beragam single origin pilihan dari berbagai pelosok Nusantara, kami mengurasi, menyangrai, dan menyajikannya untuk Anda. Baik di HQ Sako maupun di armada keliling kami, setiap cangkir diproses dengan penuh kendali. | Every region carries its own story, just as every coffee bean holds the distinct character of the soil, elevation, and air in which it grew. Amid the fast pace of daily life, we don't always need the exact same flavor—we need the right one for the moment we are in.  From the bold heritage of high-altitude Semendo Robusta to a curated selection of single origins across the Indonesian archipelago, we source, roast, and brew them with intention. Whether at our Sako HQ or through our mobile fleet, every single cup is crafted under complete control. |
| cta | text | 6 | Telusuri rantai | Follow the chain |
| stats.price | text | 7 | Mulai per gelas | From, per glass |
| stats.items | text | 8 | Item menu | Menu items |
| stats.stages | text | 9 | Tahap rantai | Chain stages |
| stats.origin | text | 10 | Kopi Berkualitas | High Quality |

## chain (label "Rantai produksi", urutan seksi 2, status published), 11 medan

| Medan | Jenis | Urutan | id | en |
| --- | --- | --- | --- | --- |
| eyebrow | text | 1 | Rantai produksi | Production chain |
| heading.line1 | text | 2 | Empat tahap, | Four stages, |
| heading.line2 | text | 3 | Satu Standar Presisi | One Standard of Precision |
| cards.kebun.title | text | 4 | Kurasi Origin | Sourcing & Curation |
| cards.kebun.body | text | 5 | Kami mengurasi biji kopi mentah (green beans) pilihan dari berbagai daerah penghasil kopi terbaik Indonesia. Kriteria seleksi tidak hanya pada penampilan fisik, tetapi pada standar defect yang rendah, tingkat kelembapan (moisture content) yang ideal, serta kejelasan jejak proses pascapanennya (Natural, Wash, Honey, hingga Anaerobic). | We carefully curate specialty green beans selected from Indonesia’s finest coffee-growing regions. Our selection criteria focus on low defect rates, optimal moisture content, and clear traceability across post-harvest processing methods (Natural, Wash, Honey, and Anaerobic). |
| cards.roastery.title | text | 6 | Roastery Presisi Sako | Precision Roasting (Sako Roastery) |
| cards.roastery.body | text | 7 | Di Roastery Sako, setiap origin mendapat perlakuan kustom. Kami mengendalikan Laju Kenaikan Suhu (Rate of Rise/RoR), aliran udara (airflow), dan development time dalam kapasitas small batch. Ini dilakukan agar keaslian aroma buah, keasaman yang segar, serta rasa manis alami terekstraksi penuh tanpa cela underdeveloped atau pahit hangus (scorching). | At our Sako Roastery, every origin receives custom treatment. We actively manage the Rate of Rise (RoR), airflow, and development time in small batches. This ensures natural fruit aromatics, vibrant acidity, and intrinsic sweetness are fully unlocked without defects like underdevelopment or scorching. |
| cards.outlet.title | text | 8 | Ekstraksi Konsisten | Consistent Extraction |
| cards.outlet.body | text | 9 | Di gerai HQ Sako, setiap resep penyajian—mulai dari espresso base hingga manual brew—dikunci dalam rasio, kehalusan gilingan (grind size), dan suhu air yang terukur. Konsistensi ekstraksi menjaga agar rasa kopi di gelas Anda selalu seimbang antara body, sweetness, dan acidity. | At our flagship store, every recipe—from espresso bases to manual brews—is locked into precise brew ratios, grind sizes, and water temperatures. Consistent extraction ensures every cup strikes a harmonious balance between body, sweetness, and acidity. |
| cards.keliling.title | text | 10 | Mobilitas & Kemudahan | Mobility & Accessibility |
| cards.keliling.body | text | 11 | Melalui armada Jangkar Keliling dan kemasan produk rumah berstandar one-way valve (agar gas CO2 keluar tanpa mengoksidasi kopi), kami memastikan standar rasa yang sama dapat Anda nikmati di jalanan kota maupun di meja seduh rumah Anda sendiri. | Through our Jangkar Keliling mobile fleet and home-use packaging equipped with one-way degassing valves (releasing CO2 while sealing out oxygen oxidation), we guarantee the same standard of taste whether enjoyed on the city streets or at your home brew bar. |

## about (label "Tentang kami", urutan seksi 3, status published), 7 medan

| Medan | Jenis | Urutan | id | en |
| --- | --- | --- | --- | --- |
| eyebrow | text | 1 | Tentang kami | About us |
| heading.line1 | text | 2 | Keindahan tidak lahir dari penyeragaman, | True beauty isn't born from uniformity, |
| heading.line2 | text | 3 | melainkan dari keberanian memahami dan mengelola karakter yang berbeda-beda. | but from the courage to understand and honor distinct individual traits. |
| body | list | 4 | Jangkar Coffee Industry tumbuh dari keberanian untuk mengontrol proses. Jika dahulu kami berakar kuat di satu titik, kini kami memperluas jangkauan untuk menghadirkan kekayaan biji kopi dari berbagai origin terbaik Indonesia.<br><br>Memanggang biji kopi dari banyak origin bukanlah soal memasukkan biji ke mesin sangrai dan menunggu matang. Setiap origin punya ketebalan biji (density), kadar air, dan metode pascapanen (seperti Natural, Wash, atau Honey) yang berbeda.<br><br>Menyamakan profil sangrai (roast profile) untuk semua biji hanya akan merusak keunikan rasanya. Oleh karena itu, di Roastery Sako, kami memperlakukan setiap varietas secara personal: menyesuaikan aliran udara (airflow), laju kenaikan suhu (Rate of Rise/RoR), dan waktu pengembangan (development time) agar rasa asam buah yang segar (acidity), keharuman (aroma), maupun ketegasan (body) asli biji tersebut keluar secara optimal tanpa cela underdeveloped atau hangus (scorching). | Jangkar Coffee Industry was built on the commitment to control our craft. While our roots run deep in one place, we have expanded our horizon to bring you the rich diversity of Indonesia's finest coffee origins.<br><br>Roasting beans from multiple origins is never a matter of standardizing the heat and waiting. Each origin possesses different bean density, moisture levels, and post-harvest processing methods (such as Natural, Wash, or Honey).<br><br>Applying a single roast profile to every origin only dulls their unique potential. At our Sako Roastery, we treat each variety individually—fine-tuning airflow, Rate of Rise (RoR), and development time. This ensures that natural fruit acidity, delicate aromatics, or deep chocolaty bodies are fully unlocked without defects like underdevelopment or scorching. |
| present | text | 5 | kini | now |
| timelineHeading | text | 6 | Bagaimana ia terangkai | How it came together |
| timelineAria | text | 7 | Garis waktu Jangkar Coffee Industry | Jangkar Coffee Industry timeline |

## menu (label "Menu", urutan seksi 4, status published), 6 medan

| Medan | Jenis | Urutan | id | en |
| --- | --- | --- | --- | --- |
| eyebrow | text | 1 | Menu outlet | Outlet menu |
| heading.line1 | text | 2 | Seluruhnya, | All of it, |
| heading.line2 | text | 3 | apa adanya | exactly as it is |
| lede | text | 4 | Daftar lengkap yang tergantung di HQ Sako. Harga yang sama berlaku di armada keliling untuk item yang tersedia di sana. | The full board as it hangs at HQ Sako. The same prices apply on the mobile fleet for anything it carries. |
| soldOut | text | 5 | Habis | Sold out |
| notes | list | 6 | Gratis extra shot | Free extra shot |

## roastery (label "Roastery", urutan seksi 5, status published), 8 medan

| Medan | Jenis | Urutan | id | en |
| --- | --- | --- | --- | --- |
| eyebrow | text | 1 | E-commerce | E-commerce |
| heading.line1 | text | 2 | Ngopi enak bisa, | Great Coffee, |
| heading.line2 | text | 3 | dimana aja. | Anywhere. |
| marketplace | text | 4 | Temukan dimarketplace kesayanganmu. | Found at your favorite marketplace. |
| buy.at | text | 5 | Beli di | Buy on |
| buy.unavailable | text | 6 | Tautan toko belum tersedia. | Shop link not set yet. |
| heritage.title | text | 7 | Jangkar Coffee Industry | Jangkar Coffee Industry |
| heritage.body | text | 8 | Palembang. Indonesia | Palembang. Indonesia |

## outlet (label "Outlet", urutan seksi 6, status published), 6 medan

| Medan | Jenis | Urutan | id | en |
| --- | --- | --- | --- | --- |
| eyebrow | text | 1 | Outlet | Outlets |
| heading | text | 2 | Titik tetap | Fixed points |
| chip | text | 3 | Headquarters | Headquarters |
| directions | text | 4 | Buka di Google Maps | Open in Google Maps |
| mapLabel | text | 5 | Peta lokasi HQ Sako | Map of HQ Sako |
| mapPending | text | 6 | Titik pada peta masih perkiraan. Tombol arah memakai alamat lengkap. | The pin is still approximate. The directions button uses the full address. |

## keliling (label "Keliling", urutan seksi 7, status published), 10 medan

| Medan | Jenis | Urutan | id | en |
| --- | --- | --- | --- | --- |
| eyebrow | text | 1 | Jangkar Keliling | Jangkar Keliling |
| heading.line1 | text | 2 | Ngopi Nikmat, | Good coffee, |
| heading.line2 | text | 3 | Kembalikan Semangat! | spirit restored |
| lede | text | 4 | Armada bergerak membawa menu inti ke titik-titik kota. Harga sama dengan outlet. | Carts carry the core menu out to the city. Prices match the outlet. |
| menuHeading | text | 5 | Menu armada | Cart menu |
| favourite | text | 6 | Favorit | Favourite |
| today.label | text | 7 | `Pelopor Kopi Keliling Kekinian ` (spasi di akhir) | `First Coffee Mobile cart ` (spasi di akhir) |
| today.value | text | 8 | di Kota Palembang | in Palembang |
| logoAlt | text | 9 | Logo Jangkar Keliling | Jangkar Keliling logo |
| logo | image | 99 | /brand/keliling-logo.webp | /brand/keliling-logo.webp |

## origin (label "Asal biji", urutan seksi 8, status published), 5 medan

| Medan | Jenis | Urutan | id | en |
| --- | --- | --- | --- | --- |
| eyebrow | text | 1 | Asal Biji Kopi (Keanekaragaman Nusantara) | Origin of the Beans (Archipelago Diversity) |
| heading | text | 2 | Beragam Origin, Satu Standar Dedikasi | Diverse Origins, One Standard of Dedication |
| body | text | 3 | Biji kopi kami dikurasi langsung dari berbagai daerah penghasil kopi terbaik di Indonesia—mulai dari karakter bold dan chocolaty khas pulau Sumatra, hingga aksen asam buah segar (fruity & floral) dari berbagai dataran tinggi Nusantara.  Kami memilih biji mentah (green beans) yang diproses dengan standar pascapanen yang transparan (Natural, Wash, Honey, hingga Anaerobic) serta memiliki kadar air (moisture level) dan tingkat kerapatan biji (density) yang ideal. Pengendalian mutu sejak biji hijau ini memastikan tidak ada cacat rasa (off-flavor atau defect) saat disangrai di Roastery Sako dan disajikan di cangkir Anda. | Our coffee beans are directly curated from Indonesia’s premier coffee-growing regions—ranging from the deep, bold, and chocolaty profiles of Sumatra to the vibrant, fruity, and floral notes of high-altitude micro-lots across the archipelago.  We strictly select green beans processed under transparent post-harvest methods (Natural, Wash, Honey, and Anaerobic) featuring ideal moisture levels and bean density. Strict quality control at the raw bean stage guarantees zero off-flavors or defect degradation once roasted at our Sako Roastery and brewed in your cup. |
| imageAlt | longtext | 4 | Kebun kopi berteras di lereng Semendo, kabut pagi menggantung di lembah, seorang petani berjalan di antara barisan tanaman. | Terraced coffee gardens on a Semendo hillside, morning mist sitting in the valley, a farmer walking between the rows. |
| image | image | 99 | /rantai/kebun-semendo.webp | /rantai/kebun-semendo.webp |

## contact (label "Kontak", urutan seksi 9, status published), 4 medan

| Medan | Jenis | Urutan | id | en |
| --- | --- | --- | --- | --- |
| eyebrow | text | 1 | Kontak | Contact |
| heading | text | 2 | Mari bicara kopi | Let us talk coffee |
| lede | text | 3 | Pesanan, grosir, reseller, dan kolaborasi acara, langsung ke tim Sako. | Orders, wholesale, resellers, and event work go straight to the Sako team. |
| cta | text | 4 | Chat WhatsApp | Chat on WhatsApp |

## Rujukan berkas

Dua medan gambar menunjuk berkas statis di `apps/web/public`, bukan baris `media`: `/brand/keliling-logo.webp` dan
`/rantai/kebun-semendo.webp`. Keduanya tidak terhapus bersama baris basis data, tetapi `kebun-semendo.webp` dihapus
sebagai berkas yatim di pembersihan hari rilis yang sama. Ambil dari riwayat git bila perlu:
`git show 6a25b1a:apps/web/public/rantai/kebun-semendo.webp > kebun-semendo.webp`.
