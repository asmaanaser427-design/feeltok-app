// "Show more" button at the end of a paged list (app and admin panel). Shows only when there is more
// to load, with a spinner while the next page is on its way.
import { View, StyleSheet } from 'react-native';
import AppButton from './AppButton';
import { SPACING } from '../theme/spacing';

// Props: hasMore, isLoading, onPress, title (default "Show more").
export default function LoadMoreButton({ hasMore, isLoading = false, onPress, title = 'Show more' }) {
  if (!hasMore) return null;
  return (
    <View style={styles.wrapper}>
      <AppButton title={title} variant="secondary" onPress={onPress} isLoading={isLoading} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginTop: SPACING.md },
});
