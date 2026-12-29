import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

export default function MessageBubble({ message, time, mine = false }: { message: string; time: string; mine?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, mine ? styles.mine : styles.theirs]}>
      <View style={[styles.bubble, { backgroundColor: mine ? colors.primary : colors.surface, borderColor: colors.border }]}>
        <Text style={{ color: mine ? colors.onPrimary : colors.text, fontSize: 14, lineHeight: 20 }}>{message}</Text>
        <Text style={[styles.time, { color: mine ? colors.onPrimary : colors.textMuted }]}>{time}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { width: '100%', marginVertical: 4 },
  mine: { alignItems: 'flex-end' },
  theirs: { alignItems: 'flex-start' },
  bubble: { maxWidth: '75%', paddingHorizontal: 13, paddingVertical: 9, borderRadius: 16, borderWidth: 1, gap: 4 },
  time: { fontSize: 10, alignSelf: 'flex-end' },
});
