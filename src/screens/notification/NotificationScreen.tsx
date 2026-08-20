import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  SectionList,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { GestureHandlerRootView, Swipeable } from 'react-native-gesture-handler';
import Svg, {
  Path,
  Rect,
  Circle as SvgCircle,
  G,
  Line,
} from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { io } from 'socket.io-client';

import { useAuth } from '../../context/AuthContext';

const SOCKET_URL = 'http://10.0.2.2:5000';

// ─── LUCIDE VECTOR ICONS (Zero-Crash SVG System) ──────────────────────────────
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

export function ChevronRight({ size = 24, color = '#0B5FE0', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="m9 18 6-6-6-6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function BellOff({ size = 48, color = '#94A3B8', strokeWidth = 1.75, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5M17 17H3a4 4 0 0 0 2-3v-3a7 7 0 0 1 .18-1.6M10.3 21a1.94 1.94 0 0 0 3.4 0M2 2l20 20"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function AmbulanceIcon({ size = 22, color = '#DC2626', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-1.1 0-2 .9-2 2v7c0 .6.4 1 1 1h2"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <SvgCircle cx="7" cy="17" r="2" stroke={color} strokeWidth={strokeWidth} />
      <SvgCircle cx="17" cy="17" r="2" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M9 10.5v3M7.5 12h3" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function CalendarIcon({ size = 22, color = '#0B5FE0', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Rect x="3" y="4" width="18" height="18" rx="2" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M16 2v4M8 2v4M3 10h18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" stroke={color} strokeWidth={strokeWidth + 0.5} strokeLinecap="round" />
    </Svg>
  );
}

export function FileTextIcon({ size = 22, color = '#9333EA', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function CreditCardIcon({ size = 22, color = '#D97706', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Rect x="2" y="5" width="20" height="14" rx="2" stroke={color} strokeWidth={strokeWidth} />
      <Line x1="2" y1="10" x2="22" y2="10" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function CheckCircleIcon({ size = 20, color = '#FFFFFF', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M22 4 12 14.01l-3-3" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function MailUnreadIcon({ size = 20, color = '#FFFFFF', strokeWidth = 2, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

// ─── FILTER & CATEGORY SYSTEM ────────────────────────────────────────────────
export type FilterType = 'All' | 'Appointments' | 'Reports' | 'Emergency' | 'Payments';

export interface NotificationItem {
  id: string;
  category: 'Emergency' | 'Appointment' | 'Report' | 'Payment';
  categoryLabel: string;
  title: string;
  body: string;
  createdAt: string; // ISO string
  displayTime: string;
  unread: boolean;
  screen?: string;
  data?: any;
}

// ─── TIME & DATE FORMATTING UTILITIES ─────────────────────────────────────────
function formatRelativeTime(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  if (Number.isNaN(diff) || diff < 0) return 'Just now';
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(isoString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getDateGroupKey(isoString: string): 'Today' | 'Yesterday' | 'This Week' | 'Earlier' {
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return 'Earlier';

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const oneWeekAgo = new Date(today);
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const targetDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());

  if (targetDate.getTime() === today.getTime()) {
    return 'Today';
  } else if (targetDate.getTime() === yesterday.getTime()) {
    return 'Yesterday';
  } else if (targetDate.getTime() >= oneWeekAgo.getTime()) {
    return 'This Week';
  } else {
    return 'Earlier';
  }
}

// ─── CATEGORY CONFIGURATION (Colors, Backgrounds & Icons) ─────────────────────
const CATEGORY_CONFIG = {
  Emergency: {
    label: 'EMERGENCY',
    bg: '#FEF2F2',
    iconBg: '#FEF2F2',
    iconColor: '#DC2626',
    pillBg: '#FEE2E2',
    pillText: '#B91C1C',
    linkText: '#DC2626',
    renderIcon: (props: any) => <AmbulanceIcon {...props} color="#DC2626" />,
  },
  Appointment: {
    label: 'APPOINTMENT',
    bg: '#EFF6FF',
    iconBg: '#EFF6FF',
    iconColor: '#0B5FE0',
    pillBg: '#DBEAFE',
    pillText: '#1D4ED8',
    linkText: '#0B5FE0',
    renderIcon: (props: any) => <CalendarIcon {...props} color="#0B5FE0" />,
  },
  Report: {
    label: 'LAB & REPORT',
    bg: '#FAF5FF',
    iconBg: '#FAF5FF',
    iconColor: '#9333EA',
    pillBg: '#F3E8FF',
    pillText: '#7E22CE',
    linkText: '#9333EA',
    renderIcon: (props: any) => <FileTextIcon {...props} color="#9333EA" />,
  },
  Payment: {
    label: 'PAYMENT',
    bg: '#FFFBEB',
    iconBg: '#FFFBEB',
    iconColor: '#D97706',
    pillBg: '#FEF3C7',
    pillText: '#B45309',
    linkText: '#D97706',
    renderIcon: (props: any) => <CreditCardIcon {...props} color="#D97706" />,
  },
};

// ─── INITIAL MEDICAL MOCK DATA (Deduplicated, Multi-Date) ─────────────────────
const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-em-1',
    category: 'Emergency',
    categoryLabel: 'EMERGENCY',
    title: 'Ambulance Assigned & Dispatched',
    body: 'Apollo ALS Unit #KA04-EM-9102 has been dispatched. Real-time GPS route is live.',
    createdAt: new Date(Date.now() - 6 * 60000).toISOString(),
    displayTime: '6m ago',
    unread: true,
    screen: 'LiveEmergencyTracking',
  },
  {
    id: 'notif-apt-1',
    category: 'Appointment',
    categoryLabel: 'APPOINTMENT',
    title: 'Consultation Confirmed with Dr. Priya Sen',
    body: 'Your Cardiology video consultation is scheduled for Today at 4:30 PM. Join link ready.',
    createdAt: new Date(Date.now() - 45 * 60000).toISOString(),
    displayTime: '45m ago',
    unread: true,
    screen: 'AppointmentScreen',
  },
  {
    id: 'notif-rep-1',
    category: 'Report',
    categoryLabel: 'LAB & REPORT',
    title: 'Complete Blood Count (CBC) Report Ready',
    body: 'Dr. Lal PathLabs has verified your CBC & Lipid profile results. PDF available for download.',
    createdAt: new Date(Date.now() - 3 * 3600000).toISOString(),
    displayTime: '3h ago',
    unread: true,
    screen: 'PrescriptionScreen',
  },
  {
    id: 'notif-pay-1',
    category: 'Payment',
    categoryLabel: 'PAYMENT',
    title: 'Payment Receipt · ₹1,200 Processed',
    body: 'Payment for Apollo ER Diagnostic Triage was successfully approved via UPI AutoPay.',
    createdAt: new Date(Date.now() - 26 * 3600000).toISOString(),
    displayTime: 'Yesterday',
    unread: false,
  },
  {
    id: 'notif-apt-2',
    category: 'Appointment',
    categoryLabel: 'APPOINTMENT',
    title: 'Follow-Up Reminder · Dr. Arvind Mehta',
    body: 'It has been 14 days since your orthopedic checkup. Book your follow-up slot.',
    createdAt: new Date(Date.now() - 72 * 3600000).toISOString(),
    displayTime: '3d ago',
    unread: false,
  },
  {
    id: 'notif-rep-2',
    category: 'Report',
    categoryLabel: 'LAB & REPORT',
    title: 'Digital Prescription Updated',
    body: 'Dr. Sen updated your prescription dosage for Telmisartan 40mg with refill tracking.',
    createdAt: new Date(Date.now() - 120 * 3600000).toISOString(),
    displayTime: '5d ago',
    unread: false,
  },
];

// ─── NOTIFICATION CARD WITH REANIMATED SCALE & SWIPE TO TOGGLE READ ──────────
interface NotificationCardProps {
  item: NotificationItem;
  onPress: (item: NotificationItem) => void;
  onToggleRead: (item: NotificationItem) => void;
}

function NotificationCard({ item, onPress, onToggleRead }: NotificationCardProps) {
  const swipeableRef = useRef<Swipeable>(null);
  const cfg = CATEGORY_CONFIG[item.category] || CATEGORY_CONFIG.Emergency;

  const scale = useSharedValue(1);

  const cardAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 14, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 14, stiffness: 200 });
  };

  const renderRightActions = () => {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.swipeActionBox}
        onPress={() => {
          try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          } catch (_) {}
          swipeableRef.current?.close();
          onToggleRead(item);
        }}
        accessibilityLabel={item.unread ? 'Mark as Read' : 'Mark as Unread'}
        accessibilityRole="button"
      >
        {item.unread ? (
          <CheckCircleIcon size={22} color="#FFFFFF" strokeWidth={2.4} />
        ) : (
          <MailUnreadIcon size={22} color="#FFFFFF" strokeWidth={2.4} />
        )}
        <Text style={styles.swipeActionText}>{item.unread ? 'Mark Read' : 'Mark Unread'}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <Swipeable
      ref={swipeableRef}
      renderRightActions={renderRightActions}
      friction={2}
      overshootRight={false}
      containerStyle={styles.swipeableContainer}
    >
      <Animated.View style={[styles.cardShadowWrap, cardAnimStyle]}>
        <TouchableOpacity
          activeOpacity={0.92}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={() => onPress(item)}
          style={[
            styles.cardSurface,
            item.unread ? styles.cardSurfaceUnread : styles.cardSurfaceRead,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`${item.category} notification: ${item.title}`}
        >
          {/* Left Category Icon Container */}
          <View style={[styles.iconContainer, { backgroundColor: cfg.iconBg }]}>
            {cfg.renderIcon({ size: 22 })}
          </View>

          {/* Content Body */}
          <View style={styles.cardContentCol}>
            {/* Top Row: Category Pill Badge + Timestamp + Unread Dot */}
            <View style={styles.cardTopMetaRow}>
              <View style={[styles.categoryPill, { backgroundColor: cfg.pillBg }]}>
                <Text style={[styles.categoryPillText, { color: cfg.pillText }]}>
                  {cfg.label}
                </Text>
              </View>

              <View style={styles.timeAndDotRow}>
                <Text style={styles.timestampText}>{item.displayTime}</Text>
                {item.unread && <View style={styles.unreadBlueDot} />}
              </View>
            </View>

            {/* Title */}
            <Text style={styles.cardTitleText} numberOfLines={1}>
              {item.title}
            </Text>

            {/* Description Body (Max 2 lines) */}
            <Text style={styles.cardBodyText} numberOfLines={2}>
              {item.body}
            </Text>

            {/* Bottom-Right "View" Link */}
            <View style={styles.viewLinkRow}>
              <Text style={[styles.viewLinkText, { color: cfg.linkText }]}>View details</Text>
              <ChevronRight size={14} color={cfg.linkText} strokeWidth={2.4} />
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </Swipeable>
  );
}

// ─── MAIN NOTIFICATIONS SCREEN ───────────────────────────────────────────────
export default function NotificationScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { api, getAuthToken } = useAuth();

  const [activeFilter, setActiveFilter] = useState<FilterType>('All');
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // ── 1. Robust Deduplication and Fetch from API ──────────────────────────────
  const loadNotifications = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        const res = await api.get('/notifications', { params: { limit: 50 } });
        const backendDocs = res.data?.data?.notifications || [];

        if (Array.isArray(backendDocs) && backendDocs.length > 0) {
          const mappedList: NotificationItem[] = backendDocs.map((doc: any) => {
            const rawType = String(doc.type || 'general').toLowerCase();
            let cat: NotificationItem['category'] = 'Appointment';
            if (rawType.includes('ambulance') || rawType.includes('emergency') || doc.urgent) {
              cat = 'Emergency';
            } else if (rawType.includes('report') || rawType.includes('lab') || rawType.includes('prescription')) {
              cat = 'Report';
            } else if (rawType.includes('payment') || rawType.includes('promo')) {
              cat = 'Payment';
            }

            return {
              id: String(doc._id || doc.id),
              category: cat,
              categoryLabel: CATEGORY_CONFIG[cat].label,
              title: doc.title || 'KnockMedic Alert',
              body: doc.body || doc.message || '',
              createdAt: doc.createdAt || new Date().toISOString(),
              displayTime: formatRelativeTime(doc.createdAt || new Date().toISOString()),
              unread: !doc.isRead,
              screen: doc.data?.screen,
              data: doc.data,
            };
          });

          // Deduplicate by ID + Signature to prevent identical duplicates
          const seen = new Set<string>();
          const deduped: NotificationItem[] = [];

          [...mappedList, ...INITIAL_NOTIFICATIONS].forEach((item) => {
            const key = `${item.id}_${item.title}`;
            if (!seen.has(key)) {
              seen.add(key);
              deduped.push(item);
            }
          });

          setNotifications(deduped);
        }
      } catch (_) {
        // Retain initial curated medical notifications on network/offline fallback
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [api]
  );

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // ── 2. Live Updates via WebSocket ──────────────────────────────────────────
  useEffect(() => {
    let socket: any;
    (async () => {
      try {
        const token = await getAuthToken();
        socket = io(SOCKET_URL, {
          auth: { token },
          transports: ['websocket'],
          reconnection: true,
        });

        socket.on('notification:new', (doc: any) => {
          if (!doc) return;
          const rawType = String(doc.type || '').toLowerCase();
          let cat: NotificationItem['category'] = 'Emergency';
          if (rawType.includes('appointment')) cat = 'Appointment';
          else if (rawType.includes('report')) cat = 'Report';
          else if (rawType.includes('payment')) cat = 'Payment';

          const newNotif: NotificationItem = {
            id: String(doc._id || Date.now()),
            category: cat,
            categoryLabel: CATEGORY_CONFIG[cat].label,
            title: doc.title || 'Emergency Update',
            body: doc.body || '',
            createdAt: doc.createdAt || new Date().toISOString(),
            displayTime: 'Just now',
            unread: true,
            screen: doc.data?.screen,
            data: doc.data,
          };

          setNotifications((prev) => {
            const exists = prev.some((x) => x.id === newNotif.id || x.title === newNotif.title);
            return exists ? prev : [newNotif, ...prev];
          });
        });
      } catch (_) {}
    })();

    return () => {
      if (socket) {
        socket.removeAllListeners();
        socket.disconnect();
      }
    };
  }, [getAuthToken]);

  // ── 3. Actions: Mark As Read / Unread / Mark All Read ──────────────────────
  const handleItemPress = useCallback(
    async (item: NotificationItem) => {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (_) {}

      // Optimistic mark read
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
      );
      try {
        await api.patch(`/notifications/${item.id}/read`);
      } catch (_) {}

      if (item.screen) {
        navigation?.navigate?.(item.screen, item.data);
      }
    },
    [api, navigation]
  );

  const handleToggleRead = useCallback(
    async (item: NotificationItem) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, unread: !n.unread } : n))
      );
      try {
        if (item.unread) {
          await api.patch(`/notifications/${item.id}/read`);
        }
      } catch (_) {}
    },
    [api]
  );

  const handleMarkAllRead = useCallback(async () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (_) {}
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    try {
      await api.patch('/notifications/read-all');
    } catch (_) {}
  }, [api]);

  // ── 4. Unread Counts Per Filter Pill ───────────────────────────────────────
  const unreadCounts = useMemo(() => {
    const counts: Record<FilterType, number> = {
      All: 0,
      Appointments: 0,
      Reports: 0,
      Emergency: 0,
      Payments: 0,
    };
    notifications.forEach((n) => {
      if (n.unread) {
        counts.All += 1;
        if (n.category === 'Appointment') counts.Appointments += 1;
        if (n.category === 'Report') counts.Reports += 1;
        if (n.category === 'Emergency') counts.Emergency += 1;
        if (n.category === 'Payment') counts.Payments += 1;
      }
    });
    return counts;
  }, [notifications]);

  const totalUnread = unreadCounts.All;

  // ── 5. Filter & Group into SectionList (Today, Yesterday, This Week, Earlier)
  const filteredNotifications = useMemo(() => {
    if (activeFilter === 'All') return notifications;
    if (activeFilter === 'Appointments') return notifications.filter((n) => n.category === 'Appointment');
    if (activeFilter === 'Reports') return notifications.filter((n) => n.category === 'Report');
    if (activeFilter === 'Emergency') return notifications.filter((n) => n.category === 'Emergency');
    if (activeFilter === 'Payments') return notifications.filter((n) => n.category === 'Payment');
    return notifications;
  }, [notifications, activeFilter]);

  const groupedSections = useMemo(() => {
    const groups: { [key: string]: NotificationItem[] } = {
      Today: [],
      Yesterday: [],
      'This Week': [],
      Earlier: [],
    };

    filteredNotifications.forEach((item) => {
      const key = getDateGroupKey(item.createdAt);
      if (groups[key]) {
        groups[key].push(item);
      } else {
        groups.Earlier.push(item);
      }
    });

    return Object.entries(groups)
      .filter(([_, items]) => items.length > 0)
      .map(([title, data]) => ({ title, data }));
  }, [filteredNotifications]);

  const FILTERS: FilterType[] = ['All', 'Appointments', 'Reports', 'Emergency', 'Payments'];

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-[#F4F7FE]" style={styles.screenContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* ── 1. HEADER (Strict Safe-Area Clearing, Never Overlaps Status Bar) ── */}
      <View style={styles.headerContainer}>
        <View style={styles.headerRow}>
          {/* Back Button (Min 44x44 Touch Target) */}
          <TouchableOpacity
            onPress={() => navigation?.goBack?.()}
            style={styles.backButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <ChevronLeft size={22} color="#0A1B3D" strokeWidth={2.4} />
          </TouchableOpacity>

          {/* Title & Subtitle */}
          <View style={styles.titleColumn}>
            <View style={styles.titleWithBadgeRow}>
              <Text style={styles.screenTitleText}>Notifications</Text>
              {totalUnread > 0 && (
                <View style={styles.unreadCountBadge}>
                  <Text style={styles.unreadCountBadgeText}>{totalUnread}</Text>
                </View>
              )}
            </View>
            <Text style={styles.subtitleText}>
              {totalUnread > 0 ? `${totalUnread} unread alerts` : 'All caught up'}
            </Text>
          </View>

          {/* "Mark all read" Text Button */}
          {totalUnread > 0 && (
            <TouchableOpacity
              onPress={handleMarkAllRead}
              style={styles.markAllReadTextBtn}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              accessibilityRole="button"
              accessibilityLabel="Mark all notifications as read"
            >
              <Text style={styles.markAllReadText}>Mark all read</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ── 2. FILTER PILLS ROW (With Live Badges & Fade Gradient Edge) ── */}
        <View style={styles.filtersWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersScrollContent}
          >
            {FILTERS.map((f) => {
              const active = activeFilter === f;
              const unreadNum = unreadCounts[f];

              return (
                <TouchableOpacity
                  key={f}
                  onPress={() => {
                    try {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    } catch (_) {}
                    setActiveFilter(f);
                  }}
                  activeOpacity={0.8}
                  style={[
                    styles.filterPillSurface,
                    active ? styles.filterPillActive : styles.filterPillInactive,
                  ]}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      active ? styles.filterPillTextActive : styles.filterPillTextInactive,
                    ]}
                  >
                    {f}
                  </Text>
                  {unreadNum > 0 && (
                    <View
                      style={[
                        styles.filterUnreadDotBadge,
                        active ? styles.filterDotActive : styles.filterDotInactive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterDotText,
                          active ? styles.filterDotTextActive : styles.filterDotTextInactive,
                        ]}
                      >
                        ● {unreadNum}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Fade edge gradient hint on right */}
          <LinearGradient
            colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.92)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            pointerEvents="none"
            style={styles.fadeEdgeRight}
          />
        </View>
      </View>

      {/* ── 3. GROUPED NOTIFICATION LIST (SectionList with Pull-To-Refresh) ── */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0B5FE0" />
          <Text style={styles.loadingText}>Loading notifications…</Text>
        </View>
      ) : groupedSections.length === 0 ? (
        // ── 6. EMPTY STATE ──
        <View style={styles.emptyStateContainer}>
          <View style={styles.emptyIconCircle}>
            <BellOff size={44} color="#94A3B8" strokeWidth={1.8} />
          </View>
          <Text style={styles.emptyTitleText}>No notifications here</Text>
          <Text style={styles.emptySubtext}>
            {activeFilter === 'All'
              ? 'You have no alerts at the moment. All updates will appear here.'
              : `No ${activeFilter.toLowerCase()} notifications found.`}
          </Text>
        </View>
      ) : (
        <SectionList
          sections={groupedSections}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <NotificationCard
              item={item}
              onPress={handleItemPress}
              onToggleRead={handleToggleRead}
            />
          )}
          renderSectionHeader={({ section: { title } }) => (
            <View style={styles.sectionHeaderWrap}>
              <Text style={styles.sectionHeaderText}>{title}</Text>
            </View>
          )}
          contentContainerStyle={[
            styles.listContentContainer,
            { paddingBottom: insets.bottom + 24 },
          ]}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadNotifications(true)}
              tintColor="#0B5FE0"
              colors={['#0B5FE0']}
            />
          }
        />
      )}
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

