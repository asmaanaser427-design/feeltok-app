// The invite code shown large, as if written on a ticket: Fraunces with wide letter spacing,
// inside a dashed outline on raised paper.
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { FONTS, FONT_SIZES, TEXT_STYLES } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';

// Props: code (e.g. "K7MQ2D"), caption (small line under the code).
export default function InviteTicket({ code, caption }) {
  return (
    <View
      style={styles.ticket}
      accessible
      accessibilityLabel={`Your invite code: ${code.split('').join(' ')}`}
    >
      <Text style={styles.code} selectable>
        {code}
      </Text>
      {caption ? <Text style={styles.caption}>{caption}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  ticket: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.lineStrong,
    borderRadius: RADIUS,
  },
  code: {
    fontFamily: FONTS.display,
    fontSize: FONT_SIZES.xxl,
    lineHeight: 40,
    letterSpacing: SPACING.xs,
    color: COLORS.ink,
  },
  caption: { ...TEXT_STYLES.caption, color: COLORS.inkSoft, marginTop: SPACING.xs, textAlign: 'center' },
});
