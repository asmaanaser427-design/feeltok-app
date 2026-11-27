// A friend's profile: big picture, @username, bio, current mood, a "Send a message" button (opens our
// chat), and their posts (newest first),
// where I can react and comment. Only friends can be opened; anyone else shows a short message.
// Opened from the friend list, the feed and comments. My own uid goes to my Profile tab instead.
import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Screen from '../../src/components/Screen';
import Loader from '../../src/components/Loader';
import ErrorMessage from '../../src/components/ErrorMessage';
import EmptyMessage from '../../src/components/EmptyMessage';
import ProfilePicture from '../../src/components/ProfilePicture';
import MoodBadge from '../../src/components/MoodBadge';
import PostItem from '../../src/components/PostItem';
import AppButton from '../../src/components/AppButton';
import LoadMoreButton from '../../src/components/LoadMoreButton';
import { useCurrentUser } from '../../src/hooks/useCurrentUser';
import { useFriendProfile } from '../../src/hooks/useFriendProfile';
import { useUserPosts } from '../../src/hooks/useUserPosts';
import { COLORS } from '../../src/theme/colors';
import { TEXT_STYLES } from '../../src/theme/typography';
import { SPACING } from '../../src/theme/spacing';

const PICTURE_SIZE = 96;

// The friend profile screen. The uid comes from the address: /friend/{uid}.
export default function FriendProfileScreen() {
  const { uid: friendUid } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useCurrentUser();
  const isMe = Boolean(user) && friendUid === user.uid;
  const { profile, isFriend, isLoading, errorText } = useFriendProfile(isMe ? null : user?.uid, friendUid);
  const {
    posts,
    isLoading: isPostsLoading,
    errorText: postsError,
    hasMore: hasMorePosts,
    isLoadingMore: isLoadingMorePosts,
    loadMore: loadMorePosts,
  } = useUserPosts(isFriend ? friendUid : null);

  // Tapping my own name somewhere leads to my Profile tab, not to this screen.
  useEffect(() => {
    if (isMe) router.replace('/profile');
  }, [isMe, router]);

  // Goes back to where I came from (or Home if the profile was opened directly by its address).
  function handleBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  if (isMe || isLoading) {
    return (
      <Screen onBack={handleBack}>
        <Loader />
      </Screen>
    );
  }

  if (!isFriend || !profile) {
    return (
      <Screen onBack={handleBack} isCentered>
        {errorText ? (
          <ErrorMessage message={errorText} />
        ) : (
          <EmptyMessage
            title="You’re not friends with this user."
            message="Only friends can see each other’s profiles and posts."
            actionLabel="Invite friends"
            onAction={() => router.navigate('/friends?invite=1')}
          />
        )}
      </Screen>
    );
  }

  return (
    <Screen onBack={handleBack} isScrollable>
      <View style={styles.header}>
        <ProfilePicture uid={friendUid} hasPhoto={profile.hasPhoto} size={PICTURE_SIZE} username={profile.username} />
        <Text style={styles.username} accessibilityRole="header">
          @{profile.username}
        </Text>
        <Text style={profile.bio ? styles.bio : styles.bioEmpty}>{profile.bio || 'No bio yet.'}</Text>
        <MoodBadge mood={profile.mood} isLarge emptyLabel="no mood shared" />
        <View style={styles.messageButton}>
          <AppButton title="Send a message" variant="secondary" onPress={() => router.push(`/chat/${friendUid}`)} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Posts</Text>
        {isPostsLoading ? (
          <Loader />
        ) : postsError ? (
          <ErrorMessage message={postsError} />
        ) : posts.length === 0 ? (
          <EmptyMessage title={`@${profile.username} hasn’t posted yet.`} />
        ) : (
          posts.map((post) => <PostItem key={post.id} post={post} authorHasPhoto={profile.hasPhoto} />)
        )}
        <LoadMoreButton hasMore={hasMorePosts} isLoading={isLoadingMorePosts} onPress={loadMorePosts} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: SPACING.xs, marginBottom: SPACING.lg },
  messageButton: { marginTop: SPACING.sm },
  username: { ...TEXT_STYLES.title, color: COLORS.ink, marginTop: SPACING.xs },
  bio: { ...TEXT_STYLES.body, color: COLORS.ink },
  bioEmpty: { ...TEXT_STYLES.mood, fontSize: TEXT_STYLES.body.fontSize, color: COLORS.inkSoft },
  section: { borderTopWidth: 1, borderTopColor: COLORS.line, paddingTop: SPACING.md },
  sectionTitle: { ...TEXT_STYLES.subheading, color: COLORS.ink },
});
