import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { Search } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Screen from '../../../components/Screen';
import Input from '../../../components/Input';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';
import type { RootStackParamList } from '../../../navigation/types';

type Result = { id: string; name: string; detail: string; community: boolean; communityId?: string };
export default function SearchScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const search = async (value: string) => {
    setQuery(value);
    if (value.trim().length < 2) { setResults([]); return; }
    setLoading(true);
    const term = value.trim();
    const [profiles, communities] = await Promise.all([
      supabase.from('profiles').select('id,username,display_name').ilike('display_name', `%${term}%`).limit(15),
      supabase.from('communities').select('id,name,description').ilike('name', `%${term}%`).eq('visibility', 'public').limit(15),
    ]);
    setResults([
      ...(profiles.data ?? []).map((item) => ({ id: item.id, name: item.display_name, detail: `Member · @${item.username}`, community: false })),
      ...(communities.data ?? []).map((item) => ({ id: item.id, name: item.name, detail: item.description ?? 'Community', community: true, communityId: item.id })),
    ]);
    setLoading(false);
  };
  return <Screen style={styles.screen}>
    <Input placeholder="Search people and communities" value={query} onChangeText={search} />
    <Text style={[styles.label, { color: colors.textMuted }]}>SEARCH RESULTS</Text>
    {loading ? <ActivityIndicator color={colors.primary} /> : null}
    <FlatList data={results} keyExtractor={(item) => `${item.community ? 'c' : 'p'}-${item.id}`}
      ListEmptyComponent={!loading ? <Text style={{ color: colors.textMuted, textAlign: 'center', marginTop: 32 }}>{query.length < 2 ? 'Enter at least 2 characters to search.' : 'No results found.'}</Text> : null}
      renderItem={({ item }) => <Card style={styles.row}><Avatar name={item.name} community={item.community} /><View style={styles.info}><Text style={[styles.name, { color: colors.text }]}>{item.name}</Text><Text style={{ color: colors.textMuted, fontSize: 12 }}>{item.detail}</Text></View><Search size={17} color={colors.textMuted} /></Card>}
      ItemSeparatorComponent={() => <View style={{ height: 9 }} />} />
  </Screen>;
}
const styles = StyleSheet.create({ screen: { gap: 16 }, label: { fontSize: 11, fontWeight: '700', letterSpacing: 1 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12 }, info: { flex: 1, gap: 4 }, name: { fontSize: 14, fontWeight: '700' } });