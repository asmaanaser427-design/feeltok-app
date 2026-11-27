// The message box pinned to the bottom of the chat screen: a growing text box with a character
// counter and a "Send" button. Send stays disabled while the text is empty or only spaces.
import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppTextInput from './AppTextInput';
import AppButton from './AppButton';
import { MAX_MESSAGE_LENGTH } from '../utils/validators';
import { COLORS } from '../theme/colors';
import { SPACING, SCREEN_PADDING } from '../theme/spacing';

// Props: onSend(text) (resolves to true when sent, which clears the box), isSending, error,
// onChange (called while typing, e.g. to clear an old error), friendUsername (for the placeholder).
export default function MessageInput({ onSend, isSending = false, error, onChange, friendUsername }) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const canSend = text.trim().length > 0 && !isSending;

  // Sends the message and empties the box once it's saved (a failed send keeps the text).
  async function handleSend() {
    if (!canSend) return;
    const wasSent = await onSend(text);
    if (wasSent) setText('');
  }

  return (
    <View style={[styles.box, { paddingBottom: Math.max(0, insets.bottom - SCREEN_PADDING) }]}>
      <AppTextInput
        accessibilityLabel="Your message"
        placeholder={friendUsername ? `Message @${friendUsername}…` : 'Write a message…'}
        value={text}
        onChangeText={(newText) => {
          setText(newText);
          onChange?.();
        }}
        autoCapitalize="sentences"
        multiline
        isCompact
        maxLength={MAX_MESSAGE_LENGTH}
        showCounter
        error={error}
        editable={!isSending}
      />
      <AppButton title="Send" onPress={handleSend} isLoading={isSending} isDisabled={!canSend} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    backgroundColor: COLORS.paper,
  },
});
