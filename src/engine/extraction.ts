import { JanVaaniState } from '../types';

// ─── Indian locality spelling corrections ────────────────────────
const LOCALITY_CORRECTIONS: Record<string, string> = {
  'banjara hill': 'Banjara Hills',
  'banjarahills': 'Banjara Hills',
  'jubli hills': 'Jubilee Hills',
  'jubilee hill': 'Jubilee Hills',
  'madhapur': 'Madhapur',
  'hitech city': 'HITEC City',
  'hi tech city': 'HITEC City',
  'hitec city': 'HITEC City',
  'gachhi bowli': 'Gachibowli',
  'gachibowli': 'Gachibowli',
  'ameerpet': 'Ameerpet',
  'amer pet': 'Ameerpet',
  'begumpet': 'Begumpet',
  'secunderabad': 'Secunderabad',
  'secundrabad': 'Secunderabad',
  'kondapur': 'Kondapur',
  'kukatpally': 'Kukatpally',
  'kukut pally': 'Kukatpally',
  'miyapur': 'Miyapur',
  'manikonda': 'Manikonda',
  'tolichowki': 'Tolichowki',
  'toli chowki': 'Tolichowki',
  'charminar': 'Charminar',
  'dilsukh nagar': 'Dilsukhnagar',
  'dilsukhnagar': 'Dilsukhnagar',
  'lb nagar': 'LB Nagar',
  'malakpet': 'Malakpet',
  'koramangala': 'Koramangala',
  'indiranagar': 'Indiranagar',
  'jayanagar': 'Jayanagar',
  'whitefield': 'Whitefield',
  'hsr layout': 'HSR Layout',
  'connaught place': 'Connaught Place',
  'cp': 'Connaught Place',
  'saket': 'Saket',
  'dwarka': 'Dwarka',
};

// ─── Department & Category detection rules ───────────────────────
const DEPT_CATEGORY_RULES: {
  pattern: RegExp;
  department: string;
  category: string;
}[] = [
  {
    pattern: /\b(pothole|road|footpath|manhole|gadha|gaddha)\b/i,
    department: 'Roads & Pothole Repair Wing',
    category: 'Damaged Road / Pothole',
  },
  {
    pattern: /\b(streetlight|street\s+light|electric|wire|transformer|pole|power|current|bijli)\b/i,
    department: 'Electrical & Street Lighting Wing',
    category: 'Streetlight / Electrical Fault',
  },
  {
    pattern: /\b(garbage|trash|waste|kachra|dump|sanitation|kuda)\b/i,
    department: 'Solid Waste Management & Sanitation',
    category: 'Uncollected Garbage / Sanitation',
  },
  {
    pattern: /\b(water|pipe|leakage|sewage|drain|drainage|overflow|paani|nala)\b/i,
    department: 'Water Supply & Sewerage Board',
    category: 'Water Leakage / Drainage Overflow',
  },
];

// ─── Language detection (simple heuristic) ──────────────────────
const HINDI_WORDS = ['hai', 'ka', 'ki', 'ko', 'mein', 'se', 'ke', 'nahi', 'kya', 'yeh', 'woh', 'bhi', 'aur', 'par', 'ho', 'tha', 'hum', 'tum', 'kaise', 'kab', 'kahan', 'bahut', 'bohot'];
const TELUGU_WORDS = ['undi', 'chala', 'inka', 'emo', 'antha', 'vaadu', 'ekkada', 'nenu', 'meeru', 'chesaru', 'ledu', 'kavali', 'untundi', 'chestunar', 'ayina', 'kaadu'];
const KANNADA_WORDS = ['idu', 'alli', 'illi', 'hege', 'yaake', 'nanna', 'yenu', 'aagide', 'maadi', 'beku', 'illa'];

function detectLanguage(text: string): string {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/);
  let hindiCount = 0, teluguCount = 0, kannadaCount = 0;

  for (const w of words) {
    if (HINDI_WORDS.includes(w)) hindiCount++;
    if (TELUGU_WORDS.includes(w)) teluguCount++;
    if (KANNADA_WORDS.includes(w)) kannadaCount++;
  }

  const total = hindiCount + teluguCount + kannadaCount;
  if (total === 0) return 'English';
  if (hindiCount > teluguCount && hindiCount > kannadaCount) return hindiCount > words.length * 0.4 ? 'Hindi' : 'Hinglish';
  if (teluguCount > hindiCount && teluguCount > kannadaCount) return teluguCount > words.length * 0.4 ? 'Telugu' : 'Tenglish';
  if (kannadaCount > hindiCount && kannadaCount > teluguCount) return kannadaCount > words.length * 0.4 ? 'Kannada' : 'Kanglish';
  return 'Hinglish';
}

