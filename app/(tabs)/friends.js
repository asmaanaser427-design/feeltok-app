// Friends tab: two clear actions at the top, "Share my code" and "Enter a friend's code" (each opens
// its own sheet), then my friend list (live) with a search box, 20 friends at a time with "Show more",
// with Message (opens our chat) and Remove options. Home's "Invite friends" button opens this tab with ?invite=1, which opens the
// "Share my code" sheet straight away.
import { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Screen from '../../src/components/Screen';
import AppButton from '../../src/components/AppButton';
import AppTextInput from '../../src/components/AppTextInput';
import TextButton from '../../src/components/TextButton';
import ErrorMessage from '../../src/components/ErrorMessage';
import SuccessMessage from '../../src/components/SuccessMessage';
import InviteTicket from '../../src/components/InviteTicket';
import Loader from '../../src/components/Loader';
import EmptyMessage from '../../src/components/EmptyMessage';
import FriendItem from '../../src/components/FriendItem';
import ConfirmDialog from '../../src/components/ConfirmDialog';
import BottomSheet from '../../src/components/BottomSheet';
import LoadMoreButton from '../../src/components/LoadMoreButton';
import { useCurrentUser } from '../../src/hooks/useCurrentUser';
import { useFriendList } from '../../src/hooks/useFriendList';
import {
  listenToMyInviteCode,
  createInviteCode,
  replaceInviteCode,
  redeemInviteCode,
  removeFriend,
} from '../../src/services/friendService';
import { shareOrCopy } from '../../src/utils/share';
import { getErrorMessage } from '../../src/utils/errorMessages';
import { INVITE_CODE_LENGTH, normalizeInviteCode } from '../../src/utils/validators';
import { IS_WEB } from '../../src/utils/platform';
import { COLORS } from '../../src/theme/colors';
import { TEXT_STYLES } from '../../src/theme/typography';
import { SPACING } from '../../src/theme/spacing';

const FRIENDS_PAGE_SIZE = 20;

// The Friends tab: the friend list, the remove confirmation and the invite sheet.
export default function FriendsScreen() {
  const { user, profile } = useCurrentUser();
  const router = useRouter();
  const { invite } = useLocalSearchParams();
  const [openSheet, setOpenSheet] = useState(null); // null, 'share' or 'add'
  const [searchText, setSearchText] = useState('');
  const [visibleCount, setVisibleCount] = useState(FRIENDS_PAGE_SIZE);

  const { friends, isLoading: isFriendListLoading, errorText: friendListError } = useFriendList(user?.uid);
  const [friendToRemove, setFriendToRemove] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [removeError, setRemoveError] = useState('');
  const [removedText, setRemovedText] = useState('');

  // Coming from Home's "Invite friends" button: open the share sheet, then clear the flag so it doesn't reopen.
  useEffect(() => {
    if (!invite) return;
    setOpenSheet('share');
    router.setParams({ invite: undefined });
  }, [invite, router]);

  // Removes the friend chosen in the confirm dialog; the live list updates by itself.
  async function handleConfirmRemove() {
    setRemoveError('');
    setRemovedText('');
    setIsRemoving(true);
    try {
      await removeFriend(user.uid, friendToRemove.uid);
      setRemovedText(`You removed @${friendToRemove.username}.`);
    } catch (error) {
      setRemoveError(getErrorMessage(error));
    } finally {
      setFriendToRemove(null);
      setIsRemoving(false);
    }
  }

  const closeSheet = () => setOpenSheet(null);

  // All my friends are already loaded live (they're one person's friends, not the whole app), so
  // search and paging happen on the phone: usernames that contain the search text, 20 at a time.
  const search = searchText.trim().toLowerCase().replace(/^@/, '');
  const matchingFriends = useMemo(
    () => (search ? friends.filter((friend) => (friend.username || '').includes(search)) : friends),
    [friends, search]
  );
  const visibleFriends = matchingFriends.slice(0, visibleCount);

  // A new search starts again from the first page.
  function handleSearchChange(text) {
    setSearchText(text.toLowerCase().replace(/\s/g, ''));
    setVisibleCount(FRIENDS_PAGE_SIZE);
  }

  return (
    <Screen title="Friends" isScrollable>
      <View style={styles.actions}>
        <View style={styles.action}>
          <AppButton title="Share my code" onPress={() => setOpenSheet('share')} />
        </View>
        <View style={styles.action}>
          <AppButton title="Enter a friend’s code" variant="secondary" onPress={() => setOpenSheet('add')} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Your friends{friends.length > 0 ? ` (${friends.length})` : ''}
        </Text>
        <SuccessMessage message={removedText} />
        {isFriendListLoading ? (
          <Loader />
        ) : friendListError ? (
          <ErrorMessage message={friendListError} />
        ) : friends.length === 0 ? (
          <EmptyMessage title="No friends yet." message="Share your code, or enter one a friend sent you." />
        ) : (
          <>
            <AppTextInput
              label="Search your friends"
              placeholder="Type a username"
              value={searchText}
              onChangeText={handleSearchChange}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {matchingFriends.length === 0 ? (
              <Text style={styles.note}>No friends match “{search}”.</Text>
            ) : null}
            {visibleFriends.map((friend) => (
              <FriendItem
                key={friend.uid}
                friend={friend}
                onOpen={(person) => router.push(`/friend/${person.uid}`)}
                onMessage={(person) => router.push(`/chat/${person.uid}`)}
                onRemove={setFriendToRemove}
              />
            ))}
            <LoadMoreButton
              hasMore={matchingFriends.length > visibleCount}
              onPress={() => setVisibleCount((count) => count + FRIENDS_PAGE_SIZE)}
            />
          </>
        )}
        <ErrorMessage message={removeError} />
      </View>

      <BottomSheet
        isVisible={Boolean(openSheet)}
        title={openSheet === 'add' ? 'Enter a friend’s code' : 'Share my code'}
        onClose={closeSheet}
      >
        {openSheet === 'share' && user ? <ShareCodePanel uid={user.uid} username={profile?.username} /> : null}
        {openSheet === 'add' && user ? <AddFriendPanel uid={user.uid} onDone={closeSheet} /> : null}
      </BottomSheet>

      <ConfirmDialog
        isVisible={Boolean(friendToRemove)}
        title={friendToRemove ? `Remove @${friendToRemove.username}?` : 'Remove friend?'}
        message="You won’t see each other’s posts any more, and your chat will be deleted for both of you. You can add each other again later with a new invite code."
        confirmLabel="Remove friend"
        isDestructive
        isLoading={isRemoving}
        onConfirm={handleConfirmRemove}
        onCancel={() => setFriendToRemove(null)}
      />
    </Screen>
  );
}

// The "Share my code" sheet: my code (live), share / copy it, and swap it for a new one.
// Takes my uid and username.
function ShareCodePanel({ uid, username }) {
  const [myCode, setMyCode] = useState(null);
  const [isCodeLoading, setIsCodeLoading] = useState(true);
  const [codeError, setCodeError] = useState('');
  const [isMakingCode, setIsMakingCode] = useState(false);
  const [shareNote, setShareNote] = useState('');

  // Follow my unused invite code live: when a friend uses it, it disappears and I can make a new one.
  useEffect(
    () =>
      listenToMyInviteCode(
        uid,
        (code) => {
          setMyCode(code);
          setIsCodeLoading(false);
        },
        (error) => {
          setCodeError(getErrorMessage(error));
          setIsCodeLoading(false);
        }
      ),
    [uid]
  );

  // Makes my first code, or swaps the current one for a new one (the old one stops working).
  async function handleMakeCode() {
    setCodeError('');
    setShareNote('');
    setIsMakingCode(true);
    try {
      if (myCode) await replaceInviteCode(uid, myCode);
      else await createInviteCode(uid);
    } catch (error) {
      setCodeError(getErrorMessage(error));
    } finally {
      setIsMakingCode(false);
    }
  }

  // Opens the phone's share sheet with my code (on the web, copies the code instead).
  async function handleShareCode() {
    setCodeError('');
    setShareNote('');
    try {
      const result = await shareOrCopy({
        message: `Add me on FeelTok, a quiet place for close friends. My invite code is ${myCode} (from @${username}).`,
        textToCopy: myCode,
      });
      if (result === 'copied') setShareNote('Code copied. Paste it in a message to your friend.');
    } catch (error) {
      setCodeError(getErrorMessage(error));
    }
  }

  return (
    <>
      <Text style={styles.sectionHint}>Give it to someone close. Each code works once.</Text>
      {isCodeLoading ? (
        <Loader />
      ) : myCode ? (
        <>
          <InviteTicket code={myCode} caption="Your friend taps “Enter a friend’s code” on their Friends tab and types this" />
          <AppButton title={IS_WEB ? 'Copy code' : 'Share code'} onPress={handleShareCode} />
          {shareNote ? <Text style={styles.note}>{shareNote}</Text> : null}
          <TextButton title={isMakingCode ? 'Making a new code…' : 'Get a new code'} onPress={handleMakeCode} isDisabled={isMakingCode} />
          <Text style={styles.note}>Shared it with the wrong person? A new code makes this one stop working.</Text>
        </>
      ) : (
        <AppButton title="Get my invite code" onPress={handleMakeCode} isLoading={isMakingCode} />
      )}
      <ErrorMessage message={codeError} />
    </>
  );
}

// The "Enter a friend's code" sheet: type the code a friend sent you to become friends.
// Takes my uid and onDone (closes the sheet).
function AddFriendPanel({ uid, onDone }) {
  const [friendCode, setFriendCode] = useState('');
  const [friendCodeError, setFriendCodeError] = useState('');
  const [isAddingFriend, setIsAddingFriend] = useState(false);
  const [successText, setSuccessText] = useState('');

  // Keeps the typed code tidy (uppercase, no spaces) while typing.
  function handleFriendCodeChange(text) {
    setFriendCode(normalizeInviteCode(text));
    setFriendCodeError('');
    setSuccessText('');
  }

  // Redeems a friend's code; on success shows who we are now friends with.
  async function handleAddFriend() {
    if (!friendCode || isAddingFriend) return;
    setFriendCodeError('');
    setSuccessText('');
    setIsAddingFriend(true);
    try {
      const friendUsername = await redeemInviteCode(friendCode, uid);
      setFriendCode('');
      setSuccessText(`You and @${friendUsername} are now friends.`);
    } catch (error) {
      setFriendCodeError(getErrorMessage(error));
    } finally {
      setIsAddingFriend(false);
    }
  }

  return (
    <>
      <Text style={styles.sectionHint}>Did someone send you a FeelTok code (6 letters and numbers)? Type it here to become friends.</Text>
      <AppTextInput
        label="Friend’s code"
        placeholder="e.g. K7MQ2D"
        value={friendCode}
        onChangeText={handleFriendCodeChange}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={INVITE_CODE_LENGTH}
        error={friendCodeError}
        onSubmitEditing={handleAddFriend}
      />
      {successText ? (
        <>
          <SuccessMessage message={successText} />
          <AppButton title="Done" onPress={onDone} />
        </>
      ) : (
        <AppButton title="Add friend" onPress={handleAddFriend} isLoading={isAddingFriend} isDisabled={!friendCode} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  section: {
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    paddingTop: SPACING.md,
    marginTop: SPACING.lg,
  },
  sectionTitle: { ...TEXT_STYLES.subheading, color: COLORS.ink },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: SPACING.sm },
  action: { flexGrow: 1, flexBasis: 150 },
  sectionHint: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft, marginBottom: SPACING.md },
  note: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft },
});
