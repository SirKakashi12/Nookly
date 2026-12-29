import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';

type ConversationItem = { id: string; name: string; message: string; time: string };
export default function MessagesScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [items, setItems] = useState<ConversationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    const { data: memberships, error } = await supabase.from('conversation_members').select('conversation_id').eq('user_id', user.id);
    if (error || !memberships?.length) { setItems([]); setLoading(false); return; }
    const ids = memberships.map((item) => item.conversation_id);
    const { data: conversations } = await supabase.from('conversations').select('id,last_message_at').in('id', ids).order('last_message_at', { ascending: false, nullsFirst: false });
    const results = await Promise.all((conversations ?? []).map(async (conversation) => {
      const { data: members } = await supabase.from('conversation_members').select('user_id').eq('conversation_id', conversation.id).neq('user_id', user.id);
      const otherId = members?.[0]?.user_id;
      const [profile, latest] = await Promise.all([
        otherId ? supabase.from('profiles').select('display_name').eq('id', otherId).maybeSingle() : Promise.resolve({ data: null }),
        supabase.from('messages').select('content,created_at').eq('conversation_id', conversation.id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
      ]);
      return { id: conversation.id, name: profile.data?.display_name ?? 'Conversation', message: latest.data?.content ?? 'Start a conversation', time: latest.data?.created_at ? new Date(latest.data.created_at).toLocaleString() : '' };
    }));
    setItems(results);
    setLoading(false);
  }, []);
  useFocusEffect(useCallback(() => { setLoading(true); load(); }, [load]));
  return <Screen style={styles.screen}>
    <Text style={[styles.heading, { color: colors.text }]}>Messages</Text>
    {loading ? <ActivityIndicator color={colors.primary} /> : null}
    <FlatList data={items} keyExtractor={(item) => item.id} contentContainerStyle={styles.list}
      ListEmptyComponent={!loading ? <Text style={{ color: colors.textMuted, textAlign: 'center', marginTop: 32 }}>No conversations yet. Start by connecting with people in your community.</Text> : undefined}
      renderItem={({ item }) => <Pressable onPress={() => navigation.navigate('Chat', { title: item.name, kind: 'direct', conversationId: item.id })}>
        <Card style={styles.row}><Avatar name={item.name} size={48} /><View style={styles.info}><Text style={[styles.name, { color: colors.text }]}>{item.name}</Text><Text numberOfLines={1} style={[styles.message, { color: colors.textMuted }]}>{item.message}</Text></View><Text style={[styles.time, { color: colors.textMuted }]}>{item.time}</Text></Card>
      </Pressable>} ItemSeparatorComponent={() => <View style={{ height: 9 }} />} />
  </Screen>;
}
const styles = StyleSheet.create({ screen: { gap: 12 }, heading: { fontSize: 24, fontWeight: '700' }, list: { paddingTop: 4, paddingBottom: 24 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12 }, info: { flex: 1, gap: 4 }, name: { fontSize: 14, fontWeight: '700' }, message: { fontSize: 12 }, time: { fontSize: 10 } });