// ─── Color palette & design tokens ────────────────────────────────
export const COLORS = {
  // Primary brand
  primary: '#FF6B00',       // Saffron orange
  primaryDark: '#E05D00',
  primaryLight: '#FFF3E0',

  // Accent
  accent: '#1565C0',        // Deep blue
  accentLight: '#E3F2FD',

  // Semantic
  success: '#2E7D32',
  successLight: '#E8F5E9',
  warning: '#F57F17',
  warningLight: '#FFF8E1',
  error: '#C62828',
  errorLight: '#FFEBEE',

  // RTI mode
  rti: '#7B1FA2',
  rtiLight: '#F3E5F5',

  // Neutrals
  bg: '#FAFAFA',
  surface: '#FFFFFF',
  surfaceAlt: '#F5F5F5',
  border: '#E0E0E0',
  borderLight: '#F0F0F0',
  text: '#1A1A1A',
  textSecondary: '#616161',
  textMuted: '#9E9E9E',

  // Highlights
  highlight: '#FFF176',
  highlightStrong: '#FFD54F',

  // Mic states
  micIdle: '#FF6B00',
  micListening: '#C62828',
  micPulse: 'rgba(198, 40, 40, 0.15)',
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 8,
  },
} as const;

export const SIZES = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 999,
  },
  font: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 26,
    title: 32,
  },
};

