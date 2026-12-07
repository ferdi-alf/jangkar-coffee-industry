-- Isi halaman Kontak dan tanya jawab (F-06, F-09), seksi `contacts` dengan
-- kunci bersarang.
--
-- Kunci `contact` dan `outlet` dipakai seksi lama (Q-082), jadi seksi baru
-- bernama `contacts`, pola `menus` dan `company`. Hasil: 56 medan.
--
-- 1. MEMINDAH 21 medan `form.*` dari seksi lama `contact` dengan mengganti
--    `section_id`. Kunci, terjemahan, dan `updated_at` ikut utuh tanpa disalin
--    (pola `process.*` di F-05). `contact` turun dari 25 ke 4 medan. Hanya
--    baris yang masih di `contact` yang dipindah, jadi menjalankan ulang tidak
--    berbuat apa-apa.
-- 2. MENYALIN `directions`, `mapLabel`, `mapPending` dari seksi lama `outlet`
--    ke `visit.*` per locale. Seksi lama tidak disentuh; `contact` dan `outlet`
--    diarsipkan lalu dihapus pada hari rilis (Q-082).
-- 3. 32 medan baru dari docs/design/copy.md bagian "Halaman Kontak".
--
-- IDEMPOTEN dan TIDAK MENIMPA SUNTINGAN OWNER: semua insert memakai
-- "on conflict do nothing".

insert into public.page_section (key, label, sort_order, status)
values ('contacts', 'Kontak', 14, 'published')
on conflict (key) do nothing;

-- 1. Pindah. Urutan lama 5 sampai 25 menjadi 18 sampai 38.
update public.page_content pc
set section_id = contacts.id,
    sort_order = pc.sort_order + 13
from public.page_section contact, public.page_section contacts
where contact.key = 'contact'
  and contacts.key = 'contacts'
  and pc.section_id = contact.id
  and pc.key like 'form.%';

-- 2 dan 3. Medan baru dan salinan dari seksi lama `outlet`.
create temp table contacts_seed (key text, kind text, sort_order int, id_value text, en_value text,
                                 old_section text, old_key text);

