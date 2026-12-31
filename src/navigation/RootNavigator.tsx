import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';
import SearchScreen from '../features/search/screens/SearchScreen';
import NotificationsScreen from '../features/notifications/screens/NotificationsScreen';
import CommunityDetailsScreen from '../features/communities/screens/CommunityDetailsScreen';
import ChannelsScreen from '../features/communities/screens/ChannelsScreen';
import NewMessageScreen from '../features/messaging/screens/NewMessageScreen';
import ChatScreen from '../features/messaging/screens/ChatScreen';
import { useTheme } from '../theme';
import { supabase } from '../services/supabase';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

async function handleAuthCallback(url: string) {
  try {
    const callbackUrl = new URL(url);
    const errorDescription = callbackUrl.searchParams.get('error_description');
    if (errorDescription) { Alert.alert('Email confirmation failed', errorDescription); return; }
    const code = callbackUrl.searchParams.get('code');
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) Alert.alert('Email confirmation failed', error.message);
    }
  } catch {
    Alert.alert('Email confirmation failed', 'The confirmation link could not be processed. Request a new email and try again.');
  }
}

export default function RootNavigator() {
  const [initializing, setInitializing] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const { colors } = useTheme();

  useEffect(() => {
    let mounted = true;
    Linking.getInitialURL().then((url) => { if (url) void handleAuthCallback(url); });
    const linkSubscription = Linking.addEventListener('url', ({ url }) => { void handleAuthCallback(url); });
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) { setIsSignedIn(Boolean(data.session)); setInitializing(false); }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsSignedIn(Boolean(session)); setInitializing(false);
    });
    return () => { mounted = false; linkSubscription.remove(); subscription.unsubscribe(); };
  }, []);

  if (initializing) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}><ActivityIndicator size="large" color={colors.primary} /></View>;
  if (!isSignedIn) return <AuthStack />;

  return <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.text, contentStyle: { backgroundColor: colors.background }, headerTitleStyle: { fontWeight: '700' } }}>
    <Stack.Screen name="Tabs" options={{ headerShown: false }} component={MainTabs} />
    <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Search' }} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
    <Stack.Screen name="CommunityDetails" component={CommunityDetailsScreen} options={({ route }) => ({ title: route.params.communityName })} />
    <Stack.Screen name="Channels" component={ChannelsScreen} options={({ route }) => ({ title: route.params.communityName })} />
    <Stack.Screen name="NewMessage" component={NewMessageScreen} options={{ title: 'New message' }} />
    <Stack.Screen name="Chat" component={ChatScreen} options={({ route }) => ({ title: route.params.title })} />
  </Stack.Navigator>;
}