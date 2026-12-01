-- Isi beranda baru (F-01), seksi `home` dengan kunci bersarang.
--
-- Sumbernya docs/design/copy.md. Satu seksi per halaman (F-20), kunci bersarang
-- per seksi halaman (`hero.place`, `process.steps.drum.body`), sehingga jalur
-- penimpaannya `home.hero.place` dan tidak bertabrakan dengan kunci kamus lama
-- (`hero`, `menu`, `about`, `contact`) yang masih dibaca komponen lama.
--
-- HANYA MENAMBAH BARIS. Seksi lama `hero` dan `chain` tidak disentuh di sini;
-- keduanya diarsipkan lalu dihapus pada hari rilis (Q-072).
--
-- IDEMPOTEN, dan TIDAK MENIMPA SUNTINGAN OWNER. Berbeda dengan seed awal yang
-- memakai "do update", terjemahan di sini memakai "do nothing": menjalankan
-- ulang migrasi ini setelah owner menyunting teks di /content tidak boleh
-- mengembalikan teksnya ke copy deck.
--
-- Jenis `list` disimpan satu butir per baris, seperti `about.body` lama; situs
-- memecahnya dengan split("\n") karena kamusnya berupa array.

insert into public.page_section (key, label, sort_order, status)
values ('home', 'Beranda', 10, 'published')
on conflict (key) do nothing;

create temp table home_seed (key text, kind text, sort_order int, id_value text, en_value text);

