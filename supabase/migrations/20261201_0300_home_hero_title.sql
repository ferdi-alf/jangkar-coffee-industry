-- Judul hero beranda menjadi nama merek (Ferdi 2026-12-01): "Jangkar" lalu baris baru
-- "Coffee Industry", di kedua bahasa. Slogan `hero.light` tidak berubah.
--
-- Jenis medan diganti dari `text` ke `longtext` supaya editor /content menampilkan area teks
-- dan baris barunya tidak hilang saat owner menyunting. Situs memecah `hero.strong` per baris
-- baru (`modules/home/opening/HeroCopy.tsx`), satu topeng animasi per baris.
--
-- Hanya menimpa nilai lama dari copy deck. Bila owner sudah menyuntingnya, barisnya tidak disentuh.
-- Dijalankan lewat MCP supabase proyek atas persetujuan Ferdi, 2026-12-01.

update public.page_content c
set kind = 'longtext'
from public.page_section s
where s.id = c.section_id and s.key = 'home' and c.key = 'hero.strong';

update public.page_content_translation t
set value = E'Jangkar\nCoffee Industry'
from public.page_content c
join public.page_section s on s.id = c.section_id
where t.content_id = c.id
  and s.key = 'home'
  and c.key = 'hero.strong'
  and t.value in ('Disangrai di Sako,', 'Roasted in Sako,');
