// ─── Core State Schema ────────────────────────────────────────────
export interface JanVaaniState {
  intent: 'GRIEVANCE' | 'RTI';
  detectedLanguage: string;
  detectedLanguageCode?: string;
  rawTranscript: string;
  cleanedTranscript: string;
  formalDescription?: string;
  citizenName: string | null;
  gpsLocation: string;
  department: string | null;
  category: string | null;
  landmark: string | null;
  duration: string | null;
  poleOrRefNumber: string | null;
  photoUri: string | null;
  photoBase64: string | null;
  missingFields: string[];
  confidenceScore: number;
  highlightedCorrections: string[];
}

export type SupportedLanguageCode =
  | 'te-IN'
  | 'hi-IN'
  | 'kn-IN'
  | 'ta-IN'
  | 'en-IN'
  | 'unknown';

export const DEFAULT_STATE: JanVaaniState = {
  intent: 'GRIEVANCE',
  detectedLanguage: 'English • Code-Mix',
  detectedLanguageCode: 'en-IN',
  rawTranscript: '',
  cleanedTranscript: '',
  formalDescription: '',
  citizenName: null,
  gpsLocation: 'Banjara Hills, Ward 93, Hyderabad',
  department: null,
  category: null,
  landmark: null,
  duration: null,
  poleOrRefNumber: null,
  photoUri: null,
  photoBase64: null,
  missingFields: ['citizenName', 'department', 'category', 'landmark', 'duration'],
  confidenceScore: 0,
  highlightedCorrections: [],
};

// ─── Conversation Turn ───────────────────────────────────────────
export interface ConversationTurn {
  role: 'assistant' | 'user';
  text: string;
  timestamp: number;
}

// ─── Demo Scenario ───────────────────────────────────────────────
export interface DemoScenario {
  title: string;
  language: string;
  mode: 'GRIEVANCE' | 'RTI';
  transcript: string;
}

