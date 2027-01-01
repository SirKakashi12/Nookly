import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../theme';
import Screen from '../../../components/Screen';
import Input from '../../../components/Input';
import Button from '../../../components/Button';
import { supabase } from '../../../services/supabase';

const AUTH_REDIRECT_URL = 'nookly://auth/callback';

export default function RegisterScreen() {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const register = async () => {
    const cleanName = name.trim();
    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanName || !cleanUsername || !cleanEmail || !password) {
      Alert.alert('Missing information', 'Complete all fields to create your account.');
      return;
    }
    if (cleanName.length > 50 || !/^[a-z0-9_]{3,24}$/.test(cleanUsername)) {
      Alert.alert('Check your details', 'Name must be 1–50 characters. Username must be 3–24 characters using lowercase letters, numbers, or underscores.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      Alert.alert('Invalid email', 'Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Weak password', 'Use at least 8 characters for your password.');
      return;
    }

    setLoading(true);
    try {
      const { data: available, error: usernameError } = await supabase.rpc('username_available', { wanted: cleanUsername });
      if (usernameError) {
        Alert.alert('Unable to check username', usernameError.message);
        return;
      }
      if (!available) {
        Alert.alert('Username unavailable', 'That username is already taken. Try another one.');
        return;
      }
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: { emailRedirectTo: AUTH_REDIRECT_URL, data: { username: cleanUsername, display_name: cleanName } },
      });
      if (error) {
        Alert.alert('Unable to create account', error.message);
        return;
      }
      if (!data.session) Alert.alert('Check your email', 'We sent you a confirmation link. Open the newest email on this device to verify your address and return to Nookly.');
    } catch {
      Alert.alert('Connection problem', 'Unable to create your account right now. Check your internet connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return <Screen style={styles.container}>
    <View style={styles.header}><Text style={[styles.title, { color: colors.text }]}>Create your account</Text><Text style={[styles.subtitle, { color: colors.textMuted }]}>Join conversations and communities that matter to you.</Text></View>
    <View style={styles.form}>
      <Input label="Full name" placeholder="Your name" autoCapitalize="words" value={name} onChangeText={setName} />
      <Input label="Username" placeholder="your_username" autoCapitalize="none" autoCorrect={false} value={username} onChangeText={setUsername} />
      <Text style={[styles.hint, { color: colors.textMuted }]}>3–24 characters: lowercase letters, numbers, and underscores.</Text>
      <Input label="Email" placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} value={email} onChangeText={setEmail} />
      <Input label="Password" placeholder="At least 8 characters" secureTextEntry value={password} onChangeText={setPassword} />
      <Button title="Create account" onPress={register} loading={loading} />
    </View>
  </Screen>;
}
const styles = StyleSheet.create({ container: { justifyContent: 'center', gap: 28, paddingHorizontal: 26 }, header: { gap: 8 }, title: { fontSize: 26, fontWeight: '800' }, subtitle: { fontSize: 13, lineHeight: 20 }, form: { gap: 12 }, hint: { fontSize: 11, marginTop: -6 } });
