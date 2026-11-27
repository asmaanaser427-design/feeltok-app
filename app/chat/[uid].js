// Chat screen: a private one-to-one text chat with a friend. The friend's picture and @username at
// the top, the messages (live, newest at the bottom) in the middle, and the message box pinned to the
// bottom. Only friends can chat: if we aren't (or stop being) friends, a short message shows instead.
// Opened from the friend list and from a friend's profile. The address is /chat/{friend's uid}.
import { useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Screen from '../../src/components/Screen';
import Loader from '../../src/components/Loader';
import ErrorMessage from '../../src/components/ErrorMessage';
import EmptyMessage from '../../src/components/EmptyMessage';
import ChatHeader from '../../src/components/ChatHeader';
import MessageList from '../../src/components/MessageList';
import MessageInput from '../../src/components/MessageInput';
import { useCurrentUser } from '../../src/hooks/useCurrentUser';
import { useChat } from '../../src/hooks/useChat';

// The chat screen. The friend's uid comes from the address.
export default function ChatScreen() {
  const { uid: friendUid } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useCurrentUser();
  const isMe = Boolean(user) && friendUid === user.uid;
  const {
    friendProfile,
    isFriend,
    isLoading,
    errorText,
    messages,
    hasMore,
    isLoadingMore,
    loadMore,
    isSending,
    sendError,
    clearSendError,
    send,
  } = useChat(isMe ? null : user?.uid, friendUid);

  // There's no chat with myself: go to my Profile tab instead.
  useEffect(() => {
    if (isMe) router.replace('/profile');
  }, [isMe, router]);

  // Goes back to where I came from (or the Friends tab if the chat was opened by its address).
  function handleBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/friends');
  }

  if (isMe || isLoading) {
    return (
      <Screen onBack={handleBack}>
        <Loader />
      </Screen>
    );
  }

  if (!isFriend || !friendProfile) {
    return (
      <Screen onBack={handleBack} isCentered>
        {errorText ? (
          <ErrorMessage message={errorText} />
        ) : (
          <EmptyMessage
            title="You’re not friends with this user."
            message="Only friends can send each other messages."
            actionLabel="Go to Friends"
            onAction={() => router.navigate('/friends')}
          />
        )}
      </Screen>
    );
  }

  const friend = { uid: friendUid, ...friendProfile };

  return (
    <Screen onBack={handleBack}>
      <ChatHeader friend={friend} onOpenProfile={() => router.push(`/friend/${friendUid}`)} />
      <ErrorMessage message={errorText} />
      <MessageList
        messages={messages}
        myUid={user.uid}
        friendUsername={friend.username}
        hasMore={hasMore}
        isLoadingMore={isLoadingMore}
        onLoadMore={loadMore}
      />
      <MessageInput
        onSend={send}
        isSending={isSending}
        error={sendError}
        onChange={clearSendError}
        friendUsername={friend.username}
      />
    </Screen>
  );
}
