// Admin single-user page (/admin/users/{uid}): the user's profile info and status at the top, the
// ONLY Block / Unblock button in the panel, their emotion index (moods of the last 7 days, read-only),
// and below it each of the user's posts with the comments
// on that post, each with a Delete button, and a Danger zone to delete the whole account.
// No editing anywhere. Admins can't block or delete themselves, and can't delete other admins.
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Link, useLocalSearchParams } from 'expo-router';
import Loader from '../../../src/components/Loader';
import ErrorMessage from '../../../src/components/ErrorMessage';
import AppButton from '../../../src/components/AppButton';
import ConfirmDialog from '../../../src/components/ConfirmDialog';
import ProfilePicture from '../../../src/components/ProfilePicture';
import StatusLabel from '../../../src/components/StatusLabel';
import AdminPostItem from '../../../src/components/AdminPostItem';
import EmotionIndex from '../../../src/components/EmotionIndex';
import LoadMoreButton from '../../../src/components/LoadMoreButton';
import { useCurrentUser } from '../../../src/hooks/useCurrentUser';
import { useUserPosts } from '../../../src/hooks/useUserPosts';
import { listenToUserProfile } from '../../../src/services/profileService';
import { setUserBlocked, listenToDeletedAccount } from '../../../src/services/adminService';
import { deleteUserAccountAsAdmin } from '../../../src/services/accountService';
import { getEmotion } from '../../../src/constants/emotions';
import { formatFullDate } from '../../../src/utils/formatTime';
import { getErrorMessage } from '../../../src/utils/errorMessages';
import { COLORS } from '../../../src/theme/colors';
import { TEXT_STYLES } from '../../../src/theme/typography';
import { SPACING, RADIUS } from '../../../src/theme/spacing';

