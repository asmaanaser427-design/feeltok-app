// Login screen: email + password, with a "Forgot password?" link. Logged-in users are sent straight to Home.
import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Link, Redirect } from 'expo-router';
import Screen from '../src/components/Screen';
import Logo from '../src/components/Logo';
import AppTextInput from '../src/components/AppTextInput';
import AppButton from '../src/components/AppButton';
import ErrorMessage from '../src/components/ErrorMessage';
import { loginUser } from '../src/services/authService';
import { useCurrentUser } from '../src/hooks/useCurrentUser';
import { getErrorMessage } from '../src/utils/errorMessages';
import { validateEmail } from '../src/utils/validators';
import { COLORS } from '../src/theme/colors';
import { TEXT_STYLES, FONTS, FONT_SIZES } from '../src/theme/typography';
import { SPACING } from '../src/theme/spacing';

// Why someone was logged out by the app (shown above the Log in button).
const LOGOUT_MESSAGES = {
  blocked: 'Your account has been blocked by the FeelTok team, so you’ve been logged out.',
  deleted: 'This account was deleted by the FeelTok team.',
};

// The login form. On success the auth listener updates the user and the Redirect sends them Home.
export default function LoginScreen() {
  const { user, logoutReason, clearLogoutReason } = useCurrentUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorText, setErrorText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Checks both fields are filled in, then tries to log in. A wrong email or password is shown
  // as one message below the form, so it never reveals which of the two was wrong.
  async function handleLogin() {
    setErrorText('');
    clearLogoutReason();
    const errors = {};
    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;
    if (!password) errors.password = 'Enter your password.';
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      await loginUser(email, password);
    } catch (error) {
      setErrorText(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (user) return <Redirect href="/" />;

  return (
    <Screen isScrollable isCentered>
      <View accessibilityRole="header">
        <Logo />
      </View>
      <Text style={styles.tagline}>Just your people. Just how you feel.</Text>

      <AppTextInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        error={fieldErrors.email}
      />
      <AppTextInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
        textContentType="password"
        error={fieldErrors.password}
        onSubmitEditing={handleLogin}
      />
      <Link
        href={{ pathname: '/reset-password', params: email.trim() ? { email: email.trim() } : {} }}
        style={styles.forgotLink}
      >
        Forgot password?
      </Link>
      <ErrorMessage
        message={
          errorText ||
          (LOGOUT_MESSAGES[logoutReason] || '')
        }
      />

      <AppButton title="Log in" onPress={handleLogin} isLoading={isSubmitting} />

      <Text style={styles.switchText}>
        New to FeelTok?{' '}
        <Link href="/register" style={styles.link}>
          Create an account
        </Link>
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tagline: {
    ...TEXT_STYLES.mood,
    fontSize: FONT_SIZES.md,
    color: COLORS.inkSoft,
    marginTop: SPACING.xs,
    marginBottom: SPACING.xl,
  },
  switchText: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft, marginTop: SPACING.md },
  link: { fontFamily: FONTS.textSemiBold, color: COLORS.accent },
  forgotLink: {
    ...TEXT_STYLES.label,
    color: COLORS.accent,
    alignSelf: 'flex-end',
    paddingVertical: SPACING.sm,
    marginTop: -SPACING.sm,
  },
});
