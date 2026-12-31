import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../theme';
import Screen from '../../../components/Screen';
import Input from '../../../components/Input';
import Button from '../../../components/Button';
import { supabase } from '../../../services/supabase';

type Props = { onRegister?: () => void };

export default function LoginScreen({ onRegister }: Props) {
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const login = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing information', 'Enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      if (error) Alert.alert('Unable to sign in', error.message);
    } catch {
      Alert.alert('Connection problem', 'Unable to sign in right now. Check your internet connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      Alert.alert('Enter your email', 'Enter your account email first, then tap Forgot password.');
      return;
    }
    setResetLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail);
      if (error) Alert.alert('Unable to send reset link', error.message);
      else Alert.alert('Check your email', 'If an account exists for this address, a password reset link has been sent.');
    } catch {
      Alert.alert('Connection problem', 'Unable to send the reset link right now.');
    } finally {
      setResetLoading(false);
    }
  };

  return <Screen style={styles.container}>
    <View style={styles.brand}><View style={[styles.logo, { backgroundColor: colors.primary }]}><Text style={[styles.logoText, { color: colors.onPrimary }]}>n</Text></View><Text style={[styles.title, { color: colors.text }]}>Welcome to Nookly</Text><Text style={[styles.subtitle, { color: colors.textMuted }]}>Your people. Your interests. Your space.</Text></View>
    <View style={styles.form}>
      <Input label="Email" placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} value={email} onChangeText={setEmail} />
      <Input label="Password" placeholder="Enter your password" secureTextEntry value={password} onChangeText={setPassword} />
      <Text onPress={resetPassword} style={[styles.forgot, { color: colors.primary }]}>{resetLoading ? 'Sending reset link...' : 'Forgot password?'}</Text>
      <Button title="Continue to Nookly" onPress={login} loading={loading} />
      <View style={styles.footer}><Text style={{ color: colors.textMuted, fontSize: 13 }}>New to Nookly? </Text><Text onPress={onRegister} style={{ color: colors.primary, fontSize: 13, fontWeight: '700' }}>Create an account</Text></View>
    </View>
  </Screen>;
}
const styles = StyleSheet.create({
  container: { justifyContent: 'center', gap: 40, paddingHorizontal: 26 }, brand: { alignItems: 'center', gap: 8 },
  logo: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  logoText: { fontSize: 42, fontWeight: '800' }, title: { fontSize: 27, fontWeight: '800' }, subtitle: { fontSize: 13 },
  form: { gap: 16 }, footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 4 },
  forgot: { alignSelf: 'flex-end', fontSize: 12, fontWeight: '600' },
});
