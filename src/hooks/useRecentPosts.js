// Admin dashboard: the newest posts from all users, live, one page at a time.
import { listenToRecentPosts } from '../services/adminService';
import { usePagedListener } from './usePagedListener';

const PAGE_SIZE = 20;

// Returns { posts, hasMore, isLoading, isLoadingMore, loadMore, errorText }.
export function useRecentPosts() {
  const { items, ...paging } = usePagedListener(listenToRecentPosts, 'recent', PAGE_SIZE);
  return { posts: items, ...paging };
}
