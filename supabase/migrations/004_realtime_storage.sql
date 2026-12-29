-- 004_realtime_storage.sql : Broadcast from Database, then Storage
create function public.broadcast_message() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r public.messages := coalesce(new, old); topic text;
begin
  topic := case when r.channel_id is not null then 'channel:' || r.channel_id
                else 'conversation:' || r.conversation_id end;
  perform realtime.broadcast_changes(topic, tg_op, tg_op, tg_table_name,
    tg_table_schema, new, old);
  return null;
end $$;
create trigger messages_broadcast after insert or delete on public.messages
  for each row execute function public.broadcast_message();

create function public.broadcast_notification() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.broadcast_changes('user:' || new.recipient_id, tg_op, tg_op,
    tg_table_name, tg_table_schema, new, null);
  return null;
end $$;
create trigger notifications_broadcast after insert on public.notifications
  for each row execute function public.broadcast_notification();

create function public.can_join_topic(topic text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare kind text := split_part(topic, ':', 1); id uuid;
begin
  id := split_part(topic, ':', 2)::uuid;
  return case kind
    when 'channel' then public.can_use_channel(id)
    when 'conversation' then public.in_conversation(id)
    when 'user' then id = auth.uid()
    else false end;
exception when invalid_text_representation then return false;
end $$;
grant execute on function public.can_join_topic(text) to authenticated;
-- Receive only: there is deliberately no INSERT policy for clients
create policy app_topics_receive on realtime.messages for select to authenticated
  using (public.can_join_topic(realtime.topic()));

insert into storage.buckets (id, name, public) values
  ('avatars','avatars',true), ('post-images','post-images',true),
  ('community-images','community-images',true)
  on conflict (id) do nothing;
-- Every upload path must start with the uploader's user id: <uid>/<file>
create policy own_folder_insert on storage.objects for insert to authenticated
  with check (bucket_id in ('avatars','post-images','community-images')
    and (storage.foldername(name))[1] = auth.uid()::text);
create policy own_folder_select on storage.objects for select to authenticated
  using ((storage.foldername(name))[1] = auth.uid()::text);
create policy own_folder_update on storage.objects for update to authenticated
  using ((storage.foldername(name))[1] = auth.uid()::text);
create policy own_folder_delete on storage.objects for delete to authenticated
  using ((storage.foldername(name))[1] = auth.uid()::text);
