import { Platform } from 'react-native';
import { File } from 'expo-file-system';
import { JanVaaniState, SupportedLanguageCode } from '../types';
import { computeConfidence, computeMissing } from '../engine/extraction';

const SARVAM_BASE_URL = 'https://api.sarvam.ai';

const STT_KEYTERMS = [
  'GHMC',
  'BBMP',
  'RTI',
  'Banjara Hills',
  'Koramangala',
  'streetlight',
  'pothole',
  'drainage',
  'ward',
];

export const MAX_RECORDING_MS = 28_000;
export const MIN_LANGUAGE_PROBABILITY = 0.6;
export const MIN_TRANSCRIPT_LENGTH = 4;

export interface SarvamSttResult {
  transcript: string;
  language_code: string;
  language_probability: number;
}

export interface SarvamNluResult {
  nextState: JanVaaniState;
  cleanedEnglishText: string;
  nativeScriptReply: string;
  englishSubtitle: string;
  triggerCamera: boolean;
  triggerSubmit: boolean;
}

/**
 * Returns the configured Sarvam API key from Expo public env, or null if absent.
 */
export function getSarvamApiKey(): string | null {
  const key = process.env.EXPO_PUBLIC_SARVAM_API_KEY?.trim();
  return key ? key : null;
}

/**
 * Formats a Sarvam BCP-47 language code for the Header badge (e.g. "తెలుగు • Code-Mix").
 */
export function formatSarvamLanguageBadge(languageCode: string): string {
  switch (languageCode) {
    case 'te-IN':
      return 'తెలుగు • Code-Mix';
    case 'hi-IN':
      return 'हिन्दी • Code-Mix';
    case 'kn-IN':
      return 'ಕನ್ನಡ • Code-Mix';
    case 'ta-IN':
      return 'தமிழ் • Code-Mix';
    case 'en-IN':
      return 'English • IN';
    case 'unknown':
      return 'Auto-Detect • Code-Mix';
    default:
      return `${languageCode || 'en-IN'} • Code-Mix`;
  }
}

export interface LocalizedGreeting {
  nativeText: string;
  englishSubtitle: string;
  ttsLanguageCode: string;
}

/**
 * Returns a localized welcome greeting in native script + English UI subtitle
 * for the user's chosen language and current intent (GRIEVANCE or RTI).
 */
