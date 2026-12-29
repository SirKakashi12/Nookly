import { StyleSheet, View, type ViewProps } from 'react-native';
import { useTheme } from '../theme';

export default function Card({ children, style, ...props }: ViewProps) {
  const { colors } = useTheme();
  return <View {...props} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: { padding: 14, borderWidth: 1, borderRadius: 16 },
});
