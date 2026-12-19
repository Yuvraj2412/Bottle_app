-- ============================================================================
-- Bottle Fest Storage Migration 006:
--   Restrict Supabase 'fest-media' bucket to images/logos only (1 MB limit).
--   Audio tracks & short films are linked externally (Google Drive / YouTube /
--   Vimeo / direct file URLs) so large media is not stored in Supabase.
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'fest-media',
  'fest-media',
  true,
  1048576,
  array[
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
