import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../../../components/Screen';
import Input from '../../../components/Input';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';
import type { RootStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NewMessage'>;
type Person = { id: string; username: string; display_name: string; avatar_url: string | null };

export default function NewMessageScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(false);
  const [startingId, setStartingId] = useState<string | null>(null);

  const search = async (value: string) => {
    setQuery(value);
    if (value.trim().length < 2) { setPeople([]); return; }
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase.from('profiles')
      .select('id,username,display_name,avatar_url')
      .neq('id', user?.id ?? '')
      .or(`username.ilike.%${value.trim()}%,display_name.ilike.%${value.trim()}%`)
      .limit(20);
    setLoading(false);
    if (error) { Alert.alert('Search failed', error.message); return; }
    setPeople(data ?? []);
  };

  const startConversation = async (person: Person) => {
    setStartingId(person.id);
    const { data, error } = await supabase.rpc('start_direct_conversation', { other_id: person.id });
    setStartingId(null);
    if (error || !data) {
      Alert.alert('Unable to start conversation', error?.message ?? 'Please try again.');
      return;
    }
    navigation.replace('Chat', { title: person.display_name, kind: 'direct', conversationId: data });
  };

  return <Screen style={styles.screen}>
    <Input placeholder="Search by name or username" value={query} onChangeText={search} autoCapitalize="none" />
    {loading ? <ActivityIndicator color={colors.primary} /> : null}
    <FlatList data={people} keyExtractor={(item) => item.id}
      ListEmptyComponent={!loading ? <Text style={{ color: colors.textMuted, textAlign: 'center', marginTop: 28 }}>{query.trim().length < 2 ? 'Search for someone to message.' : 'No people found.'}</Text> : undefined}
      ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
      renderItem={({ item }) => <Pressable disabled={startingId !== null} onPress={() => startConversation(item)}>
        <Card style={styles.person}><Avatar name={item.display_name} imageUrl={item.avatar_url} size={44} /><View style={styles.info}><Text style={[styles.name, { color: colors.text }]}>{item.display_name}</Text><Text style={{ color: colors.textMuted, fontSize: 12 }}>@{item.username}</Text></View>{startingId === item.id ? <ActivityIndicator color={colors.primary} /> : <Text style={{ color: colors.primary, fontWeight: '700' }}>Message</Text>}</Card>
      </Pressable>} />
  </Screen>;
}
const styles = StyleSheet.create({ screen: { gap: 14 }, person: { flexDirection: 'row', alignItems: 'center', gap: 12 }, info: { flex: 1, gap: 3 }, name: { fontSize: 14, fontWeight: '700' } });
