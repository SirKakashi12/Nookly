-- stage 12: ensure post images can be uploaded and displayed in feeds
insert into storage.buckets (id, name, public)
values ('post-images', 'post-images', true)
on conflict (id) do update set public = true;

drop policy if exists post_images_owner_upload on storage.objects;
create policy post_images_owner_upload
on storage.objects for insert to authenticated
with check (
  bucket_id = 'post-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);
