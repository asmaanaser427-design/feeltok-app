// One post, LinkedIn-style, top to bottom: header (picture, @username, time), the post type tag and
// mood chip, the post body, then the 6 emotion reactions (tappable) and the comment count.
// Posts are flat blocks separated by a hairline, never cards.
// In a list, tapping the post (or its comment count) opens the post screen with its comments;
// tapping a friend's picture or name opens their profile.
// On my own posts a Delete button (top right) asks for confirmation, then deletes the post with
// its reactions and comments. Posts can never be edited.
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import ProfilePicture from './ProfilePicture';
import PostTypeTag from './PostTypeTag';
import MoodBadge from './MoodBadge';
import PostBody from './PostBody';
import EmotionButtons from './EmotionButtons';
import ConfirmDialog from './ConfirmDialog';
import ErrorMessage from './ErrorMessage';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { deletePost } from '../services/postService';
import { getErrorMessage } from '../utils/errorMessages';
import { formatPostTime } from '../utils/formatTime';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING, MIN_TOUCH_SIZE } from '../theme/spacing';

// Props: post (a post object), authorHasPhoto (whether the author has a profile picture),
// isOpen (true on the post screen itself, where tapping does nothing),
// onDeleted (optional, called after I delete this post, e.g. to leave the post screen).
export default function PostItem({ post, authorHasPhoto = false, isOpen = false, onDeleted }) {
  const router = useRouter();
  const { user } = useCurrentUser();
  const canDelete = Boolean(user) && post.authorId === user.uid;
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const commentCount = post.commentCount ?? 0;
  const commentLabel = `${commentCount} ${commentCount === 1 ? 'comment' : 'comments'}`;

  // Opens the post screen (comments).
  function handleOpen() {
    router.push(`/post/${post.id}`);
  }

  // Deletes the post (with its reactions and comments) after the confirm dialog.
  async function handleConfirmDelete() {
    setDeleteError('');
    setIsDeleting(true);
    try {
      await deletePost(post.id);
      setIsConfirmingDelete(false);
      onDeleted?.();
    } catch (error) {
      setDeleteError(getErrorMessage(error));
      setIsConfirmingDelete(false);
      setIsDeleting(false);
    }
  }

  // The header and the post's content are separate tappable areas, side by side (never one inside
  // the other: on the web that would put a button inside a button). On a friend's post the header
  // opens their profile; on my own post it opens the post, like the content below it.
  const headerAction = !canDelete
    ? () => router.push(`/friend/${post.authorId}`)
    : isOpen
      ? undefined
      : handleOpen;

  const content = (
    <>
      <View style={styles.labels}>
        <PostTypeTag postType={post.postType} />
        {post.mood ? <MoodBadge mood={post.mood} /> : null}
      </View>

      <PostBody post={post} isSelectable={isOpen} />
    </>
  );

  return (
    <View style={styles.post}>
      <Pressable
        onPress={headerAction}
        disabled={!headerAction}
        style={({ pressed }) => [styles.header, canDelete && styles.headerWithDelete, pressed && styles.pressed]}
        accessibilityRole={headerAction ? 'button' : undefined}
        accessibilityHint={
          canDelete ? (headerAction ? 'Opens the post and its comments' : undefined) : `Opens @${post.authorUsername}’s profile`
        }
      >
        <ProfilePicture uid={post.authorId} hasPhoto={authorHasPhoto} size={40} username={post.authorUsername} />
        <View style={styles.headerText}>
          <Text style={styles.username} numberOfLines={1}>
            @{post.authorUsername}
          </Text>
          <Text style={styles.time}>{formatPostTime(post.createdAt)}</Text>
        </View>
      </Pressable>

      {isOpen ? (
        content
      ) : (
        <Pressable
          onPress={handleOpen}
          accessibilityRole="button"
          accessibilityHint="Opens the post and its comments"
          style={({ pressed }) => pressed && styles.pressed}
        >
          {content}
        </Pressable>
      )}

      <View style={styles.footer}>
        <EmotionButtons post={post} />
        <Pressable
          onPress={isOpen ? undefined : handleOpen}
          disabled={isOpen}
          style={styles.comments}
          accessibilityRole={isOpen ? 'text' : 'button'}
          accessibilityLabel={commentLabel}
        >
          <Feather name="message-square" size={16} color={COLORS.inkSoft} />
          <Text style={styles.count}>{commentCount}</Text>
        </Pressable>
      </View>
      <ErrorMessage message={deleteError} />

      {canDelete ? (
        <>
          <Pressable
            onPress={() => setIsConfirmingDelete(true)}
            style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Delete post"
          >
            <Feather name="trash-2" size={18} color={COLORS.inkSoft} />
          </Pressable>
          <ConfirmDialog
            isVisible={isConfirmingDelete}
            title="Delete this post?"
            message="It will be removed for everyone, with its reactions and comments. This can’t be undone. Posts can’t be edited, so to change it, delete it and write a new one."
            confirmLabel="Delete post"
            isDestructive
            isLoading={isDeleting}
            onConfirm={handleConfirmDelete}
            onCancel={() => setIsConfirmingDelete(false)}
          />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  post: { paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.line },
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  headerWithDelete: { paddingRight: MIN_TOUCH_SIZE },
  headerText: { flex: 1 },
  deleteButton: {
    position: 'absolute',
    top: SPACING.sm,
    right: 0,
    width: MIN_TOUCH_SIZE,
    height: MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  username: { ...TEXT_STYLES.label, color: COLORS.ink },
  time: { ...TEXT_STYLES.caption, color: COLORS.inkSoft },
  labels: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs, marginTop: SPACING.sm },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
  },
  count: { ...TEXT_STYLES.caption, color: COLORS.inkSoft },
  comments: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xxs,
    minWidth: MIN_TOUCH_SIZE,
    minHeight: MIN_TOUCH_SIZE,
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
});
