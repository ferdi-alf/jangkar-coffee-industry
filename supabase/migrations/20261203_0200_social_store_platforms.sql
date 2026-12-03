-- Tautan halaman toko Jangkar di Shopee dan Tokopedia (F-02 T13, usulan disetujui 2026-12-03).
--
-- Kolom `site_social_link.platform` dibatasi constraint check. Nama dan isinya dibaca dari
-- pg_constraint pada 2026-12-03: `site_social_link_platform_check` dengan delapan platform.
-- Migrasi ini menggantinya dengan daftar yang sama ditambah `shopee` dan `tokopedia`.
--
-- Tanpa baris data: owner mengisi URL tokonya sendiri di panel /kontak.
-- Constraint `site_social_link_url_check` (https:// saja) tidak disentuh.
-- Idempoten: drop memakai "if exists".

alter table public.site_social_link
  drop constraint if exists site_social_link_platform_check;

alter table public.site_social_link
  add constraint site_social_link_platform_check
  check (platform in (
    'instagram', 'facebook', 'tiktok', 'x', 'youtube', 'threads', 'linkedin', 'whatsapp',
    'shopee', 'tokopedia'
  ));
