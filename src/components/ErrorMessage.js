// Error state: a short message in the danger colour with an icon, and an optional "Try again" link.
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING, MIN_TOUCH_SIZE } from '../theme/spacing';

// Props: message (what happened and what to do), onRetry (optional).
export default function ErrorMessage({ message, onRetry }) {
  if (!message) return null;
  return (
    <View style={styles.container} accessibilityRole="alert">
      <Feather name="alert-circle" size={16} color={COLORS.danger} style={styles.icon} />
      <Text style={styles.message}>{message}</Text>
      {onRetry ? (
        <Pressable onPress={onRetry} style={styles.retry} accessibilityRole="button">
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', marginVertical: SPACING.xs },
  icon: { marginRight: SPACING.xs },
  message: { ...TEXT_STYLES.bodySmall, color: COLORS.danger, flex: 1 },
  retry: { minHeight: MIN_TOUCH_SIZE, justifyContent: 'center', paddingLeft: SPACING.sm },
  retryText: { ...TEXT_STYLES.label, color: COLORS.accent },
});
