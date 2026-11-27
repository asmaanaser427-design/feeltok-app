// Shared frame for every admin page (web, laptop screens): a top bar with the logo, "FeelTok Admin"
// and Log out, a left side menu with Dashboard and Users (each with an icon), and the page content.
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Link, usePathname } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import AppButton from './AppButton';
import Logo from './Logo';
import { COLORS } from '../theme/colors';
import { TEXT_STYLES } from '../theme/typography';
import { SPACING, RADIUS, MIN_TOUCH_SIZE } from '../theme/spacing';

const MENU_ITEMS = [
  { label: 'Dashboard', href: '/admin', icon: 'grid' },
  { label: 'Users', href: '/admin/users', icon: 'users' },
];

// Props: username (shown in the top bar), onLogout, children (the page).
export default function AdminLayout({ username, onLogout, children }) {
  const pathname = usePathname();

  return (
    <View style={styles.page}>
      <View style={styles.topBar}>
        <View style={styles.brandRow} accessible accessibilityRole="header" accessibilityLabel="FeelTok Admin">
          <Logo size={32} hasWordmark={false} isDecorative />
          <Text style={styles.brand}>FeelTok Admin</Text>
        </View>
        <View style={styles.topBarRight}>
          {username ? <Text style={styles.username}>@{username}</Text> : null}
          <AppButton title="Log out" variant="secondary" onPress={onLogout} />
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.sideMenu} accessibilityRole="menu">
          {MENU_ITEMS.map((item) => {
            const isActive = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} asChild>
                <Pressable
                  style={StyleSheet.flatten([styles.menuItem, isActive && styles.menuItemActive])}
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected: isActive }}
                >
                  <Feather name={item.icon} size={18} color={isActive ? COLORS.accent : COLORS.inkSoft} />
                  <Text style={[styles.menuText, isActive && styles.menuTextActive]}>{item.label}</Text>
                </Pressable>
              </Link>
            );
          })}
        </View>
        <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
          {children}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.paper },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.paperRaised,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  brand: { ...TEXT_STYLES.adminBrand, color: COLORS.ink },
  topBarRight: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  username: { ...TEXT_STYLES.bodySmall, color: COLORS.inkSoft },
  body: { flex: 1, flexDirection: 'row' },
  sideMenu: {
    width: 200,
    padding: SPACING.md,
    gap: SPACING.xxs,
    borderRightWidth: 1,
    borderRightColor: COLORS.line,
  },
  menuItem: {
    minHeight: MIN_TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS,
  },
  menuItemActive: { backgroundColor: COLORS.paperRaised, borderWidth: 1, borderColor: COLORS.line },
  menuText: { ...TEXT_STYLES.label, color: COLORS.inkSoft },
  menuTextActive: { color: COLORS.accent },
  content: { flex: 1 },
  contentInner: { padding: SPACING.xl, maxWidth: 1100 },
});
