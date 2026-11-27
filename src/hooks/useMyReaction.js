// My reaction on one post, live (so it stays right if I react from another phone).
import { useEffect, useState } from 'react';
import { listenToMyReaction } from '../services/reactionService';

// Takes a postId and my uid. Returns my emotion id on that post, or null.
export function useMyReaction(postId, uid) {
  const [myEmotion, setMyEmotion] = useState(null);

  useEffect(() => {
    if (!postId || !uid) return undefined;
    return listenToMyReaction(postId, uid, setMyEmotion, () => setMyEmotion(null));
  }, [postId, uid]);

  return myEmotion;
}
