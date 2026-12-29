import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { usePreferencesStore, type ThemePreference } from '../../../stores/preferences';
import { useTheme } from '../../../theme';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import Button from '../../../components/Button';
import { supabase } from '../../../services/supabase';

const options: { label: string; value: ThemePreference }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

type ConnectionStatus = 'idle' | 'checking' | 'connected' | 'error';

export default function ProfileScreen({ onLogout }: { onLogout: () => void }) {
  const { colors, isDark } = useTheme();
  const preference = usePreferencesStore((state) => state.themePreference);
  const setPreference = usePreferencesStore((state) => state.setThemePreference);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('idle');
  const [connectionMessage, setConnectionMessage] = useState('Not checked yet.');

  const checkConnection = async () => {
    setConnectionStatus('checking');
    setConnectionMessage('Checking Supabase connection...');

    const { error } = await supabase.rpc('username_available', {
      wanted: 'nookly_connection_probe',
    });

    if (error) {
      setConnectionStatus('error');
      setConnectionMessage(error.message);
      return;
    }

    setConnectionStatus('connected');
    setConnectionMessage('Connected to Supabase. Public database RPC responded successfully.');
  };

  const confirmLogout = () =>
    Alert.alert('Log out', 'Are you sure you want to return to the login screen?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: onLogout },
    ]);

  return (
    <Screen scrollable style={styles.screen}>
      <View style={styles.profile}>
        <Avatar name="JC Belocura" size={88} />
        <Text style={[styles.name, { color: colors.text }]}>JC Belocura</Text>
        <Text style={[styles.handle, { color: colors.textMuted }]}>@jcbelocura</Text>
        <Text style={[styles.bio, { color: colors.textMuted }]}>
          Learning, building, and connecting with the community.
        </Text>
      </View>

      <View style={styles.stats}>
        <View>
          <Text style={[styles.statNumber, { color: colors.text }]}>24</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Posts</Text>
        </View>
        <View>
          <Text style={[styles.statNumber, { color: colors.text }]}>186</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Followers</Text>
        </View>
        <View>
          <Text style={[styles.statNumber, { color: colors.text }]}>92</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Following</Text>
        </View>
      </View>

      <Card style={styles.settings}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Appearance</Text>
        <Text style={[styles.description, { color: colors.textMuted }]}>
          Choose how Nookly looks on this device.
        </Text>
        <View style={styles.options}>
          {options.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => setPreference(option.value)}
              style={[
                styles.option,
                {
                  borderColor: preference === option.value ? colors.primary : colors.border,
                  backgroundColor: preference === option.value ? colors.primary : colors.surface,
                },
              ]}
            >
              <Text
                style={{
                  color: preference === option.value ? colors.onPrimary : colors.text,
                  fontSize: 12,
                  fontWeight: '600',
                }}
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={[styles.note, { color: colors.textMuted }]}>
          Currently using {isDark ? 'dark' : 'light'} appearance.
        </Text>
      </Card>

      <Card style={styles.settings}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Supabase connection</Text>
        <Text style={[styles.description, { color: colors.textMuted }]}>
          Test whether this app can reach the Nookly Supabase project.
        </Text>
        <View style={styles.connectionRow}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor:
                  connectionStatus === 'connected'
                    ? colors.success
                    : connectionStatus === 'error'
                      ? colors.error
                      : colors.textMuted,
              },
            ]}
          />
          <Text style={[styles.connectionStatus, { color: colors.text }]}>
            {connectionStatus === 'connected'
              ? 'Connected'
              : connectionStatus === 'checking'
                ? 'Checking'
                : connectionStatus === 'error'
                  ? 'Connection failed'
                  : 'Not checked'}
          </Text>
        </View>
        <Text style={[styles.description, { color: colors.textMuted }]}>
          {connectionMessage}
        </Text>
        <Button
          title="Test connection"
          onPress={checkConnection}
          loading={connectionStatus === 'checking'}
          variant="secondary"
        />
      </Card>

      <Card style={styles.settings}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Account</Text>
        <Text style={[styles.description, { color: colors.textMuted }]}>
          This is a local prototype. Account security and sign-in will be connected in Stage 4.
        </Text>
        <Button title="Log out" variant="destructive" onPress={confirmLogout} />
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
  stats: { flexDirection: 'row', justifyContent: 'space-evenly', paddingVertical: 8 },
  statNumber: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  statLabel: { fontSize: 11, textAlign: 'center', marginTop: 2 },
  settings: { gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  description: { fontSize: 12, lineHeight: 18 },
  options: { flexDirection: 'row', gap: 8 },
  option: {
    flex: 1,
    minHeight: 40,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: { fontSize: 11 },
  connectionRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusDot: { width: 9, height: 9, borderRadius: 5 },
  connectionStatus: { fontSize: 13, fontWeight: '600' },
});