insert into contacts_seed (key, kind, sort_order, id_value, en_value, old_section, old_key) values
  ('meta.title', 'text', 1, 'Kontak', 'Contact', null, null),
  ('meta.description', 'text', 2, 'Hubungi Jangkar Coffee Industry di Palembang: WhatsApp, telepon, form pesan, alamat dan jam buka HQ Sako, dan tanya jawab singkat.', 'Contact Jangkar Coffee Industry in Palembang: WhatsApp, phone, message form, the address and opening hours of HQ Sako, and short answers.', null, null),
  ('head.place', 'text', 3, 'Kontak', 'Contact', null, null),
  ('head.strong', 'text', 4, 'Tanya langsung,', 'Ask us directly,', null, null),
  ('head.light', 'text', 5, 'kami di Sako.', 'we are in Sako.', null, null),
  ('head.lede', 'longtext', 6, 'Pesanan biji, grosir, reseller, atau sekadar menanyakan menu: tulis ke tim Sako lewat WhatsApp.', 'Bean orders, wholesale, resellers, or a question about the menu: write to the Sako team on WhatsApp.', null, null),
  ('head.whatsapp', 'text', 7, 'Chat WhatsApp', 'Chat on WhatsApp', null, null),
  ('head.whatsappMessage', 'text', 8, 'Halo Jangkar Coffee Industry, saya ingin bertanya.', 'Hello Jangkar Coffee Industry, I have a question.', null, null),
  ('head.call', 'text', 9, 'Telepon', 'Call', null, null),
  ('visit.place', 'text', 10, 'Kunjungi kami', 'Visit us', null, null),
  ('visit.strong', 'text', 11, 'Mampir ke HQ Sako,', 'Drop by HQ Sako,', null, null),
  ('visit.light', 'text', 12, 'roastery dan outlet kami.', 'our roastery and outlet.', null, null),
  ('visit.address', 'text', 13, 'Alamat', 'Address', null, null),
  ('visit.hours', 'text', 14, 'Jam buka', 'Opening hours', null, null),
  ('visit.directions', 'text', 15, 'Buka di Google Maps', 'Open in Google Maps', 'outlet', 'directions'),
  ('visit.mapLabel', 'text', 16, 'Peta lokasi HQ Sako', 'Map of HQ Sako', 'outlet', 'mapLabel'),
  ('visit.mapPending', 'text', 17, 'Titik pada peta masih perkiraan. Tombol arah memakai alamat lengkap.', 'The pin is still approximate. The directions button uses the full address.', 'outlet', 'mapPending'),
  ('form.privacy', 'text', 39, 'Nama, email, dan pesan Anda hanya dipakai untuk membalas pesan ini.', 'Your name, email, and message are used only to reply to this message.', null, null),
  ('faq.place', 'text', 40, 'Tanya jawab', 'Questions', null, null),
  ('faq.strong', 'text', 41, 'Sebelum bertanya,', 'Before you ask,', null, null),
  ('faq.light', 'text', 42, 'mungkin jawabannya sudah di sini.', 'the answer may already be here.', null, null),
  ('faq.address.q', 'text', 43, 'Di mana alamat Jangkar Coffee Industry?', 'Where is Jangkar Coffee Industry?', null, null),
  ('faq.hours.q', 'text', 44, 'Jam berapa outlet HQ Sako buka?', 'When is the HQ Sako outlet open?', null, null),
  ('faq.beans.q', 'text', 45, 'Di mana saya bisa membeli kopi Jangkar untuk dibawa pulang?', 'Where can I buy Jangkar coffee to take home?', null, null),
  ('faq.beans.a', 'longtext', 46, 'Kopi kemasan dijual di Shopee dan Tokopedia. Biji sangrai per asal dijual di Roastery Corner outlet HQ Sako. Untuk jumlah besar, lihat pertanyaan grosir.', 'Packaged coffee is sold on Shopee and Tokopedia. Roasted beans by origin are sold at the Roastery Corner of the HQ Sako outlet. For larger amounts, see the wholesale question.', null, null),
  ('faq.wholesale.q', 'text', 47, 'Apakah Jangkar melayani grosir dan reseller?', 'Do you sell wholesale and to resellers?', null, null),
  ('faq.wholesale.a', 'longtext', 48, 'Ya. Biji dan bubuk untuk grosir dan reseller dipesan lewat WhatsApp; jumlah dan harganya dibahas langsung dengan tim Sako.', 'Yes. Wholesale and reseller orders of beans and ground coffee go through WhatsApp; quantity and price are agreed directly with the Sako team.', null, null),
  ('faq.delivery.q', 'text', 49, 'Bisakah menu outlet dipesan antar?', 'Can I order the outlet menu for delivery?', null, null),
  ('faq.delivery.a', 'longtext', 50, 'Bisa, lewat GrabFood, GoFood, dan ShopeeFood.', 'Yes, through GrabFood, GoFood, and ShopeeFood.', null, null),
  ('channels.place', 'text', 51, 'Kanal lain', 'Elsewhere', null, null),
  ('channels.strong', 'text', 52, 'Temukan kami', 'Find us', null, null),
  ('channels.light', 'text', 53, 'di tempat lain.', 'elsewhere too.', null, null),
  ('channels.social', 'text', 54, 'Sosial media', 'Social media', null, null),
  ('channels.stores', 'text', 55, 'Toko daring', 'Online stores', null, null),
  ('channels.storeVisit', 'text', 56, 'Kunjungi toko {toko}', 'Visit our {toko} store', null, null);

insert into public.page_content (section_id, key, kind, sort_order)
select ps.id, s.key, s.kind, s.sort_order
from contacts_seed s cross join public.page_section ps
where ps.key = 'contacts'
on conflict (section_id, key) do nothing;

-- Nilai di seksi lama `outlet` menang bila terisi; selain itu copy deck.
insert into public.page_content_translation (content_id, locale, value)
select pc.id, l.locale::public.locale_code,
       coalesce(nullif(old_t.value, ''),
                case l.locale when 'id' then s.id_value else s.en_value end)
from contacts_seed s
join public.page_section ps on ps.key = 'contacts'
join public.page_content pc on pc.section_id = ps.id and pc.key = s.key
cross join (values ('id'), ('en')) as l(locale)
left join public.page_section old_ps on old_ps.key = s.old_section
left join public.page_content old_pc on old_pc.section_id = old_ps.id and old_pc.key = s.old_key
left join public.page_content_translation old_t
       on old_t.content_id = old_pc.id and old_t.locale = l.locale::public.locale_code
on conflict (content_id, locale) do nothing;

drop table contacts_seed;
