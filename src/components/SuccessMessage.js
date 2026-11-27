// A short "done" message with a check mark (e.g. "Comment deleted."), announced to screen readers.
// Shows nothing when there is no message. The success twin of ErrorMessage.
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING } from '../theme/spacing';

// Props: message.
export default function SuccessMessage({ message }) {
  if (!message) return null;
  return (
    <View style={styles.row} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Feather name="check-circle" size={16} color={COLORS.ink} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginTop: SPACING.xs },
  text: { ...TEXT_STYLES.bodySmall, color: COLORS.ink, flex: 1 },
});
