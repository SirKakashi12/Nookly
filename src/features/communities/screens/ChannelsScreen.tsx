import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Hash, ChevronRight, Plus } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Input from '../../../components/Input';
import Button from '../../../components/Button';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';
import type { RootStackParamList } from '../../../navigation/types';
type Props = NativeStackScreenProps<RootStackParamList, 'Channels'>;
type Channel = { id: string; name: string; topic: string | null };
export default function ChannelsScreen({ route, navigation }: Props) {
  const { colors } = useTheme();
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [canManage, setCanManage] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('');
  const [saving, setSaving] = useState(false);
  const load = useCallback(async () => {
    const [{ data }, { data: { user } }] = await Promise.all([
      supabase.from('channels').select('id,name,topic').eq('community_id', route.params.communityId).order('name'),
      supabase.auth.getUser(),
    ]);
    setChannels(data ?? []);
    if (user) {
      const { data: membership } = await supabase.from('community_members').select('role').eq('community_id', route.params.communityId).eq('user_id', user.id).maybeSingle();
      setCanManage(membership?.role === 'owner' || membership?.role === 'moderator');
    } else setCanManage(false);
    setLoading(false);
  }, [route.params.communityId]);
  useFocusEffect(useCallback(() => { setLoading(true); load(); }, [load]));
  const createChannel = async () => {
    const cleanName = name.trim().toLowerCase().replace(/\\s+/g, '-');
    if (!/^[a-z0-9][a-z0-9-]{0,29}$/.test(cleanName)) {
      Alert.alert('Invalid channel name', 'Use 1–30 characters: lowercase letters, numbers, and hyphens.');
      return;
    }
    if (topic.trim().length > 100) {
      Alert.alert('Topic too long', 'Keep channel topics within 100 characters.');
      return;
    }
    setSaving(true);
    const { error } = await supabase.from('channels').insert({ community_id: route.params.communityId, name: cleanName, topic: topic.trim() || null });
    setSaving(false);
    if (error) {
      Alert.alert('Could not create channel', error.code === '23505' ? 'That channel already exists.' : error.message);
      return;
    }
    setName('');
    setTopic('');
    setCreating(false);
    await load();
  };
  return <Screen style={styles.screen}>
    <View style={styles.headingRow}><View style={{ flex: 1, gap: 4 }}><Text style={[styles.heading, { color: colors.text }]}>Text channels</Text><Text style={{ color: colors.textMuted, fontSize: 12 }}>Choose a channel to join the conversation.</Text></View>
      {canManage ? <Pressable accessibilityRole="button" accessibilityLabel="Create channel" onPress={() => setCreating((value) => !value)} style={[styles.addButton, { backgroundColor: colors.primary }]}><Plus color={colors.onPrimary} size={19} /></Pressable> : null}
    </View>
    {creating ? <Card style={styles.createCard}><Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>Create a channel</Text><Input label="Channel name" placeholder="e.g. general-chat" value={name} onChangeText={setName} maxLength={30} autoCapitalize="none" /><Input label="Topic (optional)" placeholder="What is this channel for?" value={topic} onChangeText={setTopic} maxLength={100} /><Button title="Create channel" onPress={createChannel} loading={saving} disabled={saving || name.trim().length < 1} /></Card> : null}
    {loading ? <ActivityIndicator color={colors.primary} /> : null}
    {channels.map((channel) => <Pressable key={channel.id} onPress={() => navigation.navigate('Chat', { title: '#' + channel.name, kind: 'channel', channelId: channel.id })}>
      <Card style={styles.row}><Hash color={colors.primary} size={20} /><Text style={[styles.name, { color: colors.text }]}>{channel.name}{'\\n'}<Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: '400' }}>{channel.topic ?? 'Community conversation'}</Text></Text><ChevronRight color={colors.textMuted} size={18} /></Card>
    </Pressable>)}
    {!loading && !channels.length ? <Text style={{ color: colors.textMuted }}>No channels have been created yet.</Text> : null}
  </Screen>;
}
const styles = StyleSheet.create({ screen: { gap: 10 }, headingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 }, heading: { fontSize: 21, fontWeight: '700' }, addButton: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, createCard: { gap: 12 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12 }, name: { flex: 1, fontSize: 14, fontWeight: '700', lineHeight: 21 } });