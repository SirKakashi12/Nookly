-- stage 12: Ensure profile edits and notification read-state broadcasts work.
-- RLS still restricts profile updates to auth.uid().
grant update on public.profiles to authenticated;

create or replace function public.broadcast_notification() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.broadcast_changes('user:' || new.recipient_id, tg_op, tg_op,
    tg_table_name, tg_table_schema, new, old);
  return null;
end $$;

drop trigger if exists notifications_broadcast_update on public.notifications;
create trigger notifications_broadcast_update after update of is_read on public.notifications
  for each row execute function public.broadcast_notification();
