// Firebase calls for emotion reactions (posts/{postId}/reactions/{uid}).
// One reaction per user per post: the document ID is the user's uid. The post keeps a running count
// per emotion in reactionCounts, so the feed never has to count reaction documents.
import {
  collectionGroup,
  doc,
  getDocs,
  increment,
  onSnapshot,
  query,
  runTransaction,
  where,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { EMOTION_IDS } from '../constants/emotions';

// Listens live to MY reaction on one post. Calls onEmotion(emotionId or null). Returns an unsubscribe function.
export function listenToMyReaction(postId, uid, onEmotion, onError) {
  return onSnapshot(
    doc(db, 'posts', postId, 'reactions', uid),
    (snapshot) => onEmotion(snapshot.exists() ? snapshot.data().emotion : null),
    onError
  );
}

// Taps an emotion on a post: adds my reaction, removes it if I tap the same one again, or switches it.
// Everything happens in ONE transaction: my reaction document and the post's counts always change
// together, so the counts stay correct even when friends react at the same moment.
// Returns my new emotion (or null if I removed it).
export async function toggleReaction(postId, uid, emotionId) {
  if (!EMOTION_IDS.includes(emotionId)) throw new Error('Choose one of the six emotions.');
  const postRef = doc(db, 'posts', postId);
  const reactionRef = doc(db, 'posts', postId, 'reactions', uid);

  return runTransaction(db, async (transaction) => {
    const postSnapshot = await transaction.get(postRef);
    if (!postSnapshot.exists()) throw new Error('This post was deleted.');
    const reactionSnapshot = await transaction.get(reactionRef);
    const previousEmotion = reactionSnapshot.exists() ? reactionSnapshot.data().emotion : null;
    const newEmotion = previousEmotion === emotionId ? null : emotionId;

    const countChanges = {};
    if (previousEmotion) countChanges[`reactionCounts.${previousEmotion}`] = increment(-1);
    if (newEmotion) countChanges[`reactionCounts.${newEmotion}`] = increment(1);
    transaction.update(postRef, countChanges);

    if (newEmotion) transaction.set(reactionRef, { emotion: newEmotion, userId: uid });
    else transaction.delete(reactionRef);
    return newEmotion;
  });
}

// Removes a user's reaction from one post (if there still is one) and takes 1 off that emotion's
// count, in ONE transaction. If the post is already gone, only the reaction is removed.
// Used for my own account deletion, and by admins deleting a user's account.
export async function removeReaction(postId, uid) {
  const postRef = doc(db, 'posts', postId);
  const reactionRef = doc(db, 'posts', postId, 'reactions', uid);
  await runTransaction(db, async (transaction) => {
    const postSnapshot = await transaction.get(postRef);
    const reactionSnapshot = await transaction.get(reactionRef);
    if (!reactionSnapshot.exists()) return;
    if (postSnapshot.exists()) {
      transaction.update(postRef, { [`reactionCounts.${reactionSnapshot.data().emotion}`]: increment(-1) });
    }
    transaction.delete(reactionRef);
  });
}

// Finds every post a user reacted to (used for account deletion). Returns the post IDs.
// Needs a collection-group index on reactions.userId.
export async function getPostIdsReactedTo(uid) {
  const snapshot = await getDocs(query(collectionGroup(db, 'reactions'), where('userId', '==', uid)));
  return snapshot.docs.map((reaction) => reaction.ref.parent.parent.id);
}
