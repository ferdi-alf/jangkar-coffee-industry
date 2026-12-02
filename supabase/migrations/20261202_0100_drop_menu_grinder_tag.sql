-- Label "Grinder di bar outlet Sako" di seksi Menu beranda dicabut (Ferdi 2026-12-02, E2c tahap 4).
-- Nilai sebelum dihapus (dibaca 2026-12-03): id "Grinder di bar outlet Sako", en "Grinder at the Sako
-- outlet bar", jenis text, urutan 50.
--
-- Terjemahannya ikut terhapus lewat foreign key page_content_translation.content_id ON DELETE CASCADE.
-- Urutan medan sesudahnya dibiarkan berlubang: editor /content hanya mengurutkan, tidak menomori.

delete from public.page_content pc
using public.page_section ps
where ps.id = pc.section_id
  and ps.key = 'home'
  and pc.key = 'menu.grinderTag';
