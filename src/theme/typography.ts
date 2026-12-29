import type { TextStyle } from 'react-native';

export const typography = {
  display: { fontSize: 30, lineHeight: 36, fontWeight: '700' } as TextStyle,
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' } as TextStyle,
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '600' } as TextStyle,
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' } as TextStyle,
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' } as TextStyle,
} as const;
