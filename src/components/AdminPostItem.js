// Admin panel: one of a user's posts (text, post type, mood, date) with a Delete button, and below it
// the comments on that post, each with its own Delete button. Both ask for confirmation first.
// No editing. Deleting a post reuses deletePost (also removes its reactions and comments);
// deleting a comment reuses deleteComment (keeps the post's comment count right).
import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Link } from 'expo-router';
import AppButton from './AppButton';
import TextButton from './TextButton';
import ConfirmDialog from './ConfirmDialog';
import ErrorMessage from './ErrorMessage';
import LoadMoreButton from './LoadMoreButton';
import { useComments } from '../hooks/useComments';
import { deletePost } from '../services/postService';
import { deleteComment } from '../services/commentService';
import { getPostType } from '../constants/postTypes';
import { getEmotion } from '../constants/emotions';
import { formatFullDate } from '../utils/formatTime';
import { getErrorMessage } from '../utils/errorMessages';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';

// Props: post, hasAuthor (show the author with a link to their admin page, e.g. on the dashboard),
// hasComments (show the comments under the post; default true).
export default function AdminPostItem({ post, hasAuthor = false, hasComments = true }) {
  const {
    comments,
    isLoading: isCommentsLoading,
    errorText: commentsError,
    hasMore: hasMoreComments,
    isLoadingMore: isLoadingMoreComments,
    loadMore: loadMoreComments,
  } = useComments(hasComments ? post.id : null);
  const [pendingDelete, setPendingDelete] = useState(null); // { type: 'post' } or { type: 'comment', comment }
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorText, setErrorText] = useState('');

  const postType = getPostType(post.postType);
  const mood = getEmotion(post.mood);

  // Runs the delete chosen in the confirm dialog.
  async function handleConfirmDelete() {
    setErrorText('');
    setIsDeleting(true);
    try {
      if (pendingDelete.type === 'post') await deletePost(post.id);
      else await deleteComment(post.id, pendingDelete.comment.id);
    } catch (error) {
      setErrorText(getErrorMessage(error));
    } finally {
      setPendingDelete(null);
      setIsDeleting(false);
    }
  }

  const isPostDelete = pendingDelete?.type === 'post';

  return (
    <View style={styles.post}>
      <View style={styles.postHeader}>
        <Text style={styles.meta}>
          {hasAuthor ? (
            <Link href={`/admin/users/${post.authorId}`} style={styles.authorLink}>
              @{post.authorUsername}
            </Link>
          ) : null}
          {hasAuthor ? ' · ' : ''}
          {postType ? `${postType.label} post` : post.postType}
          {mood ? ` · feeling ${mood.label}` : ''}
          {` · ${formatFullDate(post.createdAt)}`}
        </Text>
        <View style={styles.deleteButton}>
          <AppButton title="Delete post" variant="danger" onPress={() => setPendingDelete({ type: 'post' })} />
        </View>
      </View>
      <Text style={styles.text} selectable>
        {post.text}
      </Text>
      <ErrorMessage message={errorText || commentsError} />

      {hasComments ? (
        <View style={styles.comments}>
          <Text style={styles.commentsTitle}>Comments ({post.commentCount ?? comments.length})</Text>
          {isCommentsLoading ? null : comments.length === 0 ? (
            <Text style={styles.empty}>No comments.</Text>
          ) : (
            comments.map((comment) => (
              <View key={comment.id} style={styles.comment}>
                <View style={styles.commentBody}>
                  <Text style={styles.commentMeta}>
                    @{comment.authorUsername} · {formatFullDate(comment.createdAt)}
                  </Text>
                  <Text style={styles.commentText} selectable>
                    {comment.text}
                  </Text>
                </View>
                <TextButton title="Delete" isDanger onPress={() => setPendingDelete({ type: 'comment', comment })} />
              </View>
            ))
          )}
          <LoadMoreButton
            title="Show more comments"
            hasMore={hasMoreComments}
            isLoading={isLoadingMoreComments}
            onPress={loadMoreComments}
          />
        </View>
      ) : null}

      <ConfirmDialog
        isVisible={Boolean(pendingDelete)}
        title={isPostDelete ? 'Delete this post?' : 'Delete this comment?'}
        message={
          isPostDelete
            ? 'The post and all its reactions and comments will be removed for everyone. This can’t be undone.'
            : `The comment by @${pendingDelete?.comment?.authorUsername ?? ''} will be removed for everyone. This can’t be undone.`
        }
        confirmLabel={isPostDelete ? 'Delete post' : 'Delete comment'}
        isDestructive
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  post: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS,
  },
  postHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACING.md },
  meta: { ...TEXT_STYLES.label, color: COLORS.inkSoft, flex: 1 },
  authorLink: { color: COLORS.accent },
  deleteButton: { minWidth: 140 },
  text: { ...TEXT_STYLES.body, color: COLORS.ink, marginTop: SPACING.xs },
  comments: { marginTop: SPACING.md, paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.line },
  commentsTitle: { ...TEXT_STYLES.label, color: COLORS.ink, marginBottom: SPACING.xxs },
  empty: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft },
  comment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  commentBody: { flex: 1 },
  commentMeta: { ...TEXT_STYLES.caption, color: COLORS.inkSoft },
  commentText: { ...TEXT_STYLES.bodySmall, color: COLORS.ink },
});
