// The mood chip: "😊 feeling happy" on the emotion's pale tint, in its strong colour, in Fraunces italic.
// Fades in its new colour when the mood changes (skipped when the phone asks for reduced motion).
import { useEffect, useRef } from 'react';
import { Animated, Pressable, Text, StyleSheet } from 'react-native';
import { getEmotion } from '../constants/emotions';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES, FONT_SIZES } from '../theme/typography';
import { SPACING, RADIUS, MIN_TOUCH_SIZE } from '../theme/spacing';

// Props: mood (emotion id or null), isLarge (bigger chip for profiles), emptyLabel (text when no mood),
// onPress (optional; makes the chip a button, e.g. to open the mood picker).
export default function MoodBadge({ mood, isLarge = false, emptyLabel = 'No mood set', onPress }) {
  const emotion = getEmotion(mood);
  const isReduceMotionOn = useReduceMotion();
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isReduceMotionOn) return;
    opacity.setValue(0.3);
    Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  }, [mood, isReduceMotionOn, opacity]);

  const chipStyle = emotion
    ? { backgroundColor: emotion.tint, borderColor: emotion.tint }
    : { backgroundColor: COLORS.paperRaised, borderColor: COLORS.lineStrong };
  const textColor = emotion ? emotion.strong : COLORS.inkSoft;
  const text = emotion ? `${emotion.emoji} feeling ${emotion.label}` : emptyLabel;

  const chip = (
    <Animated.View style={[styles.chip, isLarge && styles.chipLarge, chipStyle, { opacity }]}>
      <Text style={[styles.text, isLarge && styles.textLarge, { color: textColor }]}>{text}</Text>
    </Animated.View>
  );

  if (!onPress) return chip;
  return (
    <Pressable
      onPress={onPress}
      style={styles.pressArea}
      accessibilityRole="button"
      accessibilityLabel={emotion ? `Your mood: feeling ${emotion.label}. Change mood` : `${emptyLabel}. Choose a mood`}
    >
      {chip}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressArea: { alignSelf: 'flex-start', minHeight: MIN_TOUCH_SIZE, justifyContent: 'center' },
  chip: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: RADIUS,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs,
  },
  chipLarge: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs },
  text: { ...TEXT_STYLES.mood },
  textLarge: { fontSize: FONT_SIZES.md, lineHeight: 24 },
});
