-- Seksi asal biji beranda (Ferdi 2026-12-01, roda asal sesudah Produk): empat medan baru (judul dan lede; tanpa tombol jeda sejak 2026-12-02) di seksi
-- isi `home`. Daftar asal TIDAK ditambah: roda membaca `products.robusta` dan `products.arabika` yang
-- sudah ada, jadi owner menyunting sepuluh asal di satu tempat.
--
-- Urutan: medan baru masuk tepat sesudah `products.cta` (40), medan sesudahnya digeser +4 supaya editor
-- /content menampilkannya mengikuti urutan halaman. Hanya menambah, tidak menimpa suntingan owner.

update public.page_content pc
set sort_order = pc.sort_order + 4
from public.page_section ps
where ps.id = pc.section_id
  and ps.key = 'home'
  and pc.sort_order > 40
  and not exists (
    select 1 from public.page_content x where x.section_id = ps.id and x.key = 'origins.place'
  );

create temp table origins_seed (key text, kind text, sort_order int, id_value text, en_value text);

insert into origins_seed (key, kind, sort_order, id_value, en_value) values
  ('origins.place', 'text', 41, 'Asal biji hijau', 'Where the green beans grow'),
  ('origins.strong', 'text', 42, 'Biji hijau kami', 'Our green beans'),
  ('origins.light', 'text', 43, 'datang dari sini.', 'come from here.'),
  ('origins.lede', 'longtext', 44, 'Enam robusta dan empat arabika, dari kebun di sembilan daerah. Semuanya kami sangrai sendiri di Sako.', 'Six robusta and four arabica, from farms in nine regions. We roast every one of them ourselves in Sako.');

insert into public.page_content (section_id, key, kind, sort_order)
select ps.id, s.key, s.kind, s.sort_order
from origins_seed s cross join public.page_section ps
where ps.key = 'home'
on conflict (section_id, key) do nothing;

insert into public.page_content_translation (content_id, locale, value)
select pc.id, l.locale::public.locale_code, case l.locale when 'id' then s.id_value else s.en_value end
from origins_seed s
join public.page_section ps on ps.key = 'home'
join public.page_content pc on pc.section_id = ps.id and pc.key = s.key
cross join (values ('id'), ('en')) as l(locale)
on conflict (content_id, locale) do nothing;

drop table origins_seed;
