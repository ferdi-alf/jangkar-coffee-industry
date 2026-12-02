-- Seksi Tentang beranda kembali ke rantai slice /arah/a (Ferdi, 2026-12-01).
--
-- Spec F-01 mengganti rantai bertitik slice dengan paragraf dan tiga baris bukti
-- tanpa dibawa ke gate. Ferdi memilih rantai slice: empat titik di satu garis
-- emas (Kebun, Roastery Sako, Outlet HQ, Jangkar Keliling).
--
-- Akibatnya `about.body` dan `about.proofs` tidak lagi dibaca komponen mana pun.
-- Keduanya DIHAPUS, bukan dibiarkan: medan yang tetap ada di /content tapi tidak
-- tampil di situs adalah kegagalan yang sudah dua kali diperbaiki di proyek ini.
-- Terjemahannya ikut terhapus lewat on delete cascade.
--
-- Delapan medan rantai ditambahkan dengan "do nothing", jadi idempoten dan tidak
-- menimpa suntingan owner bila dijalankan ulang. Urutan: rantai di 69 sampai 76,
-- tautan Tentang dan seksi Kontak digeser ke belakangnya.

delete from public.page_content pc
using public.page_section ps
where pc.section_id = ps.id
  and ps.key = 'home'
  and pc.key in ('about.body', 'about.proofs');

update public.page_content pc
set sort_order = pc.sort_order + 6
from public.page_section ps
where pc.section_id = ps.id
  and ps.key = 'home'
  and pc.key in ('about.cta', 'contact.strong', 'contact.light', 'contact.address', 'contact.hours', 'contact.phone', 'contact.social', 'contact.cta')
  and pc.sort_order between 71 and 78;

create temp table chain_seed (key text, kind text, sort_order int, id_value text, en_value text);

insert into chain_seed (key, kind, sort_order, id_value, en_value) values
  ('about.chain.kebun.title', 'text', 69, 'Kebun', 'Farms'),
  ('about.chain.kebun.body', 'text', 70, 'Biji hijau dari sembilan daerah, robusta dan arabika.', 'Green beans from nine regions, robusta and arabica.'),
  ('about.chain.roastery.title', 'text', 71, 'Roastery Sako', 'Sako roastery'),
  ('about.chain.roastery.body', 'text', 72, 'Disangrai batch kecil di mesin kami sendiri.', 'Roasted in small batches on our own machine.'),
  ('about.chain.outlet.title', 'text', 73, 'Outlet HQ', 'HQ outlet'),
  ('about.chain.outlet.body', 'text', 74, 'Diseduh setiap hari di Jln Siaran, Sako.', 'Brewed every day on Jln Siaran, Sako.'),
  ('about.chain.keliling.title', 'text', 75, 'Jangkar Keliling', 'Jangkar Keliling'),
  ('about.chain.keliling.body', 'text', 76, 'Menu inti dibawa armada ke titik kota.', 'Our fleet takes the core menu around the city.');

insert into public.page_content (section_id, key, kind, sort_order)
select ps.id, s.key, s.kind, s.sort_order
from chain_seed s cross join public.page_section ps
where ps.key = 'home'
on conflict (section_id, key) do nothing;

insert into public.page_content_translation (content_id, locale, value)
select pc.id, l.locale::public.locale_code, case l.locale when 'id' then s.id_value else s.en_value end
from chain_seed s
join public.page_section ps on ps.key = 'home'
join public.page_content pc on pc.section_id = ps.id and pc.key = s.key
cross join (values ('id'), ('en')) as l(locale)
on conflict (content_id, locale) do nothing;

drop table chain_seed;