insert into home_seed (key, kind, sort_order, id_value, en_value) values
  ('hero.place', 'text', 1, 'Roastery Jangkar · Sako, Palembang', 'Jangkar roastery · Sako, Palembang'),
  ('hero.strong', 'text', 2, 'Disangrai di Sako,', 'Roasted in Sako,'),
  ('hero.light', 'text', 3, 'dari Gayo sampai Wamena.', 'from Gayo to Wamena.'),
  ('hero.lede', 'longtext', 4, 'Kami menyangrai sepuluh kopi robusta dan arabika dari sembilan daerah di mesin kami sendiri, lalu mengemasnya untuk diseduh di rumah.', 'We roast ten robusta and arabica coffees from nine regions on our own machine, then pack them for brewing at home.'),
  ('hero.primary', 'text', 5, 'Lihat produk', 'See products'),
  ('hero.secondary', 'text', 6, 'Lihat menu outlet', 'See the outlet menu'),
  ('hero.facts.origins.value', 'text', 7, '6 robusta, 4 arabika', '6 robusta, 4 arabica'),
  ('hero.facts.origins.label', 'text', 8, 'dari sembilan daerah', 'from nine regions'),
  ('hero.facts.batch.value', 'text', 9, 'Batch kecil', 'Small batches'),
  ('hero.facts.batch.label', 'text', 10, 'profil sangrai kami atur sendiri', 'roast profiles we set ourselves'),
  ('hero.facts.served.value', 'text', 11, 'Outlet dan Keliling', 'Outlet and Keliling'),
  ('hero.facts.served.label', 'text', 12, 'diseduh di Sako dan di jalan', 'brewed in Sako and on the street'),
  ('hero.machineAlt', 'text', 13, 'Mesin sangrai Jangkar dilihat dari bawah sisi kanan: badan hitam, corong kerucut di atas, emblem jangkar emas di pelat depan, bak pendingin stainless di depannya', 'The Jangkar roasting machine seen from low on its right side: black body, cone hopper on top, gold anchor emblem on the front plate, stainless cooling tray in front'),
  ('process.strong', 'text', 14, 'Satu batch,', 'One batch,'),
  ('process.light', 'text', 15, 'dari corong sampai siklon.', 'from hopper to cyclone.'),
  ('process.intro', 'longtext', 16, 'Mesin sangrai kami di roastery Sako, kami telusuri per bagian mengikuti jalan biji.', 'Our roasting machine at the Sako roastery, part by part, along the path of the beans.'),
  ('process.steps.corong.label', 'text', 17, 'Corong biji', 'Bean hopper'),
  ('process.steps.corong.title', 'text', 18, 'Biji hijau masuk lewat corong', 'Green beans go in through the hopper'),
  ('process.steps.corong.body', 'longtext', 19, 'Biji hijau robusta dan arabika dari sembilan daerah dituang ke corong, lalu turun ke drum lewat gerbang biji.', 'Green robusta and arabica beans from nine regions are poured into the hopper, then drop into the drum through the bean gate.'),
  ('process.steps.drum.label', 'text', 20, 'Drum dan kaca intip', 'Drum and sight glass'),
  ('process.steps.drum.title', 'text', 21, 'Drum berputar di atas api', 'The drum turns over the flame'),
  ('process.steps.drum.body', 'longtext', 22, 'Biji diaduk terus di dalam drum panas. Lewat kaca intip dan sonde suhu, kami menentukan kapan sangrai selesai.', 'The beans keep tumbling inside the hot drum. Through the sight glass and the temperature probe, we decide when the roast is done.'),
  ('process.steps.bak.label', 'text', 23, 'Bak pendingin', 'Cooling tray'),
  ('process.steps.bak.title', 'text', 24, 'Turun ke bak pendingin', 'Down to the cooling tray'),
  ('process.steps.bak.body', 'longtext', 25, 'Pintu drum dibuka, biji jatuh ke bak dan diaduk lengan berputar supaya cepat dingin dan matangnya berhenti.', 'The drum door opens, the beans fall into the tray, and a turning arm stirs them so they cool fast and stop roasting.'),
  ('process.steps.siklon.label', 'text', 26, 'Siklon dan kipas', 'Cyclone and fan'),
  ('process.steps.siklon.title', 'text', 27, 'Siklon menarik sekam dan asap', 'The cyclone draws off chaff and smoke'),
  ('process.steps.siklon.body', 'longtext', 28, 'Kipas bermotor biru di puncak siklon menarik asap dan kulit ari yang lepas saat sangrai. Sekamnya jatuh ke wadah di bawah siklon, jadi yang masuk kemasan hanya bijinya.', 'A fan with a blue motor on top of the cyclone draws off the smoke and the chaff that comes loose while roasting. The chaff falls into a bin under the cyclone, so only the beans go into the pack.'),
  ('process.end.label', 'text', 29, 'Sesudah sangrai', 'After roasting'),
  ('process.end.title', 'text', 30, 'Lalu dikemas untuk dibawa pulang', 'Then packed to take home'),
  ('process.end.body', 'longtext', 31, 'Biji yang sudah dingin dan bersih dari sekam kami kemas utuh atau giling bubuk, untuk dibeli di outlet dan toko daring kami.', 'Once cool and free of chaff, the beans are packed whole or ground, for sale at our outlet and in our online stores.'),
  ('products.place', 'text', 32, 'Untuk dibawa pulang', 'To take home'),
  ('products.strong', 'text', 33, 'Kopi sangrai kami,', 'Our roasted coffee,'),
  ('products.light', 'text', 34, 'dalam kemasan.', 'in a pack.'),
  ('products.originsTitle', 'text', 35, 'Sepuluh kopi, sembilan daerah', 'Ten coffees, nine regions'),
  ('products.robustaLabel', 'text', 36, 'Robusta', 'Robusta'),
  ('products.robusta', 'list', 37, 'Pagar Alam
Kerinci
Gayo
Temanggung
Sidikalang
Bengkulu', 'Pagar Alam
Kerinci
Gayo
Temanggung
Sidikalang
Bengkulu'),
  ('products.arabikaLabel', 'text', 38, 'Arabika', 'Arabica'),
  ('products.arabika', 'list', 39, 'Gayo
Wamena
Toraja Sapan
Semendo', 'Gayo
Wamena
Toraja Sapan
Semendo'),
  ('products.cta', 'text', 40, 'Lihat semua produk', 'See all products'),
  ('menu.place', 'text', 41, 'Menu outlet', 'Outlet menu'),
  ('menu.strong', 'text', 42, 'Digiling sesaat', 'Ground moments'),
  ('menu.light', 'text', 43, 'sebelum diseduh.', 'before brewing.'),
  ('menu.lede', 'longtext', 44, 'Biji yang sama dari roastery kami, digiling di bar outlet HQ Sako. {count} item di menu outlet.', 'The same beans from our roastery, ground at the bar of our HQ Sako outlet. {count} items on the outlet menu.'),
  ('menu.soldOut', 'text', 45, 'Habis', 'Sold out'),
  ('menu.grinderTag', 'text', 46, 'Grinder di bar outlet Sako', 'Grinder at the Sako outlet bar'),
  ('menu.grinderAlt', 'text', 47, 'Grinder di bar outlet Jangkar: badan hitam doff, corong kaca gelap, lencana segitiga MANGKOCAK di rumah motor, dan emblem jangkar krom bertali di kolomnya', 'The grinder at the Jangkar outlet bar: matte black body, dark glass hopper, a triangular MANGKOCAK badge on the motor housing, and a corded chrome anchor emblem on its column'),
  ('menu.cta', 'text', 48, 'Lihat menu outlet', 'See the outlet menu'),
  ('industry.place', 'text', 49, 'Jangkar Coffee Industry', 'Jangkar Coffee Industry'),
  ('industry.strong', 'text', 50, 'Dari satu roastery,', 'From one roastery,'),
  ('industry.light', 'text', 51, 'empat jalan ke cangkir.', 'four ways to the cup.'),
  ('industry.hubTitle', 'text', 52, 'Roastery Sako', 'The Sako roastery'),
  ('industry.hubBody', 'text', 53, 'Tempat semua kopi kami disangrai.', 'Where all our coffee is roasted.'),
  ('industry.outlet.title', 'text', 54, 'Outlet HQ Sako', 'HQ outlet, Sako'),
  ('industry.outlet.body', 'text', 55, 'Menu lengkap diseduh setiap hari. Buka {hours}.', 'The full menu, brewed every day. Open {hours}.'),
  ('industry.keliling.title', 'text', 56, 'Jangkar Keliling', 'Jangkar Keliling'),
  ('industry.keliling.body', 'text', 57, 'Menu inti kami dibawa armada ke titik-titik kota. Jadwal titik henti menyusul.', 'Our core menu travels the city by fleet. Stop schedules are coming.'),
  ('industry.keliling.cta', 'text', 58, 'Lihat menu keliling', 'See the Keliling menu'),
  ('industry.wholesale.title', 'text', 59, 'Grosir dan reseller', 'Wholesale and resellers'),
  ('industry.wholesale.body', 'text', 60, 'Biji dan bubuk dalam jumlah besar. Tanya harga dan jumlahnya lewat WhatsApp.', 'Beans and ground coffee in bulk. Ask about prices and quantities on WhatsApp.'),
  ('industry.wholesale.cta', 'text', 61, 'Tanya lewat WhatsApp', 'Ask on WhatsApp'),
  ('industry.wholesale.message', 'text', 62, 'Halo Jangkar, saya ingin bertanya soal pembelian grosir atau reseller.', 'Hello Jangkar, I would like to ask about wholesale or reseller orders.'),
  ('industry.marketplace.title', 'text', 63, 'Shopee dan Tokopedia', 'Shopee and Tokopedia'),
  ('industry.marketplace.body', 'text', 64, 'Kopi kemasan kami juga dijual di toko daring.', 'Our packaged coffee is also sold online.'),
  ('industry.marketplace.cta', 'text', 65, 'Lihat cara membeli', 'See how to buy'),
  ('about.place', 'text', 66, 'Tentang Jangkar', 'About Jangkar'),
  ('about.strong', 'text', 67, 'Roastery dulu,', 'Roastery first,'),
  ('about.light', 'text', 68, 'lalu sampai ke gelas.', 'then on to the glass.'),
  ('about.body', 'longtext', 69, 'Jangkar Coffee Industry adalah roastery di Sako, Palembang. Kami menyangrai kopi sendiri, mengemasnya, lalu menyeduhnya di outlet kami dan di armada Jangkar Keliling.', 'Jangkar Coffee Industry is a roastery in Sako, Palembang. We roast our own coffee, pack it, and brew it at our outlet and on the Jangkar Keliling fleet.'),
  ('about.proofs', 'list', 70, 'Disangrai dalam batch kecil
Kemasan berkatup satu arah
Pelopor kopi keliling di Palembang', 'Roasted in small batches
Packed in one-way valve bags
A pioneer of mobile coffee in Palembang'),
  ('about.cta', 'text', 71, 'Kenali Jangkar', 'Get to know Jangkar'),
  ('contact.strong', 'text', 72, 'Mampir ke roastery', 'Visit our roastery'),
  ('contact.light', 'text', 73, 'dan outlet kami.', 'and outlet.'),
  ('contact.address', 'text', 74, 'Alamat', 'Address'),
  ('contact.hours', 'text', 75, 'Buka', 'Open'),
  ('contact.phone', 'text', 76, 'Telepon dan WhatsApp', 'Phone and WhatsApp'),
  ('contact.social', 'text', 77, 'Instagram', 'Instagram'),
  ('contact.cta', 'text', 78, 'Hubungi kami', 'Contact us');

insert into public.page_content (section_id, key, kind, sort_order)
select ps.id, s.key, s.kind, s.sort_order
from home_seed s cross join public.page_section ps
where ps.key = 'home'
on conflict (section_id, key) do nothing;

insert into public.page_content_translation (content_id, locale, value)
select pc.id, l.locale::public.locale_code, case l.locale when 'id' then s.id_value else s.en_value end
from home_seed s
join public.page_section ps on ps.key = 'home'
join public.page_content pc on pc.section_id = ps.id and pc.key = s.key
cross join (values ('id'), ('en')) as l(locale)
on conflict (content_id, locale) do nothing;

drop table home_seed;
