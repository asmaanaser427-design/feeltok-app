// Profile tab (my profile): big circular picture, @username, bio and current mood, an "Edit profile"
// button (opens a sheet to change photo and bio), and my own posts, newest first.
import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Screen from '../../src/components/Screen';
import AppButton from '../../src/components/AppButton';
import AppTextInput from '../../src/components/AppTextInput';
import TextButton from '../../src/components/TextButton';
import Loader from '../../src/components/Loader';
import ErrorMessage from '../../src/components/ErrorMessage';
import EmptyMessage from '../../src/components/EmptyMessage';
import ProfilePicture from '../../src/components/ProfilePicture';
import MoodBadge from '../../src/components/MoodBadge';
import MoodPicker from '../../src/components/MoodPicker';
import EmotionIndex from '../../src/components/EmotionIndex';
import BottomSheet from '../../src/components/BottomSheet';
import PostItem from '../../src/components/PostItem';
import LoadMoreButton from '../../src/components/LoadMoreButton';
import { useCurrentUser } from '../../src/hooks/useCurrentUser';
import { useUserPosts } from '../../src/hooks/useUserPosts';
import { rememberProfilePicture } from '../../src/hooks/useProfilePicture';
import { updateBio, updateMood, saveProfilePicture } from '../../src/services/profileService';
import { pickSquareImage } from '../../src/utils/imageHelper';
import { getErrorMessage } from '../../src/utils/errorMessages';
import { MAX_BIO_LENGTH } from '../../src/utils/validators';
import { COLORS } from '../../src/theme/colors';
import { TEXT_STYLES } from '../../src/theme/typography';
import { SPACING } from '../../src/theme/spacing';

const PICTURE_SIZE = 96;

