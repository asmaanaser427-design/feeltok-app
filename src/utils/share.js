// Shares text with the phone's share sheet, or copies it on the web
// (the browser share sheet isn't reliable, so the web always copies).
import { Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { IS_WEB } from './platform';

// Shares `message` (phone) or copies `textToCopy` (web).
// Returns 'copied', 'shared' or 'dismissed' so the screen can say what happened.
export async function shareOrCopy({ message, textToCopy }) {
  if (IS_WEB) {
    await Clipboard.setStringAsync(textToCopy);
    return 'copied';
  }
  const result = await Share.share({ message });
  return result.action === Share.dismissedAction ? 'dismissed' : 'shared';
}
