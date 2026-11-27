// Admin guard for every /admin page.
// - Phones: the admin panel doesn't exist; everyone is sent to Home.
// - Web: /admin/login is open; every other admin page needs an account with role "admin".
import { Redirect, Slot, useSegments } from 'expo-router';
import AdminLayout from '../../src/components/AdminLayout';
import Loader from '../../src/components/Loader';
import { useCurrentUser } from '../../src/hooks/useCurrentUser';
import { logoutUser } from '../../src/services/authService';
import { IS_WEB } from '../../src/utils/platform';

// Decides what to show: the sign-in page, a redirect, or the admin frame with the page inside.
export default function AdminGuardLayout() {
  const { profile, isLoading, isAdmin } = useCurrentUser();
  const segments = useSegments();
  const isLoginPage = segments[1] === 'login';

  if (!IS_WEB) return <Redirect href="/" />;
  if (isLoginPage) return <Slot />;
  if (isLoading) return <Loader message="Checking your account" />;
  if (!isAdmin) return <Redirect href="/admin/login" />;

  return (
    <AdminLayout username={profile?.username} onLogout={logoutUser}>
      <Slot />
    </AdminLayout>
  );
}
