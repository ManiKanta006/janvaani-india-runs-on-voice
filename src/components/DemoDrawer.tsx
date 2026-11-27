import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Pressable,
} from 'react-native';
import { X, Play, FileText, Scale } from 'lucide-react-native';
import { COLORS, SIZES, SHADOWS } from '../theme/tokens';
import { DemoScenario } from '../types';
import { DEMO_SCENARIOS } from '../engine/demoScenarios';

interface DemoDrawerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (scenario: DemoScenario) => void;
}

export default function DemoDrawer({ visible, onClose, onSelect }: DemoDrawerProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.drawer} onPress={() => {}}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>🎬 Demo Scenarios</Text>
              <Text style={styles.subtitle}>Tap a scenario to auto-fill the conversation</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <X size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
          >
            {DEMO_SCENARIOS.map((s, i) => (
              <TouchableOpacity
                key={i}
                style={styles.card}
                onPress={() => onSelect(s)}
                activeOpacity={0.7}
              >
                <View style={styles.cardTop}>
                  <View style={styles.cardIcon}>
                    {s.mode === 'RTI' ? (
                      <Scale size={16} color={COLORS.rti} />
                    ) : (
                      <FileText size={16} color={COLORS.primary} />
                    )}
                  </View>
                  <View style={styles.cardMeta}>
                    <Text style={styles.cardTitle}>{s.title}</Text>
                    <View style={styles.cardBadges}>
                      <View style={[styles.langBadge, s.mode === 'RTI' && styles.rtiBadge]}>
                        <Text style={[styles.langText, s.mode === 'RTI' && styles.rtiText]}>
                          {s.mode}
                        </Text>
                      </View>
                      <View style={styles.langBadge}>
                        <Text style={styles.langText}>{s.language}</Text>
                      </View>
                    </View>
                  </View>
                  <Play size={20} color={COLORS.primary} />
                </View>
                <Text style={styles.cardPreview} numberOfLines={2}>
                  {s.transcript}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  drawer: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: SIZES.radius.xl,
    borderTopRightRadius: SIZES.radius.xl,
    maxHeight: '75%',
    paddingTop: SIZES.md,
    ...SHADOWS.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  title: {
    fontSize: SIZES.font.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: SIZES.font.xs,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    padding: SIZES.sm,
  },
  list: {
    padding: SIZES.md,
    gap: SIZES.sm,
    paddingBottom: SIZES.xxl,
  },
  card: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: SIZES.radius.lg,
    padding: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.sm,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    marginBottom: SIZES.sm,
  },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardMeta: {
    flex: 1,
  },
  cardTitle: {
    fontSize: SIZES.font.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  cardBadges: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 4,
  },
  langBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: SIZES.radius.sm,
  },
  rtiBadge: {
    backgroundColor: COLORS.rtiLight,
  },
  langText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.primary,
  },
  rtiText: {
    color: COLORS.rti,
  },
  cardPreview: {
    fontSize: SIZES.font.sm,
    color: COLORS.textSecondary,
    lineHeight: 18,
    fontStyle: 'italic',
  },
});

