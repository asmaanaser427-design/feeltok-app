// The FeelTok logo: an open notebook (the "Shared Notebook") with a small terracotta heart,
// plus the wordmark in Fraunces. Same drawing as assets/images/logo-mark.svg.
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING } from '../theme/spacing';

// Props: size (height of the mark in px, default 56), hasWordmark (show "FeelTok" next to it),
// isCompact (smaller wordmark, for headers), isDecorative (hidden from screen readers when the
// screen title next to it already says where you are).
export default function Logo({ size = 56, hasWordmark = true, isCompact = false, isDecorative = false }) {
  return (
    <View
      style={styles.row}
      accessible={!isDecorative}
      accessibilityRole={isDecorative ? undefined : 'image'}
      accessibilityLabel={isDecorative ? undefined : 'FeelTok'}
      accessibilityElementsHidden={isDecorative}
      importantForAccessibility={isDecorative ? 'no-hide-descendants' : 'auto'}
    >
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Path
          d="M8 17C17.5 13 25.5 13.5 32 19V52C25.5 47 17.5 46.5 8 50Z"
          fill={COLORS.paperRaised}
          stroke={COLORS.ink}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <Path
          d="M56 17C46.5 13 38.5 13.5 32 19V52C38.5 47 46.5 46.5 56 50Z"
          fill={COLORS.paperRaised}
          stroke={COLORS.ink}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <Path
          d="M14 26.5C18 25 22 25 26 26.8M14 33.5C18 32 22 32 26 33.8M14 40.5C17 39.4 19.5 39.3 22 39.9"
          fill="none"
          stroke={COLORS.inkSoft}
          strokeWidth={2}
          strokeLinecap="round"
        />
        <Path
          d="M44 41C44 41 36.5 36.4 36.5 31.6C36.5 29.2 38.3 27.6 40.4 27.6C42 27.6 43.3 28.6 44 30C44.7 28.6 46 27.6 47.6 27.6C49.7 27.6 51.5 29.2 51.5 31.6C51.5 36.4 44 41 44 41Z"
          fill={COLORS.accent}
        />
      </Svg>
      {hasWordmark ? <Text style={[styles.wordmark, isCompact && styles.wordmarkCompact]}>FeelTok</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  wordmark: { ...TEXT_STYLES.title, color: COLORS.ink, marginLeft: SPACING.xs },
  wordmarkCompact: { ...TEXT_STYLES.heading, marginLeft: SPACING.xxs },
});
