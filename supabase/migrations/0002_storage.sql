-- Plantenscanner: storage bucket for plant/diagnose photos.
--
-- Objects are stored under a path prefixed with the owning user's id, e.g.
-- "<user_id>/plants/<uuid>.jpg" or "<user_id>/diagnoses/<uuid>.jpg". The
-- `plants.image_url` / `diagnoses.image_url` columns store this path (not a
-- public URL); the app resolves it to a signed URL on read.

insert into storage.buckets (id, name, public)
values ('plant-photos', 'plant-photos', false)
on conflict (id) do nothing;

create policy "plant_photos_select_own"
  on storage.objects for select
  using (
    bucket_id = 'plant-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "plant_photos_insert_own"
  on storage.objects for insert
  with check (
    bucket_id = 'plant-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "plant_photos_update_own"
  on storage.objects for update
  using (
    bucket_id = 'plant-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'plant-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "plant_photos_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'plant-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
