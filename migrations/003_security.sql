-- 003_security.sql : grants and Row Level Security
alter table public.profiles enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.community_invitations enable row level security;
alter table public.channels enable row level security;
alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.comments enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.push_tokens enable row level security;

-- Start from nothing, then grant only what the app needs
revoke all on all tables in schema public from anon, authenticated;
grant usage on schema public to authenticated, service_role;
grant all on all tables in schema public to service_role;
grant select on public.profiles, public.communities, public.community_members,
  public.community_invitations, public.channels, public.posts, public.post_likes,
  public.comments, public.conversations, public.conversation_members,
  public.messages, public.notifications, public.push_tokens to authenticated;
grant insert on public.communities, public.community_members,
  public.community_invitations, public.channels, public.posts, public.post_likes,
  public.comments, public.messages, public.push_tokens to authenticated;
grant delete on public.communities, public.community_members,
  public.community_invitations, public.channels, public.posts, public.post_likes,
  public.comments, public.messages, public.push_tokens to authenticated;
grant update (username, display_name, bio, avatar_url) on public.profiles to authenticated;
grant update (name, description, image_url, visibility) on public.communities to authenticated;
grant update (role) on public.community_members to authenticated;
grant update (name, topic) on public.channels to authenticated;
grant update (content, image_url) on public.posts to authenticated;
grant update (last_read_at) on public.conversation_members to authenticated;
grant update (is_read) on public.notifications to authenticated;
grant update (user_id, updated_at) on public.push_tokens to authenticated;

create policy profiles_read on public.profiles for select to authenticated using (true);
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- owner_id test lets the creator read the row returned by the insert
create policy communities_read on public.communities for select to authenticated
  using (visibility = 'public' or owner_id = auth.uid() or public.is_member(id)
    or exists (select 1 from public.community_invitations i
      where i.community_id = communities.id and i.invitee_id = auth.uid()));
create policy communities_insert on public.communities for insert to authenticated
  with check (owner_id = auth.uid());
create policy communities_update on public.communities for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy communities_delete on public.communities for delete to authenticated
  using (owner_id = auth.uid());

create policy members_read on public.community_members for select to authenticated
  using (public.can_view_community(community_id));
create policy members_join on public.community_members for insert to authenticated
  with check (user_id = auth.uid() and role = 'member' and exists
    (select 1 from public.communities c where c.id = community_id and c.visibility = 'public'));
create policy members_role on public.community_members for update to authenticated
  using (public.community_role(community_id) = 'owner' and role <> 'owner')
  with check (role in ('moderator','member'));
create policy members_leave on public.community_members for delete to authenticated
  using (role <> 'owner' and (user_id = auth.uid()
    or public.community_role(community_id) = 'owner'
    or (public.community_role(community_id) = 'moderator' and role = 'member')));

create policy invites_read on public.community_invitations for select to authenticated
  using (invitee_id = auth.uid() or inviter_id = auth.uid());
create policy invites_insert on public.community_invitations for insert to authenticated
  with check (inviter_id = auth.uid() and status = 'pending'
    and public.community_role(community_id) in ('owner','moderator'));
create policy invites_delete on public.community_invitations for delete to authenticated
  using (inviter_id = auth.uid() or public.community_role(community_id) = 'owner');

create policy channels_read on public.channels for select to authenticated
  using (public.can_view_community(community_id));
create policy channels_insert on public.channels for insert to authenticated
  with check (public.community_role(community_id) in ('owner','moderator'));
create policy channels_update on public.channels for update to authenticated
  using (public.community_role(community_id) in ('owner','moderator'))
  with check (public.community_role(community_id) in ('owner','moderator'));
create policy channels_delete on public.channels for delete to authenticated
  using (public.community_role(community_id) in ('owner','moderator'));

create policy posts_read on public.posts for select to authenticated
  using (community_id is null or public.can_view_community(community_id));
create policy posts_insert on public.posts for insert to authenticated
  with check (author_id = auth.uid()
    and (community_id is null or public.is_member(community_id)));
create policy posts_update on public.posts for update to authenticated
  using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy posts_delete on public.posts for delete to authenticated
  using (author_id = auth.uid()
    or public.community_role(community_id) in ('owner','moderator'));

create policy likes_read on public.post_likes for select to authenticated
  using (public.can_view_post(post_id));
create policy likes_insert on public.post_likes for insert to authenticated
  with check (user_id = auth.uid() and public.can_view_post(post_id));
create policy likes_delete on public.post_likes for delete to authenticated
  using (user_id = auth.uid());

create policy comments_read on public.comments for select to authenticated
  using (public.can_view_post(post_id));
create policy comments_insert on public.comments for insert to authenticated
  with check (author_id = auth.uid() and public.can_view_post(post_id));
create policy comments_delete on public.comments for delete to authenticated
  using (author_id = auth.uid());

create policy conversations_read on public.conversations for select to authenticated
  using (public.in_conversation(id));
create policy conv_members_read on public.conversation_members for select to authenticated
  using (public.in_conversation(conversation_id));
create policy conv_members_mark_read on public.conversation_members for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy messages_read on public.messages for select to authenticated
  using ((channel_id is not null and public.can_use_channel(channel_id))
    or (conversation_id is not null and public.in_conversation(conversation_id)));
create policy messages_insert on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and (
    (channel_id is not null and public.can_use_channel(channel_id))
    or (conversation_id is not null and public.in_conversation(conversation_id))));
create policy messages_delete on public.messages for delete to authenticated
  using (sender_id = auth.uid());

create policy notif_read on public.notifications for select to authenticated
  using (recipient_id = auth.uid());
create policy notif_mark on public.notifications for update to authenticated
  using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());

create policy tokens_all on public.push_tokens for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated, service_role;
grant usage on schema public to anon;
grant execute on function public.username_available(text) to anon;
