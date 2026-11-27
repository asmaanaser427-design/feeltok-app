// Admin panel status label: "Active", "Blocked" (danger colour) or "Deleted" (soft ink), always as
// text so the status never depends on colour alone.
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING, RADIUS } from '../theme/spacing';

const LABELS = { active: 'Active', blocked: 'Blocked', deleted: 'Deleted' };

// Props: status ('active' | 'blocked' | 'deleted').
export default function StatusLabel({ status = 'active' }) {
  return (
    <View style={[styles.label, styles[status]]}>
      <Text style={[styles.text, styles[`${status}Text`]]}>{LABELS[status]}</Text>
    </View>
  );
}

// Works out a user's status for the label from a user row (profile or deleted-account record).
export function getUserStatus(user) {
  if (user.isDeleted) return 'deleted';
  return user.blocked ? 'blocked' : 'active';
}

const styles = StyleSheet.create({
  label: { paddingHorizontal: SPACING.xs, paddingVertical: SPACING.xxs, borderRadius: RADIUS, borderWidth: 1 },
  active: { borderColor: COLORS.line, backgroundColor: COLORS.paper },
  blocked: { borderColor: COLORS.danger, backgroundColor: COLORS.paperRaised },
  deleted: { borderColor: COLORS.lineStrong, backgroundColor: COLORS.paper },
  text: { ...TEXT_STYLES.caption },
  activeText: { color: COLORS.ink },
  blockedText: { color: COLORS.danger },
  deletedText: { color: COLORS.inkSoft },
});
