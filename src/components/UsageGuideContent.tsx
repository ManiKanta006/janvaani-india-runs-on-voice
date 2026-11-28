import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { CheckCircle, AlertCircle, Camera, FileText, LucideIcon } from 'lucide-react-native';
import { COLORS, SIZES, SHADOWS } from '../theme/tokens';

// Reusable, theme‑consistent guide used in Help modal and onboarding
export default function UsageGuideContent() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Section 1 – How to Use */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How to Use JanVaani (3 Simple Steps)</Text>
        <View style={styles.itemRow}>
          <CheckCircle size={14} color={COLORS.success} />
          <Text style={styles.itemText}>
            <Text style={styles.bold}>Tap & Speak Naturally:</Text> Press the orange mic button and speak in your chosen regional language mixed with English – no need to translate.
          </Text>
        </View>
        <View style={styles.itemRow}>
          <CheckCircle size={14} color={COLORS.success} />
          <Text style={styles.itemText}>
            <Text style={styles.bold}>Self‑Correct Anytime:</Text> If you make a mistake mid‑sentence, just keep speaking – JanVaani will fix fillers and self‑corrections and give you a clean English draft.
          </Text>
        </View>
        <View style={styles.itemRow}>
          <CheckCircle size={14} color={COLORS.success} />
          <Text style={styles.itemText}>
            <Text style={styles.bold}>Review & Export PDF:</Text> Check the Legal Draft / Portal Auto‑Fill tabs, attach a photo if needed, and export the PDF receipt.
          </Text>
        </View>
      </View>

      {/* Section 2 – Speak for Best Results */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How to Speak for Best Results</Text>
        <Text style={styles.itemText}>Mention four quick details (in one breath or over several turns):</Text>
        <Text style={styles.bullet}>• Problem type – streetlight, pothole, garbage, water, etc.</Text>
        <Text style={styles.bullet}>• Exact landmark or road name</Text>
        <Text style={styles.bullet}>• How long it has been pending</Text>
        <Text style={styles.bullet}>• Your name</Text>
        <View style={styles.sampleBox}>
          <Text style={styles.sampleLabel}>Sample Phrase</Text>
          <Text style={styles.sampleText}>Banjara Hills Road 14 ke paas streetlight 3 hafton se band hai, mera naam Ramesh hai.</Text>
        </View>
      </View>

      {/* Section 3 – Special Voice Commands */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Special Voice Commands (Hands‑Free Shortcuts)</Text>
        <View style={styles.commandRow}>
          <Camera size={12} color={COLORS.primary} />
          <Text style={styles.commandText}>Take photo / Open camera / Photo khicho / Photo lo</Text>
        </View>
        <View style={styles.commandRow}>
          <FileText size={12} color={COLORS.primary} />
          <Text style={styles.commandText}>Submit / Submit form / Submit kar do / File complaint</Text>
        </View>
        <View style={styles.commandRow}>
          <AlertCircle size={12} color={COLORS.primary} />
          <Text style={styles.commandText}>Switch to RTI / File RTI</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SIZES.md, gap: SIZES.sm },
  section: { backgroundColor: COLORS.surfaceAlt, borderRadius: SIZES.radius.md, padding: SIZES.md, gap: SIZES.sm },
  sectionTitle: { fontSize: SIZES.font.sm, fontWeight: '700', color: COLORS.primary },
  itemRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SIZES.xs },
  itemText: { flex: 1, fontSize: SIZES.font.xs, color: COLORS.text },
  bold: { fontWeight: '600', color: COLORS.primary },
  bullet: { fontSize: SIZES.font.xs, color: COLORS.textSecondary, marginLeft: 12 },
  sampleBox: { backgroundColor: COLORS.surface, borderRadius: SIZES.radius.sm, padding: SIZES.sm, marginTop: SIZES.xs },
  sampleLabel: { fontSize: SIZES.font.xs, fontWeight: '600', color: COLORS.textMuted },
  sampleText: { fontSize: SIZES.font.xs, color: COLORS.text },
  commandRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.xs },
  commandText: { fontSize: SIZES.font.xs, color: COLORS.text },
});
