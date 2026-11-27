// One comment: small profile picture, @username and time, the text, and a Delete button on my own
// comments only. Flat, separated by a hairline.
import { View, Text, Pressable, StyleSheet } from 'react-native';
import ProfilePicture from './ProfilePicture';
import TextButton from './TextButton';
import { formatPostTime } from '../utils/formatTime';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING } from '../theme/spacing';

// Props: comment, authorHasPhoto, canDelete, onDelete(comment), onOpenAuthor (optional: opens the
// commenter's profile when their picture or name is tapped).
export default function CommentItem({ comment, authorHasPhoto = false, canDelete = false, onDelete, onOpenAuthor }) {
  return (
    <View style={styles.comment}>
      <Pressable onPress={onOpenAuthor} disabled={!onOpenAuthor} accessibilityElementsHidden importantForAccessibility="no">
        <ProfilePicture uid={comment.authorId} hasPhoto={authorHasPhoto} size={32} username={comment.authorUsername} />
      </Pressable>
      <View style={styles.body}>
        <View style={styles.header}>
          <Pressable
            onPress={onOpenAuthor}
            disabled={!onOpenAuthor}
            style={styles.usernameLink}
            accessibilityRole={onOpenAuthor ? 'button' : undefined}
            accessibilityHint={onOpenAuthor ? 'Opens their profile' : undefined}
          >
            <Text style={styles.username} numberOfLines={1}>
              @{comment.authorUsername}
            </Text>
          </Pressable>
          <Text style={styles.time}>{formatPostTime(comment.createdAt)}</Text>
        </View>
        <Text style={styles.text} selectable>
          {comment.text}
        </Text>
        {canDelete ? <TextButton title="Delete" onPress={() => onDelete(comment)} isDanger /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  comment: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  body: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'baseline', gap: SPACING.xs },
  usernameLink: { flexShrink: 1 },
  username: { ...TEXT_STYLES.label, color: COLORS.ink },
  time: { ...TEXT_STYLES.caption, color: COLORS.inkSoft },
  text: { ...TEXT_STYLES.bodySmall, color: COLORS.ink, marginTop: SPACING.xxs },
});
