// Deleting an account: removes everything the user owns. Used by the user themselves (Settings) and
// by admins (admin panel). Both share deleteUserContent, so they always remove the same things.
import { collection, doc, getDocs, query, serverTimestamp, where, writeBatch } from 'firebase/firestore';
import { db } from '../config/firebase';
import { confirmCurrentPassword, deleteLogin } from './authService';
import { deleteChatMessages } from './chatService';
import { deleteComment, getMyComments } from './commentService';
import { deletePost } from './postService';
import { getPostIdsReactedTo, removeReaction } from './reactionService';

const BATCH_LIMIT = 450; // Firestore allows 500 writes per batch; stay safely below

// Deletes a list of document references in batches of up to 450.
async function deleteInBatches(refs) {
  for (let start = 0; start < refs.length; start += BATCH_LIMIT) {
    const batch = writeBatch(db);
    refs.slice(start, start + BATCH_LIMIT).forEach((ref) => batch.delete(ref));
    await batch.commit();
  }
}

// Returns the document references matching one "where" filter in a collection.
async function findRefs(collectionName, field, operator, value) {
  const snapshot = await getDocs(query(collection(db, collectionName), where(field, operator, value)));
  return snapshot.docs.map((document) => document.ref);
}

// Removes everything a user has in the database except their profile, username and picture:
// their reactions and comments on any post (keeping each post's counts right), their posts (with
// their reactions and comments, via deletePost), their friendships and their invite codes.
// Each step can safely run again if a previous attempt stopped halfway.
async function deleteUserContent(uid) {
  // One at a time, because each removal also takes 1 off that post's count.
  for (const postId of await getPostIdsReactedTo(uid)) {
    await removeReaction(postId, uid);
  }
  for (const comment of await getMyComments(uid)) {
    await deleteComment(comment.ref.parent.parent.id, comment.id);
  }
  for (const postRef of await findRefs('posts', 'authorId', '==', uid)) {
    await deletePost(postRef.id);
  }
  await deleteInBatches(await findRefs('friendships', 'members', 'array-contains', uid));
  await deleteInBatches(await findRefs('inviteCodes', 'ownerId', '==', uid));
}

// Deletes my chats with each friend. Must run before my friendships are deleted, because only friends
// can read a chat. Admins can't read chats, so an admin deleting an account skips this (the chats stay
// locked forever once the friendships are gone; written down in documentation.md).
async function deleteMyChats(uid) {
  for (const friendshipRef of await findRefs('friendships', 'members', 'array-contains', uid)) {
    await deleteChatMessages(friendshipRef.id);
  }
}

// Deletes MY account. Takes my uid, username and current password (Firebase needs a fresh login).
// Order matters: chats and content first, then my picture, username and profile together, and the
// login last, so a failure halfway never leaves a login with no profile.
export async function deleteAccount({ uid, username, currentPassword }) {
  await confirmCurrentPassword(currentPassword);
  await deleteMyChats(uid);
  await deleteUserContent(uid);

  const finalBatch = writeBatch(db);
  finalBatch.delete(doc(db, 'profileImages', uid));
  if (username) finalBatch.delete(doc(db, 'usernames', username));
  finalBatch.delete(doc(db, 'users', uid));
  await finalBatch.commit();

  await deleteLogin();
}

// ADMIN: deletes another user's account data. Takes their uid, username and joinedAt (their createdAt).
// Only the username and the two dates are kept, in deletedAccounts/{uid}, so the admin Users table
// can still list the account as "Deleted". Their private chats are NOT deleted: admins can't read
// chats, but once the friendships are gone nobody can read those messages any more.
// The free Firebase plan can't delete someone else's LOGIN from the app, so the last batch also
// writes deletedAccounts/{uid}: if that person logs in again, the app sees it and logs them out
// with a message. The admin then removes the login itself in the Firebase console (Authentication).
export async function deleteUserAccountAsAdmin({ uid, username, joinedAt = null }) {
  await deleteUserContent(uid);

  const finalBatch = writeBatch(db);
  finalBatch.delete(doc(db, 'profileImages', uid));
  if (username) finalBatch.delete(doc(db, 'usernames', username));
  finalBatch.delete(doc(db, 'users', uid));
  finalBatch.set(doc(db, 'deletedAccounts', uid), {
    username: username || null,
    joinedAt,
    deletedAt: serverTimestamp(),
  });
  await finalBatch.commit();
}
