// One tappable row in the Settings list: a label, an optional current value underneath,
// and a chevron. Rows are separated by hairlines. The danger look is for "Delete account".
import { Pressable, View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING, MIN_TOUCH_SIZE } from '../theme/spacing';

// Props: label, value (optional), onPress, isDanger.
export default function SettingsRow({ label, value, onPress, isDanger = false }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <Text style={[styles.label, isDanger && styles.danger]}>{label}</Text>
        {value ? (
          <Text style={styles.value} numberOfLines={1}>
            {value}
          </Text>
        ) : null}
      </View>
      <Feather name="chevron-right" size={20} color={isDanger ? COLORS.danger : COLORS.inkSoft} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH_SIZE + SPACING.sm,
    paddingVertical: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  pressed: { opacity: 0.6 },
  text: { flex: 1 },
  label: { ...TEXT_STYLES.body, color: COLORS.ink },
  danger: { color: COLORS.danger },
  value: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft },
});
