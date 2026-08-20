// KnockMedic Design System Tokens
export const colors = {
  // Brand primaries
  primary: '#0058BC',
  primaryLight: '#3B82F6',
  primaryDim: '#ADC6FF',
  primaryFixed: '#D8E2FF',
  primaryContainer: '#0070EB',

  // Tertiary (green — health/wellness)
  tertiary: '#006B27',
  tertiaryFixed: '#72FE88',
  tertiaryContainer: '#008733',
  tertiaryFixedDim: '#53E16F',

  // Surfaces
  background: '#F7F9FF',
  surface: '#F7F9FF',
  surfaceBright: '#FFFFFF',
  surfaceContainer: '#E9EEF6',
  surfaceContainerLow: '#EFF4FC',
  surfaceContainerHigh: '#E3E8F0',
  surfaceContainerHighest: '#DEE3EB',

  // Text
  onBackground: '#161C22',
  onSurface: '#161C22',
  onSurfaceVariant: '#414755',
  onPrimary: '#FFFFFF',
  onTertiary: '#FFFFFF',
  onTertiaryFixed: '#002107',

  // Utility
  outline: '#717786',
  outlineVariant: '#C1C6D7',
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  secondary: '#535F6E',
  secondaryContainer: '#D4E1F3',

  // Semantic
  amber: '#F59E0B',
  sky: '#38BDF8',
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  // Glass / overlay tokens
  glass: 'rgba(255,255,255,0.72)',
  glassStrong: 'rgba(255,255,255,0.88)',
  glassSoft: 'rgba(255,255,255,0.55)',
  glassBorder: 'rgba(255,255,255,0.65)',
  glassDark: 'rgba(13,27,58,0.45)',
  scrim: 'rgba(10,20,40,0.55)',
  primaryTint: 'rgba(0,88,188,0.08)',
  primaryTintStrong: 'rgba(0,88,188,0.14)',
  successTint: 'rgba(0,135,51,0.10)',
  errorTint: 'rgba(186,26,26,0.10)',
  amberTint: 'rgba(245,158,11,0.12)',
};

// Gradient palettes (use with expo-linear-gradient)
export const gradients = {
  primary: ['#0070EB', '#0058BC'],
  hero: ['#0A6DE0', '#0058BC', '#00408F'],
  header: ['#0C77F2', '#0058BC'],
  cardBlue: ['#EAF2FF', '#F7F9FF'],
  cardTeal: ['#E6FBF0', '#F4FEF8'],
  success: ['#12B76A', '#008733'],
  danger: ['#F4574D', '#BA1A1A'],
  sky: ['#38BDF8', '#0EA5E9'],
  violet: ['#8B5CF6', '#6D28D9'],
  amber: ['#FBBF24', '#F59E0B'],
  glassSheen: ['rgba(255,255,255,0.85)', 'rgba(255,255,255,0.55)'],
  fadeToWhite: ['rgba(247,249,255,0)', '#F7F9FF'],
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  containerMargin: 20,
  gutter: 16,
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

export const typography = {
  displayLg: { fontSize: 28, fontWeight: '800', lineHeight: 34, letterSpacing: -0.5 },
  headlineMd: { fontSize: 20, fontWeight: '700', lineHeight: 28 },
  headlineSm: { fontSize: 16, fontWeight: '700', lineHeight: 22 },
  bodyLg: { fontSize: 16, fontWeight: '500', lineHeight: 26 },
  bodySm: { fontSize: 14, fontWeight: '400', lineHeight: 21 },
  labelBold: { fontSize: 12, fontWeight: '700', lineHeight: 16, letterSpacing: 0.5 },
  labelSm: { fontSize: 11, fontWeight: '600', lineHeight: 14 },
  micro: { fontSize: 10, fontWeight: '700', lineHeight: 14, letterSpacing: 0.8 },
};

export const shadows = {
  sm: {
    shadowColor: '#1A2B6B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  md: {
    shadowColor: '#1A2B6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 5,
  },
  lg: {
    shadowColor: '#1A2B6B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 10,
  },
  sos: {
    shadowColor: '#BA1A1A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  glow: {
    shadowColor: '#0070EB',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 12,
  },
  glass: {
    shadowColor: '#1A2B6B',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 30,
    elevation: 8,
  },
};