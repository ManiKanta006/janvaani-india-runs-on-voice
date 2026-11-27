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

// ─── Department detection keywords ───────────────────────────────
const DEPARTMENT_KEYWORDS: Record<string, string[]> = {
  'Roads & Buildings': ['road', 'pothole', 'footpath', 'pavement', 'bridge', 'flyover', 'highway', 'sadak', 'rasta'],
  'Electricity / DISCOM': ['electricity', 'light', 'pole', 'transformer', 'wire', 'bijli', 'current', 'power', 'meter', 'street light', 'streetlight'],
  'Water Supply': ['water', 'pipe', 'pipeline', 'paani', 'supply', 'boring', 'tank', 'sewage', 'nala', 'drain'],
  'Sanitation / SWM': ['garbage', 'waste', 'kachra', 'dustbin', 'sweeper', 'cleaning', 'kuda', 'dump', 'trash', 'sanitation'],
  'Town Planning': ['building', 'construction', 'illegal', 'encroachment', 'demolition', 'plot', 'land', 'zoning'],
  'Public Health': ['mosquito', 'dengue', 'malaria', 'disease', 'health', 'hospital', 'dispensary', 'clinic', 'stagnant'],
  'Revenue': ['tax', 'property', 'khata', 'mutation', 'assessment', 'bill', 'cess'],
  'Parks & Gardens': ['park', 'garden', 'tree', 'ped', 'green', 'playground'],
};

// ─── Category detection ──────────────────────────────────────────
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  'Pothole / Road Damage': ['pothole', 'pot hole', 'hole', 'road damage', 'broken road', 'crater', 'gaddha'],
  'Street Light Outage': ['street light', 'light not working', 'dark', 'no light', 'bijli nahi', 'light band', 'andhere'],
  'Water Leakage': ['leak', 'leaking', 'water waste', 'pipe burst', 'paani beh', 'rishta'],
  'Garbage Not Collected': ['garbage', 'kachra', 'not collected', 'pickup', 'waste pile', 'kuda'],
  'Sewage Overflow': ['sewage', 'overflow', 'nala', 'gutter', 'drain', 'beh raha', 'badboo'],
  'Illegal Construction': ['illegal', 'unauthorized', 'encroachment', 'kabza'],
  'Water Supply Irregular': ['no water', 'water not coming', 'irregular', 'paani nahi', 'supply nahi'],
  'Mosquito Menace': ['mosquito', 'mosquitoes', 'machhar', 'dengue', 'stagnant water'],
  'Fallen Tree / Branch': ['tree', 'fallen', 'branch', 'ped gira', 'uprooted'],
  'Open Manhole': ['manhole', 'open', 'cover', 'dangerous', 'man hole'],
};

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
    /(?:my name is|i am|mera naam|naam hai|this is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i,
    /(?:myself|i'm)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i,
    /(?:naaam|name)\s*[:—-]?\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i,
  ];

  for (const p of patterns) {
    const m = text.match(p);
    if (m) return m[1].trim();
  }
  return null;
}

// ─── Extract duration ────────────────────────────────────────────
function extractDuration(text: string): string | null {
  const patterns = [
    /(\d+)\s*(?:month|mahine|months)/i,
    /(\d+)\s*(?:week|hafte|weeks)/i,
    /(\d+)\s*(?:day|din|days)/i,
    /(\d+)\s*(?:year|saal|years)/i,
    /(?:since|from|last|past|pichle|se)\s+(\d+\s*(?:month|week|day|year|din|hafte|mahine|saal)s?)/i,
  ];

  for (const p of patterns) {
    const m = text.match(p);
    if (m) return m[0].trim();
  }
  return null;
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
  const patterns = [
    /(?:near|opposite|behind|beside|next to|in front of|pass|paas|saamne|peeche|ke paas)\s+(.{3,40}?)(?:\.|,|$)/i,
    /(?:landmark)\s*[:.]?\s*(.{3,40}?)(?:\.|,|$)/i,
  ];

  for (const p of patterns) {
    const m = text.match(p);
    if (m) return m[1].trim();
  }

  // Check if any known locality appears
  const lower = text.toLowerCase();
  for (const [, right] of Object.entries(LOCALITY_CORRECTIONS)) {
    if (lower.includes(right.toLowerCase())) return right;
  }
  return null;
}

