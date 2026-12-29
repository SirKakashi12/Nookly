import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { Hash, ChevronRight } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';
import type { RootStackParamList } from '../../../navigation/types';
type Props = NativeStackScreenProps<RootStackParamList, 'Channels'>;
export default function ChannelsScreen({ route, navigation }: Props) {
  const { colors } = useTheme();
  const [channels, setChannels] = useState<{ id: string; name: string; topic: string | null }[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    const { data } = await supabase.from('channels').select('id,name,topic').eq('community_id', route.params.communityId).order('name');
    setChannels(data ?? []);
    setLoading(false);
  }, [route.params.communityId]);
  useFocusEffect(useCallback(() => { setLoading(true); load(); }, [load]));
  return <Screen style={styles.screen}>
    <Text style={[styles.heading, { color: colors.text }]}>Text channels</Text>
    <Text style={{ color: colors.textMuted, fontSize: 12 }}>Choose a channel to join the conversation.</Text>
    {loading ? <ActivityIndicator color={colors.primary} /> : null}
    {channels.map((channel) => <Pressable key={channel.id} onPress={() => navigation.navigate('Chat', { title: '#' + channel.name, kind: 'channel', channelId: channel.id })}>
      <Card style={styles.row}><Hash color={colors.primary} size={20} /><Text style={[styles.name, { color: colors.text }]}>{channel.name}{'\n'}<Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: '400' }}>{channel.topic ?? 'Community conversation'}</Text></Text><ChevronRight color={colors.textMuted} size={18} /></Card>
    </Pressable>)}
    {!loading && !channels.length ? <Text style={{ color: colors.textMuted }}>No channels have been created yet.</Text> : null}
  </Screen>;
}
const styles = StyleSheet.create({ screen: { gap: 10 }, heading: { fontSize: 21, fontWeight: '700' }, row: { flexDirection: 'row', alignItems: 'center', gap: 12 }, name: { flex: 1, fontSize: 14, fontWeight: '700', lineHeight: 21 } });