// Picker for the Hi Six post types: a 2×3 grid of tappable tags. Unselected tags are outlined in ink;
// the selected one is filled with ink and paper-coloured text. Nothing is selected at first.
import { View, Pressable, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { POST_TYPES } from '../constants/postTypes';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING, RADIUS, MIN_TOUCH_SIZE } from '../theme/spacing';

// Props: selectedType (Hi Six id or null), onSelect(typeId), isDisabled.
export default function PostTypePicker({ selectedType, onSelect, isDisabled = false }) {
  return (
    <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="What kind of post is this?">
      {POST_TYPES.map((type) => {
        const isSelected = type.id === selectedType;
        const color = isSelected ? COLORS.paper : COLORS.ink;
        return (
          <Pressable
            key={type.id}
            onPress={() => onSelect(type.id)}
            disabled={isDisabled}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected, disabled: isDisabled }}
            accessibilityLabel={type.label}
            style={({ pressed }) => [styles.tag, isSelected && styles.tagSelected, pressed && styles.pressed]}
          >
            <Feather name={type.icon} size={16} color={color} />
            <Text style={[styles.label, { color }]} numberOfLines={1}>
              {type.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    flexBasis: '48%',
    flexGrow: 1,
    minHeight: MIN_TOUCH_SIZE + SPACING.xxs,
    paddingHorizontal: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.ink,
    borderRadius: RADIUS,
  },
  tagSelected: { backgroundColor: COLORS.ink },
  pressed: { opacity: 0.8 },
  label: { ...TEXT_STYLES.mood, fontSize: TEXT_STYLES.body.fontSize },
});
