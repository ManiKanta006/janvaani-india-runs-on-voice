import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { X } from 'lucide-react-native';
import UsageGuideContent from './UsageGuideContent';
import { COLORS, SIZES, SHADOWS } from '../theme/tokens';

type HelpModalProps = {
  visible: boolean;
  onClose: () => void;
};

export default function HelpModal({ visible, onClose }: HelpModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <ScrollView contentContainerStyle={styles.content}>
            <UsageGuideContent />
          </ScrollView>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose} accessibilityLabel="Close Help">
            <Text style={styles.closeText}>Got It</Text>
            <X size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>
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
  content: {
    padding: SIZES.md,
  },
  closeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SIZES.sm,
  },
  closeText: {
    fontSize: SIZES.font.sm,
    fontWeight: '600',
    color: COLORS.primary,
    marginRight: 4,
  },
});
