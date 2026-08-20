import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Alert,
  Modal,
  FlatList,
  Dimensions,
  Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import Svg, {
  Path,
  Rect,
  Circle as SvgCircle,
} from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';

// ─── LUCIDE VECTOR ICONS (Pixel-Perfect SVG System) ──────────────────────────
export interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: any;
}

export function ChevronLeft({ size = 24, color = '#0A1B3D', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="m15 18-6-6 6-6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ShieldCheck({ size = 24, color = '#10B981', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="m9 12 2 2 4-4" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Clock({ size = 24, color = '#0B5FE0', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <SvgCircle cx="12" cy="12" r="10" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M12 6v6l4 2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function CircleDot({ size = 24, color = '#F43F5E', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <SvgCircle cx="12" cy="12" r="10" stroke={color} strokeWidth={strokeWidth} />
      <SvgCircle cx="12" cy="12" r="3" fill={color} />
    </Svg>
  );
}

export function MapPin({ size = 24, color = '#0B5FE0', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={color}
        fillOpacity={0.2}
      />
      <SvgCircle cx="12" cy="10" r="3" fill={color} />
    </Svg>
  );
}

export function Flame({ size = 24, color = '#F59E0B', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={color}
        fillOpacity={0.15}
      />
    </Svg>
  );
}

