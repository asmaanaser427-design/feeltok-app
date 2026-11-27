// Loads a user's profile picture once and remembers it, so the same picture isn't downloaded
// again every time it appears (profile, friend list, feed).
import { useEffect, useState } from 'react';
import { getProfilePicture } from '../services/profileService';

const pictureCache = new Map(); // uid -> base64 text

// Puts a freshly saved picture in the cache so every screen shows it straight away.
export function rememberProfilePicture(uid, base64) {
  pictureCache.set(uid, base64);
}

// Takes a uid and whether that user has a photo. Returns { base64, isLoading }.
// base64 is null when there is no photo (or it couldn't be loaded).
export function useProfilePicture(uid, hasPhoto) {
  const cached = uid ? pictureCache.get(uid) : undefined;
  const [base64, setBase64] = useState(cached || null);
  const [isLoading, setIsLoading] = useState(Boolean(hasPhoto && !cached));

  useEffect(() => {
    if (!uid || !hasPhoto) {
      setBase64(null);
      setIsLoading(false);
      return undefined;
    }
    if (pictureCache.has(uid)) {
      setBase64(pictureCache.get(uid));
      setIsLoading(false);
      return undefined;
    }
    let isActive = true;
    setIsLoading(true);
    getProfilePicture(uid)
      .then((data) => {
        if (data) pictureCache.set(uid, data);
        if (isActive) setBase64(data);
      })
      .catch(() => isActive && setBase64(null))
      .finally(() => isActive && setIsLoading(false));
    return () => {
      isActive = false;
    };
  }, [uid, hasPhoto, cached]);

  return { base64, isLoading };
}
