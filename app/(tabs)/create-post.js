// New post tab (route: create-post): choose what kind of post it is (one of the Hi Six, required), write the text
// (required, max 800 characters), optionally say how you feel, then tap Post.
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Screen from '../../src/components/Screen';
import AppTextInput from '../../src/components/AppTextInput';
import AppButton from '../../src/components/AppButton';
import ErrorMessage from '../../src/components/ErrorMessage';
import PostTypePicker from '../../src/components/PostTypePicker';
import MoodPicker from '../../src/components/MoodPicker';
import { useCurrentUser } from '../../src/hooks/useCurrentUser';
import { createPost } from '../../src/services/postService';
import { getErrorMessage } from '../../src/utils/errorMessages';
import { MAX_POST_LENGTH } from '../../src/utils/validators';
import { COLORS } from '../../src/theme/colors';
import { TEXT_STYLES } from '../../src/theme/typography';
import { SPACING } from '../../src/theme/spacing';

// The create post form. The mood starts as my current mood; the post type starts empty.
export default function CreatePostScreen() {
  const { user, profile } = useCurrentUser();
  const [postType, setPostType] = useState(null);
  const [text, setText] = useState('');
  const [mood, setMood] = useState(profile?.mood ?? null);
  const [hasTouchedMood, setHasTouchedMood] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [successText, setSuccessText] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  // Keep the mood in step with my profile mood until I pick one myself for this post.
  useEffect(() => {
    if (!hasTouchedMood) setMood(profile?.mood ?? null);
  }, [profile?.mood, hasTouchedMood]);

  const canPost = Boolean(profile) && Boolean(postType) && text.trim().length > 0 && !isPosting;

  // Picks or clears the mood for this post.
  function handleSelectMood(moodId) {
    setHasTouchedMood(true);
    setMood(moodId);
    setSuccessText('');
  }

  // Saves the post, then clears the form for the next one.
  async function handlePost() {
    setErrorText('');
    setSuccessText('');
    setIsPosting(true);
    try {
      await createPost({ uid: user.uid, username: profile.username }, { text, postType, mood });
      setPostType(null);
      setText('');
      setHasTouchedMood(false);
      setMood(profile?.mood ?? null);
      setSuccessText('Posted. Your friends will see it in their feed.');
    } catch (error) {
      setErrorText(getErrorMessage(error));
    } finally {
      setIsPosting(false);
    }
  }

  return (
    <Screen title="New post" isScrollable>
      <Text style={styles.question}>What kind of post is this?</Text>
      <PostTypePicker
        selectedType={postType}
        onSelect={(typeId) => {
          setPostType(typeId);
          setSuccessText('');
        }}
        isDisabled={isPosting}
      />

      <View style={styles.block}>
        <AppTextInput
          label="Your words"
          placeholder="Write it the way you’d say it to them…"
          value={text}
          onChangeText={(newText) => {
            setText(newText);
            setSuccessText('');
          }}
          autoCapitalize="sentences"
          multiline
          isTall
          maxLength={MAX_POST_LENGTH}
          showCounter
          editable={!isPosting}
        />
      </View>

      <Text style={styles.question}>How are you feeling?</Text>
      <Text style={styles.hint}>Optional. It starts as your current mood.</Text>
      <MoodPicker selectedMood={mood} onSelect={handleSelectMood} isDisabled={isPosting} />

      <View style={styles.block}>
        <ErrorMessage message={errorText} />
        <AppButton title="Post" onPress={handlePost} isLoading={isPosting} isDisabled={!canPost} />
        {!postType && text.trim() ? <Text style={styles.hint}>Choose what kind of post this is first.</Text> : null}
        {successText ? (
          <View style={styles.success} accessibilityRole="alert">
            <Feather name="check-circle" size={16} color={COLORS.ink} />
            <Text style={styles.successText}>{successText}</Text>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  question: { ...TEXT_STYLES.subheading, color: COLORS.ink, marginBottom: SPACING.sm },
  hint: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft },
  block: { marginTop: SPACING.lg },
  success: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginTop: SPACING.xs },
  successText: { ...TEXT_STYLES.bodySmall, color: COLORS.ink, flex: 1 },
});