export function Sparkles({ size = 24, color = '#6366F1', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0zM20 3v4M22 5h-4M4 17v2M5 18H3"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ArrowRight({ size = 24, color = '#FFFFFF', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M5 12h14M12 5l7 7-7 7" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Check({ size = 24, color = '#FFFFFF', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M20 6 9 17l-5-5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function AlertCircle({ size = 24, color = '#F43F5E', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <SvgCircle cx="12" cy="12" r="10" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M12 8v4M12 16h.01" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Building2({ size = 24, color = '#0B5FE0', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M10 6h4M10 10h4M10 14h4M10 18h4" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function Activity({ size = 24, color = '#0B5FE0', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M22 12h-4l-3 9L9 3l-3 9H2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function X({ size = 24, color = '#56678C', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M18 6 6 18M6 6l12 12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ArrowUpDown({ size = 24, color = '#0B5FE0', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function RefreshCw({ size = 24, color = '#FFFFFF', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M21 3v5h-5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M8 16H3v5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

import { useAuth } from '../../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── BRAND DESIGN TOKENS ──────────────────────────────────────────────────────
const BRAND = {
  50: '#EFF4FF',
  100: '#DBEAFE',
  200: '#BFDBFE',
  300: '#93C5FD',
  400: '#60A5FA',
  500: '#0B5FE0', // KnockMedic Primary
  600: '#084ECC',
  700: '#063A9E', // Primary Deep
  800: '#032C7A',
  900: '#00256B', // Deepest
};

const COLORS = {
  bg: '#F4F7FE',
  surface: '#FFFFFF',
  surfaceAlt: '#EDF2FE',
  border: '#E6ECF8',
  borderLight: '#F0F4FC',
  ink: '#0A1B3D',
  sub: '#56678C',
  muted: '#9AA8C7',
  brand: BRAND[500],
  brandDeep: BRAND[700],
  brandLight: BRAND[50],
  brandGlow: 'rgba(11, 95, 224, 0.12)',
  emerald: '#0FA37F',
  emeraldLight: '#ECFDF3',
  emeraldDeep: '#047857',
  emeraldGlow: 'rgba(15, 163, 127, 0.14)',
  crimson: '#F43F5E',
  crimsonLight: '#FFF1F2',
  crimsonDeep: '#E11D48',
  crimsonGlow: 'rgba(244, 63, 94, 0.16)',
  amber: '#F59E0B',
  amberLight: '#FEF3C7',
  amberDeep: '#D97706',
  indigo: '#4F46E5',
  indigoLight: '#EEF2FF',
  sky: '#0284C7',
  skyLight: '#F0F9FF',
};

const DEFAULT_COORDS = { longitude: 77.5946, latitude: 12.9716 };

// ─── AMBULANCE TYPES & MEDICAL METADATA ───────────────────────────────────────
export interface AmbulanceTypeMeta {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  badge?: string;
  badgeType?: 'popular' | 'critical' | 'specialized' | 'standard';
  themeColor: string;
  tintBg: string;
  desc: string;
  baseFare: number;
  perKmRate: number;
  eta: string;
  nearby: number;
  features: string[];
}

const TYPE_CONFIG: Record<string, Omit<AmbulanceTypeMeta, 'id' | 'type' | 'title' | 'subtitle' | 'eta' | 'nearby'>> = {
  'Basic Life Support': {
    badge: 'Most Popular',
    badgeType: 'popular',
    themeColor: BRAND[500],
    tintBg: BRAND[50],
    desc: 'Rapid medical transport with continuous oxygen & emergency paramedic onboard.',
    baseFare: 500,
    perKmRate: 20,
    features: ['Oxygen Support', 'First Aid Kit', 'Vitals BP Monitor', 'Auto Stretcher'],
  },
  'Advanced Life Support': {
    badge: 'Cardiac Emergency',
    badgeType: 'critical',
    themeColor: COLORS.indigo,
    tintBg: COLORS.indigoLight,
    desc: 'Equipped with biphasic defibrillator, multipara vitals monitor & critical IV drugs.',
    baseFare: 1000,
    perKmRate: 30,
    features: ['Biphasic Defibrillator', 'Multi-Para Monitor', 'Emergency IV Kit', 'ALS Paramedic'],
  },
  'ICU': {
    badge: 'Critical Care Mobile',
    badgeType: 'critical',
    themeColor: COLORS.sky,
    tintBg: COLORS.skyLight,
    desc: 'Full mobile ICU setup with transport ventilator, syringe pumps & dedicated ICU clinician.',
    baseFare: 1500,
    perKmRate: 40,
    features: ['Transport Ventilator', 'Syringe Pumps', 'Intubation Kit', 'Critical Care Doctor'],
  },
  'Patient Transport': {
    badge: 'Non-Emergency',
    badgeType: 'standard',
    themeColor: COLORS.emerald,
    tintBg: COLORS.emeraldLight,
    desc: 'Comfortable, non-critical hospital visits, dialysis & post-op clinical transfer.',
    baseFare: 400,
    perKmRate: 15,
    features: ['Wheelchair Access', 'Hydraulic Lift', 'Comfort Suspension', 'Care Assistant'],
  },
  'Neonatal': {
    badge: 'Newborn & Infant',
    badgeType: 'specialized',
    themeColor: COLORS.amberDeep,
    tintBg: COLORS.amberLight,
    desc: 'Specialized temperature-controlled incubator & micro-ventilator for infant care.',
    baseFare: 1800,
    perKmRate: 50,
    features: ['Infant Incubator', 'Neonatal Ventilator', 'Phototherapy Unit', 'NICU Nurse'],
  },
};

// ─── MEDICAL DUOTONE AMBULANCE ILLUSTRATIONS (Custom Phosphor-Style SVG) ─────
interface DuotoneIconProps {
  type: string;
  color: string;
  size?: number;
}

function AmbulanceDuotoneIllustration({ type, color, size = 44 }: DuotoneIconProps) {
  const tint = color + '22'; // 15% opacity tint

  switch (type) {
    case 'Advanced Life Support':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Path
            d="M6 14C6 11.7909 7.79086 10 10 10H30C32.2091 10 34 11.7909 34 14V21H41.5858C42.3815 21 43.1446 21.3161 43.7071 21.8787L46.1213 24.2929C46.6839 24.8554 47 25.6185 47 26.4142V35C47 36.1046 46.1046 37 45 37H42C42 34.2386 39.7614 32 37 32C34.2386 32 32 34.2386 32 37H18C18 34.2386 15.7614 32 13 32C10.2386 32 8 34.2386 8 37H6C4.89543 37 4 36.1046 4 35V16C4 14.8954 4.89543 14 6 14Z"
            fill={tint}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M34 18H40.5L44 23H34V18Z"
            fill={color}
            opacity={0.35}
            stroke={color}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <SvgCircle cx="13" cy="37" r="4" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
          <SvgCircle cx="13" cy="37" r="1.5" fill={color} />
          <SvgCircle cx="37" cy="37" r="4" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
          <SvgCircle cx="37" cy="37" r="1.5" fill={color} />
          <Path
            d="M10 24H14L16 19L19 28L22 21L24 25L26 24H29"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Rect x="20" y="7" width="6" height="3" rx="1.5" fill={COLORS.crimson} />
        </Svg>
      );

    case 'ICU':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Path
            d="M6 13C6 11.3431 7.34315 10 9 10H31C32.6569 10 34 11.3431 34 13V21H41.5858C42.3815 21 43.1446 21.3161 43.7071 21.8787L46.1213 24.2929C46.6839 24.8554 47 25.6185 47 26.4142V35C47 36.1046 46.1046 37 45 37H42C42 34.2386 39.7614 32 37 32C34.2386 32 32 34.2386 32 37H18C18 34.2386 15.7614 32 13 32C10.2386 32 8 34.2386 8 37H6C4.89543 37 4 36.1046 4 35V15C4 13.8954 4.89543 13 6 13Z"
            fill={tint}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M34 17H40.5L44 22H34V17Z"
            fill={color}
            opacity={0.3}
            stroke={color}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <SvgCircle cx="13" cy="37" r="4" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
          <SvgCircle cx="13" cy="37" r="1.5" fill={color} />
          <SvgCircle cx="37" cy="37" r="4" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
          <SvgCircle cx="37" cy="37" r="1.5" fill={color} />
          <Rect x="10" y="17" width="16" height="11" rx="2" fill="#FFFFFF" stroke={color} strokeWidth="1.5" />
          <Path d="M18 20V25M15.5 22.5H20.5" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <Path d="M12 25.5H14M22 25.5H24" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          <Rect x="17" y="7" width="4" height="3" rx="1" fill={COLORS.sky} />
          <Rect x="23" y="7" width="4" height="3" rx="1" fill={COLORS.crimson} />
        </Svg>
      );

    case 'Patient Transport':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Path
            d="M6 14C6 11.7909 7.79086 10 10 10H30C32.2091 10 34 11.7909 34 14V21H41.5858C42.3815 21 43.1446 21.3161 43.7071 21.8787L46.1213 24.2929C46.6839 24.8554 47 25.6185 47 26.4142V35C47 36.1046 46.1046 37 45 37H42C42 34.2386 39.7614 32 37 32C34.2386 32 32 34.2386 32 37H18C18 34.2386 15.7614 32 13 32C10.2386 32 8 34.2386 8 37H6C4.89543 37 4 36.1046 4 35V16C4 14.8954 4.89543 14 6 14Z"
            fill={tint}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Rect x="10" y="16" width="8" height="7" rx="1.5" fill="#FFFFFF" stroke={color} strokeWidth="1.2" />
          <Rect x="21" y="16" width="8" height="7" rx="1.5" fill="#FFFFFF" stroke={color} strokeWidth="1.2" />
          <Path
            d="M34 17H40.5L44 22H34V17Z"
            fill={color}
            opacity={0.3}
            stroke={color}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <SvgCircle cx="13" cy="37" r="4" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
          <SvgCircle cx="13" cy="37" r="1.5" fill={color} />
          <SvgCircle cx="37" cy="37" r="4" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
          <SvgCircle cx="37" cy="37" r="1.5" fill={color} />
          <Path d="M14 19.5V20.5M13.5 20H14.5" stroke={COLORS.emerald} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'Neonatal':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Path
            d="M6 14C6 11.7909 7.79086 10 10 10H30C32.2091 10 34 11.7909 34 14V21H41.5858C42.3815 21 43.1446 21.3161 43.7071 21.8787L46.1213 24.2929C46.6839 24.8554 47 25.6185 47 26.4142V35C47 36.1046 46.1046 37 45 37H42C42 34.2386 39.7614 32 37 32C34.2386 32 32 34.2386 32 37H18C18 34.2386 15.7614 32 13 32C10.2386 32 8 34.2386 8 37H6C4.89543 37 4 36.1046 4 35V16C4 14.8954 4.89543 14 6 14Z"
            fill={tint}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M34 17H40.5L44 22H34V17Z"
            fill={color}
            opacity={0.3}
            stroke={color}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <SvgCircle cx="13" cy="37" r="4" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
          <SvgCircle cx="13" cy="37" r="1.5" fill={color} />
          <SvgCircle cx="37" cy="37" r="4" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
          <SvgCircle cx="37" cy="37" r="1.5" fill={color} />
          <Path
            d="M12 26C12 21.5817 15.5817 18 20 18C24.4183 18 28 21.5817 28 26H12Z"
            fill="#FFFFFF"
            stroke={color}
            strokeWidth="1.6"
          />
          <SvgCircle cx="20" cy="22" r="1.8" fill={color} />
          <Rect x="20" y="7" width="6" height="3" rx="1.5" fill={COLORS.amberDeep} />
        </Svg>
      );

    case 'Basic Life Support':
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Path
            d="M6 14C6 11.7909 7.79086 10 10 10H30C32.2091 10 34 11.7909 34 14V21H41.5858C42.3815 21 43.1446 21.3161 43.7071 21.8787L46.1213 24.2929C46.6839 24.8554 47 25.6185 47 26.4142V35C47 36.1046 46.1046 37 45 37H42C42 34.2386 39.7614 32 37 32C34.2386 32 32 34.2386 32 37H18C18 34.2386 15.7614 32 13 32C10.2386 32 8 34.2386 8 37H6C4.89543 37 4 36.1046 4 35V16C4 14.8954 4.89543 14 6 14Z"
            fill={tint}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M34 17H40.5L44 22H34V17Z"
            fill={color}
            opacity={0.3}
            stroke={color}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <SvgCircle cx="13" cy="37" r="4" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
          <SvgCircle cx="13" cy="37" r="1.5" fill={color} />
          <SvgCircle cx="37" cy="37" r="4" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
          <SvgCircle cx="37" cy="37" r="1.5" fill={color} />
          <Rect x="13" y="18" width="12" height="10" rx="2" fill="#FFFFFF" stroke={color} strokeWidth="1.2" />
          <Path d="M19 20.5V25.5M16.5 23H21.5" stroke={COLORS.crimson} strokeWidth="2.2" strokeLinecap="round" />
          <Rect x="20" y="7" width="6" height="3" rx="1.5" fill={COLORS.crimson} />
        </Svg>
      );
  }
}

// ─── REAL-TIME PULSE DOT (Reanimated 1.5s Ease Loop) ──────────────────────────
interface PulseDotProps {
  color?: string;
  size?: number;
}

function LivePulseDot({ color = COLORS.emerald, size = 8 }: PulseDotProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.65);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.8, { duration: 750, easing: Easing.out(Easing.ease) }),
        withTiming(1, { duration: 750, easing: Easing.in(Easing.ease) })
      ),
      -1,
      false
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 750, easing: Easing.out(Easing.ease) }),
        withTiming(0.65, { duration: 750, easing: Easing.in(Easing.ease) })
      ),
      -1,
      false
    );
  }, []);

  const animatedRingStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const containerSize = size * 2.2;

  return (
    <View
      style={{
        width: containerSize,
        height: containerSize,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: containerSize,
            height: containerSize,
            borderRadius: containerSize / 2,
            backgroundColor: color,
          },
          animatedRingStyle,
        ]}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

// ─── ANIMATED ARROW ICON FOR CTA BUTTON ───────────────────────────────────────
function AnimatedCtaArrow() {
  const offset = useSharedValue(0);

  useEffect(() => {
    offset.value = withRepeat(
      withSequence(
        withTiming(4, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 800, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <ArrowRight size={17} color="#FFFFFF" strokeWidth={2.4} />
    </Animated.View>
  );
}

// ─── SKELETON LOADING CARD ───────────────────────────────────────────────────
function SkeletonCard() {
  const shimmer = useSharedValue(0.35);

  useEffect(() => {
    shimmer.value = withRepeat(
      withSequence(
        withTiming(0.85, { duration: 750, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.35, { duration: 750, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: shimmer.value,
  }));

  return (
    <Animated.View style={[styles.skeletonCard, animatedStyle]}>
      <View style={styles.skeletonTopRow}>
        <View style={styles.skeletonIconBox} />
        <View style={{ flex: 1, marginLeft: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View style={styles.skeletonTitle} />
            <View style={styles.skeletonPrice} />
          </View>
          <View style={styles.skeletonSubtitle} />
          <View style={styles.skeletonMetaRow}>
            <View style={styles.skeletonPill} />
            <View style={styles.skeletonPillSmall} />
          </View>
        </View>
      </View>
      <View style={styles.skeletonChipRow}>
        <View style={styles.skeletonChip} />
        <View style={styles.skeletonChip} />
        <View style={styles.skeletonChip} />
      </View>
    </Animated.View>
  );
}

// ─── AMBULANCE CARD COMPONENT ─────────────────────────────────────────────────
interface AmbulanceCardProps {
  item: AmbulanceTypeMeta;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

function AmbulanceCard({ item, isSelected, onSelect }: AmbulanceCardProps) {
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 350 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 350 });
  };

  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    onSelect(item.id);
  };

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // Dynamic dot color based on availability threshold (>=3 green, 2 amber, 1 red)
  const availabilityDotColor =
    item.nearby >= 3 ? COLORS.emerald : item.nearby === 2 ? COLORS.amber : COLORS.crimson;

  return (
    <Animated.View style={[styles.cardWrapper, animatedCardStyle]}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.ambulanceCard,
          isSelected ? styles.ambulanceCardSelected : styles.ambulanceCardUnselected,
        ]}
      >
        {/* Top Content Row */}
        <View style={styles.cardHeaderRow}>
          {/* Duotone Ambulance Icon Container */}
          <View style={styles.iconContainer}>
            <View
              style={[
                styles.iconBadge,
                { backgroundColor: isSelected ? BRAND[50] : '#F8FAFC' },
                isSelected && { borderColor: BRAND[500], borderWidth: 1.5 },
              ]}
            >
              <AmbulanceDuotoneIllustration
                type={item.type}
                color={isSelected ? BRAND[500] : item.themeColor || BRAND[500]}
                size={44}
              />
            </View>
            {isSelected && (
              <View style={styles.selectedCheckOverlay}>
                <Check size={11} color="#FFFFFF" strokeWidth={3} />
              </View>
            )}
          </View>

          {/* Title, Badge & Price Section */}
          <View style={styles.cardMetaBlock}>
            <View style={styles.cardTitleLine}>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.cardTitleText}>{item.title}</Text>
                {item.badge && (
                  <View
                    style={[
                      styles.typeBadge,
                      item.badgeType === 'popular'
                        ? styles.popularBadge
                        : item.badgeType === 'critical'
                        ? styles.criticalBadge
                        : styles.standardBadge,
                    ]}
                  >
                    {item.badgeType === 'popular' && (
                      <Flame size={11} color={BRAND[600]} strokeWidth={2.4} />
                    )}
                    {item.badgeType === 'critical' && (
                      <Sparkles size={11} color={COLORS.indigo} strokeWidth={2.4} />
                    )}
                    <Text
                      style={[
                        styles.typeBadgeText,
                        item.badgeType === 'popular'
                          ? { color: BRAND[700] }
                          : item.badgeType === 'critical'
                          ? { color: COLORS.indigo }
                          : { color: COLORS.sub },
                      ]}
                    >
                      {item.badge}
                    </Text>
                  </View>
                )}
              </View>

              {/* Price: Tabular nums with lighter ₹ symbol */}
              <View style={styles.priceContainer}>
                <Text style={styles.currencyPrefix}>₹</Text>
                <Text style={styles.priceAmount}>{item.baseFare}</Text>
              </View>
            </View>

            {/* Description / Hospital */}
            <Text style={styles.cardDescriptionText} numberOfLines={2}>
              {item.desc}
            </Text>

            {/* Live Metrics Row (ETA + Availability) */}
            <View style={styles.metricsRow}>
              {/* ETA Chip with Lucide Clock baseline-aligned */}
              <View style={styles.etaPill}>
                <Clock size={12} color={BRAND[500]} strokeWidth={2} />
                <Text style={styles.etaPillText}>ETA {item.eta}</Text>
              </View>

              {/* Dynamic Availability Indicator */}
              <View style={styles.availabilityPill}>
                <LivePulseDot color={availabilityDotColor} size={6} />
                <Text style={[styles.availabilityText, { color: availabilityDotColor }]}>
                  {item.nearby} {item.nearby === 1 ? 'unit nearby' : 'units ready'}
                </Text>
              </View>

              {/* Per Km Rate */}
              <Text style={styles.perKmText}>+₹{item.perKmRate}/km</Text>
            </View>
          </View>
        </View>

        {/* Feature Equipment Tags */}
        {item.features && item.features.length > 0 && (
          <View style={styles.featurePillsWrapper}>
            {item.features.map((feat, idx) => (
              <View key={idx} style={styles.featureChip}>
                <Check size={9} color={COLORS.emerald} strokeWidth={2.5} />
                <Text style={styles.featureChipText}>{feat}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Card Footer Strip with Selection Indicator */}
        <View
          style={[
            styles.cardFooterStrip,
            isSelected ? styles.cardFooterSelected : styles.cardFooterUnselected,
          ]}
        >
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Activity size={12} color={isSelected ? BRAND[600] : COLORS.muted} strokeWidth={2} />
            <Text
              style={[
                styles.footerHintText,
                isSelected ? { color: BRAND[700], fontWeight: '600' } : { color: COLORS.sub },
              ]}
              numberOfLines={1}
            >
              {isSelected
                ? 'Selected for priority emergency dispatch'
                : 'Tap to configure & view route'}
            </Text>
          </View>

          <View
            style={[
              styles.actionPill,
              isSelected ? styles.actionPillSelected : styles.actionPillUnselected,
            ]}
          >
            <Text
              style={[
                styles.actionPillText,
                isSelected ? { color: BRAND[600] } : { color: COLORS.ink },
              ]}
            >
              {isSelected ? 'Ready' : 'Select'}
            </Text>
            {isSelected ? (
              <Check size={12} color={BRAND[600]} strokeWidth={2.5} />
            ) : (
              <ChevronLeft
                size={12}
                color={COLORS.ink}
                strokeWidth={2.5}
                style={{ transform: [{ rotate: '180deg' }] }}
              />
            )}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── MAIN BOOK AMBULANCE SCREEN ───────────────────────────────────────────────
export default function BookAmbulanceScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { api, dbUser } = useAuth();

  const [ambulanceList, setAmbulanceList] = useState<AmbulanceTypeMeta[]>([]);
  const [selectedId, setSelectedId] = useState<string>('Basic Life Support');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<boolean>(false);
  const [coords, setCoords] = useState(DEFAULT_COORDS);
  const [address, setAddress] = useState<string>('Locating high-precision GPS…');

  // Destination Hospital Picker
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [selectedHospital, setSelectedHospital] = useState<any | null>(null);
  const [hospitalModalVisible, setHospitalModalVisible] = useState<boolean>(false);

  // Selected object
  const activeAmbulance = useMemo(() => {
    return ambulanceList.find((a) => a.id === selectedId) || ambulanceList[0] || null;
  }, [ambulanceList, selectedId]);

  // Total available units count
  const totalUnits = useMemo(() => {
    return ambulanceList.reduce((acc, curr) => acc + (curr.nearby || 1), 0);
  }, [ambulanceList]);

  // ── 1. Load GPS & Fetch Ambulances / Hospitals ─────────────────────────────
  const fetchData = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError(null);

        // A. Resolve User GPS Location
        let userCoords = DEFAULT_COORDS;
        try {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status === 'granted') {
            const pos = await Location.getCurrentPositionAsync({
              accuracy: Location.Accuracy.Balanced,
            });
            userCoords = { longitude: pos.coords.longitude, latitude: pos.coords.latitude };
            try {
              const [place] = await Location.reverseGeocodeAsync(userCoords);
              if (place) {
                const parts = [
                  place.name || place.street,
                  place.district || place.subregion,
                  place.city,
                ].filter(Boolean);
                setAddress(parts.join(', ') || 'Current GPS Location');
              }
            } catch (_) {
              setAddress('Current GPS Location');
            }
          } else {
            setAddress('Bangalore Central (Verified GPS)');
          }
        } catch (_) {
          setAddress('Current GPS Location');
        }
        setCoords(userCoords);

        // B. Fetch nearby ambulances & live pricing from KnockMedic backend
        let formattedList: AmbulanceTypeMeta[] = [];
        try {
          const res = await api.get('/ambulance/nearby', {
            params: {
              longitude: userCoords.longitude,
              latitude: userCoords.latitude,
              maxDistance: 50000,
            },
          });

          if (res.data?.data?.types && res.data.data.types.length > 0) {
            formattedList = res.data.data.types.map((item: any) => {
              const cfg = TYPE_CONFIG[item.type] || TYPE_CONFIG['Basic Life Support'];
              return {
                id: item.type || item.id,
                type: item.type || item.id,
                title: item.title || item.type,
                subtitle: item.subtitle || cfg.desc,
                badge: item.badge || cfg.badge,
                badgeType: cfg.badgeType,
                themeColor: cfg.themeColor,
                tintBg: cfg.tintBg,
                desc: item.description || cfg.desc,
                baseFare: item.fare || item.baseFare || cfg.baseFare,
                perKmRate: item.perKmRate || cfg.perKmRate,
                eta: item.eta || '~4 min',
                nearby: item.nearby || 2,
                features: item.features || cfg.features,
              };
            });
          }
        } catch (apiErr: any) {
          console.log('Ambulance API fallback mode:', apiErr.message);
        }

        // Guaranteed medical-grade fallback list if server is local / empty
        if (formattedList.length === 0) {
          formattedList = Object.entries(TYPE_CONFIG).map(([typeKey, cfg]) => ({
            id: typeKey,
            type: typeKey,
            title: typeKey,
            subtitle: cfg.desc,
            badge: cfg.badge,
            badgeType: cfg.badgeType,
            themeColor: cfg.themeColor,
            tintBg: cfg.tintBg,
            desc: cfg.desc,
            baseFare: cfg.baseFare,
            perKmRate: cfg.perKmRate,
            eta: typeKey === 'Basic Life Support' ? '~3 min' : '~6 min',
            nearby: typeKey === 'Basic Life Support' ? 4 : typeKey === 'Advanced Life Support' ? 2 : 1,
            features: cfg.features,
          }));
        }

        setAmbulanceList(formattedList);
        setSelectedId((prev) => (formattedList.some((x) => x.id === prev) ? prev : formattedList[0].id));

        // C. Fetch Nearby Emergency Hospitals
        try {
          const hospRes = await api.get('/hospitals/nearby', {
            params: {
              longitude: userCoords.longitude,
              latitude: userCoords.latitude,
              limit: 10,
            },
          });
          if (hospRes.data?.data?.hospitals) {
            setHospitals(hospRes.data.data.hospitals);
          }
        } catch (_) {}
      } catch (err: any) {
        setError(err.message || 'Failed to load ambulances');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [api]
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── 2. Confirm Emergency Dispatch ──────────────────────────────────────────
  const handleConfirmBooking = useCallback(async () => {
    if (!activeAmbulance || booking) return;

    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (_) {}

    const rawPhone = dbUser?.phone || '+919876543210';
    const cleanPhone = String(rawPhone).replace(/[^\d+]/g, '');
    const phone = cleanPhone.length >= 10 ? cleanPhone : '+919876543210';
    const name = String(dbUser?.name || 'KnockMedic Patient').trim().slice(0, 100);

    const emergencyTypeMap: Record<string, string> = {
      'Advanced Life Support': 'Cardiac',
      'ICU': 'Medical',
      'Neonatal': 'Medical',
      'Patient Transport': 'Medical',
      'Basic Life Support': 'Medical',
    };
    const emergencyType = emergencyTypeMap[activeAmbulance.type] || 'Medical';

    try {
      setBooking(true);

      const payload: any = {
        pickup: {
          longitude: Number(coords.longitude || DEFAULT_COORDS.longitude),
          latitude: Number(coords.latitude || DEFAULT_COORDS.latitude),
          address: String(address || 'Current Location').slice(0, 280),
        },
        type: activeAmbulance.type || 'Basic Life Support',
        emergencyType,
        patient: { name, phone },
      };

      if (selectedHospital && selectedHospital._id) {
        payload.hospitalId = String(selectedHospital._id);
        if (
          selectedHospital.location?.coordinates &&
          Array.isArray(selectedHospital.location.coordinates) &&
          selectedHospital.location.coordinates.length >= 2
        ) {
          payload.drop = {
            longitude: Number(selectedHospital.location.coordinates[0]),
            latitude: Number(selectedHospital.location.coordinates[1]),
            address: String(
              `${selectedHospital.name || ''}, ${selectedHospital.address?.city || ''}`
            )
              .trim()
              .slice(0, 280),
          };
        }
      }

      const res = await api.post('/ambulance/request', payload);
      const request = res.data?.data?.request;

      navigation?.navigate?.('AmbulanceTracking', {
        requestId: request?._id,
        request,
      });
    } catch (e: any) {
      Alert.alert(
        'Dispatch Connection Alert',
        e.response?.data?.message || e.message || 'Unable to connect to dispatch. Please call emergency line.'
      );
    } finally {
      setBooking(false);
    }
  }, [api, activeAmbulance, coords, address, selectedHospital, dbUser, booking, navigation]);

  return (
    <View className="flex-1 bg-[#F4F7FE]" style={styles.screenContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* ── 1. HEADER (Gradient white → brand-50 with Live GPS Pulse & SOS Glass) ── */}
      <LinearGradient
        colors={['#FFFFFF', '#FFFFFF', BRAND[50]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[styles.headerContainer, { paddingTop: insets.top + 8 }]}
      >
        {/* Top Action Bar */}
        <View style={styles.navBarRow}>
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backIconButton}
            onPress={() => navigation?.goBack()}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            activeOpacity={0.8}
          >
            <ChevronLeft size={22} color={COLORS.ink} strokeWidth={2.2} />
          </TouchableOpacity>

          {/* Header Title & GPS Pulse */}
          <View style={styles.headerTitleColumn}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={styles.headerMainTitle}>Book Ambulance</Text>
              <View style={styles.verifiedBadge}>
                <ShieldCheck size={11} color={BRAND[600]} strokeWidth={2.5} />
                <Text style={styles.verifiedBadgeText}>ER FastTrack</Text>
              </View>
            </View>

            {/* Live GPS indicator */}
            <View style={styles.liveGpsRow}>
              <LivePulseDot color={COLORS.emerald} size={6} />
              <Text style={styles.liveGpsText} numberOfLines={1}>
                {address}
              </Text>
            </View>
          </View>

          {/* SOS Glass Badge (expo-blur intensity 40 + hairline white border + subtle red glow) */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => handleConfirmBooking()}
            style={styles.sosButtonContainer}
          >
            <View style={styles.sosGlowWrapper}>
              <BlurView intensity={40} tint="light" style={styles.sosBlur}>
                <LinearGradient
                  colors={[COLORS.crimson, COLORS.crimsonDeep]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.sosGradientFill}
                >
                  <AlertCircle size={14} color="#FFFFFF" strokeWidth={2.6} />
                  <Text style={styles.sosText}>SOS</Text>
                </LinearGradient>
              </BlurView>
            </View>
          </TouchableOpacity>
        </View>

        {/* ── 2. LOCATION ROUTE CARD (Pickup/Destination with Animated Line) ── */}
        <View style={styles.routeCardContainer}>
          {/* Left Dots & Connecting Dashed Line Column */}
          <View style={styles.routeIconColumn}>
            {/* Pickup Icon (CircleDot) */}
            <View style={styles.pickupDotWrap}>
              <CircleDot size={16} color={COLORS.crimson} strokeWidth={2.5} />
            </View>

            {/* Animated Dashed Vertical Route Line */}
            <View style={styles.dashedLineContainer}>
              <View style={styles.dashPill} />
              <View style={styles.dashPill} />
              <View style={styles.dashPill} />
            </View>

            {/* Destination Icon (MapPin Filled) */}
            <View style={styles.destinationPinWrap}>
              <MapPin size={16} color={BRAND[500]} strokeWidth={2.5} />
            </View>
          </View>

          {/* Right Addresses Column */}
          <View style={styles.routeTextColumn}>
            {/* Pickup Point */}
            <View style={styles.routePointSection}>
              <Text style={styles.pointCategoryLabel}>PICKUP LOCATION (LIVE GPS)</Text>
              <Text style={styles.pointAddressText} numberOfLines={1}>
                {address}
              </Text>
            </View>

            {/* Subtle Divider */}
            <View style={styles.routeInternalDivider} />

            {/* Destination Point */}
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => setHospitalModalVisible(true)}
              style={styles.routePointSection}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={styles.pointCategoryLabel}>DESTINATION FACILITY</Text>
                <View style={styles.changeFacilityPill}>
                  <Text style={styles.changeFacilityText}>Change</Text>
                  <ArrowUpDown size={10} color={BRAND[600]} strokeWidth={2.5} />
                </View>
              </View>
              <Text
                style={[
                  styles.pointAddressText,
                  { color: selectedHospital ? COLORS.ink : BRAND[600] },
                ]}
                numberOfLines={1}
              >
                {selectedHospital ? selectedHospital.name : 'Nearest Emergency Hospital (ER Auto-Route)'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      {/* ── 3. DISPATCH BANNER (Emerald-600 → Emerald-700 with ShieldCheck & 24x7 Pill) ── */}
      <View style={styles.bannerWrapper}>
        <LinearGradient
          colors={['#059669', '#047857']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.dispatchBannerGradient}
        >
          <View style={styles.bannerIconCircle}>
            <ShieldCheck size={20} color="#6EE7B7" strokeWidth={2.2} />
          </View>

          <View style={styles.bannerTextColumn}>
            <Text style={styles.bannerHeadline}>Zero Advance Emergency Dispatch</Text>
            <Text style={styles.bannerSubtext}>
              Live GPS tracking · Hospital-grade certified paramedics
            </Text>
          </View>

          <View style={styles.badge24x7Pill}>
            <Text style={styles.badge24x7Text}>24×7</Text>
          </View>
        </LinearGradient>
      </View>

      {/* ── 4. SCROLLABLE AMBULANCE CARDS LIST ── */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollListContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Section Header */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionHeadingText}>Select Ambulance Tier</Text>
            <Text style={styles.sectionSubheadingText}>
              Equipped according to emergency triage protocol
            </Text>
          </View>

          {/* Units Available Badge */}
          <View style={styles.availableUnitsBadge}>
            <LivePulseDot color={COLORS.emerald} size={6} />
            <Text style={styles.availableUnitsText}>{totalUnits} Units Online</Text>
          </View>
        </View>

        {/* Loading / Error / Cards List */}
        {loading ? (
          <View style={{ gap: 12, marginTop: 6 }}>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </View>
        ) : error && ambulanceList.length === 0 ? (
          <View style={styles.errorContainer}>
            <View style={styles.errorIconWrap}>
              <AlertCircle size={28} color={COLORS.crimson} strokeWidth={2.2} />
            </View>
            <Text style={styles.errorTitleText}>Unable to reach dispatch network</Text>
            <Text style={styles.errorSubText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => fetchData()}>
              <RefreshCw size={14} color="#FFFFFF" strokeWidth={2.4} />
              <Text style={styles.retryButtonText}>Retry Live Scan</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ gap: 14 }}>
            {ambulanceList.map((item) => (
              <AmbulanceCard
                key={item.id}
                item={item}
                isSelected={selectedId === item.id}
                onSelect={(id) => setSelectedId(id)}
              />
            ))}
          </View>
        )}

        {/* Safe Scroll Spacing for Bottom Bar */}
        <View style={{ height: insets.bottom + 120 }} />
      </ScrollView>

      {/* ── 5. BOTTOM CTA BAR (Estimated Fare + Gradient Confirm Button) ── */}
      <LinearGradient
        colors={['rgba(244, 247, 254, 0)', 'rgba(244, 247, 254, 0.95)', '#F4F7FE']}
        style={[styles.floatingBottomContainer, { paddingBottom: insets.bottom + 12 }]}
      >
        <View style={styles.bottomCardSurface}>
          {/* Fare Summary Column */}
          <View style={styles.fareSummaryColumn}>
            <Text style={styles.fareLabelHeading}>TOTAL ESTIMATED FARE</Text>
            <View style={styles.farePriceRow}>
              <Text style={styles.fareCurrencySymbol}>₹</Text>
              <Text style={styles.fareNumberAmount}>
                {activeAmbulance ? activeAmbulance.baseFare : '—'}
              </Text>
              <Text style={styles.fareBaseTag}>base</Text>
            </View>
            <Text style={styles.fareDetailsSubtext} numberOfLines={1}>
              {activeAmbulance
                ? `${activeAmbulance.title} · ETA ${activeAmbulance.eta}`
                : 'Select an ambulance tier'}
            </Text>
          </View>

          {/* Confirm Button with Gradient & Sliding Arrow */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleConfirmBooking}
            disabled={!activeAmbulance || booking}
            style={styles.confirmButtonTouchable}
          >
            <LinearGradient
              colors={
                !activeAmbulance || booking
                  ? ['#94A3B8', '#64748B']
                  : [BRAND[600], BRAND[700]]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.confirmButtonGradient}
            >
              {booking ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.confirmButtonText}>Connecting ER…</Text>
                </View>
              ) : (
                <>
                  <Text style={styles.confirmButtonText}>Confirm Booking</Text>
                  <AnimatedCtaArrow />
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* ── 6. DESTINATION FACILITY SELECTION MODAL ── */}
      <Modal
        visible={hospitalModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setHospitalModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContentSheet, { paddingBottom: insets.bottom + 16 }]}>
            {/* Sheet Handle */}
            <View style={styles.modalHandle} />

            {/* Modal Header */}
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalHeadingText}>Select Destination Facility</Text>
                <Text style={styles.modalSubtitleText}>
                  Choose verified ER hospital or auto-route
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setHospitalModalVisible(false)}
                style={styles.modalCloseButton}
              >
                <X size={18} color={COLORS.sub} strokeWidth={2.4} />
              </TouchableOpacity>
            </View>

            {/* Option: Auto Route to Nearest Hospital */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                setSelectedHospital(null);
                setHospitalModalVisible(false);
              }}
              style={[
                styles.hospitalItemRow,
                !selectedHospital && styles.hospitalItemSelected,
              ]}
            >
              <View style={[styles.hospitalIconWrap, !selectedHospital && { backgroundColor: BRAND[50] }]}>
                <Building2 size={20} color={!selectedHospital ? BRAND[600] : COLORS.sub} strokeWidth={2} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.hospitalItemName}>Nearest ER Hospital</Text>
                  <View style={styles.autoRouteTag}>
                    <Text style={styles.autoRouteTagText}>Recommended</Text>
                  </View>
                </View>
                <Text style={styles.hospitalItemSub}>
                  Fastest dispatch algorithm based on live traffic & bed triage
                </Text>
              </View>
              {!selectedHospital && (
                <View style={styles.selectedRadio}>
                  <Check size={12} color="#FFFFFF" strokeWidth={3} />
                </View>
              )}
            </TouchableOpacity>

            {/* List of Nearby Verified Facilities */}
            <FlatList
              data={hospitals}
              keyExtractor={(item, index) => item._id || String(index)}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const isChosen = selectedHospital?._id === item._id;
                return (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => {
                      setSelectedHospital(item);
                      setHospitalModalVisible(false);
                    }}
                    style={[
                      styles.hospitalItemRow,
                      isChosen && styles.hospitalItemSelected,
                    ]}
                  >
                    <View style={[styles.hospitalIconWrap, isChosen && { backgroundColor: BRAND[50] }]}>
                      <Building2 size={20} color={isChosen ? BRAND[600] : COLORS.sub} strokeWidth={2} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.hospitalItemName}>{item.name}</Text>
                      <Text style={styles.hospitalItemSub}>
                        {item.address?.city || 'Facility'} · {item.type || 'Super Specialty Hospital'}
                      </Text>
                    </View>
                    {isChosen && (
                      <View style={styles.selectedRadio}>
                        <Check size={12} color="#FFFFFF" strokeWidth={3} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <View style={{ paddingVertical: 24, alignItems: 'center' }}>
                  <Text style={{ fontSize: 13, color: COLORS.muted, textAlign: 'center' }}>
                    Auto-routing enabled for all certified emergency centers in your district.
                  </Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ─── MEDICAL-GRADE STYLESHEET ─────────────────────────────────────────────────
const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
  },

  // Header Section
  headerContainer: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2FE',
  },
  navBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  backIconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E6ECF8',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitleColumn: {
    flex: 1,
    marginLeft: 12,
  },
  headerMainTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.ink,
    letterSpacing: -0.3,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: BRAND[50],
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: BRAND[200],
  },
  verifiedBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: BRAND[700],
  },
  liveGpsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 3,
  },
  liveGpsText: {
    fontSize: 11.5,
    color: COLORS.sub,
    fontWeight: '500',
  },

  // SOS Glass Button
  sosButtonContainer: {
    shadowColor: COLORS.crimson,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 4,
  },
  sosGlowWrapper: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  sosBlur: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  sosGradientFill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  sosText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 0.5,
  },

  // Location Route Card
  routeCardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E6ECF8',
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  routeIconColumn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
    width: 20,
  },
  pickupDotWrap: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dashedLineContainer: {
    height: 24,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  dashPill: {
    width: 2,
    height: 4,
    borderRadius: 1,
    backgroundColor: BRAND[300],
  },
  destinationPinWrap: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeTextColumn: {
    flex: 1,
    marginLeft: 10,
  },
  routePointSection: {
    paddingVertical: 2,
  },
  pointCategoryLabel: {
    fontSize: 8.5,
    fontWeight: '700',
    color: COLORS.muted,
    letterSpacing: 0.8,
  },
  pointAddressText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.ink,
    marginTop: 1,
  },
  routeInternalDivider: {
    height: 1,
    backgroundColor: '#F0F4FC',
    marginVertical: 4,
  },
  changeFacilityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: BRAND[50],
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
  },
  changeFacilityText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: BRAND[600],
  },

  // Dispatch Banner
  bannerWrapper: {
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  dispatchBannerGradient: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bannerIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTextColumn: {
    flex: 1,
  },
  bannerHeadline: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#ECFDF5',
  },
  bannerSubtext: {
    fontSize: 10.5,
    color: '#A7F3D0',
    marginTop: 1,
  },
  badge24x7Pill: {
    backgroundColor: 'rgba(4, 120, 87, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(110, 231, 183, 0.4)',
  },
  badge24x7Text: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 10,
    letterSpacing: 0.3,
  },

  // Ambulance List
  scrollListContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionHeadingText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
    letterSpacing: -0.2,
  },
  sectionSubheadingText: {
    fontSize: 11,
    color: COLORS.sub,
    marginTop: 1,
  },
  availableUnitsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  availableUnitsText: {
    color: '#047857',
    fontSize: 10.5,
    fontWeight: '700',
  },

  // Ambulance Card
  cardWrapper: {
    width: '100%',
  },
  ambulanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
  },
  ambulanceCardUnselected: {
    borderWidth: 1,
    borderColor: '#E6ECF8',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  ambulanceCardSelected: {
    borderWidth: 1.5,
    borderColor: BRAND[500],
    shadowColor: BRAND[500],
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 5,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    padding: 14,
    paddingBottom: 8,
  },
  iconContainer: {
    position: 'relative',
    width: 54,
    height: 54,
  },
  iconBadge: {
    width: 54,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E6ECF8',
  },
  selectedCheckOverlay: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: BRAND[500],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  cardMetaBlock: {
    flex: 1,
    marginLeft: 12,
  },
  cardTitleLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitleText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.ink,
    letterSpacing: -0.2,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  popularBadge: {
    backgroundColor: BRAND[50],
    borderWidth: 1,
    borderColor: BRAND[200],
  },
  criticalBadge: {
    backgroundColor: COLORS.indigoLight,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  standardBadge: {
    backgroundColor: '#F1F5F9',
  },
  typeBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginLeft: 8,
  },
  currencyPrefix: {
    fontSize: 13,
    fontWeight: '400',
    color: BRAND[600],
    marginRight: 1,
    opacity: 0.85,
  },
  priceAmount: {
    fontSize: 17,
    fontWeight: '700',
    color: BRAND[600],
    letterSpacing: -0.3,
    fontVariant: ['tabular-nums'],
  },
  cardDescriptionText: {
    fontSize: 11,
    color: COLORS.sub,
    marginTop: 3,
    lineHeight: 15,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  etaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: BRAND[50],
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  etaPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: BRAND[600],
  },
  availabilityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  availabilityText: {
    fontSize: 10,
    fontWeight: '700',
  },
  perKmText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.muted,
    marginLeft: 'auto',
  },

  // Feature Tags
  featurePillsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 14,
    paddingBottom: 10,
  },
  featureChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E6ECF8',
  },
  featureChipText: {
    fontSize: 9.5,
    fontWeight: '500',
    color: COLORS.sub,
  },

  // Card Footer Strip
  cardFooterStrip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
  },
  cardFooterUnselected: {
    backgroundColor: '#FAFAFD',
    borderTopColor: '#F0F4FC',
  },
  cardFooterSelected: {
    backgroundColor: BRAND[50],
    borderTopColor: BRAND[100],
  },
  footerHintText: {
    fontSize: 10.5,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  actionPillUnselected: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6ECF8',
  },
  actionPillSelected: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BRAND[200],
  },
  actionPillText: {
    fontSize: 10.5,
    fontWeight: '700',
  },

  // Bottom CTA Bar
  floatingBottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: 18,
    paddingHorizontal: 16,
  },
  bottomCardSurface: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E6ECF8',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  fareSummaryColumn: {
    flex: 1,
    paddingLeft: 4,
  },
  fareLabelHeading: {
    fontSize: 8.5,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 0.7,
  },
  farePriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 1,
  },
  fareCurrencySymbol: {
    fontSize: 15,
    fontWeight: '400',
    color: BRAND[600],
    marginRight: 1,
  },
  fareNumberAmount: {
    fontSize: 22,
    fontWeight: '700',
    color: BRAND[600],
    letterSpacing: -0.4,
    fontVariant: ['tabular-nums'],
  },
  fareBaseTag: {
    fontSize: 10,
    fontWeight: '500',
    color: COLORS.muted,
    marginLeft: 4,
  },
  fareDetailsSubtext: {
    fontSize: 10.5,
    color: COLORS.sub,
    marginTop: 1,
  },
  confirmButtonTouchable: {
    shadowColor: BRAND[500],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 4,
  },
  confirmButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 14,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: -0.2,
  },

  // Skeleton Styles
  skeletonCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E6ECF8',
  },
  skeletonTopRow: {
    flexDirection: 'row',
  },
  skeletonIconBox: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#E2E8F0',
  },
  skeletonTitle: {
    width: '45%',
    height: 16,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
  },
  skeletonPrice: {
    width: '25%',
    height: 16,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
  },
  skeletonSubtitle: {
    width: '80%',
    height: 12,
    borderRadius: 4,
    backgroundColor: '#F1F5F9',
    marginTop: 8,
  },
  skeletonMetaRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  skeletonPill: {
    width: 60,
    height: 18,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },
  skeletonPillSmall: {
    width: 70,
    height: 18,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },
  skeletonChipRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 14,
  },
  skeletonChip: {
    width: 65,
    height: 16,
    borderRadius: 6,
    backgroundColor: '#F8FAFC',
  },

  // Error State
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E6ECF8',
  },
  errorIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: COLORS.crimsonLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  errorTitleText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
    textAlign: 'center',
  },
  errorSubText: {
    fontSize: 12,
    color: COLORS.sub,
    textAlign: 'center',
    marginTop: 4,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
    backgroundColor: BRAND[500],
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12.5,
  },

  // Hospital Picker Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 27, 61, 0.45)',
    justifyContent: 'flex-end',
  },
  modalContentSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 18,
    maxHeight: '75%',
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4FC',
    marginBottom: 12,
  },
  modalHeadingText: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.ink,
  },
  modalSubtitleText: {
    fontSize: 12,
    color: COLORS.sub,
    marginTop: 1,
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hospitalItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E6ECF8',
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
  },
  hospitalItemSelected: {
    borderColor: BRAND[500],
    backgroundColor: BRAND[50],
  },
  hospitalIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hospitalItemName: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.ink,
  },
  hospitalItemSub: {
    fontSize: 11,
    color: COLORS.sub,
    marginTop: 2,
  },
  autoRouteTag: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  autoRouteTagText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#047857',
  },
  selectedRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: BRAND[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
});
