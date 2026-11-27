// Home tab: "Your circle", the friends feed. Only my friends' posts, newest first, live, with pull to
// refresh. It loads 20 posts at a time: more load by themselves near the end (or with "Show more").
// With no friends it invites me to add some; with friends who haven't posted yet it says so.
import { FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Screen from '../../src/components/Screen';
import Loader from '../../src/components/Loader';
import EmptyMessage from '../../src/components/EmptyMessage';
import ErrorMessage from '../../src/components/ErrorMessage';
import PostItem from '../../src/components/PostItem';
import LoadMoreButton from '../../src/components/LoadMoreButton';
import { useCurrentUser } from '../../src/hooks/useCurrentUser';
import { useFriendsFeed } from '../../src/hooks/useFriendsFeed';
import { COLORS } from '../../src/theme/colors';

// The feed screen. Shows a loader first, then the posts or the right empty state.
export default function HomeScreen() {
  const router = useRouter();
  const { user } = useCurrentUser();
  const { posts, friendsById, hasFriends, isLoading, isRefreshing, refresh, hasMore, isLoadingMore, loadMore, errorText } =
    useFriendsFeed(user?.uid);

  // Picks what to show when there are no posts to list.
  function renderEmptyState() {
    if (errorText) return <ErrorMessage message={errorText} />;
    if (!hasFriends) {
      return (
        <EmptyMessage
          title="You have no friends yet."
          message="Invite friends to see their posts."
          actionLabel="Invite friends"
          onAction={() => router.navigate('/friends?invite=1')}
        />
      );
    }
    return (
      <EmptyMessage
        title="Your friends haven’t posted yet."
        message="Why not go first? Tell them how you feel."
        actionLabel="Write a post"
        onAction={() => router.navigate('/create-post')}
      />
    );
  }

  return (
    <Screen title="Your circle">
      {isLoading && posts.length === 0 && !isRefreshing ? (
        <Loader />
      ) : (
        <FlatList
          style={styles.list}
          contentContainerStyle={posts.length === 0 && styles.emptyList}
          data={posts}
          keyExtractor={(post) => post.id}
          renderItem={({ item }) => (
            <PostItem post={item} authorHasPhoto={Boolean(friendsById[item.authorId]?.hasPhoto)} />
          )}
          ListEmptyComponent={renderEmptyState}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={<LoadMoreButton hasMore={hasMore} isLoading={isLoadingMore} onPress={loadMore} />}
          ListHeaderComponent={posts.length > 0 && errorText ? <ErrorMessage message={errorText} /> : null}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={refresh}
              tintColor={COLORS.accent}
              colors={[COLORS.accent]}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  emptyList: { flexGrow: 1, justifyContent: 'center' },
});
