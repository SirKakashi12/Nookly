import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import Button from './Button';

type Props = { title: string; message: string; actionLabel?: string; onAction?: () => void; kind?: 'empty' | 'error' | 'loading' };

export default function StateView({ title, message, actionLabel, onAction, kind = 'empty' }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <View style={[styles.mark, { backgroundColor: colors.border }]}>
        <Text style={{ color: colors.primary, fontSize: 22, fontWeight: '700' }}>{kind === 'error' ? '!' : kind === 'loading' ? '…' : '○'}</Text>
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text>
      {actionLabel && onAction ? <Button title={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  mark: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 17, fontWeight: '700' },
  message: { fontSize: 13, textAlign: 'center', lineHeight: 19 },
});
