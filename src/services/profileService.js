// Firebase calls for user profiles (users/{uid}) and profile pictures (profileImages/{uid}).
import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { getMyComments } from './commentService';
import { validateBio, validateUsername } from '../utils/validators';
import { EMOTION_IDS, MOOD_HISTORY_DAYS } from '../constants/emotions';
import { getRecentDays } from '../utils/formatTime';

const BATCH_LIMIT = 450; // Firestore allows 500 writes per batch; stay safely below

// Changes my username. In ONE transaction: the new name must be free; it is claimed, my old name is
// released, and my profile is updated. Then authorUsername is updated on all my posts and comments
// (in batches), so old posts and comments show the new name too.
// Returns the new username. Throws an Error on the "newUsername" field if it's invalid or taken.
export async function changeUsername(uid, currentUsername, newUsername) {
  const cleanUsername = (newUsername || '').trim().toLowerCase();
  const fieldError = (message) => Object.assign(new Error(message), { field: 'newUsername' });
  const usernameError = validateUsername(cleanUsername);
  if (usernameError) throw fieldError(usernameError);
  if (cleanUsername === currentUsername) throw fieldError('That’s already your username.');

  let step = 'swap usernames';
  try {
    const newNameRef = doc(db, 'usernames', cleanUsername);
    await runTransaction(db, async (transaction) => {
      const newNameSnapshot = await transaction.get(newNameRef);
      if (newNameSnapshot.exists()) throw fieldError('That username is taken. Try another one.');
      transaction.set(newNameRef, { uid });
      transaction.delete(doc(db, 'usernames', currentUsername));
      transaction.update(doc(db, 'users', uid), { username: cleanUsername });
    });

    step = 'read my posts';
    const myPosts = await getDocs(query(collection(db, 'posts'), where('authorId', '==', uid)));
    step = 'read my comments';
    const myComments = await getMyComments(uid);
    step = 'update my posts and comments';
    const myDocuments = [...myPosts.docs, ...myComments];
    for (let start = 0; start < myDocuments.length; start += BATCH_LIMIT) {
      const batch = writeBatch(db);
      myDocuments
        .slice(start, start + BATCH_LIMIT)
        .forEach((document) => batch.update(document.ref, { authorUsername: cleanUsername }));
      await batch.commit();
    }
    return cleanUsername;
  } catch (error) {
    // During development, say which step failed, to make permission problems easy to find.
    if (__DEV__ && !error.field) console.warn(`changeUsername failed at "${step}":`, error.code, error.message);
    throw error;
  }
}

// Reads users/{uid} once. Returns the profile object, or null if it doesn't exist.
export async function getUserProfile(uid) {
  const snapshot = await getDoc(doc(db, 'users', uid));
  return snapshot.exists() ? { uid, ...snapshot.data() } : null;
}

// Listens to users/{uid} live. Calls onProfile(profile) now and on every change
// (profile is null if the document doesn't exist yet). Returns an unsubscribe function.
export function listenToUserProfile(uid, onProfile, onError) {
  return onSnapshot(
    doc(db, 'users', uid),
    (snapshot) => onProfile(snapshot.exists() ? { uid, ...snapshot.data() } : null),
    onError
  );
}

const IN_QUERY_LIMIT = 30; // Firestore "in" queries accept at most 30 values

// Listens live to the profiles of several users (e.g. my friends). Firestore "in" queries take at
// most 30 IDs, so the IDs are split into groups of 30 and each group is listened to separately;
// the results are merged. Calls onProfiles(profiles) on every change. Returns an unsubscribe function.
export function listenToProfiles(uids, onProfiles, onError) {
  if (uids.length === 0) {
    onProfiles([]);
    return () => {};
  }
  const profilesByGroup = [];
  const unsubscribers = [];
  for (let start = 0; start < uids.length; start += IN_QUERY_LIMIT) {
    const groupIndex = unsubscribers.length;
    const group = uids.slice(start, start + IN_QUERY_LIMIT);
    const groupQuery = query(collection(db, 'users'), where(documentId(), 'in', group));
    unsubscribers.push(
      onSnapshot(
        groupQuery,
        (snapshot) => {
          profilesByGroup[groupIndex] = snapshot.docs.map((profile) => ({ uid: profile.id, ...profile.data() }));
          onProfiles(profilesByGroup.flat());
        },
        onError
      )
    );
  }
  return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
}

// Saves my bio (max 200 characters; empty is allowed). Throws a readable Error if it's too long.
export async function updateBio(uid, bio) {
  const cleanBio = (bio || '').trim();
  const bioError = validateBio(cleanBio);
  if (bioError) throw new Error(bioError);
  await updateDoc(doc(db, 'users', uid), { bio: cleanBio });
}

// Saves my current mood: one of the 6 emotion ids, or null to clear it.
// Choosing a mood also records it as today's mood in my mood history (the emotion index): a map of
// day keys to moods ({ "2026-12-03": "happy" }) on my profile. If I change mood twice in a day, the
// last one counts. Days older than the last 7 are dropped, so the map never holds more than 7 days.
// Read and write happen in one transaction so two quick changes can't overwrite each other's history.
// Clearing the mood leaves the history as it is.
export async function updateMood(uid, mood) {
  if (mood !== null && !EMOTION_IDS.includes(mood)) throw new Error('Choose one of the six moods.');
  const profileRef = doc(db, 'users', uid);
  if (mood === null) {
    await updateDoc(profileRef, { mood });
    return;
  }
  const recentDayKeys = getRecentDays(MOOD_HISTORY_DAYS).map((day) => day.key);
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(profileRef);
    const oldHistory = snapshot.data()?.moodHistory || {};
    const moodHistory = {};
    recentDayKeys.forEach((dayKey) => {
      if (EMOTION_IDS.includes(oldHistory[dayKey])) moodHistory[dayKey] = oldHistory[dayKey];
    });
    moodHistory[recentDayKeys[recentDayKeys.length - 1]] = mood;
    transaction.update(profileRef, { mood, moodHistory });
  });
}

// Saves a new profile picture (base64 text) and marks the profile as having a photo.
// Both writes go in one batch, so the picture and the hasPhoto flag never disagree.
export async function saveProfilePicture(uid, base64) {
  const batch = writeBatch(db);
  batch.set(doc(db, 'profileImages', uid), { data: base64 });
  batch.update(doc(db, 'users', uid), { hasPhoto: true });
  await batch.commit();
}

// Reads a user's profile picture. Returns the base64 text, or null if they have none.
export async function getProfilePicture(uid) {
  const snapshot = await getDoc(doc(db, 'profileImages', uid));
  return snapshot.exists() ? snapshot.data().data : null;
}

// Checks whether an admin deleted this account (deletedAccounts/{uid} exists). Returns true/false.
export async function isAccountDeletedByAdmin(uid) {
  return (await getDoc(doc(db, 'deletedAccounts', uid))).exists();
}
