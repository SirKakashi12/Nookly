// TypeScript representation of the public schema in supabase/migrations/001_tables.sql.
type Table<Row> = {
  Row: Row;
  Insert: Partial<Row>;
  Update: Partial<Row>;
  Relationships: [];
};

type TimestampFields = {
  created_at: string;
};

export type ProfileRow = TimestampFields & {
  id: string;
  username: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
  updated_at: string;
};

export type CommunityRow = TimestampFields & {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  visibility: 'public' | 'private';
};

export type CommunityMemberRow = {
  community_id: string;
  user_id: string;
  role: 'owner' | 'moderator' | 'member';
  joined_at: string;
};

export type CommunityInvitationRow = TimestampFields & {
  id: string;
  community_id: string;
  inviter_id: string;
  invitee_id: string;
  status: 'pending' | 'accepted' | 'declined';
};

export type ChannelRow = TimestampFields & {
  id: string;
  community_id: string;
  name: string;
  topic: string | null;
};

export type PostRow = TimestampFields & {
  id: string;
  author_id: string;
  community_id: string | null;
  content: string | null;
  image_url: string | null;
  image_urls: string[];
  updated_at: string;
};

export type PostLikeRow = TimestampFields & {
  post_id: string;
  user_id: string;
};

export type CommentRow = TimestampFields & {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
};

export type ConversationRow = TimestampFields & {
  id: string;
  direct_key: string;
  last_message_at: string | null;
};

export type ConversationMemberRow = {
  conversation_id: string;
  user_id: string;
  last_read_at: string;
};

export type MessageRow = TimestampFields & {
  id: string;
  sender_id: string;
  channel_id: string | null;
  conversation_id: string | null;
  content: string;
};

export type NotificationRow = TimestampFields & {
  id: string;
  recipient_id: string;
  actor_id: string;
  type: 'message' | 'comment' | 'invitation';
  post_id: string | null;
  conversation_id: string | null;
  invitation_id: string | null;
  is_read: boolean;
};

export type PushTokenRow = {
  token: string;
  user_id: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow>;
      communities: Table<CommunityRow>;
      community_members: Table<CommunityMemberRow>;
      community_invitations: Table<CommunityInvitationRow>;
      channels: Table<ChannelRow>;
      posts: Table<PostRow>;
      post_likes: Table<PostLikeRow>;
      comments: Table<CommentRow>;
      conversations: Table<ConversationRow>;
      conversation_members: Table<ConversationMemberRow>;
      messages: Table<MessageRow>;
      notifications: Table<NotificationRow>;
      push_tokens: Table<PushTokenRow>;
    };
    Views: Record<string, never>;
    Functions: {
      username_available: {
        Args: { wanted: string };
        Returns: boolean;
      };
      community_role: {
        Args: { cid: string };
        Returns: string | null;
      };
      is_member: {
        Args: { cid: string };
        Returns: boolean;
      };
      can_view_community: {
        Args: { cid: string };
        Returns: boolean;
      };
      can_view_post: {
        Args: { pid: string };
        Returns: boolean;
      };
      in_conversation: {
        Args: { cid: string };
        Returns: boolean;
      };
      can_use_channel: {
        Args: { chid: string };
        Returns: boolean;
      };
      start_direct_conversation: {
        Args: { other_id: string };
        Returns: string;
      };
      respond_to_invitation: {
        Args: { invite_id: string; accept: boolean };
        Returns: undefined;
      };
      can_join_topic: {
        Args: { topic: string };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
