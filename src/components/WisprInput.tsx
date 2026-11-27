import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Send } from 'lucide-react-native';
import { COLORS, SIZES, SHADOWS } from '../theme/tokens';

interface WisprInputProps {
  value: string;
  onChangeText: (t: string) => void;
  onSend: () => void;
}

export default function WisprInput({ value, onChangeText, onSend }: WisprInputProps) {
  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Or dictate with Wispr Flow voice keyboard..."
          placeholderTextColor={COLORS.textMuted}
          value={value}
          onChangeText={onChangeText}
          multiline
          maxLength={1000}
          autoCorrect={false}
          returnKeyType="default"
          blurOnSubmit={false}
        />
        <TouchableOpacity
          style={[styles.sendBtn, !value.trim() && styles.sendBtnDisabled]}
          onPress={onSend}
          disabled={!value.trim()}
          activeOpacity={0.7}
        >
          <Send size={18} color={value.trim() ? '#FFFFFF' : COLORS.textMuted} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SIZES.md,
    paddingBottom: SIZES.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingLeft: SIZES.md,
    paddingRight: 4,
    paddingVertical: 4,
    ...SHADOWS.sm,
  },
  input: {
    flex: 1,
    fontSize: SIZES.font.md,
    color: COLORS.text,
    maxHeight: 80,
    paddingVertical: 8,
    lineHeight: 20,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  sendBtnDisabled: {
    backgroundColor: COLORS.surfaceAlt,
  },
});

