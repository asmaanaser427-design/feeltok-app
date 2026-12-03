// The 6 emotions, used for a user's mood, a post's mood and reactions. Single source of truth:
// the same ids are listed in firestore.rules. Chips use the tint as background and strong as text.

export const EMOTIONS = [
  { id: 'happy', label: 'happy', emoji: '😊', strong: '#946010', tint: '#FBEFD5' },
  { id: 'sad', label: 'sad', emoji: '😢', strong: '#3F5F93', tint: '#E3EAF5' },
  { id: 'angry', label: 'angry', emoji: '😠', strong: '#B23A26', tint: '#F8E1DC' },
  { id: 'love', label: 'love', emoji: '❤️', strong: '#9E3A5D', tint: '#F8E0E8' },
  { id: 'surprised', label: 'surprised', emoji: '😮', strong: '#176A64', tint: '#DCF1EF' },
  { id: 'funny', label: 'funny', emoji: '😂', strong: '#55681A', tint: '#EBF1D6' },
];

export const EMOTION_IDS = EMOTIONS.map((emotion) => emotion.id);

// How many days the emotion index (mood history) shows and keeps. Same limit in firestore.rules.
export const MOOD_HISTORY_DAYS = 7;

// Returns the emotion object for an id, or null if the id is unknown (or null).
export function getEmotion(emotionId) {
  return EMOTIONS.find((emotion) => emotion.id === emotionId) || null;
}
