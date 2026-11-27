// Firebase calls used only by the admin panel (web, /admin). Every write here is also checked by the
// security rules, which only allow it for accounts with role "admin".
// Deleting posts reuses deletePost (postService) and deleting comments reuses deleteComment
// (commentService), so the cleanup and counts work the same as in the app.
import {
  collection,
  doc,
  getCountFromServer,
  limit,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../config/firebase';

// Reads the dashboard numbers with Firestore count queries (no documents are downloaded).
// Returns { totalUsers, totalPosts, blockedUsers }.
export async function getDashboardCounts() {
  const [users, posts, blocked] = await Promise.all([
    getCountFromServer(collection(db, 'users')),
    getCountFromServer(collection(db, 'posts')),
    getCountFromServer(query(collection(db, 'users'), where('blocked', '==', true))),
  ]);
  return {
    totalUsers: users.data().count,
    totalPosts: posts.data().count,
    blockedUsers: blocked.data().count,
  };
}

// Turns a users document into a plain object for the users table (createdAt becomes a Date).
function toUserRow(user) {
  const data = user.data();
  return { uid: user.id, ...data, createdAt: data.createdAt ? data.createdAt.toDate() : null };
}

// A very high Unicode character: "username <= search + it" matches every username that starts with search.
const SEARCH_END_CHARACTER = String.fromCharCode(0xf8ff);

// Listens live to users for the users table, one page at a time (paging: see usePagedListener).
// With no search text: newest joined first. With search text: usernames that START with it, in
// alphabetical order (usernames are lowercase, so the search is lowercased too).
// Calls onPage({ items, hasMore }). Returns an unsubscribe function.
export function listenToUsers(searchText, limitCount, onPage, onError) {
  const search = (searchText || '').trim().toLowerCase().replace(/^@/, '');
  const usersQuery = search
    ? query(
        collection(db, 'users'),
        where('username', '>=', search),
        where('username', '<=', search + SEARCH_END_CHARACTER),
        orderBy('username'),
        limit(limitCount + 1)
      )
    : query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(limitCount + 1));
  return onSnapshot(
    usersQuery,
    (snapshot) =>
      onPage({ items: snapshot.docs.slice(0, limitCount).map(toUserRow), hasMore: snapshot.docs.length > limitCount }),
    onError
  );
}

// Turns a Firestore Timestamp (or nothing) into a Date (or null).
function toDate(value) {
  return value && typeof value.toDate === 'function' ? value.toDate() : null;
}

// Listens live to accounts that admins deleted (deletedAccounts). Calls onDeleted(accounts), each
// { uid, username, createdAt (joined), deletedAt, isDeleted: true }. Returns an unsubscribe function.
export function listenToDeletedAccounts(onDeleted, onError) {
  return onSnapshot(
    collection(db, 'deletedAccounts'),
    (snapshot) =>
      onDeleted(
        snapshot.docs.map((account) => {
          const data = account.data();
          return {
            uid: account.id,
            username: data.username || null,
            createdAt: toDate(data.joinedAt),
            deletedAt: toDate(data.deletedAt),
            isDeleted: true,
          };
        })
      ),
    onError
  );
}

// Listens live to one deleted-account record. Calls onAccount(account or null). Returns an unsubscribe function.
export function listenToDeletedAccount(uid, onAccount, onError) {
  return onSnapshot(
    doc(db, 'deletedAccounts', uid),
    (snapshot) => {
      if (!snapshot.exists()) return onAccount(null);
      const data = snapshot.data();
      return onAccount({
        uid,
        username: data.username || null,
        createdAt: toDate(data.joinedAt),
        deletedAt: toDate(data.deletedAt),
        isDeleted: true,
      });
    },
    onError
  );
}

// Blocks or unblocks a user (only the "blocked" field changes). The rules stop admins blocking themselves.
export async function setUserBlocked(uid, isBlocked) {
  await updateDoc(doc(db, 'users', uid), { blocked: isBlocked });
}

// Listens live to the newest limitCount posts from all users (for the dashboard), newest first.
// Calls onPage({ items, hasMore }). Returns an unsubscribe function.
export function listenToRecentPosts(limitCount, onPage, onError) {
  const recentPosts = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(limitCount + 1));
  return onSnapshot(
    recentPosts,
    (snapshot) =>
      onPage({
        items: snapshot.docs.slice(0, limitCount).map((post) => {
          const data = post.data();
          return { id: post.id, ...data, createdAt: data.createdAt ? data.createdAt.toDate() : null };
        }),
        hasMore: snapshot.docs.length > limitCount,
      }),
    onError
  );
}
