// Shares the logged-in user and their live profile with every screen.
// Wrap the app in <AuthProvider>, then call useCurrentUser() in any screen.
import { createContext, useContext, useEffect, useState } from 'react';
import { listenToAuthChanges, logoutUser } from '../services/authService';
import { listenToUserProfile, isAccountDeletedByAdmin } from '../services/profileService';

const AuthContext = createContext({
  user: null,
  profile: null,
  isLoading: true,
  isAdmin: false,
  logoutReason: null,
  clearLogoutReason: () => {},
});

// Listens to Firebase login changes and, while logged in, to the user's profile document.
// Provides { user, profile, isLoading, isAdmin, logoutReason, clearLogoutReason } to its children.
// A blocked user, or one whose account an admin deleted, is logged out straight away (also
// mid-session), and logoutReason ('blocked' or 'deleted') lets the login screen explain why.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [logoutReason, setLogoutReason] = useState(null);

  useEffect(() => {
    return listenToAuthChanges((firebaseUser) => {
      setUser(firebaseUser);
      setIsAuthLoading(false);
    });
  }, []);

  // Follow users/{uid} live while someone is logged in, so profile changes (and admin blocking or
  // deleting) reach every screen straight away. Stops when the user logs out.
  useEffect(() => {
    if (!user) {
      setProfile(null);
      setIsProfileLoading(false);
      return undefined;
    }
    setIsProfileLoading(true);
    return listenToUserProfile(
      user.uid,
      (newProfile) => {
        setProfile(newProfile);
        setIsProfileLoading(false);
      },
      () => {
        setProfile(null);
        setIsProfileLoading(false);
      }
    );
  }, [user]);

  // An admin blocked this account: log out and remember why, for the login screen.
  const isBlocked = profile?.blocked === true;
  useEffect(() => {
    if (!isBlocked) return;
    setLogoutReason('blocked');
    logoutUser().catch(() => {});
  }, [isBlocked]);

  // Logged in but no profile: if an admin deleted this account, log out and say so. The login is
  // kept on purpose, so the same email can't simply sign up again. (A brand-new account also has no
  // profile for a moment while signing up, so only the marker decides.)
  const hasNoProfile = Boolean(user) && !isProfileLoading && !profile;
  useEffect(() => {
    if (!hasNoProfile) return undefined;
    let isActive = true;
    isAccountDeletedByAdmin(user.uid)
      .then((isDeleted) => {
        if (!isActive || !isDeleted) return;
        setLogoutReason('deleted');
        logoutUser().catch(() => {});
      })
      .catch(() => {});
    return () => {
      isActive = false;
    };
  }, [hasNoProfile, user]);

  const value = {
    user,
    profile,
    isLoading: isAuthLoading || isProfileLoading || isBlocked,
    isAdmin: profile?.role === 'admin' && !isBlocked,
    logoutReason,
    clearLogoutReason: () => setLogoutReason(null),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Returns { user, profile, isLoading, isAdmin, logoutReason, clearLogoutReason }. user and profile are null when logged out.
export function useCurrentUser() {
  return useContext(AuthContext);
}
