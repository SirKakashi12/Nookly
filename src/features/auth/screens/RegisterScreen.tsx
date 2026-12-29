import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../theme';
import Screen from '../../../components/Screen';
import Input from '../../../components/Input';
import Button from '../../../components/Button';

export default function RegisterScreen({ onRegister }: { onRegister: () => void }) {
  const { colors } = useTheme();
  return <Screen style={styles.container}>
    <View style={styles.header}><Text style={[styles.title, { color: colors.text }]}>Create your account</Text><Text style={[styles.subtitle, { color: colors.textMuted }]}>Join conversations and communities that matter to you.</Text></View>
    <View style={styles.form}><Input label="Full name" placeholder="Your name" /><Input label="Email" placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" /><Input label="Password" placeholder="At least 8 characters" secureTextEntry /><Button title="Create account" onPress={onRegister} /></View>
  </Screen>;
}
const styles = StyleSheet.create({ container: { justifyContent: 'center', gap: 28, paddingHorizontal: 26 }, header: { gap: 8 }, title: { fontSize: 26, fontWeight: '800' }, subtitle: { fontSize: 13, lineHeight: 20 }, form: { gap: 16 } });
