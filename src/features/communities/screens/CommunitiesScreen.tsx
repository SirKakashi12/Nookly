import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Users } from 'lucide-react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import Input from '../../../components/Input';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';
import type { CommunityRow } from '../../../types/database';

export default function CommunitiesScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [query, setQuery] = useState('');
  const [communities, setCommunities] = useState<CommunityRow[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    const { data, error } = await supabase.from('communities').select('*').order('created_at', { ascending: false });
    if (error) { setCommunities([]); setLoading(false); return; }
    const rows = data ?? [];
    setCommunities(rows);
    if (rows.length) {
      const { data: members } = await supabase.from('community_members').select('community_id').in('community_id', rows.map((row) => row.id));
      const next: Record<string, number> = {};
      (members ?? []).forEach((member) => { next[member.community_id] = (next[member.community_id] ?? 0) + 1; });
      setCounts(next);
    }
    setLoading(false);
  }, []);
  useFocusEffect(useCallback(() => { setLoading(true); load(); }, [load]));
  const filtered = communities.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
  return <Screen style={styles.screen}>
    <Text style={[styles.heading, { color: colors.text }]}>Find your people</Text>
    <Text style={[styles.sub, { color: colors.textMuted }]}>Explore spaces built around what you love.</Text>
    <Input placeholder="Search communities" value={query} onChangeText={setQuery} />
    {loading ? <ActivityIndicator color={colors.primary} /> : null}
    <FlatList data={filtered} keyExtractor={(item) => item.id} contentContainerStyle={styles.list} ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      ListEmptyComponent={!loading ? <Text style={{ color: colors.textMuted, textAlign: 'center', marginTop: 24 }}>No communities found.</Text> : null}
      renderItem={({ item }) => <Pressable onPress={() => navigation.navigate('CommunityDetails', { communityId: item.id, communityName: item.name })}>
        <Card style={styles.card}><Avatar name={item.name} size={52} community /><View style={styles.info}>
          <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
          <Text style={[styles.topic, { color: colors.textMuted }]}>{item.description || 'A place to connect and share.'}</Text>
          <View style={styles.members}><Users size={13} color={colors.textMuted} /><Text style={[styles.topic, { color: colors.textMuted }]}>{counts[item.id] ?? 0} members</Text></View>
        </View><Text style={[styles.join, { color: colors.primary }]}>View</Text></Card>
      </Pressable>} />
  </Screen>;
}
const styles = StyleSheet.create({ screen: { gap: 10 }, heading: { fontSize: 24, fontWeight: '700' }, sub: { fontSize: 13, marginBottom: 4 }, list: { paddingTop: 6, paddingBottom: 24 }, card: { flexDirection: 'row', alignItems: 'center', gap: 12 }, info: { flex: 1, gap: 4 }, name: { fontSize: 15, fontWeight: '700' }, topic: { fontSize: 12 }, members: { flexDirection: 'row', alignItems: 'center', gap: 5 }, join: { fontSize: 13, fontWeight: '700' } });