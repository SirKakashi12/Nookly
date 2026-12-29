import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View, ActivityIndicator } from 'react-native';
import { Send } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../../../components/Screen';
import MessageBubble from '../../../components/MessageBubble';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';
import type { RootStackParamList } from '../../../navigation/types';
type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;
type Message = { id: string; content: string; sender_id: string; created_at: string };
export default function ChatScreen({ route }: Props) {
  const { colors } = useTheme();
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    setUserId(user.id);
    let request = supabase.from('messages').select('id,content,sender_id,created_at').order('created_at', { ascending: true }).limit(100);
    if (route.params.kind === 'channel' && route.params.channelId) request = request.eq('channel_id', route.params.channelId);
    else if (route.params.conversationId) request = request.eq('conversation_id', route.params.conversationId);
    else { setMessages([]); setLoading(false); return; }
    const { data, error } = await request;
    if (error) Alert.alert('Unable to load messages', error.message);
    setMessages(data ?? []);
    setLoading(false);
  }, [route.params.channelId, route.params.conversationId, route.params.kind]);
  useEffect(() => {
    const initialLoad = setTimeout(() => { void load(); }, 0);
    const filter = route.params.kind === 'channel' ? { event: 'INSERT' as const, schema: 'public', table: 'messages', filter: `channel_id=eq.${route.params.channelId}` } : { event: 'INSERT' as const, schema: 'public', table: 'messages', filter: `conversation_id=eq.${route.params.conversationId}` };
    const channel = supabase.channel(`chat-${route.params.channelId ?? route.params.conversationId ?? 'none'}`).on('postgres_changes', filter, () => load()).subscribe();
    return () => { clearTimeout(initialLoad); supabase.removeChannel(channel); };
  }, [load, route.params.channelId, route.params.conversationId, route.params.kind]);
  const send = async () => {
    const content = draft.trim();
    if (!content || !userId) return;
    const payload = { sender_id: userId, content, channel_id: route.params.kind === 'channel' ? route.params.channelId ?? null : null, conversation_id: route.params.kind === 'direct' ? route.params.conversationId ?? null : null };
    const { error } = await supabase.from('messages').insert(payload);
    if (error) { Alert.alert('Message not sent', error.message); return; }
    setDraft('');
    load();
  };
  return <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <Screen style={styles.screen}>
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      <FlatList data={messages} keyExtractor={(item) => item.id} contentContainerStyle={styles.messages}
        renderItem={({ item }) => <MessageBubble message={item.content} time={new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} mine={item.sender_id === userId} />} />
      <View style={[styles.composer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TextInput value={draft} onChangeText={setDraft} placeholder="Write a message..." placeholderTextColor={colors.textMuted} multiline style={[styles.input, { color: colors.text }]} />
        <Pressable onPress={send} hitSlop={10} style={[styles.send, { backgroundColor: colors.primary }]}><Send color={colors.onPrimary} size={18} /></Pressable>
      </View>
    </Screen>
  </KeyboardAvoidingView>;
}
const styles = StyleSheet.create({ screen: { padding: 12, paddingBottom: 10 }, messages: { flexGrow: 1, justifyContent: 'flex-end', gap: 10, paddingVertical: 12 }, composer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 14, paddingLeft: 14, paddingRight: 7, minHeight: 52 }, input: { flex: 1, maxHeight: 100, fontSize: 14, paddingVertical: 10 }, send: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' } });