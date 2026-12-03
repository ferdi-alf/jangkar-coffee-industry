-- Isi halaman Menu (F-03 tab Outlet, F-04 tab Keliling), seksi `menus` dengan
-- kunci bersarang.
--
-- Sumbernya docs/design/copy.md bagian "Halaman Menu" (32 medan). Jalur
-- penimpaannya `menus.outlet.lede` dan seterusnya; kunci kamus tingkat atas
-- `menus` belum dipakai, jadi tidak bertabrakan dengan seksi lama `menu` dan
-- `keliling` atau dengan `home.menu`.
--
-- DUA MEDAN MEWARISI SUNTINGAN OWNER. `outlet.notes` diambil dari `menu.notes`
-- dan `keliling.logo` dari `keliling.logo` per locale bila nilainya ada; copy
-- deck hanya cadangan. Seksi lama tidak disentuh; keduanya diarsipkan lalu
-- dihapus pada hari rilis (Q-077). `keliling.today` ("Pelopor ...") sengaja
-- tidak dibawa (R-085).
--
-- IDEMPOTEN dan TIDAK MENIMPA SUNTINGAN OWNER: semua insert memakai
-- "on conflict do nothing", sama dengan seksi `products`.

insert into public.page_section (key, label, sort_order, status)
values ('menus', 'Menu', 12, 'published')
on conflict (key) do nothing;

create temp table menus_seed (key text, kind text, sort_order int, id_value text, en_value text,
                              old_section text, old_key text);

