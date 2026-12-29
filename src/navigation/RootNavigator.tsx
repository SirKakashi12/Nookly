import { useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';
import SearchScreen from '../features/search/screens/SearchScreen';
import NotificationsScreen from '../features/notifications/screens/NotificationsScreen';
import CommunityDetailsScreen from '../features/communities/screens/CommunityDetailsScreen';
import ChannelsScreen from '../features/communities/screens/ChannelsScreen';
import ChatScreen from '../features/messaging/screens/ChatScreen';
import { useTheme } from '../theme';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const { colors } = useTheme();
  if (!isSignedIn) return <AuthStack onLogin={() => setIsSignedIn(true)} />;
  return <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.text, contentStyle: { backgroundColor: colors.background }, headerTitleStyle: { fontWeight: '700' } }}>
    <Stack.Screen name="Tabs" options={{ headerShown: false }}>{() => <MainTabs onLogout={() => setIsSignedIn(false)} />}</Stack.Screen>
    <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Search' }} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
    <Stack.Screen name="CommunityDetails" component={CommunityDetailsScreen} options={({ route }) => ({ title: route.params.communityName })} />
    <Stack.Screen name="Channels" component={ChannelsScreen} options={({ route }) => ({ title: route.params.communityName })} />
    <Stack.Screen name="Chat" component={ChatScreen} options={({ route }) => ({ title: route.params.title })} />
  </Stack.Navigator>;
}