-- 002_functions.sql : permission helpers, RPCs, triggers
-- SECURITY DEFINER helpers avoid recursive RLS checks on membership tables.
create function public.community_role(cid uuid) returns text
language sql stable security definer set search_path = '' as $$
  select role from public.community_members
  where community_id = cid and user_id = auth.uid()
$$;
create function public.is_member(cid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.community_role(cid) is not null
$$;
create function public.can_view_community(cid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.communities c
    where c.id = cid and (c.visibility = 'public' or public.is_member(cid)))
$$;
create function public.can_view_post(pid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.posts p where p.id = pid
    and (p.community_id is null or public.can_view_community(p.community_id)))
$$;
create function public.in_conversation(cid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.conversation_members
    where conversation_id = cid and user_id = auth.uid())
$$;
create function public.can_use_channel(chid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.channels ch
    where ch.id = chid and public.is_member(ch.community_id))
$$;

-- Lets the sign-up screen check a username before the account exists
create function public.username_available(wanted text) returns boolean
language sql stable security definer set search_path = '' as $$
  select lower(wanted) ~ '^[a-z0-9_]{3,24}$'
    and not exists (select 1 from public.profiles where username = lower(wanted))
$$;

-- Create a profile automatically at sign-up
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare wanted text := lower(coalesce(new.raw_user_meta_data->>'username',''));
begin
  if wanted !~ '^[a-z0-9_]{3,24}$'
     or exists (select 1 from public.profiles where username = wanted) then
    wanted := 'user_' || substr(replace(new.id::text,'-',''),1,12);
  end if;
  insert into public.profiles (id, username, display_name) values (new.id, wanted, wanted);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- A new community gets its owner membership and a #general channel
create function public.handle_new_community() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.community_members (community_id, user_id, role)
    values (new.id, new.owner_id, 'owner');
  insert into public.channels (community_id, name) values (new.id, 'general');
  return new;
end $$;
create trigger on_community_created after insert on public.communities
  for each row execute function public.handle_new_community();

create function public.start_direct_conversation(other_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); k text; cid uuid;
begin
  if me is null or other_id is null or other_id = me then
    raise exception 'Invalid user';
  end if;
  k := least(me::text, other_id::text) || ':' || greatest(me::text, other_id::text);
  insert into public.conversations (direct_key) values (k)
    on conflict (direct_key) do nothing;
  select id into cid from public.conversations where direct_key = k;
  insert into public.conversation_members (conversation_id, user_id)
    values (cid, me), (cid, other_id) on conflict do nothing;
  return cid;
end $$;

create function public.respond_to_invitation(invite_id uuid, accept boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare inv public.community_invitations;
begin
  update public.community_invitations
    set status = case when accept then 'accepted' else 'declined' end
    where id = invite_id and invitee_id = auth.uid() and status = 'pending'
    returning * into inv;
  if inv.id is null then raise exception 'Invitation not found'; end if;
  if accept then
    insert into public.community_members (community_id, user_id)
      values (inv.community_id, inv.invitee_id) on conflict do nothing;
  end if;
end $$;

-- Notifications are created only by the database
create function public.notify_comment() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifications (recipient_id, actor_id, type, post_id)
  select p.author_id, new.author_id, 'comment', p.id from public.posts p
  where p.id = new.post_id and p.author_id <> new.author_id;
  return new;
end $$;
create trigger on_comment_created after insert on public.comments
  for each row execute function public.notify_comment();

create function public.notify_direct_message() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.conversation_id is not null then
    update public.conversations set last_message_at = new.created_at
      where id = new.conversation_id;
    insert into public.notifications (recipient_id, actor_id, type, conversation_id)
    select m.user_id, new.sender_id, 'message', new.conversation_id
    from public.conversation_members m
    where m.conversation_id = new.conversation_id and m.user_id <> new.sender_id;
  end if;
  return new;
end $$;
create trigger on_message_created after insert on public.messages
  for each row execute function public.notify_direct_message();

create function public.notify_invitation() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifications (recipient_id, actor_id, type, invitation_id)
  values (new.invitee_id, new.inviter_id, 'invitation', new.id);
  return new;
end $$;
create trigger on_invitation_created after insert on public.community_invitations
  for each row execute function public.notify_invitation();
