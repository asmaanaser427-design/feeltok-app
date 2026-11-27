// Shared text input with a label above it, an optional error message, an optional character counter,
// and a "show / hide" eye button for password fields.
import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING, RADIUS, MIN_TOUCH_SIZE } from '../theme/spacing';

// Props: label, value, onChangeText, error (message shown in red), maxLength (also shows a counter
// when showCounter is true), secureTextEntry (adds the show/hide button), isTall (a bigger writing
// area, e.g. for posts), isCompact (a multiline box that starts one line high and grows, e.g. the
// comment box pinned to the bottom of the post screen), plus any normal TextInput props.
export default function AppTextInput({
  label,
  error,
  maxLength,
  showCounter = false,
  multiline,
  isTall = false,
  isCompact = false,
  secureTextEntry = false,
  ...inputProps
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const length = (inputProps.value || '').length;

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View
        style={[
          styles.field,
          multiline && !isCompact && styles.multiline,
          isCompact && styles.compact,
          isTall && styles.tall,
          isFocused && styles.focused,
          error && styles.fieldError,
        ]}
      >
        <TextInput
          placeholderTextColor={COLORS.inkSoft}
          autoCapitalize="none"
          maxLength={maxLength}
          multiline={multiline}
          accessibilityLabel={label}
          accessibilityHint={error || undefined}
          {...inputProps}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[
            styles.input,
            multiline && !isCompact && styles.inputMultiline,
            isCompact && styles.inputCompact,
            isTall && styles.inputTall,
          ]}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setIsPasswordVisible((isVisible) => !isVisible)}
            style={styles.eyeButton}
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
          >
            <Feather name={isPasswordVisible ? 'eye-off' : 'eye'} size={20} color={COLORS.inkSoft} />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.footer}>
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error || ''}
        </Text>
        {showCounter && maxLength ? (
          <Text style={styles.counter}>
            {length}/{maxLength}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: SPACING.xxs },
  label: { ...TEXT_STYLES.label, color: COLORS.ink, marginBottom: SPACING.xs },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.lineStrong,
    borderRadius: RADIUS,
    minHeight: MIN_TOUCH_SIZE + SPACING.xxs,
  },
  multiline: { alignItems: 'flex-start', minHeight: 120 },
  focused: { borderColor: COLORS.ink },
  fieldError: { borderColor: COLORS.danger },
  input: {
    ...TEXT_STYLES.body,
    flex: 1,
    color: COLORS.ink,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  inputMultiline: { minHeight: 118, textAlignVertical: 'top' },
  tall: { minHeight: 200 },
  compact: { alignItems: 'flex-end' },
  inputCompact: { maxHeight: 120, textAlignVertical: 'top' },
  inputTall: { minHeight: 198 },
  eyeButton: {
    width: MIN_TOUCH_SIZE,
    height: MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.xxs,
  },
  footer: { flexDirection: 'row', justifyContent: 'space-between', minHeight: SPACING.lg, paddingTop: SPACING.xxs },
  error: { ...TEXT_STYLES.caption, color: COLORS.danger, flex: 1 },
  counter: { ...TEXT_STYLES.caption, color: COLORS.inkSoft, marginLeft: SPACING.xs },
});
