// State for the chat screen with one friend: their profile, whether we're still friends (live), the
// messages (live, newest page first, "Show earlier" for older ones) and sending a message.
// The messages are only listened to while we're friends: when either of us removes the other, the
// listener stops at once (the rules would refuse it anyway). It also stops when the screen closes.
import { useCallback, useState } from 'react';
import { getFriendshipId } from '../services/friendService';
import { listenToMessages, sendMessage } from '../services/chatService';
import { useFriendProfile } from './useFriendProfile';
import { usePagedListener } from './usePagedListener';
import { getErrorMessage } from '../utils/errorMessages';

const PAGE_SIZE = 30;

// Takes my uid and my friend's uid. Returns { friendProfile, isFriend, isLoading, errorText,
// messages, hasMore, isLoadingMore, loadMore, isSending, sendError, clearSendError, send }.
// send(text) resolves to true when the message was sent.
export function useChat(myUid, friendUid) {
  const { profile: friendProfile, isFriend, isLoading: isProfileLoading, errorText: profileError } =
    useFriendProfile(myUid, friendUid);
  const chatId = myUid && friendUid ? getFriendshipId(myUid, friendUid) : '';
  const canListen = isFriend && Boolean(chatId);

  const {
    items: messages,
    hasMore,
    isLoading: isMessagesLoading,
    isLoadingMore,
    loadMore,
    errorText: messagesError,
  } = usePagedListener(
    canListen ? (limitCount, onPage, onError) => listenToMessages(chatId, limitCount, onPage, onError) : null,
    chatId,
    PAGE_SIZE
  );

  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState('');

  // Sends one message as me. A refusal from the rules here means we're no longer friends.
  const send = useCallback(
    async (text) => {
      setSendError('');
      setIsSending(true);
      try {
        await sendMessage(chatId, myUid, text);
        return true;
      } catch (error) {
        setSendError(
          error.code === 'permission-denied'
            ? 'You can’t message this person any more. You’re no longer friends.'
            : getErrorMessage(error)
        );
        return false;
      } finally {
        setIsSending(false);
      }
    },
    [chatId, myUid]
  );

  const clearSendError = useCallback(() => setSendError(''), []);

  return {
    friendProfile,
    isFriend,
    isLoading: isProfileLoading || (canListen && isMessagesLoading),
    errorText: profileError || (canListen ? messagesError : ''),
    messages: canListen ? messages : [],
    hasMore: canListen && hasMore,
    isLoadingMore,
    loadMore,
    isSending,
    sendError,
    clearSendError,
    send,
  };
}
