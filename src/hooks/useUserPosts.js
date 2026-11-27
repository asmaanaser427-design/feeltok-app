// One user's posts, live and newest first, one page at a time (used for my posts on the Profile tab,
// a friend's profile and a user's page in the admin panel).
import { listenToUserPosts } from '../services/postService';
import { usePagedListener } from './usePagedListener';

const PAGE_SIZE = 20;

// Takes a uid (or null to load nothing). Returns { posts, hasMore, isLoading, isLoadingMore, loadMore, errorText }.
export function useUserPosts(uid) {
  const { items, ...paging } = usePagedListener(
    uid ? (limitCount, onPage, onError) => listenToUserPosts(uid, limitCount, onPage, onError) : null,
    uid || '',
    PAGE_SIZE
  );
  return { posts: items, ...paging };
}
