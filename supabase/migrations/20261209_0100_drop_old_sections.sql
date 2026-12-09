-- Menghapus sembilan seksi isi lama yang tidak lagi dibaca situs (hari rilis revamp, 2026-12-09).
--
-- Keputusan: Q-072 (hero, chain), Q-076 (roastery, origin), Q-077 (menu, keliling), Q-080 (about), Q-082
-- (contact, outlet). Sejak revamp arah A, teks situs datang dari seksi `home`, `products`, `menus`, `company`, dan
-- `contacts`; kesembilan seksi ini hanya tampil di grup Arsip panel dan tidak terlihat satu pengunjung pun.
--
-- CADANGAN: docs/discovery/isi-lama.md memuat seluruh 67 medan dalam dua bahasa, dibaca dari produksi sebelum
-- migrasi ini. Tidak ada pg_dump (keputusan Ferdi, ADR-0011). Pemulihan = migrasi baru dari arsip itu.
--
-- `page_content` dan `page_content_translation` ikut terhapus lewat `on delete cascade`
-- (20260902_0130_content_media.sql). Dua medan gambar menunjuk berkas statis, bukan baris `media`.
--
-- Pengaman: jumlah medan diperiksa SEBELUM menghapus (harus tepat 67, kalau tidak seluruh transaksi batal), dan
-- sesudahnya tidak boleh tersisa satu baris pun dengan kunci lama.
do $$
declare
  old_keys constant text[] := array[
    'hero', 'chain', 'roastery', 'origin', 'menu', 'keliling', 'about', 'contact', 'outlet'
  ];
  field_count integer;
  section_count integer;
  remaining integer;
begin
  select count(*) into section_count from public.page_section where key = any(old_keys);
  select count(*) into field_count
    from public.page_content c
    join public.page_section s on s.id = c.section_id
   where s.key = any(old_keys);

  if section_count <> 9 or field_count <> 67 then
    raise exception 'Dibatalkan: diharapkan 9 seksi dan 67 medan, ditemukan % seksi dan % medan',
      section_count, field_count;
  end if;

  delete from public.page_section where key = any(old_keys);

  select count(*) into remaining
    from public.page_content c
    join public.page_section s on s.id = c.section_id
   where s.key = any(old_keys);
  if remaining <> 0 or exists (select 1 from public.page_section where key = any(old_keys)) then
    raise exception 'Dibatalkan: masih tersisa baris seksi lama';
  end if;
end
$$;
