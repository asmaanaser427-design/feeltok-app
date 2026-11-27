// One post's comments, live and oldest first, one page at a time (the post screen and the admin panel).
import { listenToComments } from '../services/commentService';
import { usePagedListener } from './usePagedListener';

const PAGE_SIZE = 30;

// Takes a postId (or null to load nothing). Returns { comments, hasMore, isLoading, isLoadingMore, loadMore, errorText }.
export function useComments(postId) {
  const { items, ...paging } = usePagedListener(
    postId ? (limitCount, onPage, onError) => listenToComments(postId, limitCount, onPage, onError) : null,
    postId || '',
    PAGE_SIZE
  );
  return { comments: items, ...paging };
}
