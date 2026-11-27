// A small text-only button in the accent colour (e.g. "Edit bio", "Change photo"), for actions that
// shouldn't compete with the main button on a screen. Always at least 44px tall to be easy to tap.
import { Pressable, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { MIN_TOUCH_SIZE } from '../theme/spacing';

// Props: title, onPress, isDisabled, isDanger (red text for destructive actions).
export default function TextButton({ title, onPress, isDisabled = false, isDanger = false }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      style={({ pressed }) => [styles.button, (pressed || isDisabled) && styles.dimmed]}
    >
      <Text style={[styles.text, isDanger && styles.danger]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignSelf: 'flex-start', minHeight: MIN_TOUCH_SIZE, justifyContent: 'center' },
  dimmed: { opacity: 0.5 },
  text: { ...TEXT_STYLES.label, color: COLORS.accent },
  danger: { color: COLORS.danger },
});
