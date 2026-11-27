// The "Hi Six" post types: what kind of message a post is. Single source of truth:
// the same ids are listed in firestore.rules. Icons are Feather icon names.

export const POST_TYPES = [
  { id: 'love', label: 'Love', icon: 'heart' },
  { id: 'gratitude', label: 'Gratitude', icon: 'sun' },
  { id: 'apology', label: 'Apology', icon: 'message-circle' },
  { id: 'appreciation', label: 'Appreciation', icon: 'star' },
  { id: 'mindfulness', label: 'Mindfulness', icon: 'wind' },
  { id: 'thank_you', label: 'Thank you', icon: 'gift' },
];

export const POST_TYPE_IDS = POST_TYPES.map((postType) => postType.id);

// Returns the post type object for an id, or null if the id is unknown.
export function getPostType(postTypeId) {
  return POST_TYPES.find((postType) => postType.id === postTypeId) || null;
}
