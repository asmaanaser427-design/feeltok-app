// My friends, live: their profiles (picture, username, current mood) update as they change,
// and the list changes as soon as a friend is added or removed.
import { useEffect, useState } from 'react';
import { listenToMyFriendIds } from '../services/friendService';
import { listenToProfiles } from '../services/profileService';

// Takes my uid. Returns { friends, friendIds, isLoading, errorText }.
// friends are profile objects sorted by username.
export function useFriendList(uid) {
  const [friendIds, setFriendIds] = useState([]);
  const [friends, setFriends] = useState([]);
  const [hasLoadedIds, setHasLoadedIds] = useState(false);
  const [hasLoadedProfiles, setHasLoadedProfiles] = useState(false);
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    if (!uid) return undefined;
    return listenToMyFriendIds(
      uid,
      (ids) => {
        setFriendIds(ids);
        setHasLoadedIds(true);
      },
      () => {
        setErrorText('We couldn’t load your friends. Check your connection and try again.');
        setHasLoadedIds(true);
      }
    );
  }, [uid]);

  // Re-listen to the profiles whenever the set of friend IDs changes.
  const friendIdsKey = [...friendIds].sort().join(',');
  useEffect(() => {
    if (!hasLoadedIds) return undefined;
    setHasLoadedProfiles(false);
    return listenToProfiles(
      friendIdsKey ? friendIdsKey.split(',') : [],
      (profiles) => {
        setFriends([...profiles].sort((a, b) => (a.username || '').localeCompare(b.username || '')));
        setHasLoadedProfiles(true);
      },
      () => {
        setErrorText('We couldn’t load your friends. Check your connection and try again.');
        setHasLoadedProfiles(true);
      }
    );
  }, [friendIdsKey, hasLoadedIds]);

  return { friends, friendIds, isLoading: !hasLoadedIds || !hasLoadedProfiles, errorText };
}
