import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../theme';

type ButtonProps = { title: string; onPress: () => void; disabled?: boolean; loading?: boolean; variant?: 'primary' | 'secondary' | 'accent' | 'destructive' };

export default function Button({ title, onPress, disabled = false, loading = false, variant = 'primary' }: ButtonProps) {
  const { colors } = useTheme();
  const backgroundColor = variant === 'accent' ? colors.accent : variant === 'destructive' ? colors.error : variant === 'secondary' ? colors.surface : colors.primary;
  const foregroundColor = variant === 'secondary' ? colors.primary : colors.onPrimary;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: disabled || loading, busy: loading }} disabled={disabled || loading} onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor, borderColor: colors.primary, borderWidth: variant === 'secondary' ? 1 : 0 }, (disabled || loading) && styles.disabled, pressed && !disabled && !loading && styles.pressed]}>
      {loading ? <ActivityIndicator color={foregroundColor} /> : <Text style={[styles.label, { color: foregroundColor }]}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, borderRadius: 12 },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.8 },
  label: { fontSize: 15, fontWeight: '600' },
});
