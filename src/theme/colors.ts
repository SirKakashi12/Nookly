export const lightColors = {
  primary: '#0F766E',
  onPrimary: '#FFFFFF',
  secondary: '#134E4A',
  accent: '#C2410C',
  background: '#F5F7F6',
  surface: '#FFFFFF',
  text: '#14211F',
  textMuted: '#52625F',
  success: '#15803D',
  error: '#B91C1C',
  border: '#E2E9E7',
  overlay: 'rgba(20, 33, 31, 0.45)',
} as const;

export const darkColors = {
  primary: '#2DD4BF',
  onPrimary: '#06201C',
  secondary: '#5EEAD4',
  accent: '#FB923C',
  background: '#0E1514',
  surface: '#17211F',
  text: '#E7EFED',
  textMuted: '#9FB1AD',
  success: '#4ADE80',
  error: '#F87171',
  border: '#283634',
  overlay: 'rgba(0, 0, 0, 0.65)',
} as const;

export type ThemeColors = { [Key in keyof typeof lightColors]: string };
