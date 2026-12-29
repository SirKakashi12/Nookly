import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../theme';
import Screen from '../../../components/Screen';
import Input from '../../../components/Input';
import Button from '../../../components/Button';

type Props = { onLogin: () => void; onRegister?: () => void };

export default function LoginScreen({ onLogin, onRegister }: Props) {
  const { colors } = useTheme();
  return <Screen style={styles.container}>
    <View style={styles.brand}><View style={[styles.logo, { backgroundColor: colors.primary }]}><Text style={[styles.logoText, { color: colors.onPrimary }]}>n</Text></View><Text style={[styles.title, { color: colors.text }]}>Welcome to Nookly</Text><Text style={[styles.subtitle, { color: colors.textMuted }]}>Your people. Your interests. Your space.</Text></View>
    <View style={styles.form}><Input label="Email" placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" /><Input label="Password" placeholder="Enter your password" secureTextEntry /><Button title="Continue to Nookly" onPress={onLogin} /><View style={styles.footer}><Text style={{ color: colors.textMuted, fontSize: 13 }}>New to Nookly? </Text><Text onPress={onRegister} style={{ color: colors.primary, fontSize: 13, fontWeight: '700' }}>Create an account</Text></View></View>
  </Screen>;
}
const styles = StyleSheet.create({
  container: { justifyContent: 'center', gap: 40, paddingHorizontal: 26 }, brand: { alignItems: 'center', gap: 8 },
  logo: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  logoText: { fontSize: 42, fontWeight: '800' }, title: { fontSize: 27, fontWeight: '800' }, subtitle: { fontSize: 13 },
  form: { gap: 16 }, footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 4 },
});
