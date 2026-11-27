// A user's profile picture as a circle. Shows a plain default circle with a person icon
// when the user has no photo (or while it loads).
import { View, Image, ActivityIndicator, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useProfilePicture } from '../hooks/useProfilePicture';
import { toImageUri } from '../utils/imageHelper';
import { COLORS } from '../theme/colors';

// Props: uid, hasPhoto, size (diameter in px, default 40), username (for the screen-reader label).
export default function ProfilePicture({ uid, hasPhoto, size = 40, username }) {
  const { base64, isLoading } = useProfilePicture(uid, hasPhoto);
  const circle = { width: size, height: size, borderRadius: size / 2 };
  const label = username ? `Profile picture of @${username}` : 'Profile picture';

  if (base64) {
    return (
      <Image
        source={{ uri: toImageUri(base64) }}
        style={[styles.image, circle]}
        accessibilityRole="image"
        accessibilityLabel={label}
      />
    );
  }
  return (
    <View style={[styles.placeholder, circle]} accessibilityRole="image" accessibilityLabel={label}>
      {isLoading ? (
        <ActivityIndicator color={COLORS.inkSoft} />
      ) : (
        <Feather name="user" size={Math.round(size * 0.45)} color={COLORS.inkSoft} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  image: { backgroundColor: COLORS.paperRaised },
  placeholder: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
