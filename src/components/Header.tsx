import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MapPin, Globe, Zap, ChevronDown, HelpCircle, Settings, Pencil } from 'lucide-react-native';
import { COLORS, SIZES, SHADOWS } from '../theme/tokens';

interface HeaderProps {
  intent: 'GRIEVANCE' | 'RTI';
  onToggleIntent: () => void;
  language: string;
  location: string;
  onDemoPress: () => void;
  onLanguagePress: () => void;
  onLocationPress: () => void;
  onHelpPress: () => void;
  onSettingsPress: () => void;
}

export default function Header({
  intent,
  onToggleIntent,
  language,
  location,
  onDemoPress,
  onLanguagePress,
  onLocationPress,
  onHelpPress,
  onSettingsPress,
}: HeaderProps) {
  const isRTI = intent === 'RTI';

  return (
    <View style={styles.container}>
      {/* Header top row */}
      <View style={styles.headerTop}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>JanVaani</Text>
          <Text style={styles.subtitle}>VOICE-TO-CIVIC ACTION</Text>
        </View>
        <View style={styles.actionGroup}>
          <TouchableOpacity
            style={styles.settingsBtn}
            onPress={onSettingsPress}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="Settings"
          >
            <Settings size={14} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.helpBtn}
            onPress={onHelpPress}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="Help"
          >
            <HelpCircle size={14} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.demoBtn}
            onPress={onDemoPress}
            activeOpacity={0.75}
            accessibilityLabel="Demo scenarios"
          >
            <Zap size={13} color={COLORS.primary} />
            <Text style={styles.demoBtnText}>Demo</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Badges row */}
      <View style={styles.badgeRow}>
        <TouchableOpacity
          style={[styles.badge, styles.langBadge]}
          onPress={onLanguagePress}
          activeOpacity={0.7}
          accessibilityLabel="Switch language"
        >
          <Globe size={12} color={COLORS.primary} />
          <Text style={[styles.badgeText, styles.langBadgeText]}>{language}</Text>
          <ChevronDown size={12} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.badge}
          onPress={onLocationPress}
          activeOpacity={0.7}
          accessibilityLabel="Pick location on map"
        >
          <MapPin size={12} color={COLORS.success} />
          <Text style={styles.badgeText}>
            {location.length > 28 ? location.substring(0, 28) + '...' : location}
          </Text>
          <Pencil size={10} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Mode Switcher */}
      <View style={styles.switcher}>
        <TouchableOpacity
          style={[styles.switchBtn, !isRTI && styles.switchBtnActive]}
          onPress={() => {
            if (isRTI) onToggleIntent();
          }}
          activeOpacity={0.7}
        >
          <Text style={[styles.switchText, !isRTI && styles.switchTextActive]}>Civic Grievance</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.switchBtn, isRTI && styles.switchBtnActiveRTI]}
          onPress={() => {
            if (!isRTI) onToggleIntent();
          }}
          activeOpacity={0.7}
        >
          <Text style={[styles.switchText, isRTI && styles.switchTextActive]}>RTI Section 6(1)</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    paddingTop: 52,
    paddingHorizontal: SIZES.md,
    paddingBottom: SIZES.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    ...SHADOWS.sm,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.sm,
  },
  titleContainer: { flex: 1, paddingRight: 8 },
  title: {
    fontSize: SIZES.font.xxl,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: SIZES.font.xs,
    color: COLORS.textSecondary,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginTop: 1,
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  helpBtn: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: SIZES.radius.full,
    padding: 6,
  },
  settingsBtn: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: SIZES.radius.full,
    padding: 6,
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: SIZES.radius.full,
    gap: 4,
  },
  demoBtnText: {
    fontSize: SIZES.font.sm,
    fontWeight: '600',
    color: COLORS.primary,
  },
  badgeRow: { flexDirection: 'row', gap: SIZES.sm, marginBottom: SIZES.sm },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: SIZES.radius.full,
  },
  badgeText: { fontSize: SIZES.font.xs, color: COLORS.textSecondary, fontWeight: '500' },
  langBadge: { backgroundColor: COLORS.primaryLight, borderWidth: 1, borderColor: COLORS.border },
  langBadgeText: { color: COLORS.primary, fontWeight: '600' },
  switcher: { flexDirection: 'row', backgroundColor: COLORS.surfaceAlt, borderRadius: SIZES.radius.md, padding: 3 },
  switchBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: SIZES.radius.sm },
  switchBtnActive: { backgroundColor: COLORS.primary, ...SHADOWS.sm },
  switchBtnActiveRTI: { backgroundColor: COLORS.rti, ...SHADOWS.sm },
  switchText: { fontSize: SIZES.font.sm, fontWeight: '600', color: COLORS.textSecondary },
  switchTextActive: { color: '#FFFFFF' },
});