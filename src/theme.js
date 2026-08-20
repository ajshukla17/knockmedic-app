// ─────────────────────────────────────────────────────────────────────────────
// KnockMedic — SINGLE SOURCE OF TRUTH for colors.
// Every screen imports { C } from here. All legacy key names across the app are
// mapped onto one unified palette, so changing a value here restyles the whole app.
// ─────────────────────────────────────────────────────────────────────────────

// Core brand values
const PRIMARY        = '#0B5FE0';
const PRIMARY_DEEP   = '#063A9E';
const PRIMARY_DEEPEST= '#00256B';
const PRIMARY_DARK   = '#00419E';
const PRIMARY_LIGHT  = '#3B82F6';
const PRIMARY_MID    = '#2563EB';

const GREEN          = '#0FA37F'; // logo teal / wellness accent
const GREEN_LIGHT    = '#16A34A';

const INK            = '#0A1B3D';
const SUB            = '#56678C';
const MUTED          = '#9AA8C7';

const BG             = '#F4F7FE';
const SURFACE        = '#FFFFFF';
const CONTAINER      = '#E5EEFF';
const CONTAINER_LOW  = '#EFF4FF';
const BORDER         = '#E6ECF8';

const RED            = '#F43F5E';
const RED_DEEP       = '#E11D48';
const AMBER          = '#F59E0B';
const INDIGO         = '#6366F1';
const SKY            = '#0EA5E9';

export const C = {
  // ── Primary / brand ──
  primary: PRIMARY, primaryDeep: PRIMARY_DEEP, primaryDeepest: PRIMARY_DEEPEST,
  primaryDark: PRIMARY_DARK, primaryLight: PRIMARY_LIGHT, primaryMid: PRIMARY_MID,
  primaryDim: '#ADC6FF', primaryFixed: '#D8E2FF',
  primaryGlow: 'rgba(11,95,224,0.16)', primaryBorder: 'rgba(11,95,224,0.25)',
  brand: PRIMARY, brandDeep: PRIMARY_DEEP, brandLight: PRIMARY_LIGHT, brandGlow: 'rgba(11,95,224,0.16)',
  cobalt: PRIMARY,
  navy: INK, navyDeep: '#ffffff', navyMid: '#ffffff', navyLight: '#a7acb9',

  // ── Green / teal / wellness ──
  secondary: GREEN, tertiary: GREEN, teal: GREEN, green: GREEN, emerald: GREEN, brandGreen: GREEN, accent: GREEN,
  greenLight: GREEN_LIGHT, greenDark: '#0A7A5E', greenDim: 'rgba(15,163,127,0.12)', greenBg: '#ECFDF3', greenBorder: '#B7E4CF',
  tealDim: 'rgba(15,163,127,0.12)', tealBorder: '#B7E4CF', accentGlow: 'rgba(15,163,127,0.16)',

  // ── Backgrounds / surfaces ──
  bg: BG, background: BG, pageBg: BG,
  surface: SURFACE, surfaceBright: SURFACE, card: SURFACE, cardBg: SURFACE, bgCard: SURFACE, surfaceCard: SURFACE,
  surface1: SURFACE, surfaceContainerLowest: SURFACE,
  surfaceAlt: '#EDF2FE',
  headerBgStart: '#EEF4FD', headerBgEnd: '#FAFBFD', headerBorder: '#E2E8F4',
  container: CONTAINER, containerLow: CONTAINER_LOW,
  surfaceContainer: '#E9EEF6', surfaceContainerLow: CONTAINER_LOW, surfaceContainerHigh: '#DCE9FF', surfaceContainerHighest: '#D3E4FE',
  surfaceLow: CONTAINER_LOW, surface2: CONTAINER_LOW, surface3: CONTAINER,

  // ── Text ──
  ink: INK, onSurface: INK, onBackground: INK, text: INK, text1: INK, textPrimary: INK, t1: INK,
  sub: SUB, textSecondary: SUB, inkMid: SUB, inkSoft: SUB, text2: SUB, t2: SUB,
  onSurfaceVar: SUB, onSurfaceVariant: SUB,
  muted: MUTED, textMuted: MUTED, text3: MUTED, t3: MUTED, inkGhost: MUTED, mutedLight: '#C2C6D8', tabInactive: MUTED,
  outline: '#727787', outlineVar: '#C2C6D8', outlineVariant: '#C2C6D8',

  // ── Borders / inputs ──
  border: BORDER, cardBorder: BORDER,
  inputBg: CONTAINER_LOW, inputActiveBg: SURFACE, inputActiveBorder: PRIMARY, borderActive: PRIMARY,

  // ── Status / semantic ──
  error: RED, red: RED, errorRed: RED, rose: RED, sos: RED, redDeep: RED_DEEP, redDim: 'rgba(244,63,94,0.12)',
  errorContainer: '#FFDAD6', sosGlow: 'rgba(244,63,94,0.18)',
  amber: AMBER, amberLight: '#FCD34D', amberDim: 'rgba(245,158,11,0.14)', gold: AMBER, goldGlow: 'rgba(245,158,11,0.18)',
  indigo: INDIGO, purple: INDIGO, purpleDim: 'rgba(99,102,241,0.12)', purpleGlow: 'rgba(99,102,241,0.18)',
  sky: SKY, cyan: SKY, skyDim: 'rgba(14,165,233,0.12)', cyanBorder2: 'rgba(14,165,233,0.35)',

  // ── Domain / category accents ──
  doctor: PRIMARY, hospital: SKY, lab: INDIGO,
  catBlood: RED, catDiabetes: GREEN, catHeart: INDIGO, catLiver: AMBER, catThyroid: SKY, catVitamin: GREEN_LIGHT,

  // ── Category tints & borders ──
  blueBg: '#EFF6FF', blueBorder: '#BFDBFE',
  indigoBg: '#EEF2FF', indigoBorder: '#C7D2FE',
  greenBg: '#ECFDF3', greenBorder: '#B7E4CF',
  skyBg: '#F0F9FF', skyBorder: '#BAE6FD',
  amberBg: '#FFFBEB', amberBorder: '#FDE68A',
  cardBorder: '#E2E8F0', cardShadow: '#1E293B',

  // ── Misc ──
  white: '#FFFFFF', google: '#4285F4',
  success: GREEN_LIGHT, successBg: '#ECFDF3',
  brandDark: PRIMARY_DEEP, primaryContainer: '#0070EB', onPrimary: '#FFFFFF',
  cyanLight: '#E1F3FB', cyanBorder: 'rgba(14,165,233,0.20)',
  bgSoft: BG, divider: '#E6ECF8',
};

// Common gradients built from the palette.
export const G = {
  brand: [PRIMARY, PRIMARY_DEEP],
  brandDeep: [PRIMARY, PRIMARY_DEEP, PRIMARY_DEEPEST],
  danger: [RED, RED_DEEP],
  wellness: [GREEN, '#0C7E62'],
};

export default C;
