// The Home feed: my friends' posts, live and newest first, one page at a time. It follows my friend
// list, so the feed changes by itself when a friend is added or removed.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useFriendList } from './useFriendList';
import { usePagedListener } from './usePagedListener';
import { listenToFriendsPosts } from '../services/postService';

const PAGE_SIZE = 20;

// Takes my uid. Returns { posts, friendsById, hasFriends, isLoading, isRefreshing, refresh,
// hasMore, isLoadingMore, loadMore, errorText }.
// friendsById lets each post know whether its author has a profile picture.
// refresh() reconnects to Firestore from the first page (used by pull to refresh).
export function useFriendsFeed(uid) {
  const { friends, friendIds, isLoading: isFriendListLoading, errorText: friendListError } = useFriendList(uid);
  const [refreshCount, setRefreshCount] = useState(0);
  const [isPullingToRefresh, setIsPullingToRefresh] = useState(false);

  // Listen again from the first page whenever the set of friends changes (or on pull to refresh).
  const friendIdsKey = [...friendIds].sort().join(',');
  const { items, isLoading, ...paging } = usePagedListener(
    isFriendListLoading
      ? null
      : (limitCount, onPage, onError) =>
          listenToFriendsPosts(friendIdsKey ? friendIdsKey.split(',') : [], limitCount, onPage, onError),
    `${friendIdsKey}|${refreshCount}`,
    PAGE_SIZE
  );

  // The pull-to-refresh spinner stops once the fresh first page has arrived.
  useEffect(() => {
    if (!isLoading) setIsPullingToRefresh(false);
  }, [isLoading]);

  const refresh = useCallback(() => {
    setIsPullingToRefresh(true);
    setRefreshCount((count) => count + 1);
  }, []);

  const friendsById = useMemo(() => Object.fromEntries(friends.map((friend) => [friend.uid, friend])), [friends]);

  return {
    ...paging,
    posts: items,
    friendsById,
    hasFriends: friendIds.length > 0,
    isLoading: isFriendListLoading || isLoading,
    isRefreshing: isPullingToRefresh,
    refresh,
    errorText: friendListError || paging.errorText,
  };
}
