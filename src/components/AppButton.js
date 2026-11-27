// Shared button with three looks: primary (terracotta), secondary (outlined) and danger (red outline).
import { Pressable, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING, RADIUS, MIN_TOUCH_SIZE } from '../theme/spacing';

// Props: title, onPress, variant ('primary' | 'secondary' | 'danger'),
// isLoading (shows a spinner and blocks taps), isDisabled.
export default function AppButton({ title, onPress, variant = 'primary', isLoading = false, isDisabled = false }) {
  const isPrimary = variant === 'primary';
  const textColor = isPrimary ? COLORS.accentInk : variant === 'danger' ? COLORS.danger : COLORS.accent;
  const isInactive = isDisabled || isLoading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isInactive}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isInactive, busy: isLoading }}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.text, { color: textColor }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH_SIZE + SPACING.xxs,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.xs,
  },
  primary: { backgroundColor: COLORS.accent },
  secondary: { borderWidth: 1, borderColor: COLORS.accent },
  danger: { borderWidth: 1, borderColor: COLORS.danger },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.45 },
  text: { ...TEXT_STYLES.button },
});
