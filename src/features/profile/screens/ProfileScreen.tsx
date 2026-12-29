import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { usePreferencesStore, type ThemePreference } from '../../../stores/preferences';
import { useTheme } from '../../../theme';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import Button from '../../../components/Button';
import { supabase } from '../../../services/supabase';
import type { ProfileRow } from '../../../types/database';

const options: { label: string; value: ThemePreference }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

export default function ProfileScreen() {
  const { colors, isDark } = useTheme();
  const preference = usePreferencesStore((state) => state.themePreference);
  const setPreference = usePreferencesStore((state) => state.setThemePreference);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        if (active) setLoading(false);
        return;
      }
      const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (active) {
        if (error) Alert.alert('Profile unavailable', error.message);
        else setProfile(data);
        setLoading(false);
      }
    };
    loadProfile();
    return () => { active = false; };
  }, []);

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) Alert.alert('Unable to log out', error.message);
  };

  const displayName = profile?.display_name ?? 'Your profile';
  const username = profile?.username ?? '';
  return (
    <Screen scrollable style={styles.screen}>
      <View style={styles.profile}>
        <Avatar name={displayName} size={88} />
        <Text style={[styles.name, { color: colors.text }]}>{loading ? 'Loading profile...' : displayName}</Text>
        {username ? <Text style={[styles.handle, { color: colors.textMuted }]}>@{username}</Text> : null}
        {profile?.bio ? <Text style={[styles.bio, { color: colors.textMuted }]}>{profile.bio}</Text> : null}
      </View>

      <Card style={styles.settings}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Appearance</Text>
        <Text style={[styles.description, { color: colors.textMuted }]}>Choose how Nookly looks on this device.</Text>
        <View style={styles.options}>
          {options.map((option) => (
            <Pressable key={option.value} onPress={() => setPreference(option.value)}
              style={[styles.option, { borderColor: preference === option.value ? colors.primary : colors.border, backgroundColor: preference === option.value ? colors.primary : colors.surface }]}>
              <Text style={{ color: preference === option.value ? colors.onPrimary : colors.text, fontSize: 12, fontWeight: '600' }}>{option.label}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={[styles.note, { color: colors.textMuted }]}>Currently using {isDark ? 'dark' : 'light'} appearance.</Text>
      </Card>

      <Card style={styles.settings}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Account</Text>
        <Text style={[styles.description, { color: colors.textMuted }]}>Signed in as your Nookly account.</Text>
        <Button title="Log out" variant="destructive" onPress={logout} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { gap: 18 },
  profile: { alignItems: 'center', gap: 7, paddingTop: 12 },
  name: { fontSize: 22, fontWeight: '700' },
  handle: { fontSize: 13 },
  bio: { fontSize: 13, textAlign: 'center', maxWidth: 270, lineHeight: 19 },
  settings: { gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  description: { fontSize: 12, lineHeight: 18 },
  options: { flexDirection: 'row', gap: 8 },
  option: { flex: 1, minHeight: 40, borderWidth: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  note: { fontSize: 11 },
});
