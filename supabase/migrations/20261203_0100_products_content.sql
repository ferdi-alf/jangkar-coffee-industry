-- Isi halaman Produk (F-02), seksi `products` dengan kunci bersarang.
--
-- Sumbernya docs/design/copy.md bagian "Halaman Produk" (30 medan). Jalur
-- penimpaannya `products.head.lede` dan seterusnya; kunci kamus tingkat atas
-- `products` belum dipakai, jadi tidak bertabrakan dengan `home.products` atau
-- seksi lama `roastery`.
--
-- HANYA MENAMBAH BARIS. Seksi lama `roastery` dan `origin` tidak disentuh;
-- keduanya diarsipkan lalu dihapus pada hari rilis (Q-076).
--
-- IDEMPOTEN dan TIDAK MENIMPA SUNTINGAN OWNER: semua insert memakai
-- "on conflict do nothing", sama dengan seksi `home`.

insert into public.page_section (key, label, sort_order, status)
values ('products', 'Produk', 11, 'published')
on conflict (key) do nothing;

create temp table products_seed (key text, kind text, sort_order int, id_value text, en_value text);

insert into products_seed (key, kind, sort_order, id_value, en_value) values
  ('meta.title', 'text', 1, 'Produk', 'Products'),
  ('meta.description', 'text', 2, 'Biji per asal dan kopi kemasan yang disangrai di roastery Jangkar di Sako, Palembang. Beli di Shopee, Tokopedia, Roastery Corner outlet Sako, atau grosir lewat WhatsApp.', 'Beans by origin and packaged coffee roasted at the Jangkar roastery in Sako, Palembang. Buy on Shopee, Tokopedia, at the Roastery Corner in our Sako outlet, or wholesale via WhatsApp.'),
  ('head.place', 'text', 3, 'Roastery Sako', 'Sako roastery'),
  ('head.strong', 'text', 4, 'Kopi untuk dibawa pulang,', 'Coffee to take home,'),
  ('head.light', 'text', 5, 'dari mesin sangrai kami.', 'from our own roaster.'),
  ('head.lede', 'longtext', 6, 'Kopi kemasan dan biji per asal yang kami sangrai sendiri di Sako. Beli di toko daring, di Roastery Corner outlet Sako, atau dalam jumlah besar lewat WhatsApp.', 'Packaged coffee and beans by origin, roasted by us in Sako. Buy online, at the Roastery Corner in our Sako outlet, or in bulk via WhatsApp.'),
  ('packs.title', 'text', 7, 'Kopi kemasan', 'Packaged coffee'),
  ('packs.lede', 'text', 8, 'Bubuk dan biji sangrai dalam kemasan berkatup satu arah.', 'Ground and whole roasted coffee in one-way valve packs.'),
  ('packs.buyAt', 'text', 9, 'Beli di {store}', 'Buy on {store}'),
  ('packs.unavailable', 'text', 10, 'Belum ada di {store}', 'Not on {store} yet'),
  ('packs.outlet', 'text', 11, 'Juga ada di Roastery Corner outlet Sako.', 'Also at the Roastery Corner, Sako outlet.'),
  ('packs.noPrice', 'text', 12, 'Harga tertera di toko daring.', 'Price shown in the online store.'),
  ('beans.title', 'text', 13, 'Biji per asal', 'Beans by origin'),
  ('beans.lede', 'text', 14, 'Dijual per 100 gram di Roastery Corner outlet Sako.', 'Sold per 100 grams at the Roastery Corner, Sako outlet.'),
  ('beans.robustaLabel', 'text', 15, 'Robusta', 'Robusta'),
  ('beans.arabikaLabel', 'text', 16, 'Arabika', 'Arabica'),
  ('beans.otherLabel', 'text', 17, 'Biji lain', 'Other beans'),
  ('beans.soldOut', 'text', 18, 'Habis', 'Sold out'),
  ('buy.title', 'text', 19, 'Cara membeli', 'How to buy'),
  ('buy.online.title', 'text', 20, 'Toko daring', 'Online stores'),
  ('buy.online.body', 'text', 21, 'Kopi kemasan kami ada di Shopee dan Tokopedia. Tombolnya ada di setiap produk di atas.', 'Our packaged coffee is on Shopee and Tokopedia. Each product above has its own buttons.'),
  ('buy.online.cta', 'text', 22, 'Ke kopi kemasan', 'Go to packaged coffee'),
  ('buy.online.store', 'text', 23, 'Kunjungi toko {store}', 'Visit our {store} store'),
  ('buy.outlet.title', 'text', 24, 'Roastery Corner, outlet Sako', 'Roastery Corner, Sako outlet'),
  ('buy.outlet.body', 'text', 25, 'Biji per asal dan kopi kemasan dijual langsung di outlet, {address}. Buka {hours}.', 'Beans by origin and packaged coffee are sold at the outlet, {address}. Open {hours}.'),
  ('buy.outlet.cta', 'text', 26, 'Lihat lokasi dan kontak', 'See location and contact'),
  ('buy.wholesale.title', 'text', 27, 'Grosir dan reseller', 'Wholesale and resellers'),
  ('buy.wholesale.body', 'text', 28, 'Biji dan bubuk dalam jumlah besar. Tanya harga dan jumlahnya lewat WhatsApp.', 'Beans and ground coffee in bulk. Ask about prices and quantities on WhatsApp.'),
  ('buy.wholesale.cta', 'text', 29, 'Tanya lewat WhatsApp', 'Ask on WhatsApp'),
  ('buy.wholesale.message', 'text', 30, 'Halo Jangkar, saya ingin bertanya soal pembelian grosir atau reseller.', 'Hello Jangkar, I would like to ask about wholesale or reseller purchases.');

insert into public.page_content (section_id, key, kind, sort_order)
select ps.id, s.key, s.kind, s.sort_order
from products_seed s cross join public.page_section ps
where ps.key = 'products'
on conflict (section_id, key) do nothing;

insert into public.page_content_translation (content_id, locale, value)
select pc.id, l.locale::public.locale_code, case l.locale when 'id' then s.id_value else s.en_value end
from products_seed s
join public.page_section ps on ps.key = 'products'
join public.page_content pc on pc.section_id = ps.id and pc.key = s.key
cross join (values ('id'), ('en')) as l(locale)
on conflict (content_id, locale) do nothing;

drop table products_seed;