// ─── MEDICAL-GRADE STYLESHEET ─────────────────────────────────────────────────
const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: '#F4F7FE',
  },

  // 1. Header
  headerContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E6ECF8',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 3,
    zIndex: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
  },
  backButton: {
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
  titleColumn: {
    flex: 1,
    marginLeft: 12,
  },
  titleWithBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  screenTitleText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0A1B3D',
    letterSpacing: -0.3,
  },
  unreadCountBadge: {
    backgroundColor: '#0B5FE0',
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadCountBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  subtitleText: {
    fontSize: 12.5,
    color: '#56678C',
    fontWeight: '500',
    marginTop: 2,
  },
  markAllReadTextBtn: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  markAllReadText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B5FE0',
  },

  // 2. Filter Pills Row
  filtersWrapper: {
    position: 'relative',
    paddingBottom: 12,
  },
  filtersScrollContent: {
    paddingHorizontal: 16,
    paddingRight: 36, // Ensure last pill never clips
    gap: 8,
    flexDirection: 'row',
  },
  filterPillSurface: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  filterPillActive: {
    backgroundColor: '#0B5FE0',
    shadowColor: '#0B5FE0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  filterPillInactive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterPillText: {
    fontSize: 13,
  },
  filterPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  filterPillTextInactive: {
    color: '#334155',
    fontWeight: '600',
  },
  filterUnreadDotBadge: {
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 8,
  },
  filterDotActive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  filterDotInactive: {
    backgroundColor: '#EFF4FF',
  },
  filterDotText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  filterDotTextActive: {
    color: '#FFFFFF',
  },
  filterDotTextInactive: {
    color: '#0B5FE0',
  },
  fadeEdgeRight: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 12,
    width: 28,
  },

  // 3. List & Section Header
  listContentContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  sectionHeaderWrap: {
    paddingTop: 18,
    paddingBottom: 8,
    paddingHorizontal: 4,
  },
  sectionHeaderText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },

  // 4. Notification Card
  swipeableContainer: {
    marginBottom: 12,
  },
  cardShadowWrap: {
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardSurface: {
    flexDirection: 'row',
    borderRadius: 18,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E6ECF8',
  },
  cardSurfaceUnread: {
    backgroundColor: '#F0F5FF',
    borderLeftWidth: 3.5,
    borderLeftColor: '#0B5FE0',
  },
  cardSurfaceRead: {
    backgroundColor: '#FFFFFF',
    borderLeftWidth: 1,
    borderLeftColor: '#E6ECF8',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContentCol: {
    flex: 1,
  },
  cardTopMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  categoryPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryPillText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  timeAndDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timestampText: {
    fontSize: 11.5,
    color: '#94A3B8',
    fontWeight: '500',
  },
  unreadBlueDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0B5FE0',
  },
  cardTitleText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: -0.2,
    marginBottom: 3,
  },
  cardBodyText: {
    fontSize: 12.5,
    color: '#475569',
    lineHeight: 18,
    fontWeight: '400',
  },
  viewLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: 2,
    marginTop: 6,
  },
  viewLinkText: {
    fontSize: 11.5,
    fontWeight: '700',
  },

  // 5. Swipe Actions
  swipeActionBox: {
    backgroundColor: '#0B5FE0',
    justifyContent: 'center',
    alignItems: 'center',
    width: 88,
    borderRadius: 18,
    marginBottom: 12,
    marginLeft: 8,
    gap: 4,
  },
  swipeActionText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },

  // 6. Loading & Empty State
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  loadingText: {
    fontSize: 13,
    color: '#56678C',
    marginTop: 10,
  },
  emptyStateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingTop: 80,
  },
  emptyIconCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitleText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0A1B3D',
    letterSpacing: -0.2,
  },
  emptySubtext: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
});