// ─── Detect department ───────────────────────────────────────────
function detectDepartment(text: string): string | null {
  const lower = text.toLowerCase();
  let best: string | null = null;
  let bestScore = 0;

  for (const [dept, keywords] of Object.entries(DEPARTMENT_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (lower.includes(kw)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      best = dept;
    }
  }
  return best;
}

// ─── Detect category ────────────────────────────────────────────
function detectCategory(text: string): string | null {
  const lower = text.toLowerCase();
  let best: string | null = null;
  let bestScore = 0;

  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (lower.includes(kw)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      best = cat;
    }
  }
  return best;
}

// ─── Compute confidence score ────────────────────────────────────
export function computeConfidence(state: JanVaaniState): number {
  const fields: (keyof JanVaaniState)[] = ['citizenName', 'department', 'category', 'landmark', 'duration', 'gpsLocation'];
  let filled = 0;
  for (const f of fields) {
    if (state[f]) filled++;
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
function buildOfflineEnglishSummary(state: JanVaaniState, cleanedAscii: string): string {
  const parts: string[] = [];
  if (state.category) {
    parts.push(`Issue: ${state.category}`);
  } else if (state.department) {
    parts.push(`Department: ${state.department}`);
  }
  if (state.landmark) {
    parts.push(`at ${state.landmark}`);
  }
  if (state.duration) {
    parts.push(`for ${state.duration}`);
  }

  let summary = parts.join(' ');
  if (state.citizenName) {
    summary = summary
      ? `${summary}. Citizen: ${state.citizenName}`
      : `Citizen: ${state.citizenName}`;
  }

  if (summary) {
    return summary.endsWith('.') ? summary : `${summary}.`;
  }

  // Only keep cleaned text directly if it is ASCII English; never copy raw regional script
  const hasNonAscii = /[^\x20-\x7E\r\n\t]/.test(cleanedAscii);
  if (!hasNonAscii && cleanedAscii.trim()) {
    return cleanedAscii.trim();
  }
  return 'Civic issue reported via voice input (offline summary pending details).';
}

// ═════════════════════════════════════════════════════════════════
//  MAIN EXTRACTION FUNCTION
// ═════════════════════════════════════════════════════════════════
export function extractFromTranscript(
  rawText: string,
  currentState: JanVaaniState
): JanVaaniState {
  const { cleaned, corrections } = cleanTranscript(rawText);
  const lang = detectLanguage(rawText);

  const newState: JanVaaniState = {
    ...currentState,
    rawTranscript: (currentState.rawTranscript ? currentState.rawTranscript + ' ' : '') + rawText,
    cleanedTranscript: currentState.cleanedTranscript,
    detectedLanguage: lang,
    highlightedCorrections: [...currentState.highlightedCorrections, ...corrections],
  };

  // Extract fields (don't overwrite if already found)
  const name = extractName(rawText);
  if (name && !newState.citizenName) newState.citizenName = name;

  const dept = detectDepartment(rawText);
  if (dept) newState.department = dept;

  const cat = detectCategory(rawText);
  if (cat) newState.category = cat;

  const lm = extractLandmark(rawText);
  if (lm && !newState.landmark) newState.landmark = lm;

  const dur = extractDuration(rawText);
  if (dur && !newState.duration) newState.duration = dur;

  const ref = extractRefNumber(rawText);
  if (ref && !newState.poleOrRefNumber) newState.poleOrRefNumber = ref;

  newState.cleanedTranscript = buildOfflineEnglishSummary(newState, cleaned);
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

