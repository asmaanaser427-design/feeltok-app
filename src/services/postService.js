// Firebase calls for posts (posts/{postId}).
// Posts are text only for now. createPost takes the post content as ONE object, so an optional
// photo can be added later ({ text, postType, mood, image }) without changing every caller.
import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { EMOTION_IDS } from '../constants/emotions';
import { POST_TYPE_IDS } from '../constants/postTypes';
import { validatePostText, validatePostType } from '../utils/validators';

// Every new post starts with zero reactions for each of the 6 emotions.
function createEmptyReactionCounts() {
  return Object.fromEntries(EMOTION_IDS.map((emotionId) => [emotionId, 0]));
}

// Creates a post. Takes the author ({ uid, username }) and the content ({ text, postType, mood }).
// mood may be null. Returns the new post's ID. Throws a readable Error if the content is invalid.
export async function createPost(author, { text, postType, mood }) {
  const cleanText = (text || '').trim();
  const inputError = validatePostType(postType, POST_TYPE_IDS) || validatePostText(cleanText);
  if (inputError) throw new Error(inputError);
  if (mood !== null && !EMOTION_IDS.includes(mood)) throw new Error('Choose one of the six moods.');

  const newPost = await addDoc(collection(db, 'posts'), {
    authorId: author.uid,
    authorUsername: author.username,
    text: cleanText,
    postType,
    mood,
    reactionCounts: createEmptyReactionCounts(),
    commentCount: 0,
    createdAt: serverTimestamp(),
  });
  return newPost.id;
}

// Turns a Firestore post document into a plain object. createdAt becomes a Date
// (or null for a moment while the server time is still being saved).
function toPost(snapshot) {
  const data = snapshot.data();
  return { id: snapshot.id, ...data, createdAt: data.createdAt ? data.createdAt.toDate() : null };
}

// Listens live to one user's newest limitCount posts, newest first (paging: see usePagedListener).
// Calls onPage({ items, hasMore }) now and on every change. Returns an unsubscribe function.
// One extra post is asked for, only to know whether there are more.
// Needs a Firestore index on posts: authorId (ascending) + createdAt (descending).
export function listenToUserPosts(uid, limitCount, onPage, onError) {
  const userPosts = query(
    collection(db, 'posts'),
    where('authorId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(limitCount + 1)
  );
  return onSnapshot(
    userPosts,
    (snapshot) =>
      onPage({ items: snapshot.docs.slice(0, limitCount).map(toPost), hasMore: snapshot.docs.length > limitCount }),
    onError
  );
}

const IN_QUERY_LIMIT = 30; // Firestore "in" queries accept at most 30 values

// Newest first; a post whose server time is still being saved (createdAt null) counts as newest.
function compareNewestFirst(postA, postB) {
  return (postB.createdAt?.getTime() ?? Infinity) - (postA.createdAt?.getTime() ?? Infinity);
}

// Listens live to my friends' posts for the Home feed: the newest limitCount across all friends.
// Firestore "in" queries take at most 30 IDs, so the friend IDs are split into groups of 30; each
// group gets its own live query (its newest limitCount + 1), and the groups are merged, sorted and cut.
// Calls onPage({ items, hasMore }) now and on every change. Returns an unsubscribe function.
// Uses the same index as listenToUserPosts (authorId ascending + createdAt descending).
export function listenToFriendsPosts(friendIds, limitCount, onPage, onError) {
  if (friendIds.length === 0) {
    onPage({ items: [], hasMore: false });
    return () => {};
  }
  const postsByGroup = [];
  const unsubscribers = [];
  const groupCount = Math.ceil(friendIds.length / IN_QUERY_LIMIT);
  for (let start = 0; start < friendIds.length; start += IN_QUERY_LIMIT) {
    const groupIndex = unsubscribers.length;
    const groupQuery = query(
      collection(db, 'posts'),
      where('authorId', 'in', friendIds.slice(start, start + IN_QUERY_LIMIT)),
      orderBy('createdAt', 'desc'),
      limit(limitCount + 1)
    );
    unsubscribers.push(
      onSnapshot(
        groupQuery,
        (snapshot) => {
          postsByGroup[groupIndex] = snapshot.docs.map(toPost);
          // Wait until every group has answered once, so the feed doesn't jump around while loading.
          if (postsByGroup.filter(Boolean).length < groupCount) return;
          const merged = postsByGroup.flat().sort(compareNewestFirst);
          onPage({ items: merged.slice(0, limitCount), hasMore: merged.length > limitCount });
        },
        onError
      )
    );
  }
  return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
}

// Listens live to one post. Calls onPost(post), or onPost(null) if it doesn't exist (e.g. it was deleted).
// Returns an unsubscribe function.
export function listenToPost(postId, onPost, onError) {
  return onSnapshot(
    doc(db, 'posts', postId),
    (snapshot) => onPost(snapshot.exists() ? toPost(snapshot) : null),
    onError
  );
}

const MAX_DELETE_WRITES = 500; // Firestore allows 500 writes in one batch

// Deletes a post with everything attached to it: its reactions and its comments.
// This is the ONE place for post cleanup (used by the Delete button, account deletion and, later,
// the admin panel). A future post photo would be deleted here too.
// Everything goes in ONE batch, so a post is never left half-deleted. The security rules only let
// the post's author remove other people's reactions and comments as part of deleting the post itself.
export async function deletePost(postId) {
  const postRef = doc(db, 'posts', postId);
  const [reactions, comments] = await Promise.all([
    getDocs(collection(db, 'posts', postId, 'reactions')),
    getDocs(collection(db, 'posts', postId, 'comments')),
  ]);
  const attachedDocs = [...reactions.docs, ...comments.docs];
  if (attachedDocs.length + 1 > MAX_DELETE_WRITES) {
    throw new Error('This post has too many reactions and comments to delete at once.');
  }

  const batch = writeBatch(db);
  attachedDocs.forEach((attached) => batch.delete(attached.ref));
  batch.delete(postRef);
  await batch.commit();
}
