// The scrolling list of chat messages, oldest at the top and newest at the bottom, with "Show earlier
// messages" above them. It starts at the bottom and scrolls down by itself when a new message
// arrives, but stays put when earlier messages are loaded above. When the list itself gets smaller
// (the keyboard opens), it jumps back to the bottom so the newest messages aren't hidden.
import { useRef } from 'react';
import { ScrollView, Text, StyleSheet } from 'react-native';
import MessageItem from './MessageItem';
import LoadMoreButton from './LoadMoreButton';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING } from '../theme/spacing';

// Props: messages (oldest first), myUid, friendUsername, hasMore, isLoadingMore, onLoadMore.
export default function MessageList({ messages, myUid, friendUsername, hasMore, isLoadingMore, onLoadMore }) {
  const scrollRef = useRef(null);
  const lastSeenMessageId = useRef(null);

  // When the newest message changes (first load, or a new one sent or received), jump to the bottom.
  // Loading earlier messages only changes the top of the list, so it doesn't move the view.
  function handleContentSizeChange() {
    const newestId = messages.length > 0 ? messages[messages.length - 1].id : null;
    if (newestId === lastSeenMessageId.current) return;
    const isFirstLoad = lastSeenMessageId.current === null;
    lastSeenMessageId.current = newestId;
    scrollRef.current?.scrollToEnd({ animated: !isFirstLoad });
  }

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      onContentSizeChange={handleContentSizeChange}
      onLayout={() => scrollRef.current?.scrollToEnd({ animated: false })}
    >
      <LoadMoreButton
        title="Show earlier messages"
        hasMore={hasMore}
        isLoading={isLoadingMore}
        onPress={onLoadMore}
      />
      {messages.length === 0 ? (
        <Text style={styles.emptyText}>No messages yet. Say hello to @{friendUsername}.</Text>
      ) : (
        messages.map((message) => (
          <MessageItem
            key={message.id}
            message={message}
            isMine={message.senderId === myUid}
            friendUsername={friendUsername}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'flex-end', paddingVertical: SPACING.sm },
  emptyText: { ...TEXT_STYLES.mood, fontSize: TEXT_STYLES.body.fontSize, color: COLORS.inkSoft, textAlign: 'center' },
});