insert into menus_seed (key, kind, sort_order, id_value, en_value, old_section, old_key) values
  ('meta.title', 'text', 1, 'Menu', 'Menu', null, null),
  ('meta.description', 'text', 2, 'Menu outlet HQ Sako dan menu armada Jangkar Keliling di Palembang, lengkap dengan harganya. Diseduh dari kopi yang kami sangrai sendiri.', 'The menu of our HQ Sako outlet and the Jangkar Keliling fleet in Palembang, with prices. Brewed from coffee we roast ourselves.', null, null),
  ('kelilingMeta.title', 'text', 3, 'Menu Jangkar Keliling', 'Jangkar Keliling menu', null, null),
  ('kelilingMeta.description', 'text', 4, 'Menu armada Jangkar Keliling di Palembang: kopi dan non-kopi dengan harga yang sama dengan outlet.', 'The Jangkar Keliling fleet menu in Palembang: coffee and non-coffee at the same prices as the outlet.', null, null),
  ('tabs.label', 'text', 5, 'Pilih menu', 'Choose a menu', null, null),
  ('tabs.outlet', 'text', 6, 'Outlet HQ Sako', 'HQ Sako outlet', null, null),
  ('tabs.keliling', 'text', 7, 'Jangkar Keliling', 'Jangkar Keliling', null, null),
  ('soldOut', 'text', 8, 'Habis', 'Sold out', null, null),
  ('favourite', 'text', 9, 'Favorit', 'Favourite', null, null),
  ('outlet.place', 'text', 10, 'Outlet HQ Sako', 'HQ Sako outlet', null, null),
  ('outlet.strong', 'text', 11, 'Dipesan di bar,', 'Ordered at the bar,', null, null),
  ('outlet.light', 'text', 12, 'diseduh dari biji kami.', 'brewed from our beans.', null, null),
  ('outlet.lede', 'longtext', 13, 'Menu lengkap outlet HQ Sako, {count} item. Kopinya dari biji yang kami sangrai di Sako, digiling di bar sesaat sebelum diseduh.', 'The full menu of our HQ Sako outlet, {count} items. The coffee comes from beans we roast in Sako, ground at the bar just before brewing.', null, null),
  ('outlet.grinderAlt', 'text', 14, 'Grinder di bar outlet Jangkar: badan hitam doff, corong kaca gelap, lencana segitiga MANGKOCAK di rumah motor, dan emblem jangkar krom bertali di kolomnya', 'The grinder at the Jangkar outlet bar: matte black body, dark glass hopper, a triangular MANGKOCAK badge on the motor housing, and a corded chrome anchor emblem on its column', null, null),
  ('outlet.notesTitle', 'text', 15, 'Tambahan', 'Extras', null, null),
  ('outlet.notes', 'list', 16, 'Gratis extra shot', 'Free extra shot', 'menu', 'notes'),
  ('outlet.roastery.title', 'text', 17, 'Biji dan kopi kemasan', 'Beans and packaged coffee', null, null),
  ('outlet.roastery.body', 'text', 18, 'Roastery Corner di outlet ini juga menjual biji per asal dan kopi kemasan untuk dibawa pulang. Daftar dan harganya ada di halaman Produk.', 'The Roastery Corner at this outlet also sells beans by origin and packaged coffee to take home. The list and prices are on the Products page.', null, null),
  ('outlet.roastery.cta', 'text', 19, 'Lihat biji dan harganya', 'See beans and prices', null, null),
  ('outlet.visit.title', 'text', 20, 'Datang ke outlet', 'Visit the outlet', null, null),
  ('outlet.visit.body', 'text', 21, '{address}. Buka {hours}.', '{address}. Open {hours}.', null, null),
  ('outlet.visit.cta', 'text', 22, 'Lihat lokasi dan kontak', 'See location and contact', null, null),
  ('keliling.place', 'text', 23, 'Jangkar Keliling', 'Jangkar Keliling', null, null),
  ('keliling.strong', 'text', 24, 'Menu inti kami,', 'Our core menu,', null, null),
  ('keliling.light', 'text', 25, 'dibawa armada ke kota.', 'carried across the city.', null, null),
  ('keliling.lede', 'longtext', 26, '{count} minuman dari menu outlet dibawa armada Jangkar Keliling ke titik-titik di Palembang, dengan harga yang sama.', '{count} drinks from the outlet menu, taken across Palembang by the Jangkar Keliling fleet, at the same prices.', null, null),
  ('keliling.logo', 'image', 27, '/brand/keliling-logo.webp', '/brand/keliling-logo.webp', 'keliling', 'logo'),
  ('keliling.logoAlt', 'text', 28, 'Logo Jangkar Keliling', 'Jangkar Keliling logo', null, null),
  ('keliling.coffeeLabel', 'text', 29, 'Coffee', 'Coffee', null, null),
  ('keliling.nonCoffeeLabel', 'text', 30, 'Non-Coffee', 'Non-Coffee', null, null),
  ('keliling.schedule.title', 'text', 31, 'Di mana armada hari ini?', 'Where is the fleet today?', null, null),
  ('keliling.schedule.body', 'text', 32, 'Jadwal titik henti menyusul.', 'Stop schedules are coming.', null, null);

insert into public.page_content (section_id, key, kind, sort_order)
select ps.id, s.key, s.kind, s.sort_order
from menus_seed s cross join public.page_section ps
where ps.key = 'menus'
on conflict (section_id, key) do nothing;

-- Nilai lama owner menang bila terisi; selain itu copy deck.
insert into public.page_content_translation (content_id, locale, value)
select pc.id, l.locale::public.locale_code,
       coalesce(nullif(old_t.value, ''),
                case l.locale when 'id' then s.id_value else s.en_value end)
from menus_seed s
join public.page_section ps on ps.key = 'menus'
join public.page_content pc on pc.section_id = ps.id and pc.key = s.key
cross join (values ('id'), ('en')) as l(locale)
left join public.page_section old_ps on old_ps.key = s.old_section
left join public.page_content old_pc on old_pc.section_id = old_ps.id and old_pc.key = s.old_key
left join public.page_content_translation old_t
       on old_t.content_id = old_pc.id and old_t.locale = l.locale::public.locale_code
on conflict (content_id, locale) do nothing;

drop table menus_seed;
