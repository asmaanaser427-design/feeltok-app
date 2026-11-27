// Admin panel: the users table, live and one page at a time, with an optional username search.
// Accounts an admin deleted (deletedAccounts) are mixed in, so they stay listed as "Deleted".
import { useEffect, useMemo, useState } from 'react';
import { listenToUsers, listenToDeletedAccounts } from '../services/adminService';
import { usePagedListener } from './usePagedListener';
import { getErrorMessage } from '../utils/errorMessages';

const PAGE_SIZE = 25;

// Takes the search text ('' for everyone). Returns { users, hasMore, isLoading, isLoadingMore,
// loadMore, errorText }. Deleted accounts have isDeleted: true.
export function useAdminUsers(searchText) {
  const search = (searchText || '').trim().toLowerCase().replace(/^@/, '');
  const { items: activeUsers, ...paging } = usePagedListener(
    (limitCount, onPage, onError) => listenToUsers(search, limitCount, onPage, onError),
    search,
    PAGE_SIZE
  );
  const [deletedUsers, setDeletedUsers] = useState([]);
  const [hasLoadedDeleted, setHasLoadedDeleted] = useState(false);
  const [deletedError, setDeletedError] = useState('');

  // Deleted accounts are few (only username and dates each), so they are loaded all at once.
  useEffect(
    () =>
      listenToDeletedAccounts(
        (accounts) => {
          setDeletedUsers(accounts);
          setHasLoadedDeleted(true);
        },
        (error) => {
          setDeletedError(getErrorMessage(error));
          setHasLoadedDeleted(true);
        }
      ),
    []
  );

  // Mix deleted accounts into the page in the same order as the users:
  // - searching: deleted usernames that start with the search, everything A–Z;
  // - not searching: newest joined first, only within the dates already loaded (the rest come with
  //   later pages), so the table never jumps around.
  const users = useMemo(() => {
    if (search) {
      const matches = deletedUsers.filter((account) => (account.username || '').startsWith(search));
      return [...activeUsers, ...matches].sort((userA, userB) => (userA.username || '').localeCompare(userB.username || ''));
    }
    const oldestLoaded = activeUsers.length > 0 ? activeUsers[activeUsers.length - 1].createdAt : null;
    const visibleDeleted = deletedUsers.filter(
      (account) => !paging.hasMore || (account.createdAt && oldestLoaded && account.createdAt >= oldestLoaded)
    );
    return [...activeUsers, ...visibleDeleted].sort(
      (userA, userB) => (userB.createdAt?.getTime() ?? 0) - (userA.createdAt?.getTime() ?? 0)
    );
  }, [search, activeUsers, deletedUsers, paging.hasMore]);

  return {
    ...paging,
    users,
    isLoading: paging.isLoading || !hasLoadedDeleted,
    errorText: paging.errorText || deletedError,
  };
}
