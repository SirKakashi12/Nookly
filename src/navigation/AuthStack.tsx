import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../features/auth/screens/LoginScreen';
import RegisterScreen from '../features/auth/screens/RegisterScreen';
import type { AuthStackParamList } from './types';
import { useTheme } from '../theme';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthStack() {
  const { colors } = useTheme();
  return <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.text, contentStyle: { backgroundColor: colors.background } }}>
    <Stack.Screen name="Login" options={{ headerShown: false }}>{({ navigation }) => <LoginScreen onRegister={() => navigation.navigate('Register')} />}</Stack.Screen>
    <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Create account' }} />
  </Stack.Navigator>;
}