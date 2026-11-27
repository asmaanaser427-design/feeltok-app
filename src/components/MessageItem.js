// One chat message: the text in a bubble with the time under it. My messages sit on the right on the
// accent colour; my friend's sit on the left on raised paper with a hairline border. Text only.
import { View, Text, StyleSheet } from 'react-native';
import { formatMessageTime } from '../utils/formatTime';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';

// Props: message ({ text, createdAt }), isMine (true for messages I sent), friendUsername (for the
// screen-reader label of my friend's messages).
export default function MessageItem({ message, isMine, friendUsername }) {
  const time = formatMessageTime(message.createdAt);
  const sender = isMine ? 'You' : `@${friendUsername}`;

  return (
    <View
      style={[styles.row, isMine ? styles.rowMine : styles.rowTheirs]}
      accessible
      accessibilityLabel={`${sender}, ${time}: ${message.text}`}
    >
      <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}>
        <Text style={[styles.text, isMine && styles.textMine]} selectable>
          {message.text}
        </Text>
      </View>
      <Text style={styles.time}>{time}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { maxWidth: '80%', marginTop: SPACING.xs },
  rowMine: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  rowTheirs: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  bubble: { borderRadius: RADIUS, paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs },
  bubbleMine: { backgroundColor: COLORS.accent },
  bubbleTheirs: { backgroundColor: COLORS.paperRaised, borderWidth: 1, borderColor: COLORS.line },
  text: { ...TEXT_STYLES.body, color: COLORS.ink },
  textMine: { color: COLORS.accentInk },
  time: { ...TEXT_STYLES.caption, color: COLORS.inkSoft, marginTop: SPACING.xxs },
});
