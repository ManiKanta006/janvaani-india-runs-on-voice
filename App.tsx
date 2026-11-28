import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  KeyboardAvoidingView,
  useWindowDimensions,
} from 'react-native';
import { Camera, Image as ImageIcon, X } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import * as Speech from 'expo-speech';
import {
  AudioModule,
  AudioPlayer,
  createAudioPlayer,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { JanVaaniState, DEFAULT_STATE, DemoScenario, SupportedLanguageCode } from './src/types';
import {
  computeConfidence,
  computeMissing,
  extractFromTranscript,
  getNextQuestion,
} from './src/engine/extraction';
import {
  generateGrievanceLetterHtml,
  generateRtiApplicationHtml,
} from './src/engine/pdfGenerator';
import {
  analyzeWithSarvamNLU,
  formatSarvamLanguageBadge,
  getLocalizedWelcomeGreeting,
  getSarvamApiKey,
  MAX_RECORDING_MS,
  MIN_LANGUAGE_PROBABILITY,
  MIN_TRANSCRIPT_LENGTH,
  synthesizeWithSarvamTTS,
  transcribeWithSarvam,
} from './src/services/sarvamService';
import { COLORS } from './src/theme/tokens';

import Header from './src/components/Header';
import SettingsModal from './src/components/SettingsModal';
import AssistantBubble from './src/components/AssistantBubble';
import MicButton from './src/components/MicButton';
import WisprInput from './src/components/WisprInput';
import TranscriptCard from './src/components/TranscriptCard';
import OutputPanel from './src/components/OutputPanel';
import DemoDrawer from './src/components/DemoDrawer';
import LanguageOnboardingModal from './src/components/LanguageOnboardingModal';
import HelpModal from './src/components/HelpModal';
import LocationPickerModal, { Coords } from './src/components/LocationPickerModal';

const LANGUAGE_STORAGE_KEY = 'janvaani_preferred_language_v1';
const TALKBACK_STORAGE_KEY = '@janvaani_talkback_enabled';
const VALID_LANGUAGE_CODES: SupportedLanguageCode[] = [
  'te-IN',
  'hi-IN',
  'kn-IN',
  'ta-IN',
  'en-IN',
  'unknown',
];

function mergeMultiTurnText(prevText?: string | null, nextText?: string | null): string {
  const prev = (prevText ?? '').trim();
  const next = (nextText ?? '').trim();
  if (!prev) return next;
  if (!next) return prev;

  const nextLower = next.toLowerCase();
  if (nextLower.includes(prev.toLowerCase())) {
    return next;
  }

  const prevKeywords = prev
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);

  if (prevKeywords.length > 0) {
    const overlapCount = prevKeywords.filter((kw) => nextLower.includes(kw)).length;
    if (overlapCount / prevKeywords.length >= 0.35 && next.length >= prev.length) {
      return next;
    }
  }

  return `${prev} ${next}`;
}

