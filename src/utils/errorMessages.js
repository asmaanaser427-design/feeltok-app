// Turns Firebase error codes into short, friendly messages that say what to do next.

const MESSAGES = {
  'auth/invalid-email': 'That email address doesn’t look right.',
  'auth/missing-password': 'Enter your password.',
  'auth/invalid-credential': 'That email and password don’t match. Check them and try again.',
  'auth/wrong-password': 'That email and password don’t match. Check them and try again.',
  'auth/user-not-found': 'That email and password don’t match. Check them and try again.',
  'auth/email-already-in-use': 'There’s already an account with this email. Try logging in.',
  'auth/weak-password': 'Use at least 6 characters for your password.',
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
  'auth/network-request-failed': 'No connection. Check your internet and try again.',
  'auth/user-disabled': 'This account has been turned off and can’t log in.',
  'permission-denied': 'You don’t have permission to do that.',
  'failed-precondition': 'This list can’t be loaded yet because a database index is missing. Try again in a few minutes.',
  unavailable: 'FeelTok can’t reach the server. Check your internet and try again.',
};

const FALLBACK = 'That didn’t work. Check your connection and try again.';

// Takes any thrown error and returns a message to show the user.
// Errors we created ourselves (no Firebase code) already have a readable message.
export function getErrorMessage(error) {
  if (!error) return FALLBACK;
  // During development, a missing index prints Firebase's full message, which has the link that
  // creates the index in one click.
  if (typeof __DEV__ !== 'undefined' && __DEV__ && error.code === 'failed-precondition') console.warn(error.message);
  if (error.code && MESSAGES[error.code]) return MESSAGES[error.code];
  if (!error.code && error.message) return error.message;
  return FALLBACK;
}