export function getLocalizedWelcomeGreeting(
  languageCode: SupportedLanguageCode,
  intent: 'GRIEVANCE' | 'RTI'
): LocalizedGreeting {
  if (intent === 'RTI') {
    switch (languageCode) {
      case 'te-IN':
        return {
          nativeText:
            'నమస్కారం! 🙏 RTI సెక్షన్ 6(1) దరఖాస్తు కోసం మీకు ఏ ప్రభుత్వ శాఖ నుండి సమాచారం కావాలో చెప్పండి.',
          englishSubtitle:
            'Namaste! Please tell me which government department you need information from under RTI Section 6(1).',
          ttsLanguageCode: 'te-IN',
        };
      case 'hi-IN':
        return {
          nativeText:
            'नमस्ते! 🙏 RTI धारा 6(1) आवेदन के लिए बताइए, आपको किस सरकारी विभाग से जानकारी चाहिए?',
          englishSubtitle:
            'Namaste! Please tell me which government department you need information from for your RTI Section 6(1) application.',
          ttsLanguageCode: 'hi-IN',
        };
      case 'kn-IN':
        return {
          nativeText:
            'ನಮಸ್ಕಾರ! 🙏 RTI ಸೆಕ್ಷನ್ 6(1) ಅರ್ಜಿಗಾಗಿ ನಿಮಗೆ ಯಾವ ಸರ್ಕಾರಿ ಇಲಾಖೆಯಿಂದ ಮಾಹಿತಿ ಬೇಕು ಎಂದು ಹೇಳಿ.',
          englishSubtitle:
            'Namaste! Please tell me which government department you need information from under RTI Section 6(1).',
          ttsLanguageCode: 'kn-IN',
        };
      case 'ta-IN':
        return {
          nativeText:
            'வணக்கம்! 🙏 RTI பிரிவு 6(1) விண்ணப்பத்திற்கு எந்த அரசுத் துறையிலிருந்து தகவல் வேண்டும் என்று சொல்லுங்கள்.',
          englishSubtitle:
            'Namaste! Please tell me which government department you need information from under RTI Section 6(1).',
          ttsLanguageCode: 'ta-IN',
        };
      default:
        return {
          nativeText:
            'Namaste! 🙏 I will help you file an RTI application under Section 6(1). Which government department do you need information from?',
          englishSubtitle: '',
          ttsLanguageCode: 'en-IN',
        };
    }
  }

  switch (languageCode) {
    case 'te-IN':
      return {
        nativeText:
          'నమస్కారం! 🙏 మీ పౌర సమస్యను తెలుగులో లేదా ఇంగ్లీష్ కలిపి చెప్పండి. నేను మీ ఫిర్యాదును సిద్ధం చేస్తాను.',
        englishSubtitle:
          'Namaste! Please describe your civic issue in Telugu or Telugu-English code-mix. I will draft your complaint.',
        ttsLanguageCode: 'te-IN',
      };
    case 'hi-IN':
      return {
        nativeText:
          'नमस्ते! 🙏 अपनी नागरिक समस्या हिन्दी या हिंग्लिश में बताइए। मैं आपकी शिकायत तैयार कर दूंगी।',
        englishSubtitle:
          'Namaste! Please describe your civic issue in Hindi or Hinglish. I will draft your complaint.',
        ttsLanguageCode: 'hi-IN',
      };
    case 'kn-IN':
      return {
        nativeText:
          'ನಮಸ್ಕಾರ! 🙏 ನಿಮ್ಮ ನಾಗರಿಕ ಸಮಸ್ಯೆಯನ್ನು ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್ ಮಿಶ್ರಣದಲ್ಲಿ ಹೇಳಿ. ನಾನು ದೂರು ಸಿದ್ಧಪಡಿಸುತ್ತೇನೆ.',
        englishSubtitle:
          'Namaste! Please describe your civic issue in Kannada or Kannada-English code-mix. I will draft your complaint.',
        ttsLanguageCode: 'kn-IN',
      };
    case 'ta-IN':
      return {
        nativeText:
          'வணக்கம்! 🙏 உங்கள் குடிமைப் புகாரை தமிழ் அல்லது ஆங்கிலம் கலந்து சொல்லுங்கள். நான் மனுவை தயார் செய்கிறேன்.',
        englishSubtitle:
          'Namaste! Please describe your civic issue in Tamil or Tamil-English code-mix. I will draft your complaint.',
        ttsLanguageCode: 'ta-IN',
      };
    default:
      return {
        nativeText:
          'Namaste! 🙏 Please describe your civic grievance. What issue are you facing?',
        englishSubtitle: '',
        ttsLanguageCode: 'en-IN',
      };
  }
}

/**
 * Transcribes a recorded audio clip using Sarvam Saaras v4 in code-mix mode,
 * locked to preferredLanguageCode (or 'unknown' if Auto-Detect is selected).
 */