// The single-user page. The uid comes from the address.
export default function AdminUserScreen() {
  const { uid } = useLocalSearchParams();
  const { user: me } = useCurrentUser();
  const [profile, setProfile] = useState(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState('');
  const {
    posts,
    isLoading: isPostsLoading,
    errorText: postsError,
    hasMore: hasMorePosts,
    isLoadingMore: isLoadingMorePosts,
    loadMore: loadMorePosts,
  } = useUserPosts(uid);
  const [isConfirmingBlock, setIsConfirmingBlock] = useState(false);
  const [isSavingBlock, setIsSavingBlock] = useState(false);
  const [blockError, setBlockError] = useState('');
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deletedAccount, setDeletedAccount] = useState(null);

  // Follow this user's profile live, so the status updates straight after blocking.
  useEffect(() => {
    if (!uid) return undefined;
    setIsProfileLoading(true);
    return listenToUserProfile(
      uid,
      (newProfile) => {
        setProfile(newProfile);
        setIsProfileLoading(false);
      },
      (error) => {
        setProfileError(getErrorMessage(error));
        setIsProfileLoading(false);
      }
    );
  }, [uid]);

  // A deleted account has no profile any more, only its deletedAccounts record (username and dates).
  useEffect(() => {
    if (!uid) return undefined;
    return listenToDeletedAccount(uid, setDeletedAccount, () => setDeletedAccount(null));
  }, [uid]);

  // Blocks or unblocks the user after the confirm dialog.
  async function handleConfirmBlock() {
    setBlockError('');
    setIsSavingBlock(true);
    try {
      await setUserBlocked(uid, !profile.blocked);
    } catch (error) {
      setBlockError(getErrorMessage(error));
    } finally {
      setIsConfirmingBlock(false);
      setIsSavingBlock(false);
    }
  }

  // Deletes all of this user's data after the confirm dialog (see deleteUserAccountAsAdmin).
  async function handleConfirmDeleteAccount() {
    setDeleteError('');
    setIsDeletingAccount(true);
    try {
      await deleteUserAccountAsAdmin({ uid, username: profile.username, joinedAt: profile.createdAt ?? null });
    } catch (error) {
      setDeleteError(getErrorMessage(error));
    } finally {
      setIsConfirmingDelete(false);
      setIsDeletingAccount(false);
    }
  }

  const backLink = (
    <Link href="/admin/users" style={styles.backLink}>
      ← All users
    </Link>
  );

  if (isProfileLoading) return <Loader />;
  if (isDeletingAccount && !profile) return <Loader message="Deleting account…" />;

  // A deleted account: only its record is left. The data is gone; the login is kept on purpose.
  if (!profile && deletedAccount) {
    return (
      <>
        {backLink}
        <View style={styles.nameRow}>
          <Text style={styles.title} accessibilityRole="header">
            {deletedAccount.username ? `@${deletedAccount.username}` : 'Deleted user'}
          </Text>
          <StatusLabel status="deleted" />
        </View>
        <Text style={styles.detail}>
          Joined {formatFullDate(deletedAccount.createdAt)} · Deleted {formatFullDate(deletedAccount.deletedAt)}
        </Text>
        <Text style={[styles.bio, styles.spaced]}>
          Their posts, comments, reactions, friendships, invite codes, picture, username and profile are gone. If they
          try to log in, the app tells them the account was deleted and logs them out.
        </Text>
        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>Their login</Text>
          <Text style={styles.bio}>
            Their login is kept, so the same email can’t sign up again. Logging in only shows “This account was deleted”.
            If you ever want to free the email, delete the login in Firebase console → Build → Authentication → Users →
            search for this User UID → ⋮ → Delete account.
          </Text>
          <Text style={styles.uid} selectable>
            {uid}
          </Text>
        </View>
      </>
    );
  }

  if (!profile) {
    return (
      <>
        {backLink}
        <ErrorMessage message={profileError || 'This user doesn’t exist any more (their account may have been deleted).'} />
      </>
    );
  }

  const isMe = me?.uid === uid;
  const isOtherAdmin = !isMe && profile.role === 'admin';
  const isBlocked = Boolean(profile.blocked);
  const mood = getEmotion(profile.mood);

  return (
    <>
      {backLink}
      <View style={styles.profile}>
        <ProfilePicture uid={uid} hasPhoto={profile.hasPhoto} size={72} username={profile.username} />
        <View style={styles.profileInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.title} accessibilityRole="header">
              @{profile.username}
            </Text>
            <StatusLabel status={isBlocked ? 'blocked' : 'active'} />
            {profile.role === 'admin' ? <Text style={styles.detail}>admin</Text> : null}
          </View>
          <Text style={styles.detail}>Joined {formatFullDate(profile.createdAt)}</Text>
          <Text style={styles.detail}>Mood: {mood ? `${mood.emoji} ${mood.label}` : 'none'}</Text>
          <Text style={styles.bio}>{profile.bio || 'No bio.'}</Text>
          <Text style={styles.uid} selectable>
            User UID: {uid}
          </Text>
        </View>
        <View style={styles.blockArea}>
          {isMe ? (
            <Text style={styles.detail}>This is you. Admins can’t block themselves.</Text>
          ) : (
            <AppButton
              title={isBlocked ? 'Unblock user' : 'Block user'}
              variant={isBlocked ? 'secondary' : 'danger'}
              onPress={() => setIsConfirmingBlock(true)}
            />
          )}
        </View>
      </View>
      <ErrorMessage message={blockError} />

      <Text style={styles.sectionTitle}>Emotion index (last 7 days)</Text>
      <EmotionIndex history={profile.moodHistory} emptyText="No moods chosen in the last 7 days." />

      <Text style={styles.sectionTitle}>Posts</Text>
      {isPostsLoading ? (
        <Loader />
      ) : postsError ? (
        <ErrorMessage message={postsError} />
      ) : posts.length === 0 ? (
        <Text style={styles.detail}>This user has no posts.</Text>
      ) : (
        posts.map((post) => <AdminPostItem key={post.id} post={post} />)
      )}
      <LoadMoreButton title="Show more posts" hasMore={hasMorePosts} isLoading={isLoadingMorePosts} onPress={loadMorePosts} />

      <View style={styles.dangerZone}>
        <Text style={styles.dangerTitle}>Danger zone</Text>
        {isMe ? (
          <Text style={styles.detail}>You can’t delete your own account here.</Text>
        ) : isOtherAdmin ? (
          <Text style={styles.detail}>Admin accounts can’t be deleted here. Remove their admin role in the Firebase console first.</Text>
        ) : (
          <>
            <Text style={styles.detail}>
              Permanently deletes this user’s posts, comments, reactions, friendships, invite codes, picture, username and
              profile.
            </Text>
            <View style={styles.dangerButton}>
              <AppButton title="Delete account" variant="danger" onPress={() => setIsConfirmingDelete(true)} />
            </View>
          </>
        )}
        <ErrorMessage message={deleteError} />
      </View>

      <ConfirmDialog
        isVisible={isConfirmingDelete}
        title={`Delete @${profile.username}’s account?`}
        message="Everything they posted, commented and reacted will be removed for everyone, with their friendships and profile. This can’t be undone. It can take a little while for big accounts."
        confirmLabel="Delete account"
        isDestructive
        isLoading={isDeletingAccount}
        onConfirm={handleConfirmDeleteAccount}
        onCancel={() => setIsConfirmingDelete(false)}
      />

      <ConfirmDialog
        isVisible={isConfirmingBlock}
        title={isBlocked ? `Unblock @${profile.username}?` : `Block @${profile.username}?`}
        message={
          isBlocked
            ? 'They will be able to log in and use FeelTok again.'
            : 'They will be logged out straight away and won’t be able to post, comment, react or add friends. You can unblock them later.'
        }
        confirmLabel={isBlocked ? 'Unblock user' : 'Block user'}
        isDestructive={!isBlocked}
        isLoading={isSavingBlock}
        onConfirm={handleConfirmBlock}
        onCancel={() => setIsConfirmingBlock(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  backLink: { ...TEXT_STYLES.label, color: COLORS.accent, marginBottom: SPACING.md, alignSelf: 'flex-start' },
  profile: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS,
    marginBottom: SPACING.sm,
  },
  profileInfo: { flex: 1, gap: SPACING.xxs },
  nameRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: SPACING.xs },
  title: { ...TEXT_STYLES.adminTitle, color: COLORS.ink },
  detail: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft },
  bio: { ...TEXT_STYLES.bodySmall, color: COLORS.ink, marginTop: SPACING.xxs },
  blockArea: { minWidth: 180, maxWidth: 240 },
  uid: { ...TEXT_STYLES.caption, color: COLORS.inkSoft },
  spaced: { marginTop: SPACING.sm },
  notice: {
    marginTop: SPACING.md,
    padding: SPACING.md,
    gap: SPACING.xs,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS,
  },
  noticeTitle: { ...TEXT_STYLES.label, color: COLORS.ink },
  dangerZone: {
    marginTop: SPACING.xl,
    paddingTop: SPACING.md,
    gap: SPACING.xs,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
  },
  dangerTitle: { ...TEXT_STYLES.label, color: COLORS.danger },
  dangerButton: { alignSelf: 'flex-start', minWidth: 180 },
  sectionTitle: { ...TEXT_STYLES.label, color: COLORS.ink, marginTop: SPACING.lg, marginBottom: SPACING.sm },
});
