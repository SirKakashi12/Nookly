import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../features/home/screens/HomeScreen';
import CommunitiesScreen from '../features/communities/screens/CommunitiesScreen';
import CreatePostScreen from '../features/posts/screens/CreatePostScreen';
import MessagesScreen from '../features/messaging/screens/MessagesScreen';
import ProfileScreen from '../features/profile/screens/ProfileScreen';
import type { MainTabParamList } from './types';
import { useTheme } from '../theme';

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator screenOptions={{
      headerStyle: { backgroundColor: colors.surface },
      headerTintColor: colors.text,
      headerTitleStyle: { fontWeight: '700' },
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textMuted,
      tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, paddingTop: 6, paddingBottom: 6, height: 64 },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
    }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Nookly', tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} /> }} />
      <Tab.Screen name="Communities" component={CommunitiesScreen} options={{ tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" size={size} color={color} /> }} />
      <Tab.Screen name="Create" component={CreatePostScreen} options={{ title: 'Create post', tabBarIcon: ({ color, size }) => <Ionicons name="add-circle-outline" size={size + 3} color={color} /> }} />
      <Tab.Screen name="Messages" component={MessagesScreen} options={{ tabBarIcon: ({ color, size }) => <Ionicons name="chatbubbles-outline" size={size} color={color} /> }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} /> }} />
    </Tab.Navigator>
  );
}
