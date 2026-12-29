import { Pressable, StyleSheet, Text, View } from 'react-native';
import { usePreferencesStore, type ThemePreference } from '../../../stores/preferences';
import { useTheme } from '../../../theme';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';

const options: { label: string; value: ThemePreference }[] = [
  { label: 'System', value: 'system' }, { label: 'Light', value: 'light' }, { label: 'Dark', value: 'dark' },
];

export default function ProfileScreen() {
  const { colors, isDark } = useTheme();
  const preference = usePreferencesStore((state) => state.themePreference);
  const setPreference = usePreferencesStore((state) => state.setThemePreference);
  return <Screen scrollable style={styles.screen}>
    <View style={styles.profile}><Avatar name="JC Belocura" size={88} /><Text style={[styles.name, { color: colors.text }]}>JC Belocura</Text><Text style={[styles.handle, { color: colors.textMuted }]}>@jcbelocura</Text><Text style={[styles.bio, { color: colors.textMuted }]}>Learning, building, and connecting with the community.</Text></View>
    <View style={styles.stats}><View><Text style={[styles.statNumber, { color: colors.text }]}>24</Text><Text style={[styles.statLabel, { color: colors.textMuted }]}>Posts</Text></View><View><Text style={[styles.statNumber, { color: colors.text }]}>186</Text><Text style={[styles.statLabel, { color: colors.textMuted }]}>Followers</Text></View><View><Text style={[styles.statNumber, { color: colors.text }]}>92</Text><Text style={[styles.statLabel, { color: colors.textMuted }]}>Following</Text></View></View>
    <Card style={styles.settings}><Text style={[styles.sectionTitle, { color: colors.text }]}>Appearance</Text><Text style={[styles.description, { color: colors.textMuted }]}>Choose how Nookly looks on this device.</Text><View style={styles.options}>{options.map((option) => <Pressable key={option.value} onPress={() => setPreference(option.value)} style={[styles.option, { borderColor: preference === option.value ? colors.primary : colors.border, backgroundColor: preference === option.value ? colors.primary : colors.surface }]}><Text style={{ color: preference === option.value ? colors.onPrimary : colors.text, fontSize: 12, fontWeight: '600' }}>{option.label}</Text></Pressable>)}</View><Text style={[styles.note, { color: colors.textMuted }]}>Currently using {isDark ? 'dark' : 'light'} appearance.</Text></Card>
    <Card style={styles.settings}><Text style={[styles.sectionTitle, { color: colors.text }]}>Account</Text><Text style={[styles.description, { color: colors.textMuted }]}>Profile settings and preferences will be available here.</Text></Card>
  </Screen>;
}
const styles = StyleSheet.create({
  screen: { gap: 18 }, profile: { alignItems: 'center', gap: 7, paddingTop: 12 }, name: { fontSize: 22, fontWeight: '700' },
  handle: { fontSize: 13 }, bio: { fontSize: 13, textAlign: 'center', maxWidth: 270, lineHeight: 19 },
  stats: { flexDirection: 'row', justifyContent: 'space-evenly', paddingVertical: 8 }, statNumber: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  statLabel: { fontSize: 11, textAlign: 'center', marginTop: 2 }, settings: { gap: 12 }, sectionTitle: { fontSize: 16, fontWeight: '700' },
  description: { fontSize: 12, lineHeight: 18 }, options: { flexDirection: 'row', gap: 8 }, option: { flex: 1, minHeight: 40, borderWidth: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  note: { fontSize: 11 },
});
