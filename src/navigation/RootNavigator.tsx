import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';
import SearchScreen from '../features/search/screens/SearchScreen';
import NotificationsScreen from '../features/notifications/screens/NotificationsScreen';
import CommunityDetailsScreen from '../features/communities/screens/CommunityDetailsScreen';
import ChannelsScreen from '../features/communities/screens/ChannelsScreen';
import ChatScreen from '../features/messaging/screens/ChatScreen';
import { useTheme } from '../theme';
import { supabase } from '../services/supabase';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const [initializing, setInitializing] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const { colors } = useTheme();

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setIsSignedIn(Boolean(data.session));
        setInitializing(false);
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsSignedIn(Boolean(session));
      setInitializing(false);
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (initializing) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}><ActivityIndicator size="large" color={colors.primary} /></View>;
  if (!isSignedIn) return <AuthStack />;

  return <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.text, contentStyle: { backgroundColor: colors.background }, headerTitleStyle: { fontWeight: '700' } }}>
    <Stack.Screen name="Tabs" options={{ headerShown: false }} component={MainTabs} />
    <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Search' }} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
    <Stack.Screen name="CommunityDetails" component={CommunityDetailsScreen} options={({ route }) => ({ title: route.params.communityName })} />
    <Stack.Screen name="Channels" component={ChannelsScreen} options={({ route }) => ({ title: route.params.communityName })} />
    <Stack.Screen name="Chat" component={ChatScreen} options={({ route }) => ({ title: route.params.title })} />
  </Stack.Navigator>;
}