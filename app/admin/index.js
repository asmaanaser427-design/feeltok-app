// Admin dashboard (/admin): a welcome line, three summary numbers (total users, total posts, blocked
// users, read with Firestore count queries) and the most recent posts from all users, each with Delete.
import { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Loader from '../../src/components/Loader';
import ErrorMessage from '../../src/components/ErrorMessage';
import TextButton from '../../src/components/TextButton';
import AdminPostItem from '../../src/components/AdminPostItem';
import LoadMoreButton from '../../src/components/LoadMoreButton';
import { useCurrentUser } from '../../src/hooks/useCurrentUser';
import { useRecentPosts } from '../../src/hooks/useRecentPosts';
import { getDashboardCounts } from '../../src/services/adminService';
import { getErrorMessage } from '../../src/utils/errorMessages';
import { COLORS } from '../../src/theme/colors';
import { TEXT_STYLES, FONTS, FONT_SIZES } from '../../src/theme/typography';
import { SPACING, RADIUS } from '../../src/theme/spacing';

// The dashboard. Loads the numbers when it opens; "Refresh" loads them again.
export default function AdminDashboardScreen() {
  const { profile } = useCurrentUser();
  const {
    posts,
    isLoading: isPostsLoading,
    errorText: postsError,
    hasMore: hasMorePosts,
    isLoadingMore: isLoadingMorePosts,
    loadMore: loadMorePosts,
  } = useRecentPosts();
  const [counts, setCounts] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorText, setErrorText] = useState('');

  const loadCounts = useCallback(async () => {
    setErrorText('');
    setIsLoading(true);
    try {
      setCounts(await getDashboardCounts());
    } catch (error) {
      setErrorText(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCounts();
  }, [loadCounts]);

  return (
    <>
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.title} accessibilityRole="header">
            Dashboard
          </Text>
          {profile?.username ? <Text style={styles.welcome}>Welcome, @{profile.username}</Text> : null}
        </View>
        <TextButton title="Refresh numbers" onPress={loadCounts} isDisabled={isLoading} />
      </View>
      <ErrorMessage message={errorText} />
      {isLoading && !counts ? (
        <Loader />
      ) : counts ? (
        <View style={styles.stats}>
          <Stat label="Total users" value={counts.totalUsers} />
          <Stat label="Total posts" value={counts.totalPosts} />
          <Stat label="Blocked users" value={counts.blockedUsers} isWarning={counts.blockedUsers > 0} />
        </View>
      ) : null}

      <Text style={styles.sectionTitle} accessibilityRole="header">
        Recent posts
      </Text>
      <ErrorMessage message={postsError} />
      {isPostsLoading ? (
        <Loader />
      ) : posts.length === 0 ? (
        <Text style={styles.empty}>No posts yet.</Text>
      ) : (
        posts.map((post) => <AdminPostItem key={post.id} post={post} hasAuthor hasComments={false} />)
      )}
      <LoadMoreButton title="Show more posts" hasMore={hasMorePosts} isLoading={isLoadingMorePosts} onPress={loadMorePosts} />
    </>
  );
}

// One summary number with its label.
function Stat({ label, value, isWarning = false }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, isWarning && styles.statWarning]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.md },
  title: { ...TEXT_STYLES.adminTitle, color: COLORS.ink },
  welcome: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft },
  sectionTitle: { ...TEXT_STYLES.label, color: COLORS.ink, marginTop: SPACING.xl, marginBottom: SPACING.sm },
  empty: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  stat: {
    minWidth: 200,
    flexGrow: 1,
    padding: SPACING.md,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS,
  },
  statLabel: { ...TEXT_STYLES.label, color: COLORS.inkSoft },
  statValue: { fontFamily: FONTS.textSemiBold, fontSize: FONT_SIZES.xxl, lineHeight: 40, color: COLORS.ink },
  statWarning: { color: COLORS.danger },
});
