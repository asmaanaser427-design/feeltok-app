// Input checks shared by screens and services. Each function returns an error message
// (a string the user can read) or null when the value is fine.

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 20;
export const PASSWORD_MIN = 6;
export const MAX_BIO_LENGTH = 200;
export const MAX_POST_LENGTH = 800;
export const MAX_COMMENT_LENGTH = 300;
export const MAX_MESSAGE_LENGTH = 500;

// Checks an email address looks like name@domain.tld.
export function validateEmail(email) {
  if (!email || !email.trim()) return 'Enter your email address.';
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'That email address doesn’t look right.';
  return null;
}

// Checks a password is long enough (Firebase requires at least 6 characters).
export function validatePassword(password) {
  if (!password) return 'Enter a password.';
  if (password.length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters for your password.`;
  return null;
}

// Checks the "confirm password" field matches the password.
export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return 'Type your password again.';
  if (password !== confirmPassword) return 'The passwords don’t match.';
  return null;
}

// Checks a username: 3–20 characters, only lowercase letters, numbers and underscores.
export function validateUsername(username) {
  const value = (username || '').trim();
  if (!value) return 'Choose a username.';
  if (value.length < USERNAME_MIN || value.length > USERNAME_MAX) {
    return `Usernames are ${USERNAME_MIN}–${USERNAME_MAX} characters long.`;
  }
  if (!/^[a-z0-9_]+$/.test(value)) return 'Use only lowercase letters, numbers and _.';
  return null;
}

// Checks a bio is not longer than the limit (an empty bio is allowed).
export function validateBio(bio) {
  if ((bio || '').length > MAX_BIO_LENGTH) return `Keep your bio under ${MAX_BIO_LENGTH} characters.`;
  return null;
}

// Checks post text is present and within the limit.
export function validatePostText(text) {
  const value = (text || '').trim();
  if (!value) return 'Write something before you post.';
  if (value.length > MAX_POST_LENGTH) return `Posts can be up to ${MAX_POST_LENGTH} characters.`;
  return null;
}

// Checks comment text is present and within the limit.
export function validateCommentText(text) {
  const value = (text || '').trim();
  if (!value) return 'Write a comment first.';
  if (value.length > MAX_COMMENT_LENGTH) return `Comments can be up to ${MAX_COMMENT_LENGTH} characters.`;
  return null;
}

// Checks chat message text is present (not only spaces) and within the limit.
export function validateMessageText(text) {
  const value = (text || '').trim();
  if (!value) return 'Write a message first.';
  if (value.length > MAX_MESSAGE_LENGTH) return `Messages can be up to ${MAX_MESSAGE_LENGTH} characters.`;
  return null;
}

// Checks all sign-up fields at once. Returns { fieldName: message } for every field with a problem,
// or an empty object when everything is fine.
export function getRegistrationErrors({ email, password, confirmPassword, username }) {
  const errors = {
    username: validateUsername(username),
    email: validateEmail(email),
    password: validatePassword(password),
    confirmPassword: validateConfirmPassword(password, confirmPassword),
  };
  Object.keys(errors).forEach((field) => errors[field] === null && delete errors[field]);
  return errors;
}

// Invite codes: 6 characters from this alphabet. Look-alike characters (O/0, I/1) are left out
// so codes are easy to read out loud and type.
export const INVITE_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const INVITE_CODE_LENGTH = 6;

// Makes a random invite code, e.g. "K7MQ2D".
export function generateInviteCode() {
  let code = '';
  for (let index = 0; index < INVITE_CODE_LENGTH; index += 1) {
    code += INVITE_CODE_ALPHABET[Math.floor(Math.random() * INVITE_CODE_ALPHABET.length)];
  }
  return code;
}

// Tidies what someone typed: uppercase, no spaces or dashes ("k7m q2d" → "K7MQ2D").
export function normalizeInviteCode(code) {
  return (code || '').toUpperCase().replace(/[\s-]/g, '');
}

// Checks a (normalized) invite code has the right length and characters.
export function validateInviteCode(code) {
  if (!code) return 'Type your friend’s invite code.';
  if (code.length !== INVITE_CODE_LENGTH) return `Invite codes have ${INVITE_CODE_LENGTH} characters.`;
  const hasOnlyValidCharacters = [...code].every((character) => INVITE_CODE_ALPHABET.includes(character));
  if (!hasOnlyValidCharacters) return 'That code has a character codes never use. Check it and try again.';
  return null;
}

// Checks a post type was chosen and is one of the Hi Six ids.
export function validatePostType(postType, allowedIds) {
  if (!postType) return 'Choose what kind of post this is.';
  if (!allowedIds.includes(postType)) return 'Choose one of the six post types.';
  return null;
}
