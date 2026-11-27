// In-page confirmation dialog. Used for every "are you sure?" question instead of Alert,
// because React Native's Alert doesn't work properly on the web.
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import AppButton from './AppButton';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';

// Props: isVisible, title, message, confirmLabel (a verb, e.g. "Delete post"),
// isDestructive (red confirm button), isLoading, onConfirm, onCancel.
export default function ConfirmDialog({
  isVisible,
  title,
  message,
  confirmLabel = 'Confirm',
  isDestructive = false,
  isLoading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal visible={isVisible} transparent animationType="fade" onRequestClose={onCancel}>
      {/* Tapping the dimmed background cancels; the inner Pressable stops taps on the sheet from
          closing it. Both are accessible={false} so screen readers reach the title and buttons
          inside instead of reading the whole dialog as one "button" (Cancel is the accessible exit). */}
      <Pressable style={styles.overlay} onPress={onCancel} accessible={false}>
        <Pressable style={styles.sheet} onPress={() => {}} accessible={false} accessibilityViewIsModal>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}
          <AppButton
            title={confirmLabel}
            variant={isDestructive ? 'danger' : 'primary'}
            isLoading={isLoading}
            onPress={onConfirm}
          />
          <AppButton title="Cancel" variant="secondary" isDisabled={isLoading} onPress={onCancel} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  sheet: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS,
    padding: SPACING.lg,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  title: { ...TEXT_STYLES.subheading, color: COLORS.ink, marginBottom: SPACING.xs },
  message: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft, marginBottom: SPACING.md },
});
