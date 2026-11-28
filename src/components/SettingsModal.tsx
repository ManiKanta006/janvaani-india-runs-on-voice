import React from 'react';
import { Modal, View, Text, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { X, Volume2, Globe, ChevronRight } from 'lucide-react-native';
import { COLORS, SIZES, SHADOWS } from '../theme/tokens';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
  talkBackEnabled: boolean;
  onToggleTalkBack: (value: boolean) => void;
  currentLanguage: string;
  onLanguagePress: () => void;
}

export default function SettingsModal({
  visible,
  onClose,
  talkBackEnabled,
  onToggleTalkBack,
  currentLanguage,
  onLanguagePress,
}: SettingsModalProps) {
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Settings</Text>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityLabel="Close Settings"
            >
              <X size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Voice & Audio Section */}
          <Text style={styles.sectionLabel}>VOICE & AUDIO</Text>
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <View style={styles.iconWrap}>
                <Volume2 size={18} color={COLORS.primary} />
              </View>
              <View style={styles.cardText}>
                <Text style={styles.cardTitle}>Voice Talk-Back (Auto-Speak Replies)</Text>
                <Text style={styles.cardSubtitle}>
                  Speak assistant confirmations aloud in your selected language using Sarvam Bulbul TTS.
                </Text>
              </View>
              <Switch
                value={talkBackEnabled}
                onValueChange={onToggleTalkBack}
                thumbColor={talkBackEnabled ? COLORS.primary : COLORS.textMuted}
                trackColor={{ false: COLORS.border, true: COLORS.primaryLight }}
                accessibilityLabel="Toggle Voice Talk-Back"
              />
            </View>
          </View>

          {/* Language Row */}
          <TouchableOpacity
            style={styles.langCard}
            onPress={onLanguagePress}
            activeOpacity={0.75}
            accessibilityLabel="Change language"
          >
            <View style={styles.iconWrap}>
              <Globe size={18} color={COLORS.primary} />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>Preferred Language</Text>
              <Text style={styles.cardSubtitle}>{currentLanguage}</Text>
            </View>
            <ChevronRight size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>

          {/* Done button */}
          <TouchableOpacity
            style={styles.doneBtn}
            onPress={onClose}
            activeOpacity={0.8}
            accessibilityLabel="Done"
          >
            <Text style={styles.doneBtnText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SIZES.md,
  },
  container: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius.lg,
    padding: SIZES.md,
    ...SHADOWS.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: SIZES.sm,
    marginBottom: SIZES.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  title: {
    fontSize: SIZES.font.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  sectionLabel: {
    fontSize: SIZES.font.xs,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 1,
    marginBottom: SIZES.xs,
  },
  card: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: SIZES.radius.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SIZES.sm + 4,
    marginBottom: SIZES.sm,
  },
  langCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: SIZES.radius.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SIZES.sm + 4,
    marginBottom: SIZES.lg,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SIZES.sm + 2,
  },
  cardText: {
    flex: 1,
    marginRight: SIZES.sm,
  },
  cardTitle: {
    fontSize: SIZES.font.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: SIZES.font.xs,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  doneBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: SIZES.radius.full,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  doneBtnText: {
    color: COLORS.surface,
    fontSize: SIZES.font.md,
    fontWeight: '700',
  },
});
