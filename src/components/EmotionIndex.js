// The emotion index: a small 7-day calendar of a user's moods, oldest day first and ending today.
// Each day shows its weekday, the date, and the mood's emoji and label on the emotion's tint; days
// without a mood show a dash. Used on my Profile tab and on the admin single-user page.
import { View, Text, StyleSheet } from 'react-native';
import { getEmotion, MOOD_HISTORY_DAYS } from '../constants/emotions';
import { getRecentDays } from '../utils/formatTime';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES, FONT_SIZES } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';

const DAY_WIDTH = 72; // wide enough for the longest label ("surprised"); rows wrap on narrow phones

// Props: history (the profile's moodHistory map, e.g. { "2026-12-03": "happy" }, or undefined),
// emptyText (shown under the days when no day has a mood yet).
export default function EmotionIndex({ history, emptyText }) {
  const days = getRecentDays(MOOD_HISTORY_DAYS);
  const hasAnyMood = days.some((day) => getEmotion(history?.[day.key]));

  return (
    <View style={styles.container}>
      <View style={styles.days}>
        {days.map((day) => {
          const emotion = getEmotion(history?.[day.key]);
          const dayStyle = emotion
            ? { backgroundColor: emotion.tint, borderColor: emotion.tint }
            : { backgroundColor: COLORS.paperRaised, borderColor: COLORS.line };
          const textColor = emotion ? emotion.strong : COLORS.inkSoft;
          return (
            <View
              key={day.key}
              style={[styles.day, dayStyle]}
              accessible
              accessibilityLabel={`${day.isToday ? 'Today, ' : ''}${day.weekdayName} ${day.dayNumber} ${day.month}: ${
                emotion ? emotion.label : 'no mood'
              }`}
            >
              <Text style={[styles.weekday, { color: textColor }]}>{day.isToday ? 'Today' : day.weekday}</Text>
              <Text style={[styles.date, { color: textColor }]}>
                {day.dayNumber} {day.month}
              </Text>
              <Text style={styles.emoji}>{emotion ? emotion.emoji : '–'}</Text>
              <Text style={[styles.label, { color: textColor }]} numberOfLines={1}>
                {emotion ? emotion.label : 'no mood'}
              </Text>
            </View>
          );
        })}
      </View>
      {!hasAnyMood && emptyText ? <Text style={styles.empty}>{emptyText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACING.xs },
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  day: {
    width: DAY_WIDTH,
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.xxs,
  },
  weekday: { ...TEXT_STYLES.label },
  date: { ...TEXT_STYLES.caption },
  emoji: { fontSize: FONT_SIZES.lg, lineHeight: 28, color: COLORS.inkSoft },
  label: { ...TEXT_STYLES.caption },
  empty: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft },
});
