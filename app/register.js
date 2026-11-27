// Register screen: username, email, password and confirm password.
// Each problem is shown beside its own field. On success the user is logged in and sent Home.
import { useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { Link, Redirect } from 'expo-router';
import Screen from '../src/components/Screen';
import AppTextInput from '../src/components/AppTextInput';
import AppButton from '../src/components/AppButton';
import ErrorMessage from '../src/components/ErrorMessage';
import { registerUser } from '../src/services/authService';
import { useCurrentUser } from '../src/hooks/useCurrentUser';
import { getErrorMessage } from '../src/utils/errorMessages';
import { USERNAME_MAX, getRegistrationErrors } from '../src/utils/validators';
import { COLORS } from '../src/theme/colors';
import { TEXT_STYLES, FONTS } from '../src/theme/typography';
import { SPACING } from '../src/theme/spacing';

// Firebase sign-up errors that belong to a specific field.
const FIREBASE_FIELD_ERRORS = {
  'auth/email-already-in-use': 'email',
  'auth/invalid-email': 'email',
  'auth/weak-password': 'password',
};

// The sign-up form.
export default function RegisterScreen() {
  const { user } = useCurrentUser();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorText, setErrorText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Keeps usernames lowercase with no spaces while typing, matching the username rules.
  function handleUsernameChange(text) {
    setUsername(text.toLowerCase().replace(/\s/g, ''));
  }

  // Checks every field first; if all are fine, creates the account and shows any error beside its field.
  async function handleRegister() {
    setErrorText('');
    const errors = getRegistrationErrors({ email, password, confirmPassword, username });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      await registerUser({ email, password, username });
    } catch (error) {
      const field = error.field || FIREBASE_FIELD_ERRORS[error.code];
      if (field) setFieldErrors({ [field]: getErrorMessage(error) });
      else setErrorText(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  // Wait until sign-up has fully finished (username claimed) before leaving this screen.
  if (user && !isSubmitting) return <Redirect href="/" />;

  return (
    <Screen title="Join your circle" isScrollable isCentered>
      <Text style={styles.intro}>A quiet place for the people closest to you.</Text>

      <AppTextInput
        label="Username"
        placeholder="e.g. sara_k"
        value={username}
        onChangeText={handleUsernameChange}
        maxLength={USERNAME_MAX}
        autoComplete="username-new"
        error={fieldErrors.username}
      />
      {!fieldErrors.username ? (
        <Text style={styles.hint}>3–20 characters: lowercase letters, numbers and _</Text>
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
        placeholder="At least 6 characters"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        error={fieldErrors.password}
      />
      <AppTextInput
        label="Confirm password"
        placeholder="Type it again"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
        autoComplete="new-password"
        error={fieldErrors.confirmPassword}
        onSubmitEditing={handleRegister}
      />
      <ErrorMessage message={errorText} />

      <AppButton title="Create account" onPress={handleRegister} isLoading={isSubmitting} />

      <Text style={styles.switchText}>
        Already have an account?{' '}
        <Link href="/login" style={styles.link}>
          Log in
        </Link>
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft, marginBottom: SPACING.lg },
  hint: { ...TEXT_STYLES.caption, color: COLORS.inkSoft, marginTop: -SPACING.lg, marginBottom: SPACING.sm },
  switchText: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft, marginTop: SPACING.md },
  link: { fontFamily: FONTS.textSemiBold, color: COLORS.accent },
});
