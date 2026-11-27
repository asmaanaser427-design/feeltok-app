// Reset password screen: the user types their email and Firebase sends a reset link.
// The message after sending is always the same, so it never reveals whether an account exists.
import { useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { Link, router, useLocalSearchParams } from 'expo-router';
import Screen from '../src/components/Screen';
import AppTextInput from '../src/components/AppTextInput';
import AppButton from '../src/components/AppButton';
import ErrorMessage from '../src/components/ErrorMessage';
import { sendResetEmail } from '../src/services/authService';
import { getErrorMessage } from '../src/utils/errorMessages';
import { COLORS } from '../src/theme/colors';
import { TEXT_STYLES, FONTS } from '../src/theme/typography';
import { SPACING } from '../src/theme/spacing';

// The reset form. Takes an optional ?email= from the login screen to pre-fill the field.
export default function ResetPasswordScreen() {
  const params = useLocalSearchParams();
  const [email, setEmail] = useState(typeof params.email === 'string' ? params.email : '');
  const [emailError, setEmailError] = useState('');
  const [errorText, setErrorText] = useState('');
  const [hasSent, setHasSent] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Sends the reset email; shows field problems beside the field and other problems below it.
  async function handleSend() {
    setEmailError('');
    setErrorText('');
    setIsSending(true);
    try {
      await sendResetEmail(email);
      setHasSent(true);
    } catch (error) {
      if (error.field === 'email' || error.code === 'auth/invalid-email') setEmailError(getErrorMessage(error));
      else setErrorText(getErrorMessage(error));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <Screen title="Reset your password" isScrollable isCentered>
      {hasSent ? (
        <>
          <Text style={styles.body} accessibilityLiveRegion="polite">
            If there’s a FeelTok account for {email.trim()}, a reset link is on its way. Open it, choose a new
            password, then come back and log in.
          </Text>
          <Text style={styles.hint}>Can’t see it after a few minutes? Check your spam folder.</Text>
          <AppButton title="Back to log in" onPress={() => router.replace('/login')} />
          <AppButton title="Send again" variant="secondary" onPress={handleSend} isLoading={isSending} />
        </>
      ) : (
        <>
          <Text style={styles.body}>Type the email you signed up with and we’ll send you a link to choose a new password.</Text>
          <AppTextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoComplete="email"
            error={emailError}
            onSubmitEditing={handleSend}
          />
          <ErrorMessage message={errorText} />
          <AppButton title="Send reset link" onPress={handleSend} isLoading={isSending} />
          <Text style={styles.switchText}>
            Remembered it?{' '}
            <Link href="/login" style={styles.link}>
              Log in
            </Link>
          </Text>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { ...TEXT_STYLES.body, color: COLORS.ink, marginBottom: SPACING.lg },
  hint: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft, marginTop: -SPACING.sm, marginBottom: SPACING.lg },
  switchText: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft, marginTop: SPACING.md },
  link: { fontFamily: FONTS.textSemiBold, color: COLORS.accent },
});
