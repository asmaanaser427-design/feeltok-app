// Admin sign-in page (/admin/login, web only). After signing in, the account's role is checked:
// anyone who isn't an admin is signed out again with a clear message.
import { useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import Screen from '../../src/components/Screen';
import AppTextInput from '../../src/components/AppTextInput';
import AppButton from '../../src/components/AppButton';
import ErrorMessage from '../../src/components/ErrorMessage';
import { useCurrentUser } from '../../src/hooks/useCurrentUser';
import { loginUser, logoutUser } from '../../src/services/authService';
import { getUserProfile } from '../../src/services/profileService';
import { getErrorMessage } from '../../src/utils/errorMessages';
import { validateEmail } from '../../src/utils/validators';
import { COLORS } from '../../src/theme/colors';
import { TEXT_STYLES } from '../../src/theme/typography';
import { SPACING } from '../../src/theme/spacing';

const NOT_ADMIN_MESSAGE = 'This account isn’t an admin.';

// The admin sign-in form. Admins who are already signed in go straight to the dashboard.
export default function AdminLoginScreen() {
  const { user, profile, isAdmin } = useCurrentUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorText, setErrorText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Signs in, then reads the role straight from Firestore. Non-admins are signed out immediately.
  async function handleSignIn() {
    setErrorText('');
    const errors = {};
    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;
    if (!password) errors.password = 'Enter your password.';
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      const signedInUser = await loginUser(email, password);
      const signedInProfile = await getUserProfile(signedInUser.uid);
      if (signedInProfile?.role !== 'admin') {
        await logoutUser();
        setErrorText(NOT_ADMIN_MESSAGE);
      }
    } catch (error) {
      setErrorText(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isAdmin) return <Redirect href="/admin" />;

  const isSignedInAsUser = user && profile && !isSubmitting;

  return (
    <Screen isScrollable isCentered>
      <Text style={styles.title} accessibilityRole="header">
        FeelTok Admin
      </Text>
      <Text style={styles.intro}>Sign in with an admin account to manage users and content.</Text>

      {isSignedInAsUser ? (
        <Text style={styles.notice}>
          You’re signed in to the app as @{profile.username}, which isn’t an admin account. Sign in with an
          admin account below.
        </Text>
      ) : null}

      <AppTextInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        error={fieldErrors.email}
      />
      <AppTextInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        error={fieldErrors.password}
        onSubmitEditing={handleSignIn}
      />
      <ErrorMessage message={errorText} />
      <AppButton title="Sign in" onPress={handleSignIn} isLoading={isSubmitting} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...TEXT_STYLES.adminTitle, color: COLORS.ink },
  intro: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft, marginBottom: SPACING.lg },
  notice: {
    ...TEXT_STYLES.bodySmall,
    color: COLORS.ink,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
  },
});