// ─── Clean / normalize text ──────────────────────────────────────
function cleanTranscript(raw: string): { cleaned: string; corrections: string[] } {
  let cleaned = raw;
  const corrections: string[] = [];

  // Fix locality spellings
  const lower = cleaned.toLowerCase();
  for (const [wrong, right] of Object.entries(LOCALITY_CORRECTIONS)) {
    const idx = lower.indexOf(wrong);
    if (idx !== -1) {
      const original = cleaned.substring(idx, idx + wrong.length);
      if (original.toLowerCase() !== right.toLowerCase()) {
        cleaned = cleaned.substring(0, idx) + right + cleaned.substring(idx + wrong.length);
        corrections.push(`"${original}" → "${right}"`);
      }
    }
  }

  // Basic normalization
  cleaned = cleaned
    .replace(/\s{2,}/g, ' ')
    .replace(/\.{2,}/g, '.')
    .trim();

  // Capitalize first letter
  if (cleaned.length > 0) {
    cleaned = cleaned[0].toUpperCase() + cleaned.slice(1);
  }

  return { cleaned, corrections };
}

// ─── Extract name ────────────────────────────────────────────────
function extractName(text: string): string | null {
  const patterns = [
    /(?:my name is|mera naam|naa peru|nanna hesaru|en peyar|i am|naam hai|this is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/i,
    /(?:myself|i'm)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/i,
    /(?:naaam|name)\s*[:—-]?\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/i,
  ];

  for (const p of patterns) {
    const m = text.match(p);
    if (m) {
      return m[1]
        .trim()
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
    }
  }
  return null;
}

// ─── Extract duration ────────────────────────────────────────────
function extractDuration(text: string): string | null {
  const m = text.match(
    /(\d+\s*(?:day|days|week|weeks|month|months|year|years)|several days|many days|chala days|bahut din)/i
  );
  return m ? m[1].trim() : null;
}

// ─── Extract pole/ref number ─────────────────────────────────────
function extractRefNumber(text: string): string | null {
  const patterns = [
    /(?:pole|post|pillar)\s*(?:no|number|#)?\s*[:.]?\s*(\w{1,3}[-/]?\d{2,6})/i,
    /(?:complaint|ref|reference|ticket)\s*(?:no|number|#)?\s*[:.]?\s*(\w{2,5}[-/]?\d{3,8})/i,
    /(?:GHM|BBM|MCD|PWD|TSSPDCL|BESCOM)[-/]?\d{3,}/i,
  ];

  for (const p of patterns) {
    const m = text.match(p);
    if (m) return (m[1] || m[0]).trim();
  }
  return null;
}

// ─── Extract landmark ────────────────────────────────────────────
function extractLandmark(text: string): string | null {
  const lower = text.toLowerCase();
  let matchedLocality: string | null = null;
  for (const [key, right] of Object.entries(LOCALITY_CORRECTIONS)) {
    if (lower.includes(key) || lower.includes(right.toLowerCase())) {
      matchedLocality = right;
      break;
    }
  }

  // Extract road/street segment if present next to locality (e.g., "Banjara Hills Road 12")
  const roadMatch = text.match(
    /([A-Za-z]+\s+[A-Za-z]+\s+road\s*(?:no\.?\s*)?\d+)/i
  );
  const nearMatch = text.match(
    /\b(near|opp|opposite|behind|beside|next to|in front of)\s+([^.!?\n,]+)/i
  );

  if (roadMatch && nearMatch) {
    const roadPart = matchedLocality
      ? roadMatch[1].replace(new RegExp(matchedLocality, 'i'), matchedLocality)
      : roadMatch[1].trim();
    return `${roadPart.trim()} ${nearMatch[1].toLowerCase()} ${nearMatch[2].trim()}`;
  }

  const locationMatch = text.match(
    /(?:at|in|near|opp|opposite|behind|road|nagar|colony|mall|circle|junction)\s+[^.!?\n]+/i
  );
  if (locationMatch) {
    const rawLoc = locationMatch[0].trim();
    if (matchedLocality && !rawLoc.toLowerCase().includes(matchedLocality.toLowerCase())) {
      return `${matchedLocality}, ${rawLoc}`;
    }
    return rawLoc;
  }

  return matchedLocality;
}

// ─── Detect department & category ────────────────────────────────
function detectDepartmentAndCategory(
  text: string
): { department: string | null; category: string | null } {
  for (const rule of DEPT_CATEGORY_RULES) {
    if (rule.pattern.test(text)) {
      return { department: rule.department, category: rule.category };
    }
  }
  return { department: null, category: null };
}

// ─── Compute confidence score ────────────────────────────────────
export function computeConfidence(state: JanVaaniState): number {
  const fields: (keyof JanVaaniState)[] = ['citizenName', 'department', 'category', 'landmark', 'duration', 'gpsLocation'];
  let filled = 0;
  for (const f of fields) {
    const val = state[f];
    if (f === 'gpsLocation') {
      if (
        typeof val === 'string' &&
        val.trim().length > 0 &&
        !val.startsWith('Detecting') &&
        !val.startsWith('Tap to')
      ) {
        filled++;
      }
    } else if (val) {
      filled++;
    }
  }
  return Math.round((filled / fields.length) * 100);
}

// ─── Compute missing fields ──────────────────────────────────────
export function computeMissing(state: JanVaaniState): string[] {
  const missing: string[] = [];
  if (!state.citizenName) missing.push('citizenName');
  if (!state.department) missing.push('department');
  if (!state.category) missing.push('category');
  if (!state.landmark) missing.push('landmark');
  if (!state.duration) missing.push('duration');
  if (!state.cleanedTranscript) missing.push('description');
  return missing;
}

// ─── Build clean English summary for offline fallback ────────────
function buildOfflineEnglishSummary(state: JanVaaniState): string {
  const issueLabel = state.category
    ? state.category.toLowerCase()
    : state.department
      ? `${state.department} civic`
      : 'civic';

  const locationClause = state.landmark ? ` at ${state.landmark}` : '';
  const durationClause = state.duration ? `, persisting for ${state.duration}` : '';
  const citizenClause = state.citizenName ? ` Reported by ${state.citizenName}.` : '';

  if (state.category || state.department || state.landmark || state.duration) {
    return `A severe ${issueLabel} issue has been reported${locationClause}${durationClause} and is posing a safety hazard to commuters. Immediate inspection and repair are requested.${citizenClause}`;
  }

  return 'A civic grievance has been reported via voice input and is pending further details. Immediate inspection and appropriate action are requested.';
}

// ═════════════════════════════════════════════════════════════════
//  MAIN EXTRACTION FUNCTION
// ═════════════════════════════════════════════════════════════════
export function extractFromTranscript(
  rawText: string,
  currentState: JanVaaniState
): JanVaaniState {
  const { corrections } = cleanTranscript(rawText);
  const lang = detectLanguage(rawText);

  const newState: JanVaaniState = {
    ...currentState,
    rawTranscript: (currentState.rawTranscript ? currentState.rawTranscript + '\n' : '') + rawText.trim(),
    cleanedTranscript: currentState.cleanedTranscript,
    detectedLanguage: lang,
    highlightedCorrections: [...currentState.highlightedCorrections, ...corrections],
  };

  // Extract fields (don't overwrite if already found)
  const name = extractName(rawText);
  if (name && !newState.citizenName) newState.citizenName = name;

  const { department: dept, category: cat } = detectDepartmentAndCategory(rawText);
  if (dept && (!newState.department || dept !== 'General Municipal Administration')) {
    newState.department = dept;
  }
  if (cat && !newState.category) newState.category = cat;

  const lm = extractLandmark(rawText);
  if (lm && !newState.landmark) newState.landmark = lm;

  const dur = extractDuration(rawText);
  if (dur && !newState.duration) newState.duration = dur;

  const ref = extractRefNumber(rawText);
  if (ref && !newState.poleOrRefNumber) newState.poleOrRefNumber = ref;

  newState.cleanedTranscript = buildOfflineEnglishSummary(newState);
  newState.formalDescription = newState.cleanedTranscript;

  // Recompute derived fields
  newState.missingFields = computeMissing(newState);
  newState.confidenceScore = computeConfidence(newState);

  return newState;
}

// ─── Generate next assistant question ───────────────────────────
export function getNextQuestion(state: JanVaaniState): string {
  if (!state.cleanedTranscript) {
    if (state.intent === 'GRIEVANCE') {
      return 'Namaste! 🙏 Please describe your civic grievance. You can speak in Hindi, Telugu, Kannada, or English. What issue are you facing?';
    }
    return 'Namaste! 🙏 I will help you file an RTI application under Section 6(1). Which government department do you need information from?';
  }

  if (!state.citizenName) {
    return 'Thank you for sharing. May I know your full name for the application?';
  }

  if (!state.department) {
    return 'Which department should this be addressed to? (e.g., Roads, Electricity, Water Supply, Sanitation)';
  }

  if (!state.category && state.intent === 'GRIEVANCE') {
    return 'What is the specific issue category? (e.g., pothole, street light outage, garbage, water leakage)';
  }

  if (!state.landmark) {
    return 'Can you mention a nearby landmark or exact location?';
  }

  if (!state.duration) {
    return 'How long has this issue been persisting? (e.g., 2 weeks, 3 months)';
  }

  return state.intent === 'GRIEVANCE'
    ? '✅ All details collected! Your grievance draft is ready. Review the Legal Draft tab and submit when satisfied.'
    : '✅ All details collected! Your RTI application is ready. Review the Legal Draft tab and submit.';
}

