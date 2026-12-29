import { StyleSheet, View, type ViewProps } from 'react-native';

export default function Card({ children, style, ...props }: ViewProps) {
  return (
    <View {...props} style={[styles.card, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E9E7',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
});
