// Shared screen wrapper: paper background, safe area, screen padding and an optional title.
// Every screen is built inside <Screen> so they all look the same. Titles carry the FeelTok logo mark
// next to them ("<logo> Your circle"), so the brand shows on every main screen.
import { ScrollView, View, Text, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Logo from './Logo';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING, SCREEN_PADDING, MIN_TOUCH_SIZE } from '../theme/spacing';

// Props: title (optional heading), isScrollable (wrap content in a ScrollView),
// isCentered (centre content vertically, e.g. login), onBack (shows a "Back" link above the title),
// hasBrand (shows the logo with "FeelTok" at the top, for screens without a title, e.g. Profile), children.
export default function Screen({ title, isScrollable = false, isCentered = false, onBack, hasBrand = false, children }) {
  const content = (
    <>
      {onBack ? (
        <Pressable onPress={onBack} style={styles.back} accessibilityRole="button" accessibilityLabel="Back">
          <Feather name="chevron-left" size={20} color={COLORS.accent} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
      ) : null}
      {hasBrand && !title ? (
        <View style={styles.brand}>
          <Logo size={LOGO_SIZE} isCompact />
        </View>
      ) : null}
      {title ? (
        <View style={styles.titleRow}>
          <Logo size={LOGO_SIZE} hasWordmark={false} isDecorative />
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
        </View>
      ) : null}
      {children}
    </>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {isScrollable ? (
          <ScrollView
            contentContainerStyle={[styles.content, isCentered && styles.centered]}
            keyboardShouldPersistTaps="handled"
          >
            {content}
          </ScrollView>
        ) : (
          <View style={[styles.flex, styles.content, isCentered && styles.centered]}>{content}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const LOGO_SIZE = 36; // matches the title's line height

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.paper },
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    padding: SCREEN_PADDING,
    width: '100%',
    maxWidth: 560, // keeps lines readable when the app is opened in a wide browser window
    alignSelf: 'center',
  },
  centered: { justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginBottom: SPACING.lg },
  title: { ...TEXT_STYLES.title, color: COLORS.ink, flexShrink: 1 },
  brand: { marginBottom: SPACING.md },
  back: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', minHeight: MIN_TOUCH_SIZE, marginTop: -SPACING.sm },
  backText: { ...TEXT_STYLES.label, color: COLORS.accent },
});
