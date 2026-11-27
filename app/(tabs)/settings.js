// Settings tab: a grouped list. Account (change username, password, email), Help ("How FeelTok works"),
// Log out, and a separated "Danger zone" with Delete account. Each setting opens in a sheet that slides up from the bottom.
import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Screen from '../../src/components/Screen';
import AppButton from '../../src/components/AppButton';
import AppTextInput from '../../src/components/AppTextInput';
import ErrorMessage from '../../src/components/ErrorMessage';
import BottomSheet from '../../src/components/BottomSheet';
import SettingsRow from '../../src/components/SettingsRow';
import { useCurrentUser } from '../../src/hooks/useCurrentUser';
import { logoutUser, changePassword, requestEmailChange } from '../../src/services/authService';
import { changeUsername } from '../../src/services/profileService';
import { deleteAccount } from '../../src/services/accountService';
import { getErrorMessage } from '../../src/utils/errorMessages';
import { USERNAME_MAX } from '../../src/utils/validators';
import { POST_TYPES } from '../../src/constants/postTypes';
import { COLORS } from '../../src/theme/colors';
import { TEXT_STYLES } from '../../src/theme/typography';
import { SPACING } from '../../src/theme/spacing';

const SHEET_TITLES = {
  username: 'Change username',
  password: 'Change password',
  email: 'Change email',
  delete: 'Delete account',
  help: 'How FeelTok works',
};

// The settings list. Only one sheet is open at a time.
export default function SettingsScreen() {
  const { user, profile } = useCurrentUser();
  const [openSheet, setOpenSheet] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  // Logs out; the login gate then shows the login screen.
  async function handleLogout() {
    setLogoutError('');
    setIsLoggingOut(true);
    try {
      await logoutUser();
    } catch (error) {
      setLogoutError(getErrorMessage(error));
      setIsLoggingOut(false);
    }
  }

  const closeSheet = () => setOpenSheet(null);

  return (
    <Screen title="Settings" isScrollable>
      <Text style={styles.groupLabel}>Account</Text>
      <View style={styles.group}>
        <SettingsRow label="Username" value={profile?.username ? `@${profile.username}` : ''} onPress={() => setOpenSheet('username')} />
        <SettingsRow label="Email" value={user?.email} onPress={() => setOpenSheet('email')} />
        <SettingsRow label="Password" value="••••••••" onPress={() => setOpenSheet('password')} />
      </View>

      <Text style={styles.groupLabel}>Help</Text>
      <View style={styles.group}>
        <SettingsRow label="How FeelTok works" onPress={() => setOpenSheet('help')} />
      </View>

      <View style={styles.group}>
        <ErrorMessage message={logoutError} />
        <AppButton title="Log out" variant="secondary" onPress={handleLogout} isLoading={isLoggingOut} />
      </View>

      <Text style={[styles.groupLabel, styles.dangerLabel]}>Danger zone</Text>
      <View style={styles.group}>
        <SettingsRow label="Delete account" onPress={() => setOpenSheet('delete')} isDanger />
      </View>

      <BottomSheet isVisible={Boolean(openSheet)} title={SHEET_TITLES[openSheet] || ''} onClose={closeSheet}>
        {openSheet === 'username' ? (
          <ChangeUsernameForm uid={user.uid} currentUsername={profile?.username} onDone={closeSheet} />
        ) : null}
        {openSheet === 'password' ? <ChangePasswordForm onDone={closeSheet} /> : null}
        {openSheet === 'email' ? <ChangeEmailForm currentEmail={user?.email} onDone={closeSheet} /> : null}
        {openSheet === 'help' ? <HowItWorks onDone={closeSheet} /> : null}
        {openSheet === 'delete' ? (
          <DeleteAccountForm uid={user.uid} username={profile?.username} onCancel={closeSheet} />
        ) : null}
      </BottomSheet>
    </Screen>
  );
}

// The four things to know, in plain words, for people new to apps like this.
const HOW_IT_WORKS = [
  {
    title: 'Add your people',
    text: 'On the Friends tab, share your code with someone close, or enter a code someone sent you. Only your friends ever see what you post.',
  },
  {
    title: 'Say what kind of message it is',
    text: `Every post is one of the Hi Six: ${POST_TYPES.map((postType) => postType.label).join(', ')}.`,
  },
  {
    title: 'Say how you feel, if you like',
    text: 'You can add your mood to a post, and show your current mood on your profile. It’s always optional.',
  },
  {
    title: 'React and reply',
    text: 'Tap one of the six feelings under a friend’s post, or tap the post to write a comment.',
  },
];

