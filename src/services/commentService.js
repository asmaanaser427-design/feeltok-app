// Firebase calls for comments (posts/{postId}/comments/{commentId}).
// Comments can't be edited, only deleted. The post keeps commentCount in step with its comments:
// every add or delete changes the comment and the count in ONE batch.
import {
  collection,
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { validateCommentText } from '../utils/validators';

// Turns a Firestore comment into a plain object (createdAt becomes a Date, or null while saving).
function toComment(snapshot) {
  const data = snapshot.data();
  return { id: snapshot.id, ...data, createdAt: data.createdAt ? data.createdAt.toDate() : null };
}

// Listens live to a post's first limitCount comments, oldest first (paging: see usePagedListener).
// Calls onPage({ items, hasMore }). Returns an unsubscribe function.
export function listenToComments(postId, limitCount, onPage, onError) {
  const postComments = query(
    collection(db, 'posts', postId, 'comments'),
    orderBy('createdAt', 'asc'),
    limit(limitCount + 1)
  );
  return onSnapshot(
    postComments,
    (snapshot) =>
      onPage({ items: snapshot.docs.slice(0, limitCount).map(toComment), hasMore: snapshot.docs.length > limitCount }),
    onError
  );
}

// Adds a comment as me ({ uid, username }) and adds 1 to the post's commentCount, in one batch.
// Throws a readable Error if the text is empty or longer than 300 characters.
export async function addComment(postId, author, text) {
  const cleanText = (text || '').trim();
  const textError = validateCommentText(cleanText);
  if (textError) throw new Error(textError);

  const batch = writeBatch(db);
  batch.set(doc(collection(db, 'posts', postId, 'comments')), {
    authorId: author.uid,
    authorUsername: author.username,
    text: cleanText,
    createdAt: serverTimestamp(),
  });
  batch.update(doc(db, 'posts', postId), { commentCount: increment(1) });
  await batch.commit();
}

// Deletes one comment and takes 1 off the post's commentCount, in one batch.
// Allowed for the comment's own author and for admins (checked by the security rules).
// If the post itself is already gone, only the comment is deleted.
export async function deleteComment(postId, commentId) {
  const postRef = doc(db, 'posts', postId);
  const batch = writeBatch(db);
  batch.delete(doc(db, 'posts', postId, 'comments', commentId));
  if ((await getDoc(postRef)).exists()) batch.update(postRef, { commentCount: increment(-1) });
  await batch.commit();
}

// Finds every comment a user wrote, on any post (used for username changes and account deletion).
// Returns the comment documents. Needs a collection-group index on comments.authorId.
export async function getMyComments(uid) {
  const snapshot = await getDocs(query(collectionGroup(db, 'comments'), where('authorId', '==', uid)));
  return snapshot.docs;
}
