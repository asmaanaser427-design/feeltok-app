// Post screen: one post (with reactions) and its comments, oldest first, which scroll; the box to add a
// comment stays pinned at the bottom (above the keyboard), so it's always in reach.
// I can delete only my own comments (after confirming); moderating others' comments is for admins.
import { useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Screen from '../../src/components/Screen';
import PostItem from '../../src/components/PostItem';
import CommentItem from '../../src/components/CommentItem';
import LoadMoreButton from '../../src/components/LoadMoreButton';
import AppTextInput from '../../src/components/AppTextInput';
import AppButton from '../../src/components/AppButton';
import Loader from '../../src/components/Loader';
import EmptyMessage from '../../src/components/EmptyMessage';
import ErrorMessage from '../../src/components/ErrorMessage';
import SuccessMessage from '../../src/components/SuccessMessage';
import ConfirmDialog from '../../src/components/ConfirmDialog';
import { useCurrentUser } from '../../src/hooks/useCurrentUser';
import { usePostDetails } from '../../src/hooks/usePostDetails';
import { addComment, deleteComment } from '../../src/services/commentService';
import { getErrorMessage } from '../../src/utils/errorMessages';
import { MAX_COMMENT_LENGTH } from '../../src/utils/validators';
import { COLORS } from '../../src/theme/colors';
import { TEXT_STYLES } from '../../src/theme/typography';
import { SPACING, SCREEN_PADDING } from '../../src/theme/spacing';

// The post screen. The post ID comes from the address: /post/{id}.
export default function PostScreen() {
  const { id: postId } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, profile } = useCurrentUser();
  const {
    post,
    comments,
    profilesById,
    isLoading,
    errorText,
    hasMoreComments,
    isLoadingMoreComments,
    loadMoreComments,
  } = usePostDetails(postId);

  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [doneText, setDoneText] = useState('');
  const scrollRef = useRef(null);
  const shouldScrollToEnd = useRef(false);

  // Goes back to where I came from (or Home if the post was opened directly by its address).
  function handleBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  // Sends my comment; the live list shows it straight away.
  async function handleSendComment() {
    setCommentError('');
    setIsSending(true);
    try {
      await addComment(postId, { uid: user.uid, username: profile.username }, commentText);
      setCommentText('');
      shouldScrollToEnd.current = true;
    } catch (error) {
      setCommentError(getErrorMessage(error));
    } finally {
      setIsSending(false);
    }
  }

  // Deletes the comment chosen in the confirm dialog.
  async function handleConfirmDelete() {
    setDeleteError('');
    setDoneText('');
    setIsDeleting(true);
    try {
      await deleteComment(postId, commentToDelete.id);
      setDoneText('Comment deleted.');
    } catch (error) {
      setDeleteError(getErrorMessage(error));
    } finally {
      setCommentToDelete(null);
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return (
      <Screen onBack={handleBack}>
        <Loader />
      </Screen>
    );
  }

  if (!post) {
    return (
      <Screen onBack={handleBack} isCentered>
        {errorText ? (
          <ErrorMessage message={errorText} />
        ) : (
          <EmptyMessage title="This post isn’t here any more." message="It may have been deleted." />
        )}
      </Screen>
    );
  }

  const canSend = Boolean(profile) && commentText.trim().length > 0 && !isSending;

  return (
    <Screen onBack={handleBack}>
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => {
          // After sending a comment, scroll down so I can see it at the end of the list.
          if (!shouldScrollToEnd.current) return;
          shouldScrollToEnd.current = false;
          scrollRef.current?.scrollToEnd({ animated: true });
        }}
      >
        <PostItem
          post={post}
          authorHasPhoto={Boolean(profilesById[post.authorId]?.hasPhoto)}
          isOpen
          onDeleted={handleBack}
        />

        <Text style={styles.sectionTitle}>
          Comments{post.commentCount > 0 ? ` (${post.commentCount})` : ''}
        </Text>
        <ErrorMessage message={errorText || deleteError} />
        <SuccessMessage message={doneText} />
        {comments.length === 0 ? (
          <Text style={styles.emptyText}>No comments yet. Say something kind.</Text>
        ) : (
          comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              authorHasPhoto={Boolean(profilesById[comment.authorId]?.hasPhoto)}
              canDelete={comment.authorId === user?.uid}
              onDelete={setCommentToDelete}
              onOpenAuthor={
                comment.authorId === user?.uid ? undefined : () => router.push(`/friend/${comment.authorId}`)
              }
            />
          ))
        )}
        <LoadMoreButton
          title="Show more comments"
          hasMore={hasMoreComments}
          isLoading={isLoadingMoreComments}
          onPress={loadMoreComments}
        />
      </ScrollView>

      <View style={[styles.commentBox, { paddingBottom: Math.max(0, insets.bottom - SCREEN_PADDING) }]}>
        <AppTextInput
          accessibilityLabel="Your comment"
          placeholder="Write a comment…"
          value={commentText}
          onChangeText={(text) => {
            setCommentText(text);
            setCommentError('');
            setDoneText('');
          }}
          autoCapitalize="sentences"
          multiline
          isCompact
          maxLength={MAX_COMMENT_LENGTH}
          showCounter
          error={commentError}
          editable={!isSending}
        />
        <AppButton title="Comment" onPress={handleSendComment} isLoading={isSending} isDisabled={!canSend} />
      </View>

      <ConfirmDialog
        isVisible={Boolean(commentToDelete)}
        title="Delete this comment?"
        message="It will be removed for everyone. This can’t be undone."
        confirmLabel="Delete comment"
        isDestructive
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setCommentToDelete(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { ...TEXT_STYLES.subheading, color: COLORS.ink, marginTop: SPACING.lg },
  emptyText: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft, marginTop: SPACING.xs },
  scroll: { flex: 1 },
  commentBox: {
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    backgroundColor: COLORS.paper,
  },
});
