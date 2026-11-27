// One row in the friend list: profile picture, @username and their current mood chip,
// with "Message" (opens our chat) and "Remove" text buttons. Tapping the picture or name opens their profile.
// Rows are separated by a hairline (no cards).
import { View, Text, Pressable, StyleSheet } from 'react-native';
import ProfilePicture from './ProfilePicture';
import MoodBadge from './MoodBadge';
import TextButton from './TextButton';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING } from '../theme/spacing';

// Props: friend (profile object with uid, username, hasPhoto, mood), onOpen (optional, opens their
// profile), onMessage (optional, opens our chat), onRemove (optional).
export default function FriendItem({ friend, onOpen, onMessage, onRemove }) {
  return (
    <View style={styles.row}>
      <Pressable
        onPress={onOpen ? () => onOpen(friend) : undefined}
        disabled={!onOpen}
        style={({ pressed }) => [styles.person, pressed && styles.pressed]}
        accessibilityRole={onOpen ? 'button' : undefined}
        accessibilityHint={onOpen ? 'Opens their profile' : undefined}
      >
        <ProfilePicture uid={friend.uid} hasPhoto={friend.hasPhoto} size={48} username={friend.username} />
        <View style={styles.info}>
          <Text style={styles.username} numberOfLines={1}>
            @{friend.username}
          </Text>
          <MoodBadge mood={friend.mood} emptyLabel="no mood shared" />
        </View>
      </Pressable>
      <View style={styles.actions}>
        {onMessage ? <TextButton title="Message" onPress={() => onMessage(friend)} /> : null}
        {onRemove ? <TextButton title="Remove" onPress={() => onRemove(friend)} isDanger /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  person: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  pressed: { opacity: 0.7 },
  info: { flex: 1, gap: SPACING.xxs },
  actions: { flexDirection: 'row', gap: SPACING.md },
  username: { ...TEXT_STYLES.label, color: COLORS.ink },
});
