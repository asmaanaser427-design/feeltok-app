// The top of the chat screen: my friend's profile picture and @username (the screen's one title).
// Tapping it opens their profile. Separated from the messages by a hairline.
import { Text, Pressable, StyleSheet } from 'react-native';
import ProfilePicture from './ProfilePicture';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING } from '../theme/spacing';

// Props: friend (profile object with uid, username, hasPhoto), onOpenProfile (optional).
export default function ChatHeader({ friend, onOpenProfile }) {
  return (
    <Pressable
      onPress={onOpenProfile}
      disabled={!onOpenProfile}
      style={({ pressed }) => [styles.header, pressed && styles.pressed]}
      accessibilityRole={onOpenProfile ? 'button' : 'header'}
      accessibilityLabel={`Chat with @${friend.username}`}
      accessibilityHint={onOpenProfile ? 'Opens their profile' : undefined}
    >
      <ProfilePicture uid={friend.uid} hasPhoto={friend.hasPhoto} size={40} username={friend.username} />
      <Text style={styles.username} numberOfLines={1}>
        @{friend.username}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  pressed: { opacity: 0.7 },
  username: { ...TEXT_STYLES.heading, color: COLORS.ink, flexShrink: 1 },
});
