import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Search } from 'lucide-react-native';
import Screen from '../../../components/Screen';
import Input from '../../../components/Input';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import { useTheme } from '../../../theme';

const results = [
  { id: '1', name: 'Developers Hub', detail: 'Community · 2.4k members', community: true },
  { id: '2', name: 'Mika Santos', detail: 'Member · @mikasantos', community: false },
  { id: '3', name: 'AI Explorers', detail: 'Community · 734 members', community: true },
  { id: '4', name: 'Daniel Cruz', detail: 'Member · @danielcruz', community: false },
];
export default function SearchScreen() {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => results.filter(x => (x.name + x.detail).toLowerCase().includes(query.toLowerCase())), [query]);
  return <Screen style={styles.screen}>
    <Input placeholder="Search people and communities" value={query} onChangeText={setQuery} />
    <Text style={[styles.label, { color: colors.textMuted }]}>DISCOVER</Text>
    <FlatList data={filtered} keyExtractor={x => x.id} ListEmptyComponent={<Text style={{ color: colors.textMuted, textAlign: 'center', marginTop: 32 }}>No results found. Try another search.</Text>} renderItem={({ item }) => <Card style={styles.row}><Avatar name={item.name} community={item.community} /><View style={styles.info}><Text style={[styles.name, { color: colors.text }]}>{item.name}</Text><Text style={{ color: colors.textMuted, fontSize: 12 }}>{item.detail}</Text></View><Search size={17} color={colors.textMuted} /></Card>} ItemSeparatorComponent={() => <View style={{ height: 9 }} />} />
  </Screen>;
}
const styles = StyleSheet.create({ screen: { gap: 16 }, label: { fontSize: 11, fontWeight: '700', letterSpacing: 1 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12 }, info: { flex: 1, gap: 4 }, name: { fontSize: 14, fontWeight: '700' } });