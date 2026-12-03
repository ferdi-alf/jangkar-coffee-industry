-- Isi halaman Tentang (F-05), seksi `company` dengan kunci bersarang.
--
-- Kunci `about` dipakai seksi lama berisi teks owner (Q-080), jadi seksi baru
-- bernama `company`, pola `products` dan `menus`. Hasil: 59 medan.
--
-- 1. MEMINDAH 18 medan `process.*` dari seksi `home` dengan mengganti
--    `section_id`. Kunci, terjemahan, dan `updated_at` ikut utuh tanpa disalin
--    (keputusan PRD 2026-12-01). Beranda tidak membacanya sejak F-01, jadi
--    `home` turun dari 87 ke 69 medan. Hanya baris yang masih di `home` yang
--    dipindah, jadi menjalankan ulang tidak berbuat apa-apa.
-- 2. MENYALIN teks owner dari seksi lama `about`: `heading.line1` ke
--    `craft.strong`, `heading.line2` ke `craft.light`, `body` ke `craft.body`
--    per locale. Seksi lama tidak disentuh; ia diarsipkan lalu dihapus pada
--    hari rilis (Q-080).
-- 3. 38 medan baru dari docs/design/copy.md bagian "Halaman Tentang".
--
-- IDEMPOTEN dan TIDAK MENIMPA SUNTINGAN OWNER: semua insert memakai
-- "on conflict do nothing".

insert into public.page_section (key, label, sort_order, status)
values ('company', 'Tentang', 13, 'published')
on conflict (key) do nothing;

-- 1. Pindah. Urutan lama 14 sampai 31 menjadi 11 sampai 28.
update public.page_content pc
set section_id = company.id,
    sort_order = pc.sort_order - 3
from public.page_section home, public.page_section company
where home.key = 'home'
  and company.key = 'company'
  and pc.section_id = home.id
  and pc.key like 'process.%';

-- 2 dan 3. Medan baru dan salinan teks owner.
create temp table company_seed (key text, kind text, sort_order int, id_value text, en_value text,
                                old_section text, old_key text);

insert into company_seed (key, kind, sort_order, id_value, en_value, old_section, old_key) values
  ('meta.title', 'text', 1, 'Tentang', 'About', null, null),
  ('meta.description', 'text', 2, 'Jangkar Coffee Industry di Palembang: roastery di Sako, proses sangrai dari corong sampai siklon, perjalanan kami, dan rantai dari kebun sampai armada keliling.', 'Jangkar Coffee Industry in Palembang: our roastery in Sako, the roast from hopper to cyclone, our journey, and the chain from farm to the Keliling fleet.', null, null),
  ('head.place', 'text', 3, 'Tentang Jangkar', 'About Jangkar', null, null),
  ('head.strong', 'text', 4, 'Industri kopi,', 'A coffee industry,', null, null),
  ('head.light', 'text', 5, 'dari kebun sampai gelas.', 'from farm to cup.', null, null),
  ('head.lede', 'longtext', 6, 'Kami menyangrai sendiri di Roastery Sako, Palembang, lalu menyeduhnya di outlet dan armada keliling, dan mengemasnya untuk dibawa pulang.', 'We roast our own coffee at Roastery Sako in Palembang, brew it at our outlet and on the Keliling fleet, and pack it for you to take home.', null, null),
  ('craft.strong', 'text', 7, 'Keindahan tidak lahir dari penyeragaman,', 'True beauty isn''t born from uniformity,', 'about', 'heading.line1'),
  ('craft.light', 'text', 8, 'melainkan dari keberanian memahami dan mengelola karakter yang berbeda-beda.', 'but from the courage to understand and honor distinct individual traits.', 'about', 'heading.line2'),
  ('craft.body', 'longtext', 9, '', '', 'about', 'body'),
  ('craft.crestAlt', 'text', 10, 'Lambang Cap Jangkar 999: perisai bertulisan Kopi Bubuk Semendo dan Cap Jangkar, jangkar emas berantai, dan pita bertulisan 999', 'The Cap Jangkar 999 crest: a shield reading Kopi Bubuk Semendo and Cap Jangkar, a chained gold anchor, and a ribbon reading 999', null, null),
  ('process.machineAlt', 'text', 29, 'Mesin sangrai Jangkar di Roastery Sako: badan hitam, corong kerucut di atas, emblem jangkar emas di pelat depan, bak pendingin stainless di depannya', 'The Jangkar roaster at Roastery Sako: black body, conical hopper on top, gold anchor emblem on the front plate, stainless cooling tray in front', null, null),
  ('process.skip', 'text', 30, 'Lewati proses sangrai', 'Skip the roasting process', null, null),
  ('journey.place', 'text', 31, 'Perjalanan', 'Our journey', null, null),
  ('journey.strong', 'text', 32, 'Dari satu mesin kecil,', 'From one small roaster,', null, null),
  ('journey.light', 'text', 33, 'sampai ke jalan kota.', 'out onto the city streets.', null, null),
  ('journey.aria', 'text', 34, 'Perjalanan Jangkar Coffee Industry', 'The Jangkar Coffee Industry journey', null, null),
  ('chain.place', 'text', 35, 'Rantai industri', 'The chain', null, null),
  ('chain.strong', 'text', 36, 'Satu rantai,', 'One chain,', null, null),
  ('chain.light', 'text', 37, 'dipegang sendiri.', 'held in our own hands.', null, null),
  ('chain.kebun.title', 'text', 38, 'Kebun', 'Farms', null, null),
  ('chain.kebun.body', 'text', 39, 'Biji hijau robusta dan arabika dari sembilan daerah.', 'Green robusta and arabica beans from nine regions.', null, null),
  ('chain.kebun.cta', 'text', 40, 'Lihat asal biji', 'See the origins', null, null),
  ('chain.roastery.title', 'text', 41, 'Roastery Sako', 'Roastery Sako', null, null),
  ('chain.roastery.body', 'text', 42, 'Disangrai batch kecil di mesin kami sendiri.', 'Roasted in small batches on our own machine.', null, null),
  ('chain.roastery.cta', 'text', 43, 'Lihat prosesnya', 'See the process', null, null),
  ('chain.kemasan.title', 'text', 44, 'Kopi kemasan', 'Packaged coffee', null, null),
  ('chain.kemasan.body', 'text', 45, 'Bubuk dan biji sangrai dalam kemasan berkatup satu arah.', 'Ground and whole roasted coffee in one-way valve bags.', null, null),
  ('chain.kemasan.cta', 'text', 46, 'Lihat produk', 'See the products', null, null),
  ('chain.outlet.title', 'text', 47, 'Outlet HQ Sako', 'HQ Sako outlet', null, null),
  ('chain.outlet.body', 'text', 48, 'Diseduh setiap hari di Jln Siaran, Sako.', 'Brewed every day on Jln Siaran, Sako.', null, null),
  ('chain.outlet.cta', 'text', 49, 'Lihat menu outlet', 'See the outlet menu', null, null),
  ('chain.keliling.title', 'text', 50, 'Jangkar Keliling', 'Jangkar Keliling', null, null),
  ('chain.keliling.body', 'text', 51, 'Menu inti dibawa armada ke titik-titik kota.', 'Our core menu, taken by the fleet to spots around the city.', null, null),
  ('chain.keliling.cta', 'text', 52, 'Lihat menu keliling', 'See the Keliling menu', null, null),
  ('chain.grosir.title', 'text', 53, 'Grosir dan reseller', 'Wholesale and resellers', null, null),
  ('chain.grosir.body', 'text', 54, 'Biji dan bubuk dalam jumlah besar, dipesan lewat WhatsApp.', 'Beans and ground coffee in bulk, ordered on WhatsApp.', null, null),
  ('chain.grosir.cta', 'text', 55, 'Tanya lewat WhatsApp', 'Ask on WhatsApp', null, null),
  ('close.strong', 'text', 56, 'Mampir ke outlet kami,', 'Visit our outlet,', null, null),
  ('close.light', 'text', 57, 'di Sako, Palembang.', 'in Sako, Palembang.', null, null),
  ('close.body', 'text', 58, 'Alamat, jam buka, dan WhatsApp ada di halaman Kontak.', 'Address, opening hours, and WhatsApp are on the Contact page.', null, null),
  ('close.cta', 'text', 59, 'Hubungi kami', 'Contact us', null, null);

insert into public.page_content (section_id, key, kind, sort_order)
select ps.id, s.key, s.kind, s.sort_order
from company_seed s cross join public.page_section ps
where ps.key = 'company'
on conflict (section_id, key) do nothing;

-- Nilai owner di seksi lama menang bila terisi; selain itu copy deck.
insert into public.page_content_translation (content_id, locale, value)
select pc.id, l.locale::public.locale_code,
       coalesce(nullif(old_t.value, ''),
                case l.locale when 'id' then s.id_value else s.en_value end)
from company_seed s
join public.page_section ps on ps.key = 'company'
join public.page_content pc on pc.section_id = ps.id and pc.key = s.key
cross join (values ('id'), ('en')) as l(locale)
left join public.page_section old_ps on old_ps.key = s.old_section
left join public.page_content old_pc on old_pc.section_id = old_ps.id and old_pc.key = s.old_key
left join public.page_content_translation old_t
       on old_t.content_id = old_pc.id and old_t.locale = l.locale::public.locale_code
on conflict (content_id, locale) do nothing;

drop table company_seed;
