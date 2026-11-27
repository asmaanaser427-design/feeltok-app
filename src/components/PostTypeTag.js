// The Hi Six post type as an outlined tag: hairline border, Feather icon and label in ink,
// label in Fraunces italic (e.g. "Gratitude post"). Used on posts in the feed and profiles.
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { getPostType } from '../constants/postTypes';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';

// Props: postType (one of the Hi Six ids).
export default function PostTypeTag({ postType }) {
  const type = getPostType(postType);
  if (!type) return null;
  return (
    <View style={styles.tag} accessible accessibilityLabel={`${type.label} post`}>
      <Feather name={type.icon} size={14} color={COLORS.ink} />
      <Text style={styles.label}>{type.label} post</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: SPACING.xxs,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs,
  },
  label: { ...TEXT_STYLES.mood, color: COLORS.ink },
});
