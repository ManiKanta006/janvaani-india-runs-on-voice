import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../theme/tokens';

interface TranscriptCardProps {
  rawText: string;
  cleanedText: string;
  corrections: string[];
}

export default function TranscriptCard({ rawText, cleanedText, corrections }: TranscriptCardProps) {
  if (!rawText) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.sectionLabel}>📝 Live Transcript</Text>

      <View style={styles.row}>
        <View style={styles.col}>
          <Text style={styles.colLabel}>Raw Input</Text>
          <Text style={styles.rawText}>{rawText}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.col}>
          <Text style={styles.colLabel}>Cleaned / Normalized</Text>
          <Text style={styles.cleanedText}>{cleanedText}</Text>
        </View>
      </View>

      {corrections.length > 0 && (
        <View style={styles.correctionsRow}>
          {corrections.map((c, i) => (
            <View key={i} style={styles.correctionBadge}>
              <Text style={styles.correctionText}>{c}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: SIZES.md,
    marginVertical: SIZES.sm,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius.lg,
    padding: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.sm,
  },
  sectionLabel: {
    fontSize: SIZES.font.sm,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SIZES.sm,
  },
  row: {
    flexDirection: 'row',
    gap: SIZES.sm,
  },
  col: {
    flex: 1,
  },
  colLabel: {
    fontSize: SIZES.font.xs,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  rawText: {
    fontSize: SIZES.font.sm,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  cleanedText: {
    fontSize: SIZES.font.sm,
    color: COLORS.text,
    lineHeight: 18,
  },
  divider: {
    width: 1,
    backgroundColor: COLORS.border,
  },
  correctionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: SIZES.sm,
  },
  correctionBadge: {
    backgroundColor: COLORS.highlight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: SIZES.radius.sm,
  },
  correctionText: {
    fontSize: SIZES.font.xs,
    color: COLORS.text,
    fontWeight: '500',
  },
});

