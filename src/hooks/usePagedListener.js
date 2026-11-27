// Shared paging for live lists. Every list in the app and the admin panel uses this: it listens to
// the first page, and "Load more" asks Firestore for a bigger page (20 → 40 → 60 …) on the same live
// query, so new and changed items still appear by themselves. Firestore keeps the already-loaded
// items cached, so a bigger page only downloads the new ones.
import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../utils/errorMessages';

// Takes:
// - subscribe(limitCount, onPage, onError): starts a live query for the first limitCount items and
//   returns an unsubscribe function. onPage({ items, hasMore }) must be called on every change.
//   Pass null to pause (nothing is loaded).
// - key: a string that identifies the query (e.g. the uid or search text). When it changes, the list
//   starts again from the first page.
// - pageSize: how many items each page adds.
// Returns { items, hasMore, isLoading, isLoadingMore, loadMore, errorText }.
export function usePagedListener(subscribe, key, pageSize) {
  const [paging, setPaging] = useState({ key, limitCount: pageSize });
  const [page, setPage] = useState({ key: null, items: [], hasMore: false });
  const [errorText, setErrorText] = useState('');
  const subscribeRef = useRef(subscribe);
  subscribeRef.current = subscribe;

  const limitCount = paging.key === key ? paging.limitCount : pageSize;
  const isPaused = !subscribe;

  useEffect(() => {
    if (isPaused) return undefined;
    setErrorText('');
    return subscribeRef.current(
      limitCount,
      ({ items, hasMore }) => setPage({ key, limitCount, items, hasMore }),
      (error) => {
        setErrorText(getErrorMessage(error));
        setPage((current) => ({ ...current, key, limitCount }));
      }
    );
  }, [key, limitCount, isPaused]);

  const isLoading = page.key !== key;
  const isLoadingMore = !isLoading && page.limitCount !== limitCount;

  // Asks for one more page (does nothing while a page is loading or when there is nothing more).
  const loadMore = useCallback(() => {
    if (isLoading || isLoadingMore || !page.hasMore) return;
    setPaging({ key, limitCount: limitCount + pageSize });
  }, [isLoading, isLoadingMore, page.hasMore, key, limitCount, pageSize]);

  return {
    items: isLoading && page.key === null ? [] : page.items,
    hasMore: page.hasMore,
    isLoading,
    isLoadingMore,
    loadMore,
    errorText,
  };
}
