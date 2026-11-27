// Fonts and text styles. Fraunces (serif) is for titles, names, moods and empty states;
// Instrument Sans is for everything else. Screens use TEXT_STYLES instead of their own font sizes.

// Font files to load at start-up (see app/_layout.js). The keys are the names used in styles.
export {
  Fraunces_400Regular,
  Fraunces_400Regular_Italic,
  Fraunces_600SemiBold,
} from '@expo-google-fonts/fraunces';
export {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
} from '@expo-google-fonts/instrument-sans';

export const FONTS = {
  display: 'Fraunces_600SemiBold',
  displayRegular: 'Fraunces_400Regular',
  displayItalic: 'Fraunces_400Regular_Italic',
  text: 'InstrumentSans_400Regular',
  textMedium: 'InstrumentSans_500Medium',
  textSemiBold: 'InstrumentSans_600SemiBold',
};

// The type scale: 32 / 24 / 20 / 17 / 15 / 13.
export const FONT_SIZES = { xxl: 32, xl: 24, lg: 20, md: 17, sm: 15, xs: 13 };

export const TEXT_STYLES = {
  title: { fontFamily: FONTS.display, fontSize: FONT_SIZES.xxl, lineHeight: 38 },
  heading: { fontFamily: FONTS.display, fontSize: FONT_SIZES.xl, lineHeight: 30 },
  subheading: { fontFamily: FONTS.display, fontSize: FONT_SIZES.lg, lineHeight: 26 },
  body: { fontFamily: FONTS.text, fontSize: FONT_SIZES.md, lineHeight: 25 }, // ~1.45 for post text
  bodySmall: { fontFamily: FONTS.text, fontSize: FONT_SIZES.sm, lineHeight: 21 },
  label: { fontFamily: FONTS.textMedium, fontSize: FONT_SIZES.sm, lineHeight: 20 },
  button: { fontFamily: FONTS.textSemiBold, fontSize: FONT_SIZES.md, lineHeight: 22 },
  caption: { fontFamily: FONTS.text, fontSize: FONT_SIZES.xs, lineHeight: 18 },
  mood: { fontFamily: FONTS.displayItalic, fontSize: FONT_SIZES.sm, lineHeight: 20 },
  // The admin panel is a work tool: Instrument Sans only, no serif.
  adminTitle: { fontFamily: FONTS.textSemiBold, fontSize: FONT_SIZES.xl, lineHeight: 30 },
  adminBrand: { fontFamily: FONTS.textSemiBold, fontSize: FONT_SIZES.md, lineHeight: 22 },
};
