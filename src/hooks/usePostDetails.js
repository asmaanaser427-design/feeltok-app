// Everything the post screen needs, live: the post, its comments (oldest first, one page at a time),
// and the profiles of the people in it (so their profile pictures can be shown).
import { useEffect, useMemo, useState } from 'react';
import { listenToPost } from '../services/postService';
import { listenToProfiles } from '../services/profileService';
import { useComments } from './useComments';
import { getErrorMessage } from '../utils/errorMessages';

// Takes a postId. Returns { post, comments, profilesById, isLoading, errorText,
// hasMoreComments, isLoadingMoreComments, loadMoreComments }.
// post is null when it doesn't exist (for example, it was deleted).
export function usePostDetails(postId) {
  const [post, setPost] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [hasLoadedPost, setHasLoadedPost] = useState(false);
  const [postError, setPostError] = useState('');
  const {
    comments,
    isLoading: isCommentsLoading,
    hasMore: hasMoreComments,
    isLoadingMore: isLoadingMoreComments,
    loadMore: loadMoreComments,
    errorText: commentsError,
  } = useComments(postId);

  useEffect(() => {
    if (!postId) return undefined;
    return listenToPost(
      postId,
      (newPost) => {
        setPost(newPost);
        setHasLoadedPost(true);
      },
      (error) => {
        setPostError(getErrorMessage(error));
        setHasLoadedPost(true);
      }
    );
  }, [postId]);

  // The post's author plus everyone who commented (on the loaded pages), each once.
  const peopleKey = [...new Set([post?.authorId, ...comments.map((comment) => comment.authorId)])]
    .filter(Boolean)
    .sort()
    .join(',');
  useEffect(() => {
    if (!peopleKey) return undefined;
    return listenToProfiles(peopleKey.split(','), setProfiles, () => setProfiles([]));
  }, [peopleKey]);

  const profilesById = useMemo(() => Object.fromEntries(profiles.map((profile) => [profile.uid, profile])), [profiles]);

  return {
    post,
    comments,
    profilesById,
    isLoading: !hasLoadedPost || (isCommentsLoading && !commentsError),
    errorText: postError || commentsError,
    hasMoreComments,
    isLoadingMoreComments,
    loadMoreComments,
  };
}