// My profile. Profile data comes live from useCurrentUser and posts live from useUserPosts.
export default function ProfileScreen() {
  const router = useRouter();
  const { user, profile, isLoading } = useCurrentUser();
  const {
    posts,
    isLoading: isPostsLoading,
    errorText: postsError,
    hasMore: hasMorePosts,
    isLoadingMore: isLoadingMorePosts,
    loadMore: loadMorePosts,
  } = useUserPosts(user?.uid);

  const [isMoodPickerOpen, setIsMoodPickerOpen] = useState(false);
  const [isSavingMood, setIsSavingMood] = useState(false);
  const [moodError, setMoodError] = useState('');

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [bioDraft, setBioDraft] = useState('');
  const [isSavingBio, setIsSavingBio] = useState(false);
  const [bioError, setBioError] = useState('');
  const [isSavingPhoto, setIsSavingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [photoNote, setPhotoNote] = useState('');

  // Saves the chosen mood (or null to clear it) and closes the picker.
  async function handleSelectMood(moodId) {
    setMoodError('');
    setIsSavingMood(true);
    try {
      await updateMood(user.uid, moodId);
      setIsMoodPickerOpen(false);
    } catch (error) {
      setMoodError(getErrorMessage(error));
    } finally {
      setIsSavingMood(false);
    }
  }

  // Opens the Edit profile sheet, starting from the current bio.
  function handleOpenEdit() {
    setBioDraft(profile?.bio || '');
    setBioError('');
    setPhotoError('');
    setPhotoNote('');
    setIsEditOpen(true);
  }

  // Opens the photo picker, then crops, compresses and saves the chosen picture straight away.
  async function handleChangePhoto() {
    setPhotoError('');
    setPhotoNote('');
    try {
      const image = await pickSquareImage({ size: 300 });
      if (!image) return;
      setIsSavingPhoto(true);
      await saveProfilePicture(user.uid, image.base64);
      rememberProfilePicture(user.uid, image.base64);
      setPhotoNote('Photo updated.');
    } catch (error) {
      setPhotoError(getErrorMessage(error));
    } finally {
      setIsSavingPhoto(false);
    }
  }

  // Saves the bio and closes the sheet.
  async function handleSaveBio() {
    setBioError('');
    setIsSavingBio(true);
    try {
      await updateBio(user.uid, bioDraft);
      setIsEditOpen(false);
    } catch (error) {
      setBioError(getErrorMessage(error));
    } finally {
      setIsSavingBio(false);
    }
  }

  if (isLoading) return <Loader />;
  if (!profile) {
    return (
      <Screen>
        <ErrorMessage message="We couldn’t find your profile. Log out from Settings, then sign up again." />
      </Screen>
    );
  }

  return (
    <Screen isScrollable hasBrand>
      <View style={styles.header}>
        <ProfilePicture uid={user.uid} hasPhoto={profile.hasPhoto} size={PICTURE_SIZE} username={profile.username} />
        <Text style={styles.username} accessibilityRole="header">
          @{profile.username}
        </Text>
        <Text style={profile.bio ? styles.bio : styles.bioEmpty}>
          {profile.bio || 'No bio yet. Tap “Edit profile” to add a line about you.'}
        </Text>

        <MoodBadge
          mood={profile.mood}
          isLarge
          emptyLabel="How are you feeling? Tap to choose"
          onPress={() => setIsMoodPickerOpen((isOpen) => !isOpen)}
        />
        {isMoodPickerOpen ? (
          <MoodPicker selectedMood={profile.mood} onSelect={handleSelectMood} isDisabled={isSavingMood} />
        ) : null}
        <ErrorMessage message={moodError} />

        <AppButton title="Edit profile" variant="secondary" onPress={handleOpenEdit} />
      </View>

      <View style={[styles.section, styles.indexSection]}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          Emotion index
        </Text>
        <Text style={styles.sectionHint}>Your mood over the last 7 days. The last mood you choose each day counts.</Text>
        <EmotionIndex
          history={profile.moodHistory}
          emptyText="No moods yet. Choose how you feel above, and today will fill in."
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My posts</Text>
        {isPostsLoading ? (
          <Loader />
        ) : postsError ? (
          <ErrorMessage message={postsError} />
        ) : posts.length === 0 ? (
          <EmptyMessage
            title="Nothing here yet."
            message="Your posts will show up here."
            actionLabel="Write a post"
            onAction={() => router.navigate('/create-post')}
          />
        ) : (
          posts.map((post) => <PostItem key={post.id} post={post} authorHasPhoto={profile.hasPhoto} />)
        )}
        <LoadMoreButton hasMore={hasMorePosts} isLoading={isLoadingMorePosts} onPress={loadMorePosts} />
      </View>

      <BottomSheet isVisible={isEditOpen} title="Edit profile" onClose={() => setIsEditOpen(false)}>
        <View style={styles.photoRow}>
          <ProfilePicture uid={user.uid} hasPhoto={profile.hasPhoto} size={72} username={profile.username} />
          <View style={styles.photoActions}>
            <TextButton
              title={isSavingPhoto ? 'Saving photo…' : profile.hasPhoto ? 'Change photo' : 'Add a photo'}
              onPress={handleChangePhoto}
              isDisabled={isSavingPhoto}
            />
            {photoNote ? <Text style={styles.note}>{photoNote}</Text> : null}
          </View>
        </View>
        <ErrorMessage message={photoError} />

        <AppTextInput
          label="Bio"
          placeholder="A line or two about you"
          value={bioDraft}
          onChangeText={setBioDraft}
          autoCapitalize="sentences"
          multiline
          maxLength={MAX_BIO_LENGTH}
          showCounter
          error={bioError}
        />
        <AppButton title="Save" onPress={handleSaveBio} isLoading={isSavingBio} isDisabled={isSavingPhoto} />
        <AppButton
          title="Cancel"
          variant="secondary"
          onPress={() => setIsEditOpen(false)}
          isDisabled={isSavingBio}
        />
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: SPACING.xs, marginBottom: SPACING.lg },
  username: { ...TEXT_STYLES.title, color: COLORS.ink, marginTop: SPACING.xs },
  bio: { ...TEXT_STYLES.body, color: COLORS.ink },
  bioEmpty: { ...TEXT_STYLES.mood, fontSize: TEXT_STYLES.body.fontSize, color: COLORS.inkSoft },
  section: { borderTopWidth: 1, borderTopColor: COLORS.line, paddingTop: SPACING.md },
  sectionTitle: { ...TEXT_STYLES.subheading, color: COLORS.ink },
  indexSection: { marginBottom: SPACING.lg },
  sectionHint: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft, marginBottom: SPACING.sm },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.sm },
  photoActions: { flex: 1 },
  note: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft },
});