// "How FeelTok works": the four steps above, then a button to close.
function HowItWorks({ onDone }) {
  return (
    <>
      {HOW_IT_WORKS.map((step) => (
        <View key={step.title} style={styles.helpStep}>
          <Text style={styles.helpTitle}>{step.title}</Text>
          <Text style={styles.sheetText}>{step.text}</Text>
        </View>
      ))}
      <AppButton title="Got it" onPress={onDone} />
    </>
  );
}

// Shows a field error on its field, or anything else as a general message.
function useFormErrors() {
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  function showError(error) {
    if (error.field) setFieldErrors({ [error.field]: error.message });
    else setGeneralError(getErrorMessage(error));
  }
  function clearErrors() {
    setFieldErrors({});
    setGeneralError('');
  }
  return { fieldErrors, generalError, showError, clearErrors };
}

// Change username: only saved if the new name is free; my posts then show the new name too.
function ChangeUsernameForm({ uid, currentUsername, onDone }) {
  const [newUsername, setNewUsername] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const { fieldErrors, generalError, showError, clearErrors } = useFormErrors();

  // Claims the new username, releases the old one and updates my posts.
  async function handleSave() {
    clearErrors();
    setIsSaving(true);
    try {
      await changeUsername(uid, currentUsername, newUsername);
      onDone();
    } catch (error) {
      showError(error);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <Text style={styles.sheetText}>Your username is now @{currentUsername}. Friends will see the new one everywhere, including on your old posts.</Text>
      <AppTextInput
        label="New username"
        placeholder="e.g. sara_k"
        value={newUsername}
        onChangeText={(text) => setNewUsername(text.toLowerCase().replace(/\s/g, ''))}
        maxLength={USERNAME_MAX}
        error={fieldErrors.newUsername}
      />
      <Text style={styles.hint}>3–20 characters: lowercase letters, numbers and _</Text>
      <ErrorMessage message={generalError} />
      <AppButton title="Save username" onPress={handleSave} isLoading={isSaving} isDisabled={!newUsername} />
    </>
  );
}

// Change password: asks for the current password first.
function ChangePasswordForm({ onDone }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const { fieldErrors, generalError, showError, clearErrors } = useFormErrors();

  // Checks the new password is typed twice the same, then changes it.
  async function handleSave() {
    clearErrors();
    if (newPassword !== confirmPassword) {
      showError(Object.assign(new Error('The new passwords don’t match.'), { field: 'confirmPassword' }));
      return;
    }
    setIsSaving(true);
    try {
      await changePassword(currentPassword, newPassword);
      onDone();
    } catch (error) {
      showError(error);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <AppTextInput label="Current password" value={currentPassword} onChangeText={setCurrentPassword} secureTextEntry autoComplete="current-password" error={fieldErrors.currentPassword} />
      <AppTextInput label="New password" placeholder="At least 6 characters" value={newPassword} onChangeText={setNewPassword} secureTextEntry autoComplete="new-password" error={fieldErrors.newPassword} />
      <AppTextInput label="Confirm new password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry autoComplete="new-password" error={fieldErrors.confirmPassword} />
      <ErrorMessage message={generalError} />
      <AppButton title="Save password" onPress={handleSave} isLoading={isSaving} />
    </>
  );
}

// Change email: asks for the current password; Firebase emails a confirmation link to the new address.
function ChangeEmailForm({ currentEmail, onDone }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const { fieldErrors, generalError, showError, clearErrors } = useFormErrors();

  // Sends the confirmation link to the new email.
  async function handleSend() {
    clearErrors();
    setIsSaving(true);
    try {
      await requestEmailChange(currentPassword, newEmail);
      setSentTo(newEmail.trim());
    } catch (error) {
      showError(error);
    } finally {
      setIsSaving(false);
    }
  }

  if (sentTo) {
    return (
      <>
        <View style={styles.success}>
          <Feather name="mail" size={18} color={COLORS.ink} />
          <Text style={styles.successText}>We sent a link to {sentTo}. Open it to finish changing your email.</Text>
        </View>
        <Text style={styles.hint}>Until you open it, keep logging in with {currentEmail}. After the change you may be asked to log in again with the new email. Can’t find it? Check the spam folder.</Text>
        <AppButton title="Done" onPress={onDone} />
      </>
    );
  }

  return (
    <>
      <Text style={styles.sheetText}>Your email is now {currentEmail}.</Text>
      <AppTextInput label="New email" value={newEmail} onChangeText={setNewEmail} keyboardType="email-address" autoComplete="email" error={fieldErrors.newEmail} />
      <AppTextInput label="Current password" value={currentPassword} onChangeText={setCurrentPassword} secureTextEntry autoComplete="current-password" error={fieldErrors.currentPassword} />
      <ErrorMessage message={generalError} />
      <AppButton title="Send confirmation link" onPress={handleSend} isLoading={isSaving} />
    </>
  );
}

// Delete account, in two steps: first a clear warning, then the password and a final confirmation.
function DeleteAccountForm({ uid, username, onCancel }) {
  const [hasReadWarning, setHasReadWarning] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const { fieldErrors, generalError, showError, clearErrors } = useFormErrors();

  // Deletes everything; the login gate then shows the login screen.
  async function handleDelete() {
    clearErrors();
    setIsDeleting(true);
    try {
      await deleteAccount({ uid, username, currentPassword });
    } catch (error) {
      showError(error);
      setIsDeleting(false);
    }
  }

  if (!hasReadWarning) {
    return (
      <>
        <View style={styles.warning} accessibilityRole="alert">
          <Feather name="alert-triangle" size={18} color={COLORS.danger} />
          <Text style={styles.warningTitle}>This can’t be undone.</Text>
        </View>
        <Text style={styles.sheetText}>Deleting your account permanently removes:</Text>
        <Text style={styles.listItem}>• your profile, photo, bio and username</Text>
        <Text style={styles.listItem}>• all your posts, with their reactions and comments</Text>
        <Text style={styles.listItem}>• your reactions and comments on friends’ posts</Text>
        <Text style={styles.listItem}>• your friendships and invite codes</Text>
        <Text style={[styles.sheetText, styles.spaced]}>Your friends won’t be able to see you any more.</Text>
        <AppButton title="Continue" variant="danger" onPress={() => setHasReadWarning(true)} />
        <AppButton title="Keep my account" variant="secondary" onPress={onCancel} />
      </>
    );
  }

  return (
    <>
      <Text style={styles.sheetText}>To confirm, type your password. Your account and everything in it will be deleted straight away.</Text>
      <AppTextInput label="Password" value={currentPassword} onChangeText={setCurrentPassword} secureTextEntry autoComplete="current-password" error={fieldErrors.currentPassword} />
      <ErrorMessage message={generalError} />
      <AppButton title="Delete my account forever" variant="danger" onPress={handleDelete} isLoading={isDeleting} isDisabled={!currentPassword} />
      <AppButton title="Keep my account" variant="secondary" onPress={onCancel} isDisabled={isDeleting} />
    </>
  );
}

const styles = StyleSheet.create({
  groupLabel: { ...TEXT_STYLES.label, color: COLORS.inkSoft, marginBottom: SPACING.xxs },
  dangerLabel: { color: COLORS.danger, marginTop: SPACING.lg },
  group: { borderTopWidth: 1, borderTopColor: COLORS.line, marginBottom: SPACING.lg },
  sheetText: { ...TEXT_STYLES.bodySmall, color: COLORS.ink, marginBottom: SPACING.sm },
  hint: { ...TEXT_STYLES.caption, color: COLORS.inkSoft, marginTop: -SPACING.sm, marginBottom: SPACING.sm },
  success: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.xs, marginBottom: SPACING.sm },
  successText: { ...TEXT_STYLES.body, color: COLORS.ink, flex: 1 },
  warning: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginBottom: SPACING.sm },
  warningTitle: { ...TEXT_STYLES.subheading, color: COLORS.danger },
  listItem: { ...TEXT_STYLES.bodySmall, color: COLORS.ink, marginLeft: SPACING.xs },
  spaced: { marginTop: SPACING.sm },
  helpStep: { marginBottom: SPACING.xs },
  helpTitle: { ...TEXT_STYLES.subheading, color: COLORS.ink, marginBottom: SPACING.xxs },
});
