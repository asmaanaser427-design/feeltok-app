// Empty state: a short warm title in Fraunces, one line of help, and an optional action button.
// Empty states are the only place where text is centred.
import { View, Text, StyleSheet } from 'react-native';
import AppButton from './AppButton';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING } from '../theme/spacing';

// Props: title, message, actionLabel + onAction (both optional; the button shows only if given).
export default function EmptyMessage({ title, message, actionLabel, onAction }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <View style={styles.action}>
          <AppButton title={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: SPACING.xxl },
  title: { ...TEXT_STYLES.heading, color: COLORS.ink, textAlign: 'center' },
  message: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft, textAlign: 'center', marginTop: SPACING.xs },
  action: { marginTop: SPACING.md, minWidth: 200 },
});
