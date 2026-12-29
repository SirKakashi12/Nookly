import { useColorScheme } from 'react-native';
import { usePreferencesStore } from '../stores/preferences';
import { darkColors, lightColors, type ThemeColors } from './colors';

export { lightColors, darkColors } from './colors';
export { spacing, radius } from './spacing';
export { typography } from './typography';

export function useTheme(): { colors: ThemeColors; isDark: boolean } {
  const systemScheme = useColorScheme();
  const preference = usePreferencesStore((state) => state.themePreference);
  const isDark = preference === 'system' ? systemScheme === 'dark' : preference === 'dark';

  return { colors: isDark ? darkColors : lightColors, isDark };
}