export default function App() {
  // ─── State ────────────────────────────────────────────────────
  const [state, setState] = useState<JanVaaniState>({ ...DEFAULT_STATE });
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [talkBackEnabled, setTalkBackEnabled] = useState<boolean>(true);
  const [currentCoords, setCurrentCoords] = useState<Coords | null>(null);
  const [locationPickerVisible, setLocationPickerVisible] = useState(false);
  const [assistantMsg, setAssistantMsg] = useState<string>(getNextQuestion(DEFAULT_STATE));
  const [panelExpanded, setPanelExpanded] = useState(false);
  const [demoVisible, setDemoVisible] = useState(false);
  const [helpVisible, setHelpVisible] = useState(false);
  const [preferredLanguageCode, setPreferredLanguageCode] =
    useState<SupportedLanguageCode>('en-IN');
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [hasSavedLanguage, setHasSavedLanguage] = useState(false);
  const scrollRef = useRef<ScrollView | null>(null);
  const stateRef = useRef<JanVaaniState>(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const isRecordingActiveRef = useRef(false);
  const recordingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playerRef = useRef<AudioPlayer | null>(null);
  const lastTtsRef = useRef<{ text: string; languageCode: string }>({
    text: getNextQuestion(DEFAULT_STATE),
    languageCode: 'en-IN',
  });

  // ─── Load persisted talk back setting ─────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(TALKBACK_STORAGE_KEY);
        if (saved !== null) {
          setTalkBackEnabled(saved === 'true');
        }
      } catch {
        // Ignore storage error and keep default true
      }
    })();
  }, []);

  // ─── Location init ─────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setState((prev) => ({
            ...prev,
            gpsLocation: prev.gpsLocation.startsWith('Detecting')
              ? 'Tap to set location'
              : prev.gpsLocation,
          }));
          return;
        }

        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const coords = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        };
        setCurrentCoords(coords);

        let locationStr = '';
        try {
          const geo = await Location.reverseGeocodeAsync(coords);
          if (geo.length > 0) {
            const g = geo[0];
            locationStr = [g.name, g.district, g.city || g.region]
              .filter(Boolean)
              .join(', ');
          }
        } catch {
          // Fall back to Nominatim reverse geocode (especially on Web)
        }

        if (!locationStr) {
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.latitude}&lon=${coords.longitude}`
            );
            if (res.ok) {
              const data = (await res.json()) as {
                address?: {
                  suburb?: string;
                  neighbourhood?: string;
                  road?: string;
                  city?: string;
                  town?: string;
                  state_district?: string;
                };
                display_name?: string;
              };
              const a = data.address;
              const shortAddr = a
                ? [a.road, a.neighbourhood || a.suburb, a.city || a.town || a.state_district]
                    .filter(Boolean)
                    .join(', ')
                : '';
              locationStr = shortAddr || data.display_name || '';
            }
          } catch {
            // Fall back to coordinates below
          }
        }

        const resolved =
          locationStr || `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`;
        setState((prev) => ({ ...prev, gpsLocation: resolved }));
      } catch {
        setState((prev) => ({
          ...prev,
          gpsLocation: prev.gpsLocation.startsWith('Detecting')
            ? 'Tap to set location'
            : prev.gpsLocation,
        }));
      }
    })();
  }, []);

  // ─── Load persisted language preference on launch ──────────────
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
        if (saved && VALID_LANGUAGE_CODES.includes(saved as SupportedLanguageCode)) {
          const code = saved as SupportedLanguageCode;
          const greeting = getLocalizedWelcomeGreeting(code, 'GRIEVANCE');
          const displayMsg = greeting.englishSubtitle
            ? `${greeting.nativeText}\n\n${greeting.englishSubtitle}`
            : greeting.nativeText;

          setPreferredLanguageCode(code);
          setHasSavedLanguage(true);
          setState((prev) => ({
            ...prev,
            detectedLanguage: formatSarvamLanguageBadge(code),
            detectedLanguageCode: code === 'unknown' ? 'en-IN' : code,
          }));
          setAssistantMsg(displayMsg);
          lastTtsRef.current = {
            text: greeting.nativeText,
            languageCode: greeting.ttsLanguageCode,
          };
        } else {
          setLanguageModalVisible(true);
        }
      } catch {
        setLanguageModalVisible(true);
      }
    })();
  }, []);

  // ─── Audio cleanup on unmount ─────────────────────────────────
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) {
        clearTimeout(recordingTimerRef.current);
      }
      if (isRecordingActiveRef.current) {
        audioRecorder.stop().catch(() => {});
      }
      playerRef.current?.remove();
    };
  }, [audioRecorder]);

  // ─── Speak the assistant message (Sarvam TTS + expo-speech fallback) ─
  const speakMessage = useCallback(
    async (text: string, languageCode: string = 'en-IN') => {
      if (!text.trim()) return;
      lastTtsRef.current = { text, languageCode };

      if (!talkBackEnabled) {
        return;
      }

      try {
        Speech.stop();
      } catch {}

      if (playerRef.current) {
        try {
          playerRef.current.remove();
        } catch {}
        playerRef.current = null;
      }

      const base64Audio = await synthesizeWithSarvamTTS(text, languageCode);
      if (base64Audio) {
        try {
          await setAudioModeAsync({
            allowsRecording: false,
            playsInSilentMode: true,
          });
          const player = createAudioPlayer({ uri: `data:audio/wav;base64,${base64Audio}` });
          playerRef.current = player;
          player.play();
          return;
        } catch {
          // Fall back to expo-speech if audio playback fails
        }
      }

      try {
        Speech.speak(text, {
          language: languageCode || 'en-IN',
          pitch: 1.0,
          rate: 0.9,
        });
      } catch {
        // TTS not available
      }
    },
    [talkBackEnabled]
  );

  // ─── Toggle Voice Talk-Back & persist ─────────────────────────
  const handleToggleTalkBack = useCallback((value: boolean) => {
    setTalkBackEnabled(value);
    AsyncStorage.setItem(TALKBACK_STORAGE_KEY, String(value)).catch(() => {});

    if (!value) {
      try {
        Speech.stop();
      } catch {}
      if (playerRef.current) {
        try {
          playerRef.current.remove();
        } catch {}
        playerRef.current = null;
      }
    }
  }, []);

  // ─── Photo capture & gallery fallback ─────────────────────────
  const handleAttachPhoto = useCallback(async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Photo Permission', 'Please allow photo library access to attach evidence.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.7,
        base64: true,
      });
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setState((prev) => ({
          ...prev,
          photoUri: asset.uri,
          photoBase64: asset.base64 ?? null,
        }));
        const confirmMsg = 'Photo attached to your complaint.';
        setAssistantMsg(confirmMsg);
        void speakMessage(confirmMsg, lastTtsRef.current.languageCode || 'en-IN');
        try {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch {}
      }
    } catch {
      Alert.alert('Photo', 'Could not access photo library.');
    }
  }, [speakMessage]);

  const handleCapturePhoto = useCallback(async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Camera Permission Denied',
          'Camera access is needed to capture live photos of civic issues. You can still attach a photo from your Gallery.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Gallery', onPress: () => void handleAttachPhoto() },
          ]
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setState((prev) => ({
          ...prev,
          photoUri: asset.uri,
          photoBase64: asset.base64 ?? null,
        }));
        const confirmMsg = 'Photo attached to your complaint.';
        setAssistantMsg(confirmMsg);
        void speakMessage(confirmMsg, lastTtsRef.current.languageCode || 'en-IN');
        try {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch {}
      }
    } catch {
      Alert.alert(
        'Camera Unavailable',
        'Could not open camera on this device. Would you like to pick a photo from your Gallery?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Gallery', onPress: () => void handleAttachPhoto() },
        ]
      );
    }
  }, [handleAttachPhoto, speakMessage]);

  const handleRemovePhoto = useCallback(() => {
    setState((prev) => ({ ...prev, photoUri: null, photoBase64: null }));
  }, []);

  // ─── PDF export ───────────────────────────────────────────────
  const handleExportPdf = useCallback(
    async (overrideState?: JanVaaniState) => {
      const targetState = overrideState || state;
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}

      const html =
        targetState.intent === 'RTI'
          ? generateRtiApplicationHtml(targetState)
          : generateGrievanceLetterHtml(targetState);

      try {
        if (Platform.OS === 'web') {
          const webDoc = (globalThis as unknown as { document?: any }).document;
          if (webDoc?.body) {
            const iframe = webDoc.createElement('iframe');
            iframe.style.position = 'fixed';
            iframe.style.right = '0';
            iframe.style.bottom = '0';
            iframe.style.width = '0';
            iframe.style.height = '0';
            iframe.style.border = '0';
            webDoc.body.appendChild(iframe);

            const frameDoc = iframe.contentDocument || iframe.contentWindow?.document;
            if (frameDoc) {
              frameDoc.open();
              frameDoc.write(html);
              frameDoc.close();
              setTimeout(() => {
                iframe.contentWindow?.focus();
                iframe.contentWindow?.print();
                setTimeout(() => {
                  iframe.remove?.();
                }, 1000);
              }, 150);
            } else {
              iframe.remove?.();
            }

            const confirmMsg =
              targetState.intent === 'RTI'
                ? 'Your RTI application PDF is ready to save or print.'
                : 'Your grievance letter PDF is ready to save or print.';
            void speakMessage(confirmMsg, targetState.detectedLanguageCode || 'en-IN');
            return;
          }
        }

        const { uri } = await Print.printToFileAsync({ html, base64: false });

        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(uri, {
            mimeType: 'application/pdf',
            dialogTitle:
              targetState.intent === 'RTI'
                ? 'Share RTI Application'
                : 'Share Grievance Letter',
            UTI: 'com.adobe.pdf',
          });
        } else {
          Alert.alert(
            'PDF Generated',
            `Your ${targetState.intent === 'RTI' ? 'RTI Application' : 'Grievance Letter'} PDF has been created.`
          );
        }

        // Speak confirmation
        const confirmMsg =
          targetState.intent === 'RTI'
            ? 'Your RTI application PDF has been generated and is ready to share.'
            : 'Your grievance letter PDF has been generated and is ready to share.';
        void speakMessage(confirmMsg, targetState.detectedLanguageCode || 'en-IN');
      } catch {
        Alert.alert(
          'PDF Export',
          'PDF generation is not available in this environment. On a real device, the PDF will be generated and shared.'
        );
      }
    },
    [state, speakMessage]
  );

  // ─── Shared transcript processor (Sarvam 105B + offline fallback) ─
  const processTranscript = useCallback(
    async (transcript: string, overrideBaseState?: JanVaaniState, detectedLanguageCode?: string) => {
      const current = overrideBaseState ?? stateRef.current;

      const isCameraCommand =
        /\b(take\s+(?:a\s+)?photo|capture\s+(?:a\s+)?photo|click\s+(?:a\s+)?photo|photo\s+khicho|photo\s+kheencho|photo\s+lo|open\s+camera)\b/i.test(
          transcript
        );
      if (isCameraCommand) {
        void handleCapturePhoto();
        if (transcript.trim().split(/\s+/).length <= 5) {
          return;
        }
      }

      const lockedOrDetectedCode =
        preferredLanguageCode !== 'unknown'
          ? preferredLanguageCode
          : detectedLanguageCode || current.detectedLanguageCode || 'en-IN';

      if (getSarvamApiKey()) {
        try {
          const nlu = await analyzeWithSarvamNLU(transcript, current, lockedOrDetectedCode);
          console.log('[MultiTurn] prev:', current.landmark, current.department, 'new:', nlu.nextState);
          const nluState = nlu.nextState;
          const mergedCleaned = mergeMultiTurnText(
            current.cleanedTranscript,
            nlu.cleanedEnglishText?.trim() || transcript.trim()
          );
          const mergedFormal = mergeMultiTurnText(
            current.formalDescription,
            nluState.formalDescription?.trim() || nlu.cleanedEnglishText?.trim() || transcript.trim()
          );
          const updatedState: JanVaaniState = {
            ...nluState,
            citizenName: nluState.citizenName?.trim() || current.citizenName,
            department:
              nluState.department && nluState.department !== 'General Municipal Administration'
                ? nluState.department
                : current.department || nluState.department,
            category: nluState.category?.trim() || current.category,
            landmark: nluState.landmark?.trim() || current.landmark,
            duration: nluState.duration?.trim() || current.duration,
            rawTranscript: current.rawTranscript
              ? `${current.rawTranscript}\n${transcript.trim()}`
              : transcript.trim(),
            cleanedTranscript: mergedCleaned,
            formalDescription: mergedFormal,
          };
          updatedState.missingFields = computeMissing(updatedState);
          updatedState.confidenceScore = computeConfidence(updatedState);
          stateRef.current = updatedState;
          setState(updatedState);

          const hasDistinctSubtitle =
            nlu.englishSubtitle &&
            nlu.nativeScriptReply &&
            nlu.englishSubtitle.trim() !== nlu.nativeScriptReply.trim();
          const displayMsg = hasDistinctSubtitle
            ? `${nlu.nativeScriptReply}\n\n${nlu.englishSubtitle}`
            : nlu.nativeScriptReply;

          setAssistantMsg(displayMsg);
          speakMessage(
            nlu.nativeScriptReply,
            updatedState.detectedLanguageCode || lockedOrDetectedCode
          );

          if (nlu.triggerCamera && !isCameraCommand) {
            void handleCapturePhoto();
          }
          if (nlu.triggerSubmit) {
            void handleExportPdf(updatedState);
          }

          setTimeout(() => {
            const sv = scrollRef.current as any;
            sv?.scrollToEnd?.({ animated: true });
          }, 300);
          return;
        } catch (err) {
          console.warn('[JanVaani] Sarvam NLU failed, falling back to local extractor:', err);
          // Automatic offline/rule-based fallback on API failure
        }
      }

      const fallbackState = extractFromTranscript(transcript, current);
      if (preferredLanguageCode !== 'unknown' || detectedLanguageCode) {
        fallbackState.detectedLanguageCode = lockedOrDetectedCode;
        fallbackState.detectedLanguage = formatSarvamLanguageBadge(lockedOrDetectedCode);
      }
      stateRef.current = fallbackState;
      setState(fallbackState);

      const nextQ = getNextQuestion(fallbackState);
      setAssistantMsg(nextQ);
      speakMessage(nextQ, fallbackState.detectedLanguageCode || 'en-IN');

      setTimeout(() => {
        const sv = scrollRef.current as any;
        sv?.scrollToEnd?.({ animated: true });
      }, 300);
    },
    [speakMessage, handleCapturePhoto, handleExportPdf, preferredLanguageCode]
  );

  // ─── Handle user input submission ─────────────────────────────
  const handleSubmit = useCallback(
    (text: string) => {
      if (!text.trim()) return;

      // Haptic feedback
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch {}

      const trimmed = text.trim();
      setInputText('');
      void processTranscript(trimmed);
    },
    [processTranscript]
  );

  // ─── Stop recording & run Sarvam STT -> NLU -> TTS ─────────────
  const stopAndProcessRecording = useCallback(async () => {
    if (recordingTimerRef.current) {
      clearTimeout(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    if (!isRecordingActiveRef.current) return;
    isRecordingActiveRef.current = false;
    setIsListening(false);

    setIsProcessing(true);
    try {
      await audioRecorder.stop();
      const uri = audioRecorder.uri || audioRecorder.getStatus().url;

      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });

      if (!uri) {
        setAssistantMsg('Could not capture audio. Please try again or type below.');
        return;
      }

      if (!getSarvamApiKey()) {
        const offlineMsg =
          'Offline mode active (Sarvam API key not set). Please use the text input below or tap "Demo" for sample scenarios.';
        setAssistantMsg(offlineMsg);
        speakMessage(offlineMsg, 'en-IN');
        return;
      }

      const stt = await transcribeWithSarvam(uri, preferredLanguageCode);

      if (
        stt.language_probability < MIN_LANGUAGE_PROBABILITY ||
        stt.transcript.trim().length < MIN_TRANSCRIPT_LENGTH
      ) {
        try {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        } catch {}
        const retryMsg =
          'Background noise detected or speech was too short. Please tap the mic and speak clearly again — your existing details are preserved.';
        setAssistantMsg(retryMsg);
        speakMessage(retryMsg, 'en-IN');
        return;
      }

      await processTranscript(stt.transcript, undefined, stt.language_code);
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      console.error('[JanVaani] Voice processing error:', reason);
      const errMsg = `Could not process voice recording right now (${reason}). Please try again, or use the text input below.`;
      setAssistantMsg(errMsg);
       speakMessage(
        'Could not process voice recording right now. Please try again, or use the text input below.',
        'en-IN'
      );
    } finally {
      setIsProcessing(false);
    }
  }, [audioRecorder, preferredLanguageCode, processTranscript, speakMessage]);

  // ─── Mic press (expo-audio + Sarvam Saaras v4) ─────────────────
  const handleMicPress = useCallback(async () => {
    if (isProcessing) return;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}

    if (isListening) {
      await stopAndProcessRecording();
      return;
    }

    try {
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Microphone Permission',
          'Please allow microphone access to record your civic grievance or RTI request.'
        );
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();

      isRecordingActiveRef.current = true;
      setIsListening(true);

      // Cap recording cleanly at 28 seconds (within Sarvam's 30s REST limit)
      recordingTimerRef.current = setTimeout(() => {
        void stopAndProcessRecording();
      }, MAX_RECORDING_MS);
    } catch {
      isRecordingActiveRef.current = false;
      setIsListening(false);
      Alert.alert('Microphone Error', 'Unable to start audio recording on this device.');
    }
  }, [audioRecorder, isListening, isProcessing, stopAndProcessRecording]);

  // ─── Language selection confirm ──────────────────────────────
  const handleLanguageConfirm = useCallback(
    async (code: SupportedLanguageCode) => {
      try {
        await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, code);
      } catch {
        // Ignore storage error and continue in-memory
      }

      setPreferredLanguageCode(code);
      setHasSavedLanguage(true);
      setLanguageModalVisible(false);

      const resolvedTtsCode = code === 'unknown' ? 'en-IN' : code;
      const badgeText = formatSarvamLanguageBadge(code);
      setState((prev) => ({
        ...prev,
        detectedLanguage: badgeText,
        detectedLanguageCode: resolvedTtsCode,
      }));

      const greeting = getLocalizedWelcomeGreeting(code, state.intent);
      const displayMsg = greeting.englishSubtitle
        ? `${greeting.nativeText}\n\n${greeting.englishSubtitle}`
        : greeting.nativeText;

      if (!state.cleanedTranscript) {
        setAssistantMsg(displayMsg);
      }
      void speakMessage(greeting.nativeText, greeting.ttsLanguageCode);
    },
    [speakMessage, state.cleanedTranscript, state.intent]
  );

  // ─── Mode toggle ──────────────────────────────────────────────
  const handleToggleIntent = useCallback(() => {
    setState((prev) => {
      const newIntent: 'GRIEVANCE' | 'RTI' = prev.intent === 'GRIEVANCE' ? 'RTI' : 'GRIEVANCE';
      const newState: JanVaaniState = {
        ...DEFAULT_STATE,
        intent: newIntent,
        gpsLocation: prev.gpsLocation,
        detectedLanguage: formatSarvamLanguageBadge(preferredLanguageCode),
        detectedLanguageCode: preferredLanguageCode === 'unknown' ? 'en-IN' : preferredLanguageCode,
      };
      const greeting = getLocalizedWelcomeGreeting(preferredLanguageCode, newIntent);
      const msg = greeting.englishSubtitle
        ? `${greeting.nativeText}\n\n${greeting.englishSubtitle}`
        : greeting.nativeText;
      setAssistantMsg(msg);
      void speakMessage(greeting.nativeText, greeting.ttsLanguageCode);
      return newState;
    });
  }, [preferredLanguageCode, speakMessage]);

  // ─── Update Legal Draft fields manually ────────────────────────
  const handleUpdateDraftFields = useCallback((updates: Partial<JanVaaniState>) => {
    setState((prev) => {
      const next: JanVaaniState = { ...prev, ...updates };
      next.missingFields = computeMissing(next);
      next.confidenceScore = computeConfidence(next);
      stateRef.current = next;
      return next;
    });
  }, []);

  // ─── Confirm dropped pin location ─────────────────────────────
  const handleConfirmLocation = useCallback((address: string, coords: Coords) => {
    setCurrentCoords(coords);
    setLocationPickerVisible(false);
    setState((prev) => {
      const updated = { ...prev, gpsLocation: address };
      stateRef.current = updated;
      return updated;
    });
  }, []);

  // ─── New Complaint (clear/reset current draft) ─────────────────
  const handleNewComplaint = useCallback(() => {
    try {
      Speech.stop();
    } catch {}
    if (playerRef.current) {
      try {
        playerRef.current.remove();
      } catch {}
      playerRef.current = null;
    }

    setInputText('');
    setPanelExpanded(false);

    setState((prev) => {
      const greeting = getLocalizedWelcomeGreeting(preferredLanguageCode, prev.intent);
      const displayMsg = greeting.englishSubtitle
        ? `${greeting.nativeText}\n\n${greeting.englishSubtitle}`
        : greeting.nativeText;

      setAssistantMsg(displayMsg);
      lastTtsRef.current = {
        text: greeting.nativeText,
        languageCode: greeting.ttsLanguageCode,
      };

      return {
        ...DEFAULT_STATE,
        intent: prev.intent,
        gpsLocation: prev.gpsLocation,
        detectedLanguage: formatSarvamLanguageBadge(preferredLanguageCode),
        detectedLanguageCode: preferredLanguageCode === 'unknown' ? 'en-IN' : preferredLanguageCode,
      };
    });
  }, [preferredLanguageCode]);

  // ─── Demo scenario ────────────────────────────────────────────
  const handleDemoSelect = useCallback(
    (scenario: DemoScenario) => {
      setDemoVisible(false);

      const langMap: Record<string, string> = {
        Hindi: 'hi-IN',
        Hinglish: 'hi-IN',
        Tenglish: 'te-IN',
        Telugu: 'te-IN',
        Kannada: 'kn-IN',
        Tamil: 'ta-IN',
        English: 'en-IN',
      };
      const scenarioLangCode = langMap[scenario.language] || 'en-IN';

      // Reset state for the demo
      const freshState: JanVaaniState = {
        ...DEFAULT_STATE,
        intent: scenario.mode,
        gpsLocation: state.gpsLocation,
        detectedLanguage: scenario.language,
        detectedLanguageCode: scenarioLangCode,
      };

      setPanelExpanded(true);
      void processTranscript(scenario.transcript, freshState, scenarioLangCode);
    },
    [state.gpsLocation, processTranscript]
  );

  const { width } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width >= 900;

  // ─── Render ───────────────────────────────────────────────────
  const mainScrollContent = (
    <ScrollView
      ref={scrollRef as any}
      style={styles.scrollArea}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Assistant Bubble */}
      <AssistantBubble
        text={assistantMsg}
        onReplay={() =>
          speakMessage(
            lastTtsRef.current.text || assistantMsg,
            lastTtsRef.current.languageCode || state.detectedLanguageCode || 'en-IN'
          )
        }
        intent={state.intent}
      />

      {/* Mic Button */}
      <MicButton
        isListening={isListening}
        isProcessing={isProcessing}
        onPress={() => void handleMicPress()}
      />

      {/* Wispr Flow Input */}
      <WisprInput
        value={inputText}
        onChangeText={setInputText}
        onSend={() => handleSubmit(inputText)}
      />

      {/* Photo Evidence Controls */}
      <View style={styles.photoBar}>
        <TouchableOpacity
          style={styles.captureBtn}
          onPress={() => void handleCapturePhoto()}
          activeOpacity={0.75}
        >
          <Camera size={15} color={COLORS.primary} />
          <Text style={styles.captureBtnText}>Capture Photo</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.galleryBtn}
          onPress={() => void handleAttachPhoto()}
          activeOpacity={0.75}
          accessibilityLabel="Attach photo from gallery"
        >
          <ImageIcon size={16} color={COLORS.textSecondary} />
        </TouchableOpacity>

        {state.photoUri && (
          <View style={styles.photoBadge}>
            <Image source={{ uri: state.photoUri }} style={styles.photoThumb} />
            <Text style={styles.photoBadgeText}>Photo Attached</Text>
            <TouchableOpacity
              style={styles.removePhotoBtn}
              onPress={handleRemovePhoto}
              hitSlop={8}
              accessibilityLabel="Remove attached photo"
            >
              <X size={13} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Transcript Card */}
      <TranscriptCard
        rawText={state.rawTranscript}
        cleanedText={state.cleanedTranscript}
        corrections={state.highlightedCorrections}
        onReset={handleNewComplaint}
      />
    </ScrollView>
  );

  const outputPanel = (
    <OutputPanel
      state={state}
      onExportPdf={() => void handleExportPdf()}
      expanded={isDesktopWeb ? true : panelExpanded}
      onToggleExpand={() => setPanelExpanded(!panelExpanded)}
      onUpdateDraft={handleUpdateDraftFields}
      isDesktop={isDesktopWeb}
    />
  );

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />

      <Header
        intent={state.intent}
        onToggleIntent={handleToggleIntent}
        language={state.detectedLanguage}
        location={state.gpsLocation}
        onDemoPress={() => setDemoVisible(true)}
        onLanguagePress={() => setLanguageModalVisible(true)}
        onLocationPress={() => setLocationPickerVisible(true)}
        onHelpPress={() => setHelpVisible(true)}
        onSettingsPress={() => setSettingsVisible(true)}
      />
      <HelpModal visible={helpVisible} onClose={() => setHelpVisible(false)} />
      <SettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
        talkBackEnabled={talkBackEnabled}
        onToggleTalkBack={handleToggleTalkBack}
        currentLanguage={state.detectedLanguage}
        onLanguagePress={() => {
          setSettingsVisible(false);
          setLanguageModalVisible(true);
        }}
      />

      {isDesktopWeb ? (
        <View style={styles.desktopWorkspace}>
          <View style={styles.desktopLeftCol}>{mainScrollContent}</View>
          <View style={styles.desktopRightCol}>{outputPanel}</View>
        </View>
      ) : (
        <KeyboardAvoidingView
          style={styles.body}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={0}
        >
          {mainScrollContent}
          {outputPanel}
        </KeyboardAvoidingView>
      )}

      {/* Demo Drawer */}
      <DemoDrawer
        visible={demoVisible}
        onClose={() => setDemoVisible(false)}
        onSelect={handleDemoSelect}
      />

      {/* First-Time & Switchable Language Onboarding Modal */}
      <LanguageOnboardingModal
        key={`${preferredLanguageCode}-${languageModalVisible ? 'open' : 'closed'}`}
        visible={languageModalVisible}
        initialLanguageCode={preferredLanguageCode}
        allowDismiss={hasSavedLanguage}
        onSelectConfirm={(code) => void handleLanguageConfirm(code)}
        onClose={() => setLanguageModalVisible(false)}
      />

      {/* Drop-Pin Location Picker Modal */}
      <LocationPickerModal
        key={locationPickerVisible ? 'open' : 'closed'}
        visible={locationPickerVisible}
        initialCoords={currentCoords}
        initialAddress={state.gpsLocation}
        onConfirm={handleConfirmLocation}
        onClose={() => setLocationPickerVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  body: {
    flex: 1,
  },
  desktopWorkspace: {
    flex: 1,
    flexDirection: 'row',
    width: '100%',
    maxWidth: 1360,
    alignSelf: 'center',
    padding: 16,
    gap: 16,
  },
  desktopLeftCol: {
    flex: 1.05,
    minWidth: 0,
  },
  desktopRightCol: {
    flex: 1.15,
    minWidth: 0,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  photoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  captureBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  captureBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  galleryBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  photoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.successLight,
    paddingLeft: 4,
    paddingRight: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  photoThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  photoBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.success,
  },
  removePhotoBtn: {
    padding: 2,
  },
});
