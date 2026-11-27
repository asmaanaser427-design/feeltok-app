// The content of a post. Text only for now; this is the ONE place a post photo would be added later,
// so the rest of PostItem never has to change for it.
import { Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING } from '../theme/spacing';

// Props: post (needs post.text), isSelectable (text can be selected/copied; off in lists, where
// tapping the post opens it).
export default function PostBody({ post, isSelectable = true }) {
  return (
    <Text style={styles.text} selectable={isSelectable}>
      {post.text}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { ...TEXT_STYLES.body, color: COLORS.ink, marginTop: SPACING.sm },
});
