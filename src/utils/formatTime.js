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

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Turns a date into a day key in the phone's own time zone, e.g. "2026-12-03".
// Used as the key of each day in a user's mood history (the keys sort by date as plain text).
export function getDateKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// Returns the last `count` days, oldest first and ending today, for the emotion index:
// [{ key: "2026-12-03", weekday: "Thu", weekdayName: "Thursday", dayNumber: 3, month: "Dec", isToday }].
export function getRecentDays(count = 7, now = new Date()) {
  const days = [];
  for (let back = count - 1; back >= 0; back -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
    days.push({
      key: getDateKey(date),
      weekday: WEEKDAYS[date.getDay()],
      weekdayName: WEEKDAY_NAMES[date.getDay()],
      dayNumber: date.getDate(),
      month: MONTHS[date.getMonth()],
      isToday: back === 0,
    });
  }
  return days;
}

// Turns a date into a full short date for the admin panel, e.g. "12 Nov 2026".
// Accepts a Date or a Firestore Timestamp; returns "—" when there is no date.
export function formatFullDate(date) {
  const value = date && typeof date.toDate === 'function' ? date.toDate() : date;
  if (!value) return '—';
  return `${value.getDate()} ${MONTHS[value.getMonth()]} ${value.getFullYear()}`;
}
