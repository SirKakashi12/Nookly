import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Users, Plus, X } from 'lucide-react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import Input from '../../../components/Input';
import Button from '../../../components/Button';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';
import { queryKeys } from '../../../query/queryKeys';
import type { CommunityRow } from '../../../types/database';

type CommunityData = {
  communities: CommunityRow[];
  counts: Record<string, number>;
  joinedIds: string[];
};

export default function CommunitiesScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const { data, isLoading: loading, refetch } = useQuery<CommunityData>({
    queryKey: queryKeys.communities.list(),
    queryFn: async () => {
      const { data, error } = await supabase.from('communities').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      const rows = data ?? [];
      if (!rows.length) return { communities: [], counts: {}, joinedIds: [] };

      const [{ data: members, error: membersError }, { data: { user }, error: userError }] = await Promise.all([
        supabase.from('community_members').select('community_id,user_id').in('community_id', rows.map((row) => row.id)),
        supabase.auth.getUser(),
      ]);
      if (membersError) throw membersError;
      if (userError) throw userError;

      const counts: Record<string, number> = {};
      (members ?? []).forEach((member) => {
        counts[member.community_id] = (counts[member.community_id] ?? 0) + 1;
      });
      const joinedIds = (members ?? []).filter((member) => member.user_id === user?.id).map((member) => member.community_id);
      return { communities: rows, counts, joinedIds };
    },
  });

  useFocusEffect(useCallback(() => {
    void refetch();
  }, [refetch]));

  const communities = data?.communities ?? [];
  const counts = data?.counts ?? {};
  const joinedIds = new Set(data?.joinedIds ?? []);

  const createCommunity = async () => {
    const cleanName = name.trim();
    const cleanDescription = description.trim();
    if (cleanName.length < 3 || cleanName.length > 40) {
      Alert.alert('Invalid name', 'Community names must be between 3 and 40 characters.');
      return;
    }
    if (cleanDescription.length > 300) {
      Alert.alert('Description too long', 'Keep the description within 300 characters.');
      return;
    }
    setSaving(true);
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      setSaving(false);
      Alert.alert('Sign in required', 'Please sign in again to create a community.');
      return;
    }
    const { data: created, error } = await supabase.from('communities').insert({
      owner_id: user.id,
      name: cleanName,
      description: cleanDescription || null,
      visibility: 'public',
    }).select('*').single();
    setSaving(false);
    if (error) {
      Alert.alert('Could not create community', error.code === '23505' ? 'A community with that name already exists.' : error.message);
      return;
    }
    setName('');
    setDescription('');
    setCreating(false);
    await queryClient.invalidateQueries({ queryKey: queryKeys.communities.list() });
    navigation.navigate('CommunityDetails', { communityId: created.id, communityName: created.name });
  };

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = communities.filter((item) => `${item.name} ${item.description ?? ''}`.toLowerCase().includes(normalizedQuery));
  return <Screen style={styles.screen}>
    <View style={styles.headingRow}>
      <View style={styles.headingInfo}>
        <Text style={[styles.heading, { color: colors.text }]}>Find your people</Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>Explore spaces built around what you love.</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Create community" onPress={() => setCreating((value) => !value)} style={[styles.addButton, { backgroundColor: colors.primary }]}>
        {creating ? <X color={colors.onPrimary} size={20} /> : <Plus color={colors.onPrimary} size={20} />}
      </Pressable>
    </View>
    {creating ? <Card style={styles.createCard}>
      <Text style={[styles.formTitle, { color: colors.text }]}>Create a community</Text>
      <Input label="Community name" placeholder="e.g. Tech Enthusiasts" value={name} onChangeText={setName} maxLength={40} />
      <Input label="Description (optional)" placeholder="What is this community about?" value={description} onChangeText={setDescription} maxLength={300} multiline style={styles.descriptionInput} />
      <Text style={[styles.hint, { color: colors.textMuted }]}>Your community will be public. A #general channel is created automatically.</Text>
      <Button title="Create community" onPress={createCommunity} loading={saving} disabled={saving || name.trim().length < 3} />
    </Card> : null}
    <Input placeholder="Search communities" value={query} onChangeText={setQuery} />
    {loading ? <ActivityIndicator color={colors.primary} /> : null}
    <FlatList data={filtered} keyExtractor={(item) => item.id} contentContainerStyle={styles.list} ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      ListEmptyComponent={!loading ? <View style={styles.empty}><Users color={colors.textMuted} size={34} /><Text style={[styles.emptyTitle, { color: colors.text }]}>No communities yet</Text><Text style={[styles.emptyText, { color: colors.textMuted }]}>Create the first community and invite others to join.</Text></View> : undefined}
      renderItem={({ item }) => <Pressable onPress={() => navigation.navigate('CommunityDetails', { communityId: item.id, communityName: item.name })}>
        <Card style={styles.card}><Avatar name={item.name} size={52} community /><View style={styles.info}>
          <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
          <Text style={[styles.topic, { color: colors.textMuted }]}>{item.description || 'A place to connect and share.'}</Text>
          <View style={styles.members}><Users size={13} color={colors.textMuted} /><Text style={[styles.topic, { color: colors.textMuted }]}>{counts[item.id] ?? 0} members</Text></View>
        </View><Text style={[styles.join, { color: joinedIds.has(item.id) ? colors.success : colors.primary }]}>{joinedIds.has(item.id) ? 'Joined' : 'Explore'}</Text></Card>
      </Pressable>} />
  </Screen>;
}
const styles = StyleSheet.create({
  screen: { gap: 10 },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  headingInfo: { flex: 1, gap: 4 },
  heading: { fontSize: 24, fontWeight: '700' },
  sub: { fontSize: 13 },
  addButton: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  createCard: { gap: 12 },
  formTitle: { fontSize: 17, fontWeight: '700' },
  descriptionInput: { minHeight: 76, textAlignVertical: 'top', paddingTop: 12 },
  hint: { fontSize: 11, lineHeight: 16 },
  list: { paddingTop: 6, paddingBottom: 24 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  info: { flex: 1, gap: 4 },
  name: { fontSize: 15, fontWeight: '700' },
  topic: { fontSize: 12 },
  members: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  join: { fontSize: 13, fontWeight: '700' },
  empty: { alignItems: 'center', gap: 8, marginTop: 38, paddingHorizontal: 24 },
  emptyTitle: { fontSize: 16, fontWeight: '700' },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 19 },
});
