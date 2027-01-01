export type AuthStackParamList = { Login: undefined; Register: undefined };
export type MainTabParamList = { Home: undefined; Communities: undefined; Create: undefined; Messages: undefined; Profile: undefined };
export type RootStackParamList = {
  Tabs: undefined;
  Search: undefined;
  Notifications: undefined;
  CommunityDetails: { communityId: string; communityName: string };
  Channels: { communityId: string; communityName: string };
  NewMessage: undefined;
  UserProfile: { userId: string };
  Chat: { title: string; kind: 'direct' | 'channel'; conversationId?: string; channelId?: string };
};
