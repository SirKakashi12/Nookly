import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { Bell, MessageCircle, Users } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';

type NotificationItem = { id: string; actor_id: string; type: 'message' | 'comment' | 'invitation'; created_at: string; is_read: boolean };
export default function NotificationsScreen() {
  const { colors } = useTheme();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    const { data, error } = await supabase.from('notifications').select('id,actor_id,type,created_at,is_read').order('created_at', { ascending: false }).limit(50);
    if (!error && data) {
      setItems(data);
      const ids = [...new Set(data.map((item) => item.actor_id))];
      if (ids.length) {
        const { data: profiles } = await supabase.from('profiles').select('id,display_name').in('id', ids);
        setNames(Object.fromEntries((profiles ?? []).map((profile) => [profile.id, profile.display_name])));
      }
      const unread = data.filter((item) => !item.is_read).map((item) => item.id);
      if (unread.length) await supabase.from('notifications').update({ is_read: true }).in('id', unread);
    }
    setLoading(false);
  }, []);
  useFocusEffect(useCallback(() => { setLoading(true); load(); }, [load]));
  return <Screen style={styles.screen}>
    <Text style={[styles.heading, { color: colors.text }]}>Notifications</Text>
    {loading ? <ActivityIndicator color={colors.primary} /> : null}
    <FlatList data={items} keyExtractor={(item) => item.id} ListEmptyComponent={!loading ? <Text style={{ color: colors.textMuted, textAlign: 'center', marginTop: 32 }}>You&apos;re all caught up.</Text> : undefined}
      renderItem={({ item }) => <Card style={styles.row}><Avatar name={names[item.actor_id] ?? 'Nookly member'} community={item.type === 'invitation'} />
        <View style={styles.info}><Text style={[styles.body, { color: colors.text }]}><Text style={styles.bold}>{names[item.actor_id] ?? 'A member'} </Text>{item.type === 'comment' ? 'commented on a post.' : item.type === 'message' ? 'sent you a message.' : 'invited you to a community.'}</Text>
          <Text style={{ color: colors.textMuted, fontSize: 11 }}>{new Date(item.created_at).toLocaleString()}</Text></View>
        {item.type === 'comment' ? <MessageCircle color={colors.primary} size={19} /> : item.type === 'invitation' ? <Users color={colors.primary} size={19} /> : <Bell color={colors.textMuted} size={19} />}
      </Card>} ItemSeparatorComponent={() => <View style={{ height: 9 }} />} />
  </Screen>;
}
const styles = StyleSheet.create({ screen: { gap: 14 }, heading: { fontSize: 21, fontWeight: '700' }, row: { flexDirection: 'row', alignItems: 'center', gap: 11 }, info: { flex: 1, gap: 5 }, body: { fontSize: 13, lineHeight: 19 }, bold: { fontWeight: '700' } });