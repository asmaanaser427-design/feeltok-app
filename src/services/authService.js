// Firebase calls for signing up, logging in and out, resetting a password,
// and changing the password or email from Settings.
// Screens call these functions; they never talk to Firebase directly.
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  verifyBeforeUpdateEmail,
} from 'firebase/auth';
import { doc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { validateEmail, validatePassword } from '../utils/validators';

// Creates an Error that belongs to one form field, so the screen can show it beside that field.
export function createFieldError(field, message) {
  const error = new Error(message);
  error.field = field;
  return error;
}

// Signs up a new user with a unique username.
// Takes { email, password, username }. Returns the new profile. Throws a field error if the username is taken.
export async function registerUser({ email, password, username }) {
  const cleanUsername = username.trim().toLowerCase();
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);

  // Claim the username and create the profile in ONE transaction. The usernames/{name} document ID
  // is the username itself, so if it already exists someone else owns it and nothing is written.
  // Reading needs a logged-in user, which is why the account is created first.
  try {
    const usernameRef = doc(db, 'usernames', cleanUsername);
    const userRef = doc(db, 'users', user.uid);
    const profile = await runTransaction(db, async (transaction) => {
      const usernameSnapshot = await transaction.get(usernameRef);
      if (usernameSnapshot.exists()) {
        throw createFieldError('username', 'That username is taken. Try another one.');
      }
      const newProfile = {
        username: cleanUsername,
        bio: '',
        mood: null,
        hasPhoto: false,
        role: 'user',
        blocked: false,
        createdAt: serverTimestamp(),
      };
      transaction.set(usernameRef, { uid: user.uid });
      transaction.set(userRef, newProfile);
      return newProfile;
    });
    return profile;
  } catch (error) {
    // Undo the half-made account so the email can be used again with a different username.
    await deleteUser(user).catch(() => signOut(auth));
    throw error;
  }
}

// Logs in with email and password. Returns the Firebase user.
export async function loginUser(email, password) {
  const { user } = await signInWithEmailAndPassword(auth, (email || '').trim(), password);
  return user;
}

// Logs the current user out.
export function logoutUser() {
  return signOut(auth);
}

// Sends Firebase's password reset email. Unknown emails are NOT reported as errors,
// so nobody can use this screen to find out who has an account.
export async function sendResetEmail(email) {
  const emailError = validateEmail(email);
  if (emailError) throw createFieldError('email', emailError);
  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
  }
}

// Calls callback(user) now and every time the login state changes. Returns an unsubscribe function.
export function listenToAuthChanges(callback) {
  return onAuthStateChanged(auth, callback);
}

// Firebase only allows sensitive changes (password, email, deleting the account) right after
// a fresh login, so we ask for the current password and log in again behind the scenes first.
// A wrong password is reported on the "currentPassword" field.
export async function confirmCurrentPassword(currentPassword) {
  if (!currentPassword) throw createFieldError('currentPassword', 'Enter your current password.');
  const user = auth.currentUser;
  try {
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, currentPassword));
  } catch (error) {
    if (['auth/invalid-credential', 'auth/wrong-password'].includes(error.code)) {
      throw createFieldError('currentPassword', 'That password isn’t right. Try again.');
    }
    throw error;
  }
}

// Changes my password after checking the current one.
export async function changePassword(currentPassword, newPassword) {
  const passwordError = validatePassword(newPassword);
  if (passwordError) throw createFieldError('newPassword', passwordError);
  if (newPassword === currentPassword) {
    throw createFieldError('newPassword', 'Choose a password that’s different from your current one.');
  }
  await confirmCurrentPassword(currentPassword);
  await updatePassword(auth.currentUser, newPassword);
}

// Starts changing my email: after checking the current password, Firebase emails a link to the NEW
// address. The email only changes once that link is clicked (so nobody can switch to an address
// they don't own).
export async function requestEmailChange(currentPassword, newEmail) {
  const cleanEmail = (newEmail || '').trim();
  const emailError = validateEmail(cleanEmail);
  if (emailError) throw createFieldError('newEmail', emailError);
  if (cleanEmail.toLowerCase() === (auth.currentUser.email || '').toLowerCase()) {
    throw createFieldError('newEmail', 'That’s already your email.');
  }
  await confirmCurrentPassword(currentPassword);
  try {
    await verifyBeforeUpdateEmail(auth.currentUser, cleanEmail);
  } catch (error) {
    if (error.code === 'auth/email-already-in-use') {
      throw createFieldError('newEmail', 'Another account already uses that email.');
    }
    throw error;
  }
}

// Deletes my login (the last step of deleting an account).
export function deleteLogin() {
  return deleteUser(auth.currentUser);
}
