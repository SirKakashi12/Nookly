import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Search, Users } from 'lucide-react-native';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import Input from '../../../components/Input';
import { useTheme } from '../../../theme';

const communities = [
  { id: '1', name: 'Developers Hub', topic: 'Code, build, and learn together.', members: '2.4k members' },
  { id: '2', name: 'Design Circle', topic: 'UI/UX inspiration and feedback.', members: '1.8k members' },
  { id: '3', name: 'Campus Life', topic: 'Meet people and share campus moments.', members: '956 members' },
  { id: '4', name: 'AI Explorers', topic: 'Machine learning, AI tools, and projects.', members: '734 members' },
];

export default function CommunitiesScreen() {
  const { colors } = useTheme();
  return <Screen style={styles.screen}>
    <Text style={[styles.heading, { color: colors.text }]}>Find your people</Text>
    <Text style={[styles.sub, { color: colors.textMuted }]}>Explore spaces built around what you love.</Text>
    <Input placeholder="Search communities" />
    <FlatList data={communities} keyExtractor={(item) => item.id} contentContainerStyle={styles.list} ItemSeparatorComponent={() => <View style={{ height: 10 }} />} renderItem={({ item }) => <Card style={styles.card}>
      <Avatar name={item.name} size={52} community />
      <View style={styles.info}><Text style={[styles.name, { color: colors.text }]}>{item.name}</Text><Text style={[styles.topic, { color: colors.textMuted }]}>{item.topic}</Text><View style={styles.members}><Users size={13} color={colors.textMuted} /><Text style={[styles.topic, { color: colors.textMuted }]}>{item.members}</Text></View></View>
      <Text style={[styles.join, { color: colors.primary }]}>Join</Text>
    </Card>} />
  </Screen>;
}

const styles = StyleSheet.create({
  screen: { gap: 10 }, heading: { fontSize: 24, fontWeight: '700' }, sub: { fontSize: 13, marginBottom: 4 },
  list: { paddingTop: 6, paddingBottom: 24 }, card: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  info: { flex: 1, gap: 4 }, name: { fontSize: 15, fontWeight: '700' }, topic: { fontSize: 12 },
  members: { flexDirection: 'row', alignItems: 'center', gap: 5 }, join: { fontSize: 13, fontWeight: '700' },
});
