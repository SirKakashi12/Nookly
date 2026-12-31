import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { RotateCcw, Send } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../../../components/Screen';
import MessageBubble from '../../../components/MessageBubble';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';
import type { RootStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;
type Message = { id: string; content: string; sender_id: string; created_at: string; delivery?: 'sending' | 'failed' };
const PAGE_SIZE = 30;

export default function ChatScreen({ route }: Props) {
  const { colors } = useTheme();
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const sending = useRef(false);
  const localMessageCounter = useRef(0);
  const targetId = route.params.kind === 'channel' ? route.params.channelId : route.params.conversationId;
  const targetColumn = route.params.kind === 'channel' ? 'channel_id' : 'conversation_id';

  const loadMessages = useCallback(async (olderThan?: string) => {
    if (!targetId) return;
    let request = supabase.from('messages').select('id,content,sender_id,created_at')
      .eq(targetColumn, targetId).order('created_at', { ascending: false }).limit(PAGE_SIZE);
    if (olderThan) request = request.lt('created_at', olderThan);
    const { data, error } = await request;
    if (error) return;
    const rows = (data ?? []) as Message[];
    if (olderThan) {
      setMessages((current) => {
        const known = new Set(current.map((item) => item.id));
        return [...current, ...rows.filter((item) => !known.has(item.id))];
      });
      setHasMore(rows.length === PAGE_SIZE);
    } else {
      setMessages((current) => {
        const local = current.filter((item) => item.delivery);
        const known = new Set(rows.map((item) => item.id));
        return [...rows, ...local.filter((item) => !known.has(item.id))];
      });
      setHasMore(rows.length === PAGE_SIZE);
    }
  }, [targetColumn, targetId]);

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!active) return;
      if (user) {
        setUserId(user.id);
        if (route.params.kind === 'direct' && route.params.conversationId) {
          await supabase.from('conversation_members').update({ last_read_at: new Date().toISOString() })
            .eq('conversation_id', route.params.conversationId).eq('user_id', user.id);
        }
      }
      await loadMessages();
      if (active) setLoading(false);
    };
    void initialize();
    if (!targetId) return () => { active = false; };
    const topic = route.params.kind === 'channel' ? `channel:${targetId}` : `conversation:${targetId}`;
    const channel = supabase.channel(topic, { config: { private: true } })
      .on('broadcast', { event: 'INSERT' }, () => { void loadMessages(); })
      .on('broadcast', { event: 'DELETE' }, () => { void loadMessages(); })
      .subscribe();
    return () => { active = false; void supabase.removeChannel(channel); };
  }, [loadMessages, route.params.conversationId, route.params.kind, targetId]);

  const sendMessage = async (content: string, retryId?: string) => {
    const clean = content.trim();
    if (!clean || !userId || !targetId || sending.current) return;
    sending.current = true;
    const localId = retryId ?? `local-${++localMessageCounter.current}`;
    const optimistic: Message = { id: localId, content: clean, sender_id: userId, created_at: new Date().toISOString(), delivery: 'sending' };
    setMessages((current) => retryId ? current.map((item) => item.id === retryId ? optimistic : item) : [optimistic, ...current]);
    const payload = { sender_id: userId, content: clean, channel_id: route.params.kind === 'channel' ? targetId : null, conversation_id: route.params.kind === 'direct' ? targetId : null };
    const { data, error } = await supabase.from('messages').insert(payload).select('id,content,sender_id,created_at').single();
    sending.current = false;
    if (error || !data) {
      setMessages((current) => current.map((item) => item.id === localId ? { ...item, delivery: 'failed' } : item));
      return;
    }
    setMessages((current) => [data as Message, ...current.filter((item) => item.id !== localId && item.id !== data.id)]);
    setDraft('');
  };

  const loadOlder = async () => {
    if (loadingOlder || !hasMore || messages.length === 0) return;
    setLoadingOlder(true);
    await loadMessages(messages[messages.length - 1].created_at);
    setLoadingOlder(false);
  };

  return <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <Screen style={styles.screen}>
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      <FlatList inverted data={messages} keyExtractor={(item) => item.id} contentContainerStyle={styles.messages}
        onEndReached={() => { void loadOlder(); }} onEndReachedThreshold={0.35}
        ListFooterComponent={loadingOlder ? <ActivityIndicator color={colors.primary} /> : undefined}
        renderItem={({ item }) => <View>
          <MessageBubble message={item.content} time={new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} mine={item.sender_id === userId} />
          {item.delivery === 'sending' ? <Text style={[styles.delivery, { color: colors.textMuted }]}>Sending…</Text> : null}
          {item.delivery === 'failed' ? <Pressable onPress={() => sendMessage(item.content, item.id)} style={styles.retry}><RotateCcw size={13} color={colors.error} /><Text style={{ color: colors.error, fontSize: 11, fontWeight: '600' }}>Not sent · Retry</Text></Pressable> : null}
        </View>} />
      <View style={[styles.composer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TextInput value={draft} onChangeText={setDraft} placeholder="Write a message…" placeholderTextColor={colors.textMuted} multiline maxLength={2000} style={[styles.input, { color: colors.text }]} />
        <Pressable accessibilityRole="button" accessibilityLabel="Send message" onPress={() => sendMessage(draft)} hitSlop={10} style={[styles.send, { backgroundColor: colors.primary }]}><Send color={colors.onPrimary} size={18} /></Pressable>
      </View>
    </Screen>
  </KeyboardAvoidingView>;
}
const styles = StyleSheet.create({ screen: { flex: 1, padding: 12, paddingBottom: 10 }, messages: { flexGrow: 1, justifyContent: 'flex-end', gap: 6, paddingVertical: 12 }, composer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 14, paddingLeft: 14, paddingRight: 7, minHeight: 52 }, input: { flex: 1, maxHeight: 100, fontSize: 14, paddingVertical: 10 }, send: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, delivery: { fontSize: 10, textAlign: 'right', marginRight: 8 }, retry: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 5, marginRight: 8 } });
