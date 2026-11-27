// The one place that checks which platform the app runs on, for the few things that must differ
// between phone and web (the web-only admin panel, confirm dialogs, sharing).
import { Platform } from 'react-native';

export const IS_WEB = Platform.OS === 'web';
