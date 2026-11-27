// Root layout: loads the brand fonts, provides the logged-in user to every screen,
// and runs the LOGIN GATE: logged-out users can only open the public screens below.
import { useEffect } from 'react';
import { Stack, useRouter, useSegments, useRootNavigationState } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { AuthProvider, useCurrentUser } from '../src/hooks/useCurrentUser';
import { COLORS } from '../src/theme/colors';
import {
  Fraunces_400Regular,
  Fraunces_400Regular_Italic,
  Fraunces_600SemiBold,
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
} from '../src/theme/typography';

SplashScreen.preventAutoHideAsync();

// Screens anyone can open without logging in. "admin" has its own guard and sign-in page (Task 5).
const PUBLIC_ROUTES = ['login', 'register', 'reset-password', 'admin'];

// Loads fonts, then renders the app inside the auth provider. The splash screen stays up meanwhile.
export default function RootLayout() {
  const [hasLoadedFonts, fontError] = useFonts({
    Fraunces_400Regular,
    Fraunces_400Regular_Italic,
    Fraunces_600SemiBold,
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
  });
  if (!hasLoadedFonts && !fontError) return null;

  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

// The screen stack plus the login gate. Hides the splash once we know whether someone is logged in.
function RootNavigator() {
  const { user, isLoading } = useCurrentUser();
  const segments = useSegments();
  const router = useRouter();
  const navigationState = useRootNavigationState();
  const isPublicRoute = PUBLIC_ROUTES.includes(segments[0]);

  useEffect(() => {
    if (!isLoading) SplashScreen.hideAsync();
  }, [isLoading]);

  // Login gate: once auth is known and the navigator is ready, send logged-out users on any
  // non-public screen to the login screen. This covers every screen, including ones added later.
  useEffect(() => {
    if (isLoading || !navigationState?.key) return;
    if (!user && !isPublicRoute) router.replace('/login');
  }, [user, isLoading, isPublicRoute, navigationState?.key, router]);

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.paper } }} />
    </>
  );
}
