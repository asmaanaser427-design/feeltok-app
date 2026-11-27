// A friend's profile, live, but only while we are friends: the app never loads the profile of
// someone who isn't my friend.
import { useEffect, useState } from 'react';
import { listenToFriendship } from '../services/friendService';
import { listenToUserProfile } from '../services/profileService';
import { getErrorMessage } from '../utils/errorMessages';

// Takes my uid and the other person's uid. Returns { profile, isFriend, isLoading, errorText }.
// profile stays null when we aren't friends.
export function useFriendProfile(myUid, friendUid) {
  const [isFriend, setIsFriend] = useState(false);
  const [hasCheckedFriendship, setHasCheckedFriendship] = useState(false);
  const [profile, setProfile] = useState(null);
  const [hasLoadedProfile, setHasLoadedProfile] = useState(false);
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    if (!myUid || !friendUid) return undefined;
    setHasCheckedFriendship(false);
    return listenToFriendship(
      myUid,
      friendUid,
      (isNowFriend) => {
        setIsFriend(isNowFriend);
        setHasCheckedFriendship(true);
      },
      (error) => {
        setErrorText(getErrorMessage(error));
        setHasCheckedFriendship(true);
      }
    );
  }, [myUid, friendUid]);

  // Only follow the profile while we're friends.
  useEffect(() => {
    if (!isFriend) {
      setProfile(null);
      setHasLoadedProfile(false);
      return undefined;
    }
    return listenToUserProfile(
      friendUid,
      (newProfile) => {
        setProfile(newProfile);
        setHasLoadedProfile(true);
      },
      (error) => {
        setErrorText(getErrorMessage(error));
        setHasLoadedProfile(true);
      }
    );
  }, [isFriend, friendUid]);

  const isLoading = !hasCheckedFriendship || (isFriend && !hasLoadedProfile);
  return { profile, isFriend, isLoading, errorText };
}
