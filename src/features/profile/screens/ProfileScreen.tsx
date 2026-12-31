import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { usePreferencesStore, type ThemePreference } from '../../../stores/preferences';
import { useTheme } from '../../../theme';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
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
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }
    const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (error) Alert.alert('Profile unavailable', error.message);
    else {
      setProfile(data);
      setDisplayName(data.display_name);
      setUsername(data.username);
      setBio(data.bio ?? '');
    }
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadProfile();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const beginEditing = () => {
    if (!profile) return;
    setDisplayName(profile.display_name);
    setUsername(profile.username);
    setBio(profile.bio ?? '');
    setEditing(true);
  };

  const saveProfile = async () => {
    const cleanName = displayName.trim();
    const cleanUsername = username.trim().toLowerCase();
    const cleanBio = bio.trim();
    if (!cleanName || cleanName.length > 50) {
      Alert.alert('Invalid name', 'Your display name must be between 1 and 50 characters.');
      return;
    }
    if (!/^[a-z0-9_]{3,24}$/.test(cleanUsername)) {
      Alert.alert('Invalid username', 'Use 3–24 lowercase letters, numbers, or underscores.');
      return;
    }
    if (cleanBio.length > 160) {
      Alert.alert('Bio too long', 'Your bio must be 160 characters or fewer.');
      return;
    }

    setSaving(true);
    try {
      if (cleanUsername !== profile?.username) {
        const { data: available, error: usernameError } = await supabase.rpc('username_available', { wanted: cleanUsername });
        if (usernameError) {
          Alert.alert('Unable to check username', usernameError.message);
          return;
        }
        if (!available) {
          Alert.alert('Username unavailable', 'That username is already taken.');
          return;
        }
      }
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Session expired', 'Log in again to update your profile.');
        return;
      }
      const { data, error } = await supabase.from('profiles')
        .update({ display_name: cleanName, username: cleanUsername, bio: cleanBio || null, updated_at: new Date().toISOString() })
        .eq('id', user.id).select('*').single();
      if (error) {
        Alert.alert('Unable to save profile', error.message);
        return;
      }
      setProfile(data);
      setEditing(false);
      Alert.alert('Profile updated', 'Your profile changes have been saved.');
    } catch {
      Alert.alert('Connection problem', 'Unable to save your profile right now.');
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) Alert.alert('Unable to log out', error.message);
  };

  return (
    <Screen scrollable style={styles.screen}>
      <View style={styles.profile}>
        <Avatar name={profile?.display_name ?? 'Your profile'} size={88} />
        <Text style={[styles.name, { color: colors.text }]}>{loading ? 'Loading profile...' : profile?.display_name ?? 'Your profile'}</Text>
        {profile?.username ? <Text style={[styles.handle, { color: colors.textMuted }]}>@{profile.username}</Text> : null}
        {profile?.bio ? <Text style={[styles.bio, { color: colors.textMuted }]}>{profile.bio}</Text> : null}
        <Button title="Edit profile" variant="secondary" onPress={beginEditing} disabled={!profile || loading} />
      </View>

      {editing ? <Card style={styles.settings}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Edit profile</Text>
        <Input label="Display name" value={displayName} onChangeText={setDisplayName} maxLength={50} />
        <Input label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} maxLength={24} />
        <Input label="Bio" value={bio} onChangeText={setBio} multiline numberOfLines={4} maxLength={160} textAlignVertical="top" style={styles.bioInput} />
        <Text style={[styles.note, { color: colors.textMuted }]}>{bio.length}/160 characters</Text>
        <Button title="Save changes" onPress={saveProfile} loading={saving} />
        <Button title="Cancel" variant="secondary" onPress={() => setEditing(false)} disabled={saving} />
      </Card> : null}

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
        <Text style={[styles.description, { color: colors.textMuted }]}>Manage your Nookly account.</Text>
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
  bioInput: { minHeight: 96, paddingTop: 12 },
});
