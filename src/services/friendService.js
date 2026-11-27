// Firebase calls for invite codes (inviteCodes/{CODE}) and friendships (friendships/{uidA_uidB}).
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { deleteChatMessages } from './chatService';
import { generateInviteCode, normalizeInviteCode, validateInviteCode } from '../utils/validators';

const MAX_CODE_ATTEMPTS = 5;

// The friendship document ID: both user IDs sorted and joined with "_", so the same two people
// always get the same ID (and can't become friends twice).
export function getFriendshipId(uidA, uidB) {
  return [uidA, uidB].sort().join('_');
}

// Listens live to whether I'm friends with one person. Calls onIsFriend(true/false) now and on every
// change (e.g. one of us removes the other). Returns an unsubscribe function.
export function listenToFriendship(myUid, otherUid, onIsFriend, onError) {
  return onSnapshot(
    doc(db, 'friendships', getFriendshipId(myUid, otherUid)),
    (snapshot) => onIsFriend(snapshot.exists()),
    onError
  );
}

// Listens to all my friendships. Calls onFriendIds(ids) with my friends' user IDs, now and whenever
// a friend is added or removed. Returns an unsubscribe function.
export function listenToMyFriendIds(uid, onFriendIds, onError) {
  const myFriendships = query(collection(db, 'friendships'), where('members', 'array-contains', uid));
  return onSnapshot(
    myFriendships,
    (snapshot) => {
      const friendIds = snapshot.docs.map((friendship) =>
        friendship.data().members.find((memberId) => memberId !== uid)
      );
      onFriendIds(friendIds);
    },
    onError
  );
}

// Ends a friendship: both people stop seeing each other's posts, and our chat is deleted.
// The chat goes first, because once the friendship is gone nobody may read it (so nobody could find
// its messages to delete them). If this stops halfway, we're still friends and Remove can run again.
export async function removeFriend(myUid, friendUid) {
  const friendshipId = getFriendshipId(myUid, friendUid);
  await deleteChatMessages(friendshipId);
  await deleteDoc(doc(db, 'friendships', friendshipId));
}

// Listens to my current unused invite code. Calls onCode(code) with the code text, or null if I have
// none (e.g. my last one was just used). Returns an unsubscribe function.
export function listenToMyInviteCode(uid, onCode, onError) {
  const myUnusedCodes = query(
    collection(db, 'inviteCodes'),
    where('ownerId', '==', uid),
    where('usedBy', '==', null),
    limit(1)
  );
  return onSnapshot(myUnusedCodes, (snapshot) => onCode(snapshot.empty ? null : snapshot.docs[0].id), onError);
}

// Creates a new invite code for me. The code is the document ID, so it is unique: if a random code
// already exists, another one is tried. Returns the new code.
export async function createInviteCode(uid) {
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
    const code = generateInviteCode();
    const codeRef = doc(db, 'inviteCodes', code);
    const wasCreated = await runTransaction(db, async (transaction) => {
      const existing = await transaction.get(codeRef);
      if (existing.exists()) return false;
      transaction.set(codeRef, { ownerId: uid, usedBy: null, createdAt: serverTimestamp() });
      return true;
    });
    if (wasCreated) return code;
  }
  throw new Error('We couldn’t make a code right now. Try again.');
}

// Swaps my unused code for a fresh one (e.g. if I shared it with the wrong person). The new code is
// made first, then the old one is deleted, so I'm never left without a code. Returns the new code.
export async function replaceInviteCode(uid, oldCode) {
  const newCode = await createInviteCode(uid);
  if (oldCode) await deleteDoc(doc(db, 'inviteCodes', oldCode));
  return newCode;
}

// Redeems a friend's invite code and makes us friends. Everything happens in ONE transaction:
// the code must exist, be unused and not be mine, and we must not already be friends.
// Then the code is marked as used and the friendship is created together.
// Returns the new friend's username. Throws an Error with a friendly message otherwise.
export async function redeemInviteCode(typedCode, myUid) {
  const code = normalizeInviteCode(typedCode);
  const codeError = validateInviteCode(code);
  if (codeError) throw new Error(codeError);

  const codeRef = doc(db, 'inviteCodes', code);
  return runTransaction(db, async (transaction) => {
    const codeSnapshot = await transaction.get(codeRef);
    if (!codeSnapshot.exists()) throw new Error('We couldn’t find that code. Check it with your friend and try again.');

    const { ownerId, usedBy } = codeSnapshot.data();
    if (ownerId === myUid) throw new Error('That’s your own code. Share it with a friend instead.');
    if (usedBy) throw new Error('That code was already used. Ask your friend for a new one.');

    const ownerSnapshot = await transaction.get(doc(db, 'users', ownerId));
    const friendUsername = ownerSnapshot.exists() ? ownerSnapshot.data().username : 'your friend';

    const friendshipRef = doc(db, 'friendships', getFriendshipId(myUid, ownerId));
    const friendshipSnapshot = await transaction.get(friendshipRef);
    if (friendshipSnapshot.exists()) throw new Error(`You’re already friends with @${friendUsername}.`);

    transaction.update(codeRef, { usedBy: myUid });
    transaction.set(friendshipRef, { members: [myUid, ownerId].sort(), createdAt: serverTimestamp() });
    return friendUsername;
  });
}