export async function transcribeWithSarvam(
  audioUri: string,
  preferredLanguageCode: SupportedLanguageCode = 'unknown'
): Promise<SarvamSttResult> {
  const apiKey = getSarvamApiKey();
  if (!apiKey) {
    throw new Error('EXPO_PUBLIC_SARVAM_API_KEY is not configured');
  }

  const formData = new FormData();

  if (Platform.OS === 'web') {
    const audioRes = await fetch(audioUri);
    const rawBlob = await audioRes.blob();
    const cleanMime = (rawBlob.type || 'audio/webm').split(';')[0].trim();
    const ext = cleanMime.includes('mp4')
      ? 'mp4'
      : cleanMime.includes('ogg')
        ? 'ogg'
        : cleanMime.includes('wav')
          ? 'wav'
          : 'webm';
    const cleanBlob = new Blob([rawBlob], { type: cleanMime });
    formData.append('file', cleanBlob, `recording.${ext}`);
  } else {
    formData.append('file', new File(audioUri));
  }

  formData.append('model', 'saaras:v4');
  formData.append('mode', 'codemix');
  formData.append('language_code', preferredLanguageCode || 'unknown');
  formData.append('keyterms', JSON.stringify(STT_KEYTERMS));

  const response = await fetch(`${SARVAM_BASE_URL}/speech-to-text`, {
    method: 'POST',
    headers: {
      'api-subscription-key': apiKey,
    },
    body: formData,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Sarvam STT failed (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const resolvedCode =
    preferredLanguageCode && preferredLanguageCode !== 'unknown'
      ? preferredLanguageCode
      : String(data.language_code || 'en-IN');

  return {
    transcript: String(data.transcript ?? '').trim(),
    language_code: resolvedCode,
    language_probability:
      typeof data.language_probability === 'number' ? data.language_probability : 1,
  };
}

function getLanguageScriptInstruction(languageCode: string): string {
  switch (languageCode) {
    case 'hi-IN':
      return 'Hindi in Devanagari script (हिन्दी)';
    case 'te-IN':
      return 'Telugu in Telugu script (తెలుగు)';
    case 'kn-IN':
      return 'Kannada in Kannada script (ಕನ್ನಡ)';
    case 'ta-IN':
      return 'Tamil in Tamil script (தமிழ்)';
    default:
      return 'clear Indian English';
  }
}

interface SarvamLlmPayload {
  cleaned_english_text?: string | null;
  intent?: 'GRIEVANCE' | 'RTI' | string | null;
  citizen_name?: string | null;
  department?: string | null;
  category?: string | null;
  landmark?: string | null;
  duration?: string | null;
  formal_description?: string | null;
  spoken_reply_native?: string | null;
  spoken_reply_english?: string | null;
  trigger_camera?: boolean;
  trigger_submit?: boolean;
  highlighted_corrections?: string[];
}

function cleanNullableField(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (lower === 'null' || lower === 'none' || lower === 'n/a' || lower === 'unknown') {
    return null;
  }
  return trimmed;
}

function parseLlmJsonPayload(rawContent: unknown): SarvamLlmPayload {
  if (rawContent && typeof rawContent === 'object') {
    return rawContent as SarvamLlmPayload;
  }
  if (typeof rawContent !== 'string') {
    throw new Error('Sarvam NLU returned non-string content');
  }

  // Strip <think>...</think> reasoning blocks and markdown code fences if present
  const stripped = rawContent
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/```json\s*/gi, '')
    .replace(/```/g, '')
    .trim();

  const firstBrace = stripped.indexOf('{');
  const lastBrace = stripped.lastIndexOf('}');
  const jsonSlice =
    firstBrace !== -1 && lastBrace > firstBrace
      ? stripped.slice(firstBrace, lastBrace + 1)
      : stripped;

  return JSON.parse(jsonSlice) as SarvamLlmPayload;
}

/**
 * Extracts structured civic fields, cleans fillers/self-corrections, drafts formal English
 * Grievance / Section 6(1) RTI text, and generates a native-script reply via Sarvam 105B.
 */
export async function analyzeWithSarvamNLU(
  transcript: string,
  currentState: JanVaaniState,
  detectedLanguageCode: string
): Promise<SarvamNluResult> {
  try {
    const apiKey = getSarvamApiKey();
    if (!apiKey) {
      throw new Error('EXPO_PUBLIC_SARVAM_API_KEY is not configured');
    }

    const targetScript = getLanguageScriptInstruction(detectedLanguageCode);
    const modeLabel =
      currentState.intent === 'RTI'
        ? 'RTI Application under Section 6(1) of the RTI Act, 2005'
        : 'Formal Municipal Civic Grievance';

    const systemPrompt = `You are JanVaani, an Indian civic-legal voice assistant.
Think briefly in under 150 words and immediately output the final JSON object.

Rules:
1. "cleaned_english_text": 100% fluent English translation of the user's speech (never regional script or Hinglish/Tenglish). Strip fillers ("arre", "bhaiya", "matlab", "yaar") and resolve self-corrections.
2. "department": one of "Electrical & Street Lighting Wing", "Roads & Pothole Repair Wing", "Roads & Engineering Maintenance Wing", "Solid Waste Management & Sanitation", "Water Supply & Sewerage Board", "General Municipal Administration", or null.
3. "landmark" & "duration": concise normalized English.
4. Multi-turn: preserve all non-null fields from currentState unless explicitly corrected in newTranscript; return null for fields neither in newTranscript nor currentState.
5. "formal_description": 2-3 sentence formal third-person English problem statement for a ${modeLabel} (no "My name is..."), combining currentState issue details with newTranscript details.
6. "spoken_reply_native": 1-2 sentence reply in ${targetScript} (${detectedLanguageCode}) asking for the next missing detail or confirming readiness.
7. "spoken_reply_english": English translation of "spoken_reply_native".
8. "trigger_camera": true only if user asked to take/capture a photo or open camera; "trigger_submit": true only if user asked to submit/generate/export PDF.

Return ONLY valid JSON:
{
  "cleaned_english_text": "string",
  "intent": "GRIEVANCE" | "RTI",
  "citizen_name": "string or null",
  "department": "string or null",
  "category": "short English issue title or null",
  "landmark": "string or null",
  "duration": "string or null",
  "formal_description": "string",
  "spoken_reply_native": "string",
  "spoken_reply_english": "string",
  "trigger_camera": boolean,
  "trigger_submit": boolean
}`;

    const userPrompt = JSON.stringify({
      intent: currentState.intent,
      detectedLanguageCode,
      currentState: {
        citizen_name: currentState.citizenName,
        gpsLocation: currentState.gpsLocation,
        department: currentState.department,
        category: currentState.category,
        landmark: currentState.landmark,
        duration: currentState.duration,
        cleaned_transcript: currentState.cleanedTranscript,
        formal_description: currentState.formalDescription || currentState.cleanedTranscript,
      },
      newTranscript: transcript,
    });

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];

    let response = await fetch(`${SARVAM_BASE_URL}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'api-subscription-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'sarvam-105b',
        messages,
        reasoning_effort: 'low',
        temperature: 0.1,
        max_tokens: 8192,
      }),
    });

    // Retry once without reasoning_effort if the endpoint rejects that parameter
    if (response.status === 400 || response.status === 422) {
      const firstErr = await response.text().catch(() => '');
      console.warn(`[Sarvam NLU] HTTP ${response.status} with reasoning_effort, retrying:`, firstErr);
      response = await fetch(`${SARVAM_BASE_URL}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'api-subscription-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'sarvam-105b',
          messages,
          temperature: 0.1,
          max_tokens: 8192,
        }),
      });
    }

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.warn(`[Sarvam NLU] HTTP status: ${response.status}, body:`, errText);
      throw new Error(`Sarvam NLU failed (${response.status}): ${errText}`);
    }

    const data = await response.json();
    const choice = data?.choices?.[0];
    const primaryContent =
      typeof choice?.message?.content === 'string' ? choice.message.content.trim() : '';
    const reasoningContent =
      typeof choice?.message?.reasoning_content === 'string'
        ? choice.message.reasoning_content
        : '';

    let parsed: SarvamLlmPayload;
    if (primaryContent) {
      try {
        parsed = parseLlmJsonPayload(primaryContent);
      } catch (parseErr) {
        console.warn('[Sarvam NLU] JSON parse error:', parseErr, 'Raw content:', primaryContent);
        throw parseErr;
      }
    } else if (reasoningContent && /\{[\s\S]*\}/.test(reasoningContent)) {
      console.warn('[Sarvam NLU] message.content empty; rescuing JSON from reasoning_content');
      try {
        parsed = parseLlmJsonPayload(reasoningContent);
      } catch (parseErr) {
        console.warn('[Sarvam NLU] reasoning_content JSON parse error:', parseErr);
        throw parseErr;
      }
    } else {
      console.warn('[Sarvam NLU] returned empty content:', JSON.stringify(data));
      throw new Error('Sarvam NLU returned empty content');
    }

    const cleanedEnglishText =
      cleanNullableField(parsed.cleaned_english_text) ||
      cleanNullableField(parsed.formal_description) ||
      transcript.trim();

    const formalDescription =
      cleanNullableField(parsed.formal_description) ||
      cleanedEnglishText ||
      currentState.formalDescription ||
      '';

    const resolvedIntent: 'GRIEVANCE' | 'RTI' =
      parsed.intent === 'RTI' || parsed.intent === 'GRIEVANCE'
        ? parsed.intent
        : currentState.intent;

    const newCorrections = Array.isArray(parsed.highlighted_corrections)
      ? parsed.highlighted_corrections.filter(
          (c): c is string => typeof c === 'string' && c.trim().length > 0
        )
      : [];

    const parsedDept = cleanNullableField(parsed.department);
    const mergedDepartment =
      parsedDept && parsedDept !== 'General Municipal Administration'
        ? parsedDept
        : currentState.department || parsedDept;

    const nextState: JanVaaniState = {
      ...currentState,
      intent: resolvedIntent,
      detectedLanguageCode,
      detectedLanguage: formatSarvamLanguageBadge(detectedLanguageCode),
      rawTranscript: currentState.rawTranscript
        ? `${currentState.rawTranscript}\n${transcript.trim()}`
        : transcript.trim(),
      cleanedTranscript: cleanedEnglishText,
      formalDescription,
      citizenName: cleanNullableField(parsed.citizen_name) ?? currentState.citizenName,
      department: mergedDepartment,
      category: cleanNullableField(parsed.category) ?? currentState.category,
      landmark: cleanNullableField(parsed.landmark) ?? currentState.landmark,
      duration: cleanNullableField(parsed.duration) ?? currentState.duration,
      highlightedCorrections: Array.from(
        new Set([...currentState.highlightedCorrections, ...newCorrections])
      ),
    };

    nextState.missingFields = computeMissing(nextState);
    nextState.confidenceScore = computeConfidence(nextState);

    const englishSubtitle =
      cleanNullableField(parsed.spoken_reply_english) ||
      'Details updated. Please review the draft or continue speaking.';
    const nativeScriptReply =
      cleanNullableField(parsed.spoken_reply_native) || englishSubtitle;

    return {
      nextState,
      cleanedEnglishText,
      nativeScriptReply,
      englishSubtitle,
      triggerCamera: Boolean(parsed.trigger_camera),
      triggerSubmit: Boolean(parsed.trigger_submit),
    };
  } catch (err) {
    console.error('[Sarvam NLU Error]:', err);
    throw err;
  }
}

/**
 * Synthesizes speech via Sarvam Bulbul v4 Flash and returns base64 WAV audio,
 * or null if the API key is missing or the request fails (triggering expo-speech fallback).
 */
export async function synthesizeWithSarvamTTS(
  text: string,
  targetLanguageCode: string = 'en-IN'
): Promise<string | null> {
  const apiKey = getSarvamApiKey();
  if (!apiKey || !text.trim()) {
    return null;
  }

  try {
    const response = await fetch(`${SARVAM_BASE_URL}/text-to-speech`, {
      method: 'POST',
      headers: {
        'api-subscription-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: text.trim().slice(0, 2500),
        language_code: targetLanguageCode || 'en-IN',
        model: 'bulbul:v4-flash',
        speaker: 'simran_en_customer',
      }),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const base64Audio = data?.audios?.[0];
    return typeof base64Audio === 'string' && base64Audio.length > 0
      ? base64Audio
      : null;
  } catch {
    return null;
  }
}
