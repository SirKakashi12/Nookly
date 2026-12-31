import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Hash, Users, MessageCircle } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import Button from '../../../components/Button';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';
import type { RootStackParamList } from '../../../navigation/types';
type Props = NativeStackScreenProps<RootStackParamList, 'CommunityDetails'>;
type CommunityPost = { id: string; content: string | null; author_id: string; created_at: string };
export default function CommunityDetailsScreen({ route, navigation }: Props) {
  const { colors } = useTheme();
  const [joined, setJoined] = useState(false);
  const [membershipRole, setMembershipRole] = useState<'owner' | 'moderator' | 'member' | null>(null);
  const [memberCount, setMemberCount] = useState(0);
  const [tab, setTab] = useState<'Posts' | 'Channels' | 'Members'>('Posts');
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [members, setMembers] = useState<{ user_id: string; display_name: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const { communityId, communityName } = route.params;
  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    const [membership, memberRows, postRows] = await Promise.all([
      supabase.from('community_members').select('role').eq('community_id', communityId).eq('user_id', user.id).maybeSingle(),
      supabase.from('community_members').select('user_id').eq('community_id', communityId),
      supabase.from('posts').select('id,content,author_id,created_at').eq('community_id', communityId).order('created_at', { ascending: false }).limit(30),
    ]);
    setJoined(Boolean(membership.data));
    setMembershipRole((membership.data?.role as 'owner' | 'moderator' | 'member' | undefined) ?? null);
    setMemberCount(memberRows.data?.length ?? 0);
    setPosts(postRows.data ?? []);
    const ids = (memberRows.data ?? []).map((item) => item.user_id);
    if (ids.length) {
      const { data: profiles } = await supabase.from('profiles').select('id,display_name').in('id', ids);
      const names = new Map((profiles ?? []).map((profile) => [profile.id, profile.display_name]));
      setMembers(ids.map((id) => ({ user_id: id, display_name: names.get(id) ?? 'Nookly member' })));
    } else setMembers([]);
    setLoading(false);
  }, [communityId]);
  useFocusEffect(useCallback(() => { setLoading(true); load(); }, [load]));
  const toggleMembership = async () => {
    if (membershipRole === 'owner') {
      Alert.alert('Community owner', 'Transfer ownership before leaving this community.');
      return;
    }
    setBusy(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setBusy(false); return; }
    const result = joined
      ? await supabase.from('community_members').delete().eq('community_id', communityId).eq('user_id', user.id)
      : await supabase.from('community_members').insert({ community_id: communityId, user_id: user.id, role: 'member' });
    setBusy(false);
    if (result.error) { Alert.alert(joined ? 'Unable to leave' : 'Unable to join', result.error.message); return; }
    await load();
  };
  return <Screen style={styles.screen}>
    <Card style={styles.hero}><Avatar name={communityName} size={64} community /><Text style={[styles.title, { color: colors.text }]}>{communityName}</Text>
      <Text style={{ color: colors.textMuted, textAlign: 'center' }}>A space to share ideas, learn, and connect.</Text>
      <Text style={{ color: colors.textMuted, fontSize: 12 }}>{memberCount} members · Public community{membershipRole === 'moderator' ? ' · Moderator' : membershipRole === 'owner' ? ' · Owner' : ''}</Text>
      <Button title={busy ? 'Please wait...' : membershipRole === 'owner' ? 'Community owner' : joined ? 'Leave community' : 'Join community'} onPress={toggleMembership} disabled={busy || membershipRole === 'owner'} variant={joined ? 'secondary' : 'primary'} />
    </Card>
    <View style={styles.tabs}>{(['Posts', 'Channels', 'Members'] as const).map((item) => <Pressable key={item} onPress={() => setTab(item)} style={[styles.tab, { borderBottomColor: tab === item ? colors.primary : 'transparent' }]}><Text style={{ color: tab === item ? colors.primary : colors.textMuted, fontWeight: '700' }}>{item}</Text></Pressable>)}</View>
    {loading ? <ActivityIndicator color={colors.primary} /> : null}
    {tab === 'Posts' ? posts.map((post) => <Card key={post.id}><Text style={{ color: colors.text, lineHeight: 21 }}>{post.content}</Text><Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 8 }}>{new Date(post.created_at).toLocaleString()}</Text></Card>) :
      tab === 'Channels' ? <Pressable onPress={() => navigation.navigate('Channels', { communityId, communityName })}><Card style={styles.link}><Hash color={colors.primary} /><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontWeight: '700' }}>Browse channels</Text><Text style={{ color: colors.textMuted, fontSize: 12 }}>Open community conversations</Text></View><MessageCircle color={colors.textMuted} /></Card></Pressable> :
      members.map((member) => <Card key={member.user_id} style={styles.link}><Users color={colors.primary} /><Text style={[styles.membersText, { color: colors.text }]}>{member.display_name}</Text></Card>)}
    {!loading && tab === 'Posts' && posts.length === 0 ? <Text style={{ color: colors.textMuted }}>No posts in this community yet.</Text> : null}
  </Screen>;
}
const styles = StyleSheet.create({ screen: { gap: 14 }, hero: { alignItems: 'center', gap: 10, paddingVertical: 20 }, title: { fontSize: 21, fontWeight: '700' }, tabs: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#888' }, tab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 2 }, link: { flexDirection: 'row', alignItems: 'center', gap: 12 }, membersText: { flex: 1, minWidth: 0, flexWrap: 'wrap', lineHeight: 20 } });