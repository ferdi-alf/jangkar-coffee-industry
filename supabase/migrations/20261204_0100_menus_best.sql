-- Panggung best seller di halaman Menu (revisi F-03 dan F-04, 2026-12-04),
-- 13 medan baru di seksi `menus` dengan awalan `best.`.
--
-- Sumbernya docs/design/panggung-best-seller.md §5.2 dan docs/design/copy.md
-- bagian "Panggung best seller". Klaim "best seller" bersumber dari Ferdi,
-- 2026-12-04 (R-085). Nama, harga, dan status habis TIDAK di sini: dibaca dari
-- katalog menurut slug, jadi tidak pernah berbohong.
--
-- sort_order melanjutkan 20261203_0300 (1 sampai 32), mulai 33.
-- IDEMPOTEN dan TIDAK MENIMPA SUNTINGAN OWNER: "on conflict do nothing".

create temp table menus_best_seed (key text, kind text, sort_order int, id_value text, en_value text);

insert into menus_best_seed (key, kind, sort_order, id_value, en_value) values
  ('best.place', 'text', 33, 'Best seller', 'Best sellers'),
  ('best.strong', 'text', 34, 'Tiga yang paling', 'The three'),
  ('best.light', 'text', 35, 'sering dipesan.', 'most ordered.'),
  ('best.available', 'text', 36, 'Ada di outlet dan Jangkar Keliling', 'At the outlet and Jangkar Keliling'),
  ('best.pick', 'text', 37, 'Pilih minuman', 'Choose a drink'),
  ('best.prev', 'text', 38, 'Sebelumnya', 'Previous'),
  ('best.next', 'text', 39, 'Berikutnya', 'Next'),
  ('best.pause', 'text', 40, 'Jeda gerak', 'Pause motion'),
  ('best.play', 'text', 41, 'Putar gerak', 'Play motion'),
  ('best.alt.kopiSusu', 'text', 42, 'Kopi Susu Jangkar dalam gelas plastik bening berlogo jangkar hitam, susu dengan guratan kopi dan es', 'Kopi Susu Jangkar in a clear plastic cup with a black anchor logo, milk streaked with coffee and ice'),
  ('best.alt.goldLatte', 'text', 43, 'Jangkar Gold Latte dalam gelas plastik bening berlogo jangkar emas, karamel keemasan dengan serpih emas dan es', 'Jangkar Gold Latte in a clear plastic cup with a gold anchor logo, golden caramel with gold flakes and ice'),
  ('best.lede', 'longtext', 45, 'Kopi susu, latte keemasan, dan matcha. Paling banyak dipesan di outlet HQ Sako dan armada Jangkar Keliling.', 'Iced milk coffee, a golden latte, and matcha. The most ordered at the HQ Sako outlet and on the Jangkar Keliling fleet.'),
  ('best.alt.matcha', 'text', 44, 'Matcha Latte dalam gelas plastik bening berlogo jangkar hitam, matcha hijau pucat dengan es', 'Matcha Latte in a clear plastic cup with a black anchor logo, pale green matcha with ice');

insert into public.page_content (section_id, key, kind, sort_order)
select ps.id, s.key, s.kind, s.sort_order
from menus_best_seed s cross join public.page_section ps
where ps.key = 'menus'
on conflict (section_id, key) do nothing;

insert into public.page_content_translation (content_id, locale, value)
select pc.id, l.locale::public.locale_code,
       case l.locale when 'id' then s.id_value else s.en_value end
from menus_best_seed s
join public.page_section ps on ps.key = 'menus'
join public.page_content pc on pc.section_id = ps.id and pc.key = s.key
cross join (values ('id'), ('en')) as l(locale)
on conflict (content_id, locale) do nothing;

drop table menus_best_seed;
