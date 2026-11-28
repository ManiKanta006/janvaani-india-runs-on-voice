import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';
import { CheckCircle, Globe, Sparkles, X } from 'lucide-react-native';
import UsageGuideContent from './UsageGuideContent';
import { COLORS, SIZES, SHADOWS } from '../theme/tokens';
import { SupportedLanguageCode } from '../types';

export interface LanguageOption {
  code: SupportedLanguageCode;
  nativeLabel: string;
  englishLabel: string;
  badgeLabel: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'te-IN',
    nativeLabel: 'తెలుగు',
    englishLabel: 'Telugu + English Code-Mix',
    badgeLabel: 'తెలుగు • Code-Mix',
  },
  {
    code: 'hi-IN',
    nativeLabel: 'हिन्दी',
    englishLabel: 'Hindi + English Code-Mix',
    badgeLabel: 'हिन्दी • Code-Mix',
  },
  {
    code: 'kn-IN',
    nativeLabel: 'ಕನ್ನಡ',
    englishLabel: 'Kannada + English Code-Mix',
    badgeLabel: 'ಕನ್ನಡ • Code-Mix',
  },
  {
    code: 'ta-IN',
    nativeLabel: 'தமிழ்',
    englishLabel: 'Tamil + English Code-Mix',
    badgeLabel: 'தமிழ் • Code-Mix',
  },
  {
    code: 'en-IN',
    nativeLabel: 'English',
    englishLabel: 'Indian English',
    badgeLabel: 'English • IN',
  },
];

interface LanguageOnboardingModalProps {
  visible: boolean;
  initialLanguageCode: SupportedLanguageCode;
  allowDismiss?: boolean;
  onSelectConfirm: (code: SupportedLanguageCode) => void;
  onClose?: () => void;
}

export default function LanguageOnboardingModal({
  visible,
  initialLanguageCode,
  allowDismiss = false,
  onSelectConfirm,
  onClose,
}: LanguageOnboardingModalProps) {
  const [selected, setSelected] = useState<SupportedLanguageCode>(initialLanguageCode);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={allowDismiss ? onClose : undefined}
    >
      <Pressable
        style={styles.backdrop}
        onPress={allowDismiss ? onClose : undefined}
      >
        <Pressable style={styles.sheet} onPress={() => { }}>
          <View style={styles.headerRow}>
            <View style={styles.iconBadge}>
              <Globe size={20} color={COLORS.primary} />
            </View>
            {allowDismiss && onClose && (
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={onClose}
                accessibilityLabel="Close language selector"
              >
                <X size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.title}>
            Choose Your Comfortable Language{'\n'}
            <Text style={styles.titleSub}>
              अपनी भाषा चुनें • మీ భాషను ఎంచుకోండి
            </Text>
          </Text>

          <View style={styles.codeMixNote}>
            <Sparkles size={14} color={COLORS.accent} />
            <Text style={styles.codeMixText}>
              <Text style={styles.codeMixBold}>Code-Mix Enabled: </Text>
              English civic terms like streetlight, pothole, RTI & GHMC are recognized seamlessly.
            </Text>
          </View>

          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const isSelected = selected === opt.code;
              return (
                <TouchableOpacity
                  key={opt.code}
                  style={[styles.card, isSelected && styles.cardSelected]}
                  onPress={() => setSelected(opt.code)}
                  activeOpacity={0.75}
                >
                  <View style={styles.cardText}>
                    <Text style={[styles.nativeLabel, isSelected && styles.nativeLabelSelected]}>
                      {opt.nativeLabel}
                    </Text>
                    <Text style={styles.englishLabel}>{opt.englishLabel}</Text>
                  </View>
                  {isSelected && <CheckCircle size={20} color={COLORS.primary} />}
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={[
                styles.autoDetectLink,
                selected === 'unknown' && styles.autoDetectSelected,
              ]}
              onPress={() => setSelected('unknown')}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.autoDetectText,
                  selected === 'unknown' && styles.autoDetectTextSelected,
                ]}
              >
                Auto-Detect Language {selected === 'unknown' ? '✓' : ''}
              </Text>
            </TouchableOpacity>
          </ScrollView>

          <UsageGuideContent />
          <TouchableOpacity
            style={styles.continueBtn}
            onPress={() => onSelectConfirm(selected)}
            activeOpacity={0.85}
          >
            <Text style={styles.continueBtnText}>Continue</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.xl,
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius.xl,
    padding: SIZES.lg,
    maxHeight: '88%',
    ...SHADOWS.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.sm,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtn: {
    padding: 6,
  },
  title: {
    fontSize: SIZES.font.lg,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 24,
    marginBottom: SIZES.sm,
  },
  titleSub: {
    fontSize: SIZES.font.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  codeMixNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: SIZES.radius.md,
    padding: SIZES.sm,
    marginBottom: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  codeMixText: {
    flex: 1,
    fontSize: SIZES.font.xs,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  codeMixBold: {
    fontWeight: '700',
    color: COLORS.accent,
  },
  list: {
    maxHeight: 340,
  },
  listContent: {
    gap: SIZES.sm,
    paddingBottom: SIZES.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.bg,
    borderRadius: SIZES.radius.md,
    paddingHorizontal: SIZES.md,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  cardSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  cardText: {
    flex: 1,
  },
  nativeLabel: {
    fontSize: SIZES.font.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  nativeLabelSelected: {
    color: COLORS.primary,
  },
  englishLabel: {
    fontSize: SIZES.font.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  autoDetectLink: {
    alignItems: 'center',
    paddingVertical: SIZES.sm,
    borderRadius: SIZES.radius.md,
    marginTop: 2,
  },
  autoDetectSelected: {
    backgroundColor: COLORS.surfaceAlt,
  },
  autoDetectText: {
    fontSize: SIZES.font.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  autoDetectTextSelected: {
    color: COLORS.primary,
    textDecorationLine: 'none',
  },
  continueBtn: {
    marginTop: SIZES.md,
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  continueBtnText: {
    fontSize: SIZES.font.md,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
