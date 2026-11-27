// Picker for the 6 moods, shown as tinted chips. The selected one gets a border in its strong colour
// and a check mark. Optionally shows a "Clear mood" choice.
import { View, Pressable, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import TextButton from './TextButton';
import { EMOTIONS } from '../constants/emotions';
import { TEXT_STYLES, FONT_SIZES } from '../theme/typography';
import { SPACING, RADIUS, MIN_TOUCH_SIZE } from '../theme/spacing';

// Props: selectedMood (emotion id or null), onSelect(moodIdOrNull), canClear (show "Clear mood"),
// isDisabled (while saving).
export default function MoodPicker({ selectedMood, onSelect, canClear = true, isDisabled = false }) {
  return (
    <View style={styles.wrapper} accessibilityRole="radiogroup" accessibilityLabel="How are you feeling?">
      <View style={styles.grid}>
        {EMOTIONS.map((emotion) => {
          const isSelected = emotion.id === selectedMood;
          return (
            <Pressable
              key={emotion.id}
              onPress={() => onSelect(emotion.id)}
              disabled={isDisabled}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected, disabled: isDisabled }}
              accessibilityLabel={emotion.label}
              style={({ pressed }) => [
                styles.chip,
                { backgroundColor: emotion.tint, borderColor: isSelected ? emotion.strong : emotion.tint },
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.emoji}>{emotion.emoji}</Text>
              <Text style={[styles.label, { color: emotion.strong }]}>{emotion.label}</Text>
              {isSelected ? <Feather name="check" size={16} color={emotion.strong} /> : null}
            </Pressable>
          );
        })}
      </View>
      {canClear && selectedMood ? (
        <TextButton title="Clear mood" onPress={() => onSelect(null)} isDisabled={isDisabled} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginTop: SPACING.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xxs,
    minHeight: MIN_TOUCH_SIZE,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS,
    borderWidth: 2,
  },
  pressed: { opacity: 0.8 },
  emoji: { fontSize: FONT_SIZES.md },
  label: { ...TEXT_STYLES.mood },
});
