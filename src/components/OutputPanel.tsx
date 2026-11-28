import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Image,
} from 'react-native';
import { FileText, ClipboardList, Download, CheckCircle, Pencil, Check } from 'lucide-react-native';
import { COLORS, SIZES, SHADOWS } from '../theme/tokens';
import { JanVaaniState } from '../types';
import { generateDraftPreview } from '../engine/pdfGenerator';

interface OutputPanelProps {
  state: JanVaaniState;
  onExportPdf: () => void;
  expanded: boolean;
  onToggleExpand: () => void;
  onUpdateDraft?: (updates: Partial<JanVaaniState>) => void;
  isDesktop?: boolean;
}

export default function OutputPanel({
  state,
  onExportPdf,
  expanded,
  onToggleExpand,
  onUpdateDraft,
  isDesktop = false,
}: OutputPanelProps) {
  const [activeTab, setActiveTab] = useState<'draft' | 'portal'>('draft');
  const [isEditingDraft, setIsEditingDraft] = useState(false);
  const isRTI = state.intent === 'RTI';
  const draft = generateDraftPreview(state);

  const handleToggleEdit = () => {
    if (!isEditingDraft && !expanded) {
      onToggleExpand();
    }
    setIsEditingDraft((prev) => !prev);
  };

  return (
    <View
      style={[
        styles.container,
        expanded && styles.containerExpanded,
        isDesktop && styles.containerDesktop,
      ]}
    >
      {/* Drag handle */}
      {!isDesktop && (
        <TouchableOpacity style={styles.handle} onPress={onToggleExpand} activeOpacity={0.6}>
          <View style={styles.handleBar} />
          <Text style={styles.handleLabel}>
            {expanded ? 'Collapse' : 'View Draft & Portal Preview'}
          </Text>
        </TouchableOpacity>
      )}

      {/* Tab bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'draft' && styles.tabActive]}
          onPress={() => setActiveTab('draft')}
        >
          <FileText size={14} color={activeTab === 'draft' ? COLORS.primary : COLORS.textMuted} />
          <Text style={[styles.tabText, activeTab === 'draft' && styles.tabTextActive]}>
            Legal Draft
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'portal' && styles.tabActive]}
          onPress={() => setActiveTab('portal')}
        >
          <ClipboardList size={14} color={activeTab === 'portal' ? COLORS.primary : COLORS.textMuted} />
          <Text style={[styles.tabText, activeTab === 'portal' && styles.tabTextActive]}>
            Portal Auto-Fill
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentInner}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {activeTab === 'draft' ? (
          <View>
            <View style={[styles.draftHeader, isRTI && styles.draftHeaderRTI]}>
              <Text style={[styles.draftTitle, isRTI && styles.draftTitleRTI]}>
                {isRTI ? '📄 RTI Application — Section 6(1)' : '📋 Formal Civic Grievance'}
              </Text>
              <View style={styles.draftHeaderActions}>
                <View style={styles.confidenceBadge}>
                  <Text style={styles.confidenceText}>{state.confidenceScore}% Complete</Text>
                </View>
                {onUpdateDraft && (
                  <TouchableOpacity
                    style={[styles.editDraftBtn, isEditingDraft && styles.editDraftBtnActive]}
                    onPress={handleToggleEdit}
                    activeOpacity={0.75}
                    accessibilityLabel={isEditingDraft ? 'Done editing draft' : 'Edit legal draft'}
                  >
                    {isEditingDraft ? (
                      <Check size={12} color="#FFFFFF" />
                    ) : (
                      <Pencil size={12} color={COLORS.primary} />
                    )}
                    <Text
                      style={[
                        styles.editDraftBtnText,
                        isEditingDraft && styles.editDraftBtnTextActive,
                      ]}
                    >
                      {isEditingDraft ? 'Done' : 'Edit'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
            {isEditingDraft && onUpdateDraft ? (
              <DraftEditor
                state={state}
                isRTI={isRTI}
                onUpdateDraft={onUpdateDraft}
                onDone={() => setIsEditingDraft(false)}
              />
            ) : (
              <Text style={styles.draftBody}>{draft}</Text>
            )}
          </View>
        ) : (
          <PortalPreview state={state} />
        )}
      </ScrollView>

      {/* Export button */}
      <TouchableOpacity style={[styles.exportBtn, isRTI && styles.exportBtnRTI]} onPress={onExportPdf} activeOpacity={0.8}>
        <Download size={18} color="#FFFFFF" />
        <Text style={styles.exportBtnText}>Auto-Fill & Export PDF</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Editable Legal Draft Form ──────────────────────────────────
function DraftEditor({
  state,
  isRTI,
  onUpdateDraft,
  onDone,
}: {
  state: JanVaaniState;
  isRTI: boolean;
  onUpdateDraft: (updates: Partial<JanVaaniState>) => void;
  onDone: () => void;
}) {
  return (
    <View style={styles.editorContainer}>
      <View style={styles.editorField}>
        <Text style={styles.fieldLabel}>{isRTI ? 'Applicant Name' : 'Citizen Name'}</Text>
        <TextInput
          style={styles.editorInput}
          value={state.citizenName ?? ''}
          onChangeText={(val) => onUpdateDraft({ citizenName: val || null })}
          placeholder="Enter full name"
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      <View style={styles.editorField}>
        <Text style={styles.fieldLabel}>Department</Text>
        <TextInput
          style={styles.editorInput}
          value={state.department ?? ''}
          onChangeText={(val) => onUpdateDraft({ department: val || null })}
          placeholder="e.g., Roads & Pothole Repair Wing"
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      <View style={styles.editorField}>
        <Text style={styles.fieldLabel}>Issue Category</Text>
        <TextInput
          style={styles.editorInput}
          value={state.category ?? ''}
          onChangeText={(val) => onUpdateDraft({ category: val || null })}
          placeholder="e.g., Damaged Road / Pothole"
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      <View style={styles.editorField}>
        <Text style={styles.fieldLabel}>Landmark</Text>
        <TextInput
          style={styles.editorInput}
          value={state.landmark ?? ''}
          onChangeText={(val) => onUpdateDraft({ landmark: val || null })}
          placeholder="e.g., Near City Center Mall"
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      <View style={styles.editorRow}>
        <View style={[styles.editorField, styles.editorCol]}>
          <Text style={styles.fieldLabel}>Duration</Text>
          <TextInput
            style={styles.editorInput}
            value={state.duration ?? ''}
            onChangeText={(val) => onUpdateDraft({ duration: val || null })}
            placeholder="e.g., 3 weeks"
            placeholderTextColor={COLORS.textMuted}
          />
        </View>
        <View style={[styles.editorField, styles.editorCol]}>
          <Text style={styles.fieldLabel}>Ref / Pole No.</Text>
          <TextInput
            style={styles.editorInput}
            value={state.poleOrRefNumber ?? ''}
            onChangeText={(val) => onUpdateDraft({ poleOrRefNumber: val || null })}
            placeholder="Optional"
            placeholderTextColor={COLORS.textMuted}
          />
        </View>
      </View>

      <View style={styles.editorField}>
        <Text style={styles.fieldLabel}>
          {isRTI ? 'Information Sought / Description' : 'Formal Description'}
        </Text>
        <TextInput
          style={[styles.editorInput, styles.editorTextArea]}
          value={state.formalDescription || state.cleanedTranscript || ''}
          onChangeText={(val) =>
            onUpdateDraft({ formalDescription: val, cleanedTranscript: val })
          }
          placeholder="Describe the issue or RTI request..."
          placeholderTextColor={COLORS.textMuted}
          multiline
          textAlignVertical="top"
        />
      </View>

      <TouchableOpacity
        style={[styles.saveDraftBtn, isRTI && styles.saveDraftBtnRTI]}
        onPress={onDone}
        activeOpacity={0.8}
      >
        <Check size={15} color="#FFFFFF" />
        <Text style={styles.saveDraftBtnText}>Save & Preview Draft</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Portal Auto-Fill Preview ────────────────────────────────────
function PortalPreview({ state }: { state: JanVaaniState }) {
  return (
    <View>
      <View style={styles.portalHeader}>
        <Text style={styles.portalTitle}>🏛️ Civic Grievance Portal</Text>
        <Text style={styles.portalSubtitle}>
          {state.intent === 'RTI' ? 'RTI Online Portal Preview' : 'GHMC / BBMP Portal Preview'}
        </Text>
      </View>

      <PortalField label="Citizen Name" value={state.citizenName} />
      <PortalField label="Zone / Ward" value={state.gpsLocation} />
      <PortalField label="Department" value={state.department} />
      <PortalField label="Issue Category" value={state.category} />
      <PortalField label="Landmark" value={state.landmark} />
      <PortalField label="Duration" value={state.duration} />
      <View style={styles.fieldRow}>
        <Text style={styles.fieldLabel}>Photo Evidence</Text>
        <View style={[styles.fieldValue, !state.photoUri && styles.fieldValueEmpty]}>
          {state.photoUri ? (
            <View style={styles.photoAttachedWrap}>
              <View style={styles.fieldFilled}>
                <CheckCircle size={12} color={COLORS.success} />
                <Text style={styles.fieldText}>Attached</Text>
              </View>
              <Image source={{ uri: state.photoUri }} style={styles.photoPreview} />
            </View>
          ) : (
            <Text style={styles.fieldPlaceholder}>None</Text>
          )}
        </View>
      </View>
      <PortalField label="Reference / Pole No." value={state.poleOrRefNumber} />

      <View style={styles.descField}>
        <Text style={styles.fieldLabel}>Formal Description</Text>
        <View style={styles.descBox}>
          <Text style={styles.descText}>
            {state.formalDescription || state.cleanedTranscript || 'Your grievance description will auto-fill here from voice input...'}
          </Text>
        </View>
      </View>

      {state.missingFields.length > 0 && (
        <View style={styles.missingBox}>
          <Text style={styles.missingTitle}>⚠️ Missing Fields</Text>
          {state.missingFields.map((f, i) => (
            <Text key={i} style={styles.missingItem}>• {f}</Text>
          ))}
        </View>
      )}
    </View>
  );
}

function PortalField({ label, value }: { label: string; value: string | null }) {
  return (
    <View style={styles.fieldRow}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.fieldValue, !value && styles.fieldValueEmpty]}>
        {value ? (
          <View style={styles.fieldFilled}>
            <CheckCircle size={12} color={COLORS.success} />
            <Text style={styles.fieldText}>{value}</Text>
          </View>
        ) : (
          <Text style={styles.fieldPlaceholder}>Pending voice input...</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: SIZES.radius.xl,
    borderTopRightRadius: SIZES.radius.xl,
    ...SHADOWS.lg,
    maxHeight: 280,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  containerExpanded: {
    maxHeight: '70%' as unknown as number,
    flex: 1,
  },
  containerDesktop: {
    flex: 1,
    maxHeight: undefined,
    borderRadius: SIZES.radius.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingTop: SIZES.md,
    ...SHADOWS.md,
  },
  handle: {
    alignItems: 'center',
    paddingVertical: SIZES.sm,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    marginBottom: 4,
  },
  handleLabel: {
    fontSize: SIZES.font.xs,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: SIZES.md,
    gap: SIZES.sm,
    marginBottom: SIZES.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: SIZES.radius.sm,
    backgroundColor: COLORS.surfaceAlt,
  },
  tabActive: {
    backgroundColor: COLORS.primaryLight,
  },
  tabText: {
    fontSize: SIZES.font.sm,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tabTextActive: {
    color: COLORS.primary,
  },
  content: {
    flex: 1,
    paddingHorizontal: SIZES.md,
  },
  contentInner: {
    paddingBottom: SIZES.lg,
  },
  // Draft tab
  draftHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.sm,
    paddingBottom: SIZES.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    gap: 8,
  },
  draftHeaderRTI: {},
  draftTitle: {
    flex: 1,
    fontSize: SIZES.font.md,
    fontWeight: '700',
    color: COLORS.primary,
  },
  draftTitleRTI: {
    color: COLORS.rti,
  },
  draftHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  editDraftBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: SIZES.radius.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  editDraftBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  editDraftBtnText: {
    fontSize: SIZES.font.xs,
    fontWeight: '700',
    color: COLORS.primary,
  },
  editDraftBtnTextActive: {
    color: '#FFFFFF',
  },
  editorContainer: {
    gap: SIZES.sm,
  },
  editorField: {
    marginBottom: 4,
  },
  editorRow: {
    flexDirection: 'row',
    gap: SIZES.sm,
  },
  editorCol: {
    flex: 1,
  },
  editorInput: {
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SIZES.radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: SIZES.font.sm,
    color: COLORS.text,
  },
  editorTextArea: {
    minHeight: 92,
    lineHeight: 20,
  },
  saveDraftBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: SIZES.radius.full,
    marginTop: 4,
  },
  saveDraftBtnRTI: {
    backgroundColor: COLORS.rti,
  },
  saveDraftBtnText: {
    color: '#FFFFFF',
    fontSize: SIZES.font.sm,
    fontWeight: '700',
  },
  confidenceBadge: {
    backgroundColor: COLORS.successLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: SIZES.radius.full,
  },
  confidenceText: {
    fontSize: SIZES.font.xs,
    fontWeight: '600',
    color: COLORS.success,
  },
  draftBody: {
    fontSize: SIZES.font.sm,
    color: COLORS.text,
    lineHeight: 20,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  // Portal tab
  portalHeader: {
    marginBottom: SIZES.md,
    paddingBottom: SIZES.sm,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
  },
  portalTitle: {
    fontSize: SIZES.font.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  portalSubtitle: {
    fontSize: SIZES.font.xs,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  fieldRow: {
    marginBottom: SIZES.sm,
  },
  fieldLabel: {
    fontSize: SIZES.font.xs,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  fieldValue: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: SIZES.radius.sm,
    paddingHorizontal: SIZES.md,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  fieldValueEmpty: {
    borderStyle: 'dashed',
    borderColor: COLORS.border,
  },
  fieldFilled: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fieldText: {
    fontSize: SIZES.font.md,
    color: COLORS.text,
  },
  fieldPlaceholder: {
    fontSize: SIZES.font.sm,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  descField: {
    marginTop: SIZES.sm,
  },
  descBox: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: SIZES.radius.sm,
    padding: SIZES.md,
    minHeight: 60,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  descText: {
    fontSize: SIZES.font.sm,
    color: COLORS.text,
    lineHeight: 20,
  },
  missingBox: {
    marginTop: SIZES.md,
    backgroundColor: COLORS.warningLight,
    borderRadius: SIZES.radius.sm,
    padding: SIZES.md,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.warning,
  },
  missingTitle: {
    fontSize: SIZES.font.sm,
    fontWeight: '700',
    color: COLORS.warning,
    marginBottom: 4,
  },
  missingItem: {
    fontSize: SIZES.font.sm,
    color: COLORS.text,
    marginLeft: SIZES.sm,
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SIZES.sm,
    backgroundColor: COLORS.primary,
    marginHorizontal: SIZES.md,
    marginBottom: SIZES.md,
    paddingVertical: 14,
    borderRadius: SIZES.radius.md,
    ...SHADOWS.md,
  },
  exportBtnRTI: {
    backgroundColor: COLORS.rti,
  },
  exportBtnText: {
    fontSize: SIZES.font.md,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  photoAttachedWrap: {
    gap: 8,
  },
  photoPreview: {
    width: '100%',
    height: 120,
    borderRadius: SIZES.radius.sm,
    backgroundColor: COLORS.surfaceAlt,
  },
});

