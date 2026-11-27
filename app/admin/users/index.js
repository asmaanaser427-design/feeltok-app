// Admin users table (/admin/users): every user with their profile picture, username, joined date
// and status (Active / Blocked / Deleted). A search box finds users by the start of their username.
// 25 users per page, with "Show more". Clicking a row opens that user's page. Read-only: no editing here.
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Loader from '../../../src/components/Loader';
import ErrorMessage from '../../../src/components/ErrorMessage';
import ProfilePicture from '../../../src/components/ProfilePicture';
import AppTextInput from '../../../src/components/AppTextInput';
import LoadMoreButton from '../../../src/components/LoadMoreButton';
import StatusLabel, { getUserStatus } from '../../../src/components/StatusLabel';
import { useAdminUsers } from '../../../src/hooks/useAdminUsers';
import { formatFullDate } from '../../../src/utils/formatTime';
import { COLORS } from '../../../src/theme/colors';
import { TEXT_STYLES } from '../../../src/theme/typography';
import { SPACING, RADIUS, MIN_TOUCH_SIZE } from '../../../src/theme/spacing';

// The users table.
export default function AdminUsersScreen() {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const { users, isLoading, hasMore, isLoadingMore, loadMore, errorText } = useAdminUsers(searchText);
  const isSearching = searchText.trim().length > 0;

  return (
    <>
      <Text style={styles.title} accessibilityRole="header">
        Users
      </Text>
      <View style={styles.search}>
        <AppTextInput
          label="Search by username"
          placeholder="e.g. sara"
          value={searchText}
          onChangeText={(text) => setSearchText(text.toLowerCase().replace(/\s/g, ''))}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>
      <ErrorMessage message={errorText} />
      {isLoading && users.length === 0 ? (
        <Loader />
      ) : (
        <View style={styles.table} accessibilityRole="list">
          <View style={[styles.row, styles.headerRow]}>
            <Text style={[styles.headerCell, styles.userColumn]}>User</Text>
            <Text style={[styles.headerCell, styles.dateColumn]}>Joined</Text>
            <Text style={[styles.headerCell, styles.statusColumn]}>Status</Text>
          </View>
          {users.length === 0 ? (
            <Text style={styles.empty}>{isSearching ? `No usernames start with “${searchText.trim()}”.` : 'No users yet.'}</Text>
          ) : null}
          {users.map((user) => {
            const status = getUserStatus(user);
            const username = user.username ? `@${user.username}` : 'Deleted user';
            return (
              <Pressable
                key={user.uid}
                onPress={() => router.push(`/admin/users/${user.uid}`)}
                style={({ hovered, pressed }) => [styles.row, (hovered || pressed) && styles.rowHover]}
                accessibilityRole="link"
                accessibilityLabel={`${username}, joined ${formatFullDate(user.createdAt)}, ${status}`}
              >
                <View style={[styles.userColumn, styles.userCell]}>
                  <ProfilePicture uid={user.uid} hasPhoto={user.hasPhoto} size={32} username={user.username} />
                  <Text style={[styles.cellText, user.isDeleted && styles.deletedText]} numberOfLines={1}>
                    {username}
                  </Text>
                  {user.role === 'admin' ? <Text style={styles.adminTag}>admin</Text> : null}
                </View>
                <Text style={[styles.cellText, styles.dateColumn]}>{formatFullDate(user.createdAt)}</Text>
                <View style={styles.statusColumn}>
                  <StatusLabel status={status} />
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
      <LoadMoreButton title="Show more users" hasMore={hasMore} isLoading={isLoadingMore} onPress={loadMore} />
    </>
  );
}

const styles = StyleSheet.create({
  title: { ...TEXT_STYLES.adminTitle, color: COLORS.ink, marginBottom: SPACING.md },
  search: { maxWidth: 360 },
  table: {
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS,
    backgroundColor: COLORS.paperRaised,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH_SIZE + SPACING.xs,
    paddingHorizontal: SPACING.md,
    gap: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  headerRow: { minHeight: MIN_TOUCH_SIZE, backgroundColor: COLORS.paper },
  rowHover: { backgroundColor: COLORS.paper },
  headerCell: { ...TEXT_STYLES.label, color: COLORS.inkSoft },
  userColumn: { flex: 3 },
  dateColumn: { flex: 2 },
  statusColumn: { flex: 1, alignItems: 'flex-start' },
  userCell: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  cellText: { ...TEXT_STYLES.bodySmall, color: COLORS.ink, flexShrink: 1 },
  deletedText: { color: COLORS.inkSoft },
  adminTag: { ...TEXT_STYLES.caption, color: COLORS.inkSoft },
  empty: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft, padding: SPACING.md },
});
