-- stage 12: profile update permissions and support up to two post images
grant select on public.profiles to authenticated;
grant update (username, display_name, bio, avatar_url, updated_at) on public.profiles to authenticated;
alter table public.posts add column if not exists image_urls text[] not null default '{}';
-- Allow signed-in users to read public avatar and post image objects through the Storage API.
drop policy if exists public_media_read on storage.objects;
create policy public_media_read on storage.objects for select to authenticated
  using (bucket_id in ('avatars','post-images'));
