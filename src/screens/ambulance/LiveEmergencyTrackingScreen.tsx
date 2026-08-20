import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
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
  Linking,
  Share,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { WebView } from 'react-native-webview';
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
  Easing,
} from 'react-native-reanimated';

// ─── LUCIDE VECTOR ICONS (Pixel-Perfect Zero-Crash SVG System) ────────────────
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

export function Phone({ size = 24, color = '#FFFFFF', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function MessageSquare({ size = 24, color = '#0A1B3D', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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

export function Compass({ size = 24, color = '#0A1B3D', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <SvgCircle cx="12" cy="12" r="10" stroke={color} strokeWidth={strokeWidth} />
      <Path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    </Svg>
  );
}

export function Plus({ size = 24, color = '#0A1B3D', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M5 12h14M12 5v14" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function Minus({ size = 24, color = '#0A1B3D', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M5 12h14" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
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

export function AlertTriangle({ size = 24, color = '#F43F5E', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M12 9v4M12 17h.01" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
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

// ─── STAGE PROGRESS DEFINITION ────────────────────────────────────────────────
export interface TimelineStage {
  key: string;
  title: string;
  subtext: string;
  defaultRemainingSeconds: number;
}

const STAGES: TimelineStage[] = [
  { key: 'sos_sent', title: 'SOS Sent', subtext: 'Emergency priority broadcast dispatched', defaultRemainingSeconds: 360 },
  { key: 'notified', title: 'Hospital Notified', subtext: 'Nearest ER trauma centers reviewing bed triage', defaultRemainingSeconds: 300 },
  { key: 'assigned', title: 'Unit Assigned', subtext: 'ALS Unit #KA04-EM-9102 assigned & preparing', defaultRemainingSeconds: 265 },
  { key: 'en_route', title: 'En Route', subtext: 'Paramedic team traveling with live siren navigation', defaultRemainingSeconds: 195 },
];

// ─── LEAFLET REAL-TIME MAP HTML BUILDER (Bound to Real Device Coordinates) ────
const GENERATE_MAP_HTML = (
  userLat: number,
  userLng: number,
  hospLat: number,
  hospLng: number,
  hospName: string,
  eta: string
) => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body, #map { width: 100%; height: 100%; background: #EBF2FF; overflow: hidden; }

    /* 3 Pulsing Concentric Expanding Rings (Red-500) */
    .user-sos-container {
      position: relative;
      width: 70px;
      height: 70px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .ring {
      position: absolute;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: rgba(239, 68, 68, 0.45);
      animation: expandPulse 2.1s infinite cubic-bezier(0.15, 0.85, 0.35, 1);
    }
    .ring1 { animation-delay: 0s; }
    .ring2 { animation-delay: 0.7s; }
    .ring3 { animation-delay: 1.4s; }
    @keyframes expandPulse {
      0% { transform: scale(0.5); opacity: 0.85; }
      60% { opacity: 0.3; }
      100% { transform: scale(2.8); opacity: 0; }
    }
    .core-pin {
      position: relative;
      width: 22px;
      height: 22px;
      border-radius: 11px;
      background: #EF4444;
      border: 3px solid #FFFFFF;
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.6);
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .core-dot {
      width: 6px;
      height: 6px;
      border-radius: 3px;
      background: #FFFFFF;
    }

    /* Hospital Marker */
    .hosp-marker {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .hosp-label {
      background: #EFF4FF;
      color: #0B5FE0;
      font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, sans-serif;
      font-size: 11px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 8px;
      border: 1.5px solid #0B5FE0;
      box-shadow: 0 3px 10px rgba(10, 27, 61, 0.16);
      white-space: nowrap;
      margin-bottom: 4px;
    }
    .hosp-icon {
      width: 28px;
      height: 28px;
      border-radius: 14px;
      background: #0B5FE0;
      border: 2px solid #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 3px 8px rgba(11, 95, 224, 0.35);
    }

    /* Animated Dashed Flowing Polyline */
    path.leaflet-interactive.route-flow {
      stroke-dasharray: 8, 8;
      animation: dashFlow 1.2s linear infinite;
    }
    @keyframes dashFlow {
      to {
        stroke-dashoffset: -16;
      }
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var userPos = [${userLat}, ${userLng}];
    var hospPos = [${hospLat}, ${hospLng}];

    var map = L.map('map', { zoomControl: false, attributionControl: false }).setView(userPos, 15);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19
    }).addTo(map);

    // User Live SOS Marker
    var userIcon = L.divIcon({
      className: '',
      html: '<div class="user-sos-container"><div class="ring ring1"></div><div class="ring ring2"></div><div class="ring ring3"></div><div class="core-pin"><div class="core-dot"></div></div></div>',
      iconSize: [70, 70],
      iconAnchor: [35, 35]
    });
    var userMarker = L.marker(userPos, { icon: userIcon }).addTo(map);

    // Assigned Hospital Marker
    var apolloIcon = L.divIcon({
      className: '',
      html: '<div class="hosp-marker"><div class="hosp-label">${hospName} — ${eta}</div><div class="hosp-icon"><svg width="14" height="14" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg></div></div>',
      iconSize: [140, 52],
      iconAnchor: [70, 52]
    });
    var hospMarker = L.marker(hospPos, { icon: apolloIcon }).addTo(map);

    // Dynamic Route Polyline
    var midLat = userPos[0] + (hospPos[0] - userPos[0]) * 0.45;
    var midLng = userPos[1] + (hospPos[1] - userPos[1]) * 0.55;
    var routePoints = [userPos, [midLat, midLng], hospPos];
    var routeLine = L.polyline(routePoints, {
      color: '#0B5FE0',
      weight: 5,
      opacity: 0.9,
      className: 'route-flow'
    }).addTo(map);

    map.fitBounds(L.latLngBounds([userPos, hospPos]), { padding: [50, 50] });

    // Handle React Native Live Location & Controls Messages
    function handleMsg(e) {
      try {
        var data = JSON.parse(e.data);
        if (data.action === 'recenter') {
          map.setView(userPos, 15, { animate: true });
        } else if (data.action === 'zoomIn') {
          map.zoomIn();
        } else if (data.action === 'zoomOut') {
          map.zoomOut();
        } else if (data.action === 'updateUserLocation') {
          userPos = [data.lat, data.lng];
          if (userMarker) {
            userMarker.setLatLng(userPos);
          }
          if (routeLine) {
            var mLat = userPos[0] + (hospPos[0] - userPos[0]) * 0.45;
            var mLng = userPos[1] + (hospPos[1] - userPos[1]) * 0.55;
            routeLine.setLatLngs([userPos, [mLat, mLng], hospPos]);
          }
          map.panTo(userPos, { animate: true, duration: 1 });
        }
      } catch (err) {}
    }
    window.addEventListener('message', handleMsg);
    document.addEventListener('message', handleMsg);
  </script>
</body>
</html>
`;

// ─── AMBER PULSE INDICATOR FOR ACTIVE STEP ───────────────────────────────────
function StepPulseAmberRing() {
  const pulse = useSharedValue(1);
  const opacity = useSharedValue(0.7);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.6, { duration: 750, easing: Easing.out(Easing.ease) }),
        withTiming(1, { duration: 750, easing: Easing.in(Easing.ease) })
      ),
      -1,
      false
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 750, easing: Easing.out(Easing.ease) }),
        withTiming(0.7, { duration: 750, easing: Easing.in(Easing.ease) })
      ),
      -1,
      false
    );
  }, []);

  const animatedRingStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: opacity.value,
  }));

  return (
    <View style={styles.stepPulseContainer}>
      <Animated.View style={[styles.stepPulseRing, animatedRingStyle]} />
      <View style={styles.stepPulseDot} />
    </View>
  );
}

// ─── LIVE GPS CONNECTION DOT IN HEADER ───────────────────────────────────────
function HeaderLiveDot() {
  const op = useSharedValue(0.4);

  useEffect(() => {
    op.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 750, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.4, { duration: 750, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: op.value,
  }));

  return <Animated.View style={[styles.headerPulseDot, dotStyle]} />;
}

// ─── MAIN LIVE EMERGENCY TRACKING SCREEN ─────────────────────────────────────
export default function LiveEmergencyTrackingScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const webViewRef = useRef<WebView>(null);
  const locationWatcherRef = useRef<Location.LocationSubscription | null>(null);

  // 1. Live Device GPS Location State
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [address, setAddress] = useState<string>('Resolving GPS coordinates…');
  const [locationLoading, setLocationLoading] = useState<boolean>(true);
  const [permissionDenied, setPermissionDenied] = useState<boolean>(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // 2. Stage index: 0 = SOS Sent, 1 = Hospital Notified, 2 = Unit Assigned, 3 = En Route
  const [currentStageIdx, setCurrentStageIdx] = useState<number>(0);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(265);
  const [cancelModalVisible, setCancelModalVisible] = useState<boolean>(false);
  const [isDemoPlaying, setIsDemoPlaying] = useState<boolean>(true);

  // Dynamically computed assigned hospital near user's real GPS position
  const assignedHospital = useMemo(() => {
    if (!coords) return null;
    return {
      name: 'Apollo Trauma & Emergency Care',
      type: 'Basic Life Support (BLS)',
      eta: '3 min',
      // Offset slightly to place the hospital in the real vicinity (~1 km away)
      latitude: coords.latitude + 0.0055,
      longitude: coords.longitude + 0.0075,
    };
  }, [coords]);

  // ─── REAL GPS LOCATION ACQUISITION & LIVE WATCHER ───────────────────────────
  const initRealLocationTracking = useCallback(async () => {
    try {
      setLocationLoading(true);
      setLocationError(null);
      setPermissionDenied(false);

      // A. Request Foreground Location Permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermissionDenied(true);
        setLocationLoading(false);
        return;
      }

      // B. Fetch Current High-Accuracy GPS Fix
      const initialPos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.BestForNavigation,
      });

      const userCoords = {
        latitude: initialPos.coords.latitude,
        longitude: initialPos.coords.longitude,
      };
      setCoords(userCoords);
      setLocationLoading(false);

      // C. Reverse Geocode for Human-Readable Street/Area Name
      try {
        const [place] = await Location.reverseGeocodeAsync(userCoords);
        if (place) {
          const parts = [
            place.name || place.street,
            place.subregion || place.district,
            place.city,
          ].filter(Boolean);
          setAddress(parts.join(', ') || 'Current GPS Location');
        } else {
          setAddress('Current GPS Location');
        }
      } catch (_) {
        setAddress('Current GPS Location');
      }

      // D. Subscribe to Live Movement Watcher (3.5s interval / 10m threshold)
      if (locationWatcherRef.current) {
        locationWatcherRef.current.remove();
      }

      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 3500,
          distanceInterval: 10,
        },
        (newLoc) => {
          const updatedCoords = {
            latitude: newLoc.coords.latitude,
            longitude: newLoc.coords.longitude,
          };
          setCoords(updatedCoords);

          // Stream live coordinate update to the map view
          webViewRef.current?.postMessage(
            JSON.stringify({
              action: 'updateUserLocation',
              lat: updatedCoords.latitude,
              lng: updatedCoords.longitude,
            })
          );
        }
      );
      locationWatcherRef.current = subscription;
    } catch (err: any) {
      console.warn('GPS location tracking error:', err.message);
      setLocationError(err.message || 'Unable to acquire satellite GPS lock.');
      setLocationLoading(false);
    }
  }, []);

  useEffect(() => {
    initRealLocationTracking();
    return () => {
      if (locationWatcherRef.current) {
        locationWatcherRef.current.remove();
      }
    };
  }, [initRealLocationTracking]);

  // Demo auto-advance progression (advances stages every 3.8s for smooth demonstration)
  useEffect(() => {
    if (!isDemoPlaying) return;
    const interval = setInterval(() => {
      setCurrentStageIdx((prev) => {
        const next = (prev + 1) % STAGES.length;
        try {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } catch (_) {}
        return next;
      });
    }, 3800);
    return () => clearInterval(interval);
  }, [isDemoPlaying]);

  // Live countdown timer ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format seconds to mm:ss
  const formattedCountdown = useMemo(() => {
    const m = Math.floor(secondsRemaining / 60);
    const s = secondsRemaining % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }, [secondsRemaining]);

  // Countdown timer color category (>5 min: red, 2-5 min: amber, <2 min: green)
  const timerColorCategory = useMemo(() => {
    if (secondsRemaining > 300) return 'red';
    if (secondsRemaining >= 120) return 'amber';
    return 'green';
  }, [secondsRemaining]);

  // Map Controls Handlers
  const handleRecenter = useCallback(() => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    webViewRef.current?.postMessage(JSON.stringify({ action: 'recenter' }));
  }, []);

  const handleZoom = useCallback((direction: 'in' | 'out') => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    webViewRef.current?.postMessage(
      JSON.stringify({ action: direction === 'in' ? 'zoomIn' : 'zoomOut' })
    );
  }, []);

  // Call hospital
  const handleCallHospital = useCallback(() => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (_) {}
    Linking.openURL('tel:+918049281000').catch(() => {
      Alert.alert('Emergency Dispatch', 'Connecting to Apollo Emergency Desk: +91 80 4928 1000');
    });
  }, []);

  // Share live location
  const handleShareLocation = useCallback(async () => {
    if (!coords) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await Share.share({
        message: `🚨 KnockMedic Emergency SOS Active at https://maps.google.com/?q=${coords.latitude},${coords.longitude}. Assigned to Apollo ER (ETA 3 min).`,
      });
    } catch (_) {}
  }, [coords]);

  // Confirm cancel action
  const handleCancelEmergency = useCallback(() => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch (_) {}
    setCancelModalVisible(false);
    navigation?.goBack?.();
  }, [navigation]);

  // Generate Map HTML with Real Coordinates
  const mapHtml = useMemo(() => {
    if (!coords || !assignedHospital) return '';
    return GENERATE_MAP_HTML(
      coords.latitude,
      coords.longitude,
      assignedHospital.latitude,
      assignedHospital.longitude,
      'Apollo ER',
      assignedHospital.eta
    );
  }, [coords, assignedHospital]);

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-white" style={styles.safeAreaRoot}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* ── 1. HEADER (Strictly Below Safe Area, No Status Bar Overlap) ── */}
      <View style={styles.headerContainer}>
        <View style={styles.headerContentRow}>
          {/* Back Button (Min 44x44 Touch Target) */}
          <TouchableOpacity
            onPress={() => navigation?.goBack?.()}
            style={styles.headerBackButton}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityLabel="Back to home"
            accessibilityRole="button"
          >
            <ChevronLeft size={22} color="#0A1B3D" strokeWidth={2.4} />
          </TouchableOpacity>

          {/* Title & Connection Status */}
          <View style={styles.headerTitleColumn}>
            <Text style={styles.headerTitleText}>Live Emergency Tracking</Text>
            <View style={styles.headerStatusRow}>
              <HeaderLiveDot />
              <Text style={styles.headerStatusText}>Real-Time GPS Connected</Text>
              <View style={styles.headerDividerDot} />
              <Text style={styles.headerNetworkText}>Live Watcher Active</Text>
            </View>
          </View>

          {/* Demo Play/Pause Toggle Pill */}
          <TouchableOpacity
            onPress={() => setIsDemoPlaying((p) => !p)}
            style={styles.demoTogglePill}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.demoToggleText}>{isDemoPlaying ? 'Demo (Auto)' : 'Paused'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── 2. MAP SECTION (Responsive flex: 0.45, Bound to Real GPS) ── */}
      <View style={styles.mapSectionContainer}>
        {locationLoading ? (
          // Location Acquisition Loading State
          <View style={styles.mapLoadingOverlay}>
            <ActivityIndicator size="large" color="#0B5FE0" />
            <Text style={styles.mapLoadingHeading}>Getting your real location…</Text>
            <Text style={styles.mapLoadingSubtext}>Locking high-precision GPS satellites</Text>
          </View>
        ) : permissionDenied ? (
          // Permission Denied Fallback UI
          <View style={styles.mapErrorOverlay}>
            <AlertTriangle size={32} color="#EF4444" strokeWidth={2.2} />
            <Text style={styles.mapErrorHeading}>Location Access Required</Text>
            <Text style={styles.mapErrorSubtext}>
              Live emergency tracking requires GPS access to route paramedics directly to your location.
            </Text>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => initRealLocationTracking()}
              style={styles.grantPermissionBtn}
            >
              <Text style={styles.grantPermissionBtnText}>Grant Permission</Text>
            </TouchableOpacity>
          </View>
        ) : locationError || !coords ? (
          // GPS Error Fallback UI
          <View style={styles.mapErrorOverlay}>
            <AlertTriangle size={32} color="#EF4444" strokeWidth={2.2} />
            <Text style={styles.mapErrorHeading}>GPS Signal Not Found</Text>
            <Text style={styles.mapErrorSubtext}>{locationError || 'Please enable device location services.'}</Text>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => initRealLocationTracking()}
              style={styles.grantPermissionBtn}
            >
              <RefreshCw size={14} color="#FFFFFF" strokeWidth={2.4} style={{ marginRight: 6 }} />
              <Text style={styles.grantPermissionBtnText}>Retry GPS Acquisition</Text>
            </TouchableOpacity>
          </View>
        ) : (
          // Real Location Map Render
          <>
            <WebView
              ref={webViewRef}
              originWhitelist={['*']}
              source={{ html: mapHtml }}
              style={styles.mapWebView}
              scrollEnabled={false}
              bounces={false}
              javaScriptEnabled={true}
              domStorageEnabled={true}
            />

            {/* Floating Action Buttons (Recenter & Zoom Controls, Right-4 Bottom-4) */}
            <View style={styles.mapFloatingControls}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleRecenter}
                style={styles.glassFloatingBtn}
                accessibilityLabel="Recenter map to your location"
                accessibilityRole="button"
              >
                <Compass size={18} color="#0A1B3D" strokeWidth={2.2} />
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleZoom('in')}
                style={styles.glassFloatingBtn}
                accessibilityLabel="Zoom in"
                accessibilityRole="button"
              >
                <Plus size={18} color="#0A1B3D" strokeWidth={2.4} />
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleZoom('out')}
                style={styles.glassFloatingBtn}
                accessibilityLabel="Zoom out"
                accessibilityRole="button"
              >
                <Minus size={18} color="#0A1B3D" strokeWidth={2.4} />
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      {/* ── 3. BOTTOM CONTENT (Responsive flex: 1, Distributes Evenly, Zero Dead Space) ── */}
      <View style={styles.bottomScrollContainer}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.bottomContentGrow}
        >
          {/* Top Section Group */}
          <View style={{ gap: 16 }}>
            {/* UNIFIED STATUS TIMELINE CARD (Single rounded-3xl elevated card) */}
            <View style={styles.timelineCardSurface}>
              {/* Horizontal 4-Step Tracker */}
              <View style={styles.stepsTrackerRow}>
                {STAGES.map((stg, idx) => {
                  const isDone = idx < currentStageIdx;
                  const isCurrent = idx === currentStageIdx;
                  const isPending = idx > currentStageIdx;

                  return (
                    <React.Fragment key={stg.key}>
                      <View style={styles.stepNodeItem}>
                        {isDone && (
                          <View style={styles.stepDoneCircle}>
                            <Check size={11} color="#FFFFFF" strokeWidth={3} />
                          </View>
                        )}
                        {isCurrent && <StepPulseAmberRing />}
                        {isPending && <View style={styles.stepPendingCircle} />}

                        <Text
                          style={[
                            styles.stepNodeText,
                            isDone && styles.stepNodeTextDone,
                            isCurrent && styles.stepNodeTextCurrent,
                            isPending && styles.stepNodeTextPending,
                          ]}
                          numberOfLines={1}
                        >
                          {stg.title}
                        </Text>
                      </View>

                      {idx < STAGES.length - 1 && (
                        <View style={styles.connectingLineBg}>
                          <View
                            style={[
                              styles.connectingLineBar,
                              {
                                width: idx < currentStageIdx ? '100%' : '0%',
                                backgroundColor: '#10B981',
                              },
                            ]}
                          />
                        </View>
                      )}
                    </React.Fragment>
                  );
                })}
              </View>

              {/* Large Live Countdown Display */}
              <View style={styles.countdownCenterBlock}>
                <Text style={styles.countdownLabelText}>ARRIVING IN</Text>
                <Text
                  style={[
                    styles.countdownBoldDigits,
                    timerColorCategory === 'red' && styles.timerRedText,
                    timerColorCategory === 'amber' && styles.timerAmberText,
                    timerColorCategory === 'green' && styles.timerGreenText,
                  ]}
                  accessibilityLiveRegion="polite"
                  accessibilityLabel={`Arriving in ${formattedCountdown}`}
                >
                  {formattedCountdown}
                </Text>
                <Text style={styles.activeStageSubtext}>
                  {STAGES[currentStageIdx]?.subtext || 'Emergency team responding'}
                </Text>
              </View>
            </View>

            {/* ── 5. HOSPITAL & AMBULANCE INFO CARD (Gap-4 Below Timeline) ── */}
            <View style={styles.hospitalCardSurface}>
              <View style={styles.hospitalCardHeader}>
                {/* Avatar Icon */}
                <View style={styles.hospitalAvatarBox}>
                  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-1.1 0-2 .9-2 2v7c0 .6.4 1 1 1h2"
                      stroke="#0B5FE0"
                      strokeWidth="2"
                    />
                    <SvgCircle cx="7" cy="17" r="2" stroke="#0B5FE0" strokeWidth="2" />
                    <SvgCircle cx="17" cy="17" r="2" stroke="#0B5FE0" strokeWidth="2" />
                    <Path d="M9 11v3M7.5 12.5h3" stroke="#EF4444" strokeWidth="2" />
                  </Svg>
                </View>

                {/* Details Column */}
                <View style={styles.hospitalDetailsCol}>
                  <Text style={styles.hospitalNameBold} numberOfLines={1}>
                    {assignedHospital?.name || 'Apollo Trauma & Emergency Care'}
                  </Text>
                  <View style={styles.ambulancePillBadge}>
                    <Text style={styles.ambulancePillBadgeText}>
                      {assignedHospital?.type || 'Basic Life Support (BLS)'}
                    </Text>
                  </View>
                </View>

                {/* Action Buttons (Min 44x44 Touch Target) */}
                <View style={styles.hospitalActionButtonsRow}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleCallHospital}
                    style={styles.phoneCallBtn}
                    accessibilityLabel="Call hospital ER desk"
                    accessibilityRole="button"
                  >
                    <Phone size={18} color="#FFFFFF" strokeWidth={2.4} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleShareLocation}
                    style={styles.messageShareBtn}
                    accessibilityLabel="Share emergency tracking link"
                    accessibilityRole="button"
                  >
                    <MessageSquare size={17} color="#0A1B3D" strokeWidth={2.4} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Fare Row */}
              <View style={styles.fareRowBorderTop}>
                <ShieldCheck size={14} color="#10B981" strokeWidth={2.4} />
                <Text style={styles.fareRowText}>
                  Zero Advance Payment · Direct Emergency Coverage
                </Text>
              </View>
            </View>

            {/* PICKUP LOCATION ROW (Real Geocoded Device Address) */}
            <View style={styles.pickupLocationSurface}>
              <View style={styles.pickupPinWrap}>
                <MapPin size={16} color="#0B5FE0" strokeWidth={2.4} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.pickupTagLabel}>CONFIRMED PICKUP GPS</Text>
                <Text style={styles.pickupAddressMain} numberOfLines={1}>
                  {address}
                </Text>
              </View>
              <TouchableOpacity
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                onPress={() => initRealLocationTracking()}
                accessibilityRole="button"
              >
                <Text style={styles.pickupChangeLink}>Refresh</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ── 7. ANCHORED BOTTOM EMERGENCY ACTIONS (Zero Dead Space) ── */}
          <View style={styles.bottomEmergencyActionsBlock}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                try {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                } catch (_) {}
                setCancelModalVisible(true);
              }}
              style={styles.cancelSOSOutlinedBtn}
              accessibilityLabel="Cancel Emergency SOS"
              accessibilityRole="button"
            >
              <AlertTriangle size={17} color="#EF4444" strokeWidth={2.2} />
              <Text style={styles.cancelSOSText}>Cancel Emergency SOS</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                Alert.alert(
                  'Report Location Issue',
                  'Emergency coordinator alerted. Our dispatch team will verify coordinates immediately.'
                )
              }
              style={styles.reportWrongLocTouch}
              accessibilityRole="button"
            >
              <Text style={styles.reportWrongLocText}>Report Wrong Location</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      {/* ── 8. CANCEL CONFIRMATION BOTTOM SHEET MODAL ── */}
      <Modal
        visible={cancelModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCancelModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheetBox, { paddingBottom: insets.bottom + 18 }]}>
            <View style={styles.modalAlertIconWrap}>
              <AlertTriangle size={32} color="#EF4444" strokeWidth={2.2} />
            </View>

            <Text style={styles.modalHeadingText}>Are you sure you want to cancel?</Text>
            <Text style={styles.modalDescriptionText}>
              Cancelling will immediately notify the hospital emergency team and release the
              dispatched ambulance unit.
            </Text>

            <View style={styles.modalButtonsStack}>
              {/* Keep Active (Primary Filled) */}
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={() => setCancelModalVisible(false)}
                style={styles.keepSOSActiveBtn}
              >
                <Text style={styles.keepSOSActiveBtnText}>Keep SOS Active</Text>
              </TouchableOpacity>

              {/* Confirm Cancel (Destructive Outline) */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleCancelEmergency}
                style={styles.confirmCancelDestructiveBtn}
              >
                <Text style={styles.confirmCancelDestructiveBtnText}>Yes, Cancel Emergency</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── MEDICAL-GRADE STYLESHEET ─────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeAreaRoot: {
    flex: 1,
    backgroundColor: '#F4F7FE',
  },

  // 1. Header (Strict Safe Area Clearing)
  headerContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E6ECF8',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 3,
    zIndex: 20,
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerBackButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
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
  headerTitleText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0A1B3D',
    letterSpacing: -0.3,
  },
  headerStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  headerPulseDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#10B981',
  },
  headerStatusText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#047857',
  },
  headerDividerDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#9AA8C7',
  },
  headerNetworkText: {
    fontSize: 11,
    color: '#56678C',
    fontWeight: '500',
  },
  demoTogglePill: {
    backgroundColor: '#EFF4FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  demoToggleText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0B5FE0',
  },

  // 2. Map Section (Responsive flex: 0.45)
  mapSectionContainer: {
    flex: 0.45,
    width: '100%',
    position: 'relative',
    backgroundColor: '#EBF2FF',
  },
  mapWebView: {
    flex: 1,
    backgroundColor: '#EBF2FF',
  },
  mapLoadingOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EBF2FF',
    paddingHorizontal: 24,
  },
  mapLoadingHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0A1B3D',
    marginTop: 12,
  },
  mapLoadingSubtext: {
    fontSize: 12,
    color: '#56678C',
    marginTop: 3,
  },
  mapErrorOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF1F2',
    paddingHorizontal: 24,
  },
  mapErrorHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0A1B3D',
    marginTop: 8,
    textAlign: 'center',
  },
  mapErrorSubtext: {
    fontSize: 12,
    color: '#56678C',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 16,
  },
  grantPermissionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B5FE0',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 14,
  },
  grantPermissionBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  mapFloatingControls: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    gap: 8,
  },
  glassFloatingBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderWidth: 1,
    borderColor: '#E6ECF8',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },

  // 3. Bottom Section (Responsive flex: 1, with flexGrow: 1 and clean spacing)
  bottomScrollContainer: {
    flex: 1,
    backgroundColor: '#F4F7FE',
  },
  bottomContentGrow: {
    flexGrow: 1,
    padding: 16,
    justifyContent: 'space-between',
    gap: 16,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },

  // Unified Status Timeline Card (rounded-3xl, p-5)
  timelineCardSurface: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E6ECF8',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  stepsTrackerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  stepNodeItem: {
    alignItems: 'center',
    width: 68,
  },
  stepDoneCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPendingCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  stepPulseContainer: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPulseRing: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F59E0B',
  },
  stepPulseDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#F59E0B',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  stepNodeText: {
    fontSize: 9.5,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
  },
  stepNodeTextDone: {
    color: '#047857',
    fontWeight: '700',
  },
  stepNodeTextCurrent: {
    color: '#D97706',
    fontWeight: '800',
  },
  stepNodeTextPending: {
    color: '#94A3B8',
  },
  connectingLineBg: {
    flex: 1,
    height: 2,
    backgroundColor: '#E2E8F0',
    marginTop: 10,
    marginHorizontal: -4,
  },
  connectingLineBar: {
    height: '100%',
  },

  // Large Countdown Display Block
  countdownCenterBlock: {
    alignItems: 'center',
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F4FC',
  },
  countdownLabelText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 1,
    marginBottom: 4,
  },
  countdownBoldDigits: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  timerRedText: {
    color: '#EF4444',
  },
  timerAmberText: {
    color: '#D97706',
  },
  timerGreenText: {
    color: '#059669',
  },
  activeStageSubtext: {
    fontSize: 11.5,
    color: '#56678C',
    fontWeight: '500',
    marginTop: 4,
    textAlign: 'center',
  },

  // 5. Hospital & Ambulance Info Card (rounded-2xl, p-5)
  hospitalCardSurface: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E6ECF8',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  hospitalCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hospitalAvatarBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#EFF4FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  hospitalDetailsCol: {
    flex: 1,
    marginLeft: 12,
  },
  hospitalNameBold: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0A1B3D',
    letterSpacing: -0.2,
  },
  ambulancePillBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF4FF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 3,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  ambulancePillBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#063A9E',
  },
  hospitalActionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  phoneCallBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  messageShareBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  fareRowBorderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  fareRowText: {
    fontSize: 11.5,
    color: '#334155',
    fontWeight: '600',
  },

  // Pickup Location Row
  pickupLocationSurface: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E6ECF8',
  },
  pickupPinWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EFF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickupTagLabel: {
    fontSize: 8.5,
    fontWeight: '700',
    color: '#9AA8C7',
    letterSpacing: 0.7,
  },
  pickupAddressMain: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0A1B3D',
    marginTop: 1,
  },
  pickupChangeLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B5FE0',
  },

  // 7. Anchored Bottom Emergency Actions
  bottomEmergencyActionsBlock: {
    gap: 8,
    alignItems: 'center',
    paddingTop: 8,
  },
  cancelSOSOutlinedBtn: {
    width: '100%',
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
    paddingVertical: 12,
  },
  cancelSOSText: {
    color: '#DC2626',
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: -0.2,
  },
  reportWrongLocTouch: {
    paddingVertical: 4,
  },
  reportWrongLocText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },

  // Cancel Confirmation Bottom Sheet
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 27, 61, 0.55)',
    justifyContent: 'flex-end',
  },
  modalSheetBox: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    alignItems: 'center',
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  modalAlertIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  modalHeadingText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0A1B3D',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  modalDescriptionText: {
    fontSize: 13,
    color: '#56678C',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
    paddingHorizontal: 12,
  },
  modalButtonsStack: {
    width: '100%',
    gap: 10,
    marginTop: 20,
  },
  keepSOSActiveBtn: {
    width: '100%',
    minHeight: 48,
    backgroundColor: '#0B5FE0',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0B5FE0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  keepSOSActiveBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
  confirmCancelDestructiveBtn: {
    width: '100%',
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#EF4444',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmCancelDestructiveBtnText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '700',
  },
});
