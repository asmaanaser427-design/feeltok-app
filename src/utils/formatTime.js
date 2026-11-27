// Turns post and message dates into short, friendly text ("just now", "5 min", "Yesterday", "14:05").

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Takes a Date (or null while the server time is still being saved) and "now" (for tests).
// Returns the text to show under a post's username.
export function formatPostTime(date, now = new Date()) {
  if (!date) return 'just now';
  const elapsed = now.getTime() - date.getTime();
  if (elapsed < MINUTE) return 'just now';
  if (elapsed < HOUR) return `${Math.floor(elapsed / MINUTE)} min`;
  if (elapsed < DAY) return `${Math.floor(elapsed / HOUR)} h`;
  if (elapsed < 2 * DAY) return 'Yesterday';
  const dayMonth = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
  return date.getFullYear() === now.getFullYear() ? dayMonth : `${dayMonth} ${date.getFullYear()}`;
}

// Turns a chat message's date into a clock time: "14:05" today, "Yesterday, 14:05", "12 Nov, 14:05",
// or "12 Nov 2025, 14:05" in an earlier year. Takes a Date (or null while sending) and "now".
export function formatMessageTime(date, now = new Date()) {
  if (!date) return 'sending…';
  const clock = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (date >= startOfToday) return clock;
  if (date >= new Date(startOfToday.getTime() - DAY)) return `Yesterday, ${clock}`;
  const dayMonth = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
  return date.getFullYear() === now.getFullYear() ? `${dayMonth}, ${clock}` : `${dayMonth} ${date.getFullYear()}, ${clock}`;
}

// Turns a date into a full short date for the admin panel, e.g. "12 Nov 2026".
// Accepts a Date or a Firestore Timestamp; returns "—" when there is no date.
export function formatFullDate(date) {
  const value = date && typeof date.toDate === 'function' ? date.toDate() : date;
  if (!value) return '—';
  return `${value.getDate()} ${MONTHS[value.getMonth()]} ${value.getFullYear()}`;
}
