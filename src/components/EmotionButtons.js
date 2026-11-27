// The row of 6 emotion reactions under a post, each with its count (a count only shows once someone has
// reacted with that emotion, so a new post isn't a row of zeros). My reaction sits on its emotion's
// tint with the strong colour. Tap to react, tap the same one again to remove it, tap another to switch.
// The change shows straight away (before the server answers) and the tapped emoji does a small "pop",
// unless the phone's reduce motion setting is on.
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, View, StyleSheet } from 'react-native';
import ErrorMessage from './ErrorMessage';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { useMyReaction } from '../hooks/useMyReaction';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { toggleReaction } from '../services/reactionService';
import { EMOTIONS } from '../constants/emotions';
import { getErrorMessage } from '../utils/errorMessages';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING, RADIUS, MIN_TOUCH_SIZE } from '../theme/spacing';

const NO_PENDING = undefined; // "no tap waiting for the server" (null means "removing my reaction")

// Props: post (needs id and reactionCounts).
export default function EmotionButtons({ post }) {
  const { user } = useCurrentUser();
  const savedEmotion = useMyReaction(post.id, user?.uid);
  const [pendingEmotion, setPendingEmotion] = useState(NO_PENDING);
  const [errorText, setErrorText] = useState('');

  const isSaving = pendingEmotion !== NO_PENDING;
  const myEmotion = isSaving ? pendingEmotion : savedEmotion;

  // Counts shown = saved counts, adjusted for a tap that's still on its way to the server.
  function getShownCount(emotionId) {
    const savedCount = post.reactionCounts?.[emotionId] ?? 0;
    if (!isSaving) return savedCount;
    const change = (myEmotion === emotionId ? 1 : 0) - (savedEmotion === emotionId ? 1 : 0);
    return Math.max(0, savedCount + change);
  }

  // Once the live reaction from the server matches the tap, the tap is no longer "pending".
  useEffect(() => {
    if (isSaving && savedEmotion === pendingEmotion) setPendingEmotion(NO_PENDING);
  }, [isSaving, savedEmotion, pendingEmotion]);

  // Saves the tap; on failure the row goes back to how it was and shows why.
  async function handlePress(emotionId) {
    if (isSaving || !user) return;
    const expectedEmotion = savedEmotion === emotionId ? null : emotionId;
    setErrorText('');
    setPendingEmotion(expectedEmotion);
    try {
      const newEmotion = await toggleReaction(post.id, user.uid, emotionId);
      if (newEmotion !== expectedEmotion) setPendingEmotion(NO_PENDING);
    } catch (error) {
      setErrorText(getErrorMessage(error));
      setPendingEmotion(NO_PENDING);
    }
  }

  return (
    <View>
      <View style={styles.row}>
        {EMOTIONS.map((emotion) => (
          <ReactionButton
            key={emotion.id}
            emotion={emotion}
            count={getShownCount(emotion.id)}
            isSelected={myEmotion === emotion.id}
            onPress={() => handlePress(emotion.id)}
          />
        ))}
      </View>
      <ErrorMessage message={errorText} />
    </View>
  );
}

// One emotion button: emoji + count, tinted when it's my reaction, with a short spring pop on tap.
function ReactionButton({ emotion, count, isSelected, onPress }) {
  const isReduceMotionOn = useReduceMotion();
  const scale = useRef(new Animated.Value(1)).current;

  function handlePress() {
    if (!isReduceMotionOn) {
      scale.setValue(1.3);
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start();
    }
    onPress();
  }

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={`${emotion.label}, ${count}`}
      accessibilityHint={isSelected ? 'Removes your reaction' : 'Reacts with this emotion'}
      style={({ pressed }) => [
        styles.button,
        isSelected && { backgroundColor: emotion.tint },
        pressed && styles.pressed,
      ]}
    >
      <Animated.Text style={[styles.emoji, { transform: [{ scale }] }]}>{emotion.emoji}</Animated.Text>
      {count > 0 ? <Text style={[styles.count, isSelected && { color: emotion.strong }]}>{count}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xxs },
  button: {
    minWidth: MIN_TOUCH_SIZE,
    minHeight: MIN_TOUCH_SIZE,
    paddingHorizontal: SPACING.xs,
    borderRadius: RADIUS,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xxs,
  },
  pressed: { opacity: 0.7 },
  emoji: { ...TEXT_STYLES.body },
  count: { ...TEXT_STYLES.caption, color: COLORS.inkSoft },
});
