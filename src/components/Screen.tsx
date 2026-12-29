import { ScrollView, StyleSheet, View, type ScrollViewProps, type ViewProps } from 'react-native';
import { useTheme } from '../theme';

type ScreenProps = ViewProps & { scrollable?: boolean; scrollViewProps?: ScrollViewProps };

export default function Screen({ children, scrollable = false, scrollViewProps, style, ...viewProps }: ScreenProps) {
  const { colors } = useTheme();
  const content = <View {...viewProps} style={[styles.container, { backgroundColor: colors.background }, style]}>{children}</View>;
  if (scrollable) {
    return <ScrollView {...scrollViewProps} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.scrollContent, scrollViewProps?.contentContainerStyle]}>{content}</ScrollView>;
  }
  return content;
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  scrollContent: { flexGrow: 1 },
});
