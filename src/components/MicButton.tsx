import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Mic, MicOff } from 'lucide-react-native';
import { COLORS, SIZES, SHADOWS } from '../theme/tokens';

interface MicButtonProps {
  isListening: boolean;
  isProcessing?: boolean;
  onPress: () => void;
}

export default function MicButton({ isListening, isProcessing = false, onPress }: MicButtonProps) {
  const [pulse1] = useState(() => new Animated.Value(1));
  const [pulse2] = useState(() => new Animated.Value(1));
  const [opacity1] = useState(() => new Animated.Value(0.4));
  const [opacity2] = useState(() => new Animated.Value(0.3));

  useEffect(() => {
    if (isListening) {
      const anim1 = Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(pulse1, { toValue: 1.6, duration: 1200, useNativeDriver: true }),
            Animated.timing(opacity1, { toValue: 0, duration: 1200, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(pulse1, { toValue: 1, duration: 0, useNativeDriver: true }),
            Animated.timing(opacity1, { toValue: 0.4, duration: 0, useNativeDriver: true }),
          ]),
        ])
      );
      const anim2 = Animated.loop(
        Animated.sequence([
          Animated.delay(400),
          Animated.parallel([
            Animated.timing(pulse2, { toValue: 1.8, duration: 1200, useNativeDriver: true }),
            Animated.timing(opacity2, { toValue: 0, duration: 1200, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(pulse2, { toValue: 1, duration: 0, useNativeDriver: true }),
            Animated.timing(opacity2, { toValue: 0.3, duration: 0, useNativeDriver: true }),
          ]),
        ])
      );
      anim1.start();
      anim2.start();
      return () => { anim1.stop(); anim2.stop(); };
    } else {
      pulse1.setValue(1);
      pulse2.setValue(1);
      opacity1.setValue(0.4);
      opacity2.setValue(0.3);
    }
  }, [isListening, opacity1, opacity2, pulse1, pulse2]);

  return (
    <View style={styles.wrapper}>
      {/* Pulse rings */}
      {isListening && (
        <>
          <Animated.View
            style={[
              styles.pulseRing,
              { transform: [{ scale: pulse1 }], opacity: opacity1 },
            ]}
          />
          <Animated.View
            style={[
              styles.pulseRing,
              styles.pulseRing2,
              { transform: [{ scale: pulse2 }], opacity: opacity2 },
            ]}
          />
        </>
      )}
      <TouchableOpacity
        style={[styles.btn, isListening && styles.btnListening]}
        onPress={onPress}
        disabled={isProcessing}
        activeOpacity={0.8}
      >
        {isListening ? (
          <MicOff size={36} color="#FFFFFF" />
        ) : (
          <Mic size={36} color="#FFFFFF" />
        )}
      </TouchableOpacity>
      <Text style={[styles.label, isListening && styles.labelListening]}>
        {isListening ? 'Listening... (Tap to Stop)' : isProcessing ? 'Processing...' : 'Tap to Speak'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SIZES.lg,
  },
  pulseRing: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.micPulse,
    borderWidth: 2,
    borderColor: 'rgba(198, 40, 40, 0.2)',
  },
  pulseRing2: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  btn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.micIdle,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.lg,
  },
  btnListening: {
    backgroundColor: COLORS.micListening,
  },
  label: {
    marginTop: SIZES.sm,
    fontSize: SIZES.font.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  labelListening: {
    color: COLORS.micListening,
  },
});

