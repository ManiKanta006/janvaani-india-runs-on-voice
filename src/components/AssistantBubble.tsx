import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Volume2 } from 'lucide-react-native';
import { COLORS, SIZES, SHADOWS } from '../theme/tokens';

interface AssistantBubbleProps {
  text: string;
  onReplay: () => void;
  intent: 'GRIEVANCE' | 'RTI';
}

export default function AssistantBubble({ text, onReplay, intent }: AssistantBubbleProps) {
  const isRTI = intent === 'RTI';

  return (
    <View style={[styles.container, isRTI && styles.containerRTI]}>
      <View style={styles.row}>
        <View style={[styles.avatar, isRTI && styles.avatarRTI]}>
          <Text style={styles.avatarText}>🤖</Text>
        </View>
        <View style={styles.bubble}>
          <Text style={styles.text}>{text}</Text>
        </View>
        <TouchableOpacity style={styles.replayBtn} onPress={onReplay} activeOpacity={0.7}>
          <Volume2 size={18} color={isRTI ? COLORS.rti : COLORS.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
  },
  containerRTI: {},
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SIZES.sm,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarRTI: {
    backgroundColor: COLORS.rtiLight,
  },
  avatarText: {
    fontSize: 16,
  },
  bubble: {
    flex: 1,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: SIZES.radius.lg,
    borderTopLeftRadius: SIZES.xs,
    padding: SIZES.md,
    ...SHADOWS.sm,
  },
  text: {
    fontSize: SIZES.font.md,
    color: COLORS.text,
    lineHeight: 22,
  },
  replayBtn: {
    padding: 6,
    marginTop: 2,
  },
});

