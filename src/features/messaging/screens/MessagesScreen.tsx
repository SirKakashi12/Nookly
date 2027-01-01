import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Plus } from 'lucide-react-native';
import type { RootStackParamList } from '../../../navigation/types';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';

type ConversationItem = { id: string; userId: string | null; name: string; avatarUrl: string | null; message: string; time: string };
export default function MessagesScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [items, setItems] = useState<ConversationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setItems([]); setLoading(false); return; }
    const { data: memberships, error } = await supabase.from('conversation_members').select('conversation_id').eq('user_id', user.id);
    if (error || !memberships?.length) { setItems([]); setLoading(false); return; }
    const ids = memberships.map((item) => item.conversation_id);
    const { data: conversations } = await supabase.from('conversations').select('id,last_message_at').in('id', ids).order('last_message_at', { ascending: false, nullsFirst: false });
    const results = await Promise.all((conversations ?? []).map(async (conversation) => {
      const [{ data: members }, { data: latest }] = await Promise.all([
        supabase.from('conversation_members').select('user_id').eq('conversation_id', conversation.id).neq('user_id', user.id),
        supabase.from('messages').select('content,created_at').eq('conversation_id', conversation.id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
      ]);
      const otherId = members?.[0]?.user_id ?? null;
      const { data: profile } = otherId ? await supabase.from('profiles').select('display_name,avatar_url').eq('id', otherId).maybeSingle() : { data: null };
      return { id: conversation.id, userId: otherId, name: profile?.display_name ?? 'Conversation', avatarUrl: profile?.avatar_url ?? null, message: latest?.content ?? 'Start a conversation', time: latest?.created_at ? new Date(latest.created_at).toLocaleString() : '' };
    }));
    setItems(results); setLoading(false);
  }, []);
  useFocusEffect(useCallback(() => { setLoading(true); void load(); }, [load]));
  return <Screen style={styles.screen}>
    <View style={styles.headingRow}><Text style={[styles.heading, { color: colors.text }]}>Messages</Text><Pressable accessibilityRole="button" accessibilityLabel="New message" onPress={() => navigation.navigate('NewMessage')} style={[styles.add, { backgroundColor: colors.primary }]}><Plus color={colors.onPrimary} size={20} /></Pressable></View>
    {loading ? <ActivityIndicator color={colors.primary} /> : null}
    <FlatList data={items} keyExtractor={(item) => item.id} contentContainerStyle={styles.list}
      ListEmptyComponent={!loading ? <Text style={{ color: colors.textMuted, textAlign: 'center', marginTop: 32 }}>No conversations yet. Tap + to message someone.</Text> : undefined}
      renderItem={({ item }) => <Pressable onPress={() => navigation.navigate('Chat', { title: item.name, kind: 'direct', conversationId: item.id })}><Card style={styles.row}><Avatar name={item.name} imageUrl={item.avatarUrl} size={48} /><View style={styles.info}><Text style={[styles.name, { color: colors.text }]}>{item.name}</Text><Text numberOfLines={1} style={[styles.message, { color: colors.textMuted }]}>{item.message}</Text></View><Text style={[styles.time, { color: colors.textMuted }]}>{item.time}</Text></Card></Pressable>}
      ItemSeparatorComponent={() => <View style={{ height: 9 }} />} />
  </Screen>;
}
const styles = StyleSheet.create({ screen: { flex: 1, gap: 12 }, headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, heading: { fontSize: 24, fontWeight: '700' }, add: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, list: { paddingTop: 4, paddingBottom: 24 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12 }, info: { flex: 1, gap: 4 }, name: { fontSize: 14, fontWeight: '700' }, message: { fontSize: 12 }, time: { fontSize: 10 } });
