// Bottom tab bar with the 5 main tabs: Home, Friends, New post, Profile, Settings.
// The login gate in app/_layout.js keeps logged-out users out; the Redirect here is a second check
// so the tabs never flash on screen before that gate runs.
import { Redirect, Tabs } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import Loader from '../../src/components/Loader';
import { useCurrentUser } from '../../src/hooks/useCurrentUser';
import { COLORS } from '../../src/theme/colors';
import { FONTS, FONT_SIZES } from '../../src/theme/typography';

const TABS = [
  { name: 'index', title: 'Home', icon: 'home' },
  { name: 'friends', title: 'Friends', icon: 'users' },
  { name: 'create-post', title: 'New post', icon: 'plus-square' },
  { name: 'profile', title: 'Profile', icon: 'user' },
  { name: 'settings', title: 'Settings', icon: 'settings' },
];

// Renders the tab navigator styled with the theme (accent for the active tab).
// It only waits while we don't know yet whether someone is logged in. Once a user is known, the tab
// bar stays mounted (screens show their own loading state for the profile), so it isn't torn down
// and rebuilt while the profile loads.
export default function TabsLayout() {
  const { user, isLoading } = useCurrentUser();
  if (!user && isLoading) return <Loader />;
  if (!user) return <Redirect href="/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.inkSoft,
        tabBarStyle: { backgroundColor: COLORS.paperRaised, borderTopColor: COLORS.line, borderTopWidth: 1 },
        tabBarLabelStyle: { fontFamily: FONTS.textMedium, fontSize: FONT_SIZES.xs },
        sceneStyle: { backgroundColor: COLORS.paper },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }) => <Feather name={tab.icon} color={color} size={size - 2} />,
          }}
        />
      ))}
    </Tabs>
  );
}
