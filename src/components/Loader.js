// Loading state: a spinner in the accent colour, centred, with an optional short message.
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING } from '../theme/spacing';

// Props: message (optional, e.g. "Loading your circle").
export default function Loader({ message }) {
  return (
    <View style={styles.container} accessibilityRole="progressbar" accessibilityLabel={message || 'Loading'}>
      <ActivityIndicator size="large" color={COLORS.accent} />
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.paper },
  message: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft, marginTop: SPACING.sm },
});
