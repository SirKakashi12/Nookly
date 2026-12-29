import { View, Text, Button, StyleSheet } from 'react-native';

type Props = {
  onLogin: () => void;
};

export default function LoginScreen({ onLogin }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to Nookly</Text>
      <Text>Login Screen</Text>

      <Button title="Continue to Nookly" onPress={onLogin} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
  },
});