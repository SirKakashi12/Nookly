import { FlatList, StyleSheet, Text, View } from 'react-native';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import Input from '../../../components/Input';
import { useTheme } from '../../../theme';

const conversations = [
  { id: '1', name: 'Mika Santos', message: 'That sounds like a great idea!', time: '2m', unread: true },
  { id: '2', name: 'Daniel Cruz', message: 'Sent you the project link.', time: '1h', unread: false },
  { id: '3', name: 'Design Circle', message: 'Aly: New resources are up.', time: '3h', unread: true },
  { id: '4', name: 'Rafael Lim', message: 'See you at the meetup!', time: '1d', unread: false },
];

export default function MessagesScreen() {
  const { colors } = useTheme();
  return <Screen style={styles.screen}>
    <Text style={[styles.heading, { color: colors.text }]}>Messages</Text>
    <Input placeholder="Search conversations" />
    <FlatList data={conversations} keyExtractor={(item) => item.id} contentContainerStyle={styles.list} ItemSeparatorComponent={() => <View style={{ height: 9 }} />} renderItem={({ item }) => <Card style={styles.row}>
      <Avatar name={item.name} size={48} community={item.name === 'Design Circle'} />
      <View style={styles.info}><Text style={[styles.name, { color: colors.text }]}>{item.name}</Text><Text numberOfLines={1} style={[styles.message, { color: colors.textMuted }]}>{item.message}</Text></View>
      <View style={styles.trailing}><Text style={[styles.time, { color: colors.textMuted }]}>{item.time}</Text>{item.unread ? <View style={[styles.dot, { backgroundColor: colors.primary }]} /> : null}</View>
    </Card>} />
  </Screen>;
}
const styles = StyleSheet.create({
  screen: { gap: 12 }, heading: { fontSize: 24, fontWeight: '700' }, list: { paddingTop: 4, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 }, info: { flex: 1, gap: 4 },
  name: { fontSize: 14, fontWeight: '700' }, message: { fontSize: 12 }, trailing: { alignItems: 'flex-end', gap: 8 },
  time: { fontSize: 10 }, dot: { width: 8, height: 8, borderRadius: 4 },
});
