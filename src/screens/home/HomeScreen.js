import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image, Animated,
  StatusBar, RefreshControl, ActivityIndicator, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons, MaterialCommunityIcons, Fontisto } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import BottomNav from '../../components/BottomNav';
import { LogoWordmark } from '../../components/Logo';
import MedicalPackagesBanner from '../../components/MedicalPackagesBanner';
import DailyWellnessSection from '../../components/wellness/DailyWellnessSection';
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://10.0.2.2:5000';
const ACTIVE_AMB = ['searching', 'assigned', 'en-route'];
const fmtEtaShort = (s) => {
  if (s == null || s <= 0) return null;
  const m = Math.floor(s / 60), sec = Math.round(s % 60);
  return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
};
const AMB_STATUS_LABEL = {
  searching: 'Finding ambulance',
  assigned: 'Dispatched',
  'en-route': 'On the way',
};

import { C } from '../../theme';

// ─── Design tokens ────────────────────────────────────────────────────────
const GUTTER = 20;
const CONTENT_MAX = 520;
const RADIUS = { sm: 12, md: 16, lg: 20, xl: 26 };

const SHADOW = {
  card: {
    shadowColor: '#0B1B3D',
    shadowOpacity: 0.05,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  lift: {
    shadowColor: '#0B5FE0',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
};

const CARD = {
  backgroundColor: C.surface,
  borderRadius: RADIUS.lg,
  borderWidth: 1,
  borderColor: C.border,
  ...SHADOW.card,
};

// ─── Helpers ──────────────────────────────────────────────────────────────
const initials = (n = '') =>
  n.replace(/^Dr\.?\s*/i, '').split(/\s+/).filter(Boolean).slice(0, 2)
    .map((w) => w[0]?.toUpperCase()).join('') || 'U';

const avatarUri = (a, name) =>
  a || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=0B5FE0&color=fff&size=128`;

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

const to12h = (hhmm = '') => {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h)) return hhmm;
  const ap = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ap}`;
};

const fmtDay = (key = '') => {
  const d = new Date(`${key}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) return key;
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[d.getUTCDay()]}, ${d.getUTCDate()} ${mon[d.getUTCMonth()]}`;
};

// ─── Animated SVG vitals ring ─────────────────────────────────────────────
const Ring = ({ size = 60, stroke = 5, progress = 0.7, color, icon, value, label }) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const anim = useRef(new Animated.Value(0)).current;
  const [offset, setOffset] = useState(circ);
  useEffect(() => {
    const id = anim.addListener(({ value: v }) => setOffset(circ * (1 - v)));
    Animated.timing(anim, { toValue: progress, duration: 1200, useNativeDriver: false }).start();
    return () => anim.removeListener(id);
  }, [progress]);

  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={{ position: 'absolute' }}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={color + '18'} strokeWidth={stroke} fill="none" />
          <Circle
            cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        <MaterialCommunityIcons name={icon} size={18} color={color} />
      </View>
      <Text style={{ color: C.ink, fontSize: 14, fontWeight: '800', marginTop: 8 }}>{value}</Text>
      <Text style={{ color: C.muted, fontSize: 9.5, fontWeight: '700', letterSpacing: 0.6, marginTop: 2, textTransform: 'uppercase' }}>{label}</Text>
    </View>
  );
};

// ─── Static data ──────────────────────────────────────────────────────────
const VITALS = [
  { icon: 'heart-pulse', value: '72', label: 'BPM', progress: 0.7, color: C.red },
  { icon: 'shoe-print', value: '8.2k', label: 'Steps', progress: 0.82, color: C.teal },
  { icon: 'sleep', value: '7h', label: 'Sleep', progress: 0.88, color: C.indigo },
  { icon: 'cup-water', value: '1.8L', label: 'Water', progress: 0.6, color: C.sky },
];

const QUICK_ACTIONS = [
  { icon: 'stethoscope', label: 'Doctors', desc: 'Book a visit', screen: 'DoctorsScreen', tint: '#E8F0FF', color: C.primary },
  { icon: 'test-tube', label: 'Lab Tests', desc: 'Home samples', screen: 'LabTestScreen', tint: '#EFEAFF', color: C.indigo },
  { icon: 'hospital-building', label: 'Hospitals', desc: 'Find nearby', screen: 'NearbyHospitals', tint: '#E6F6FF', color: C.sky },
  { icon: 'pill', label: 'Prescription', desc: 'Your Rx', screen: 'PrescriptionScreen', tint: '#FFF3E0', color: C.amber },
  { icon: 'calendar-month-outline', label: 'Appointments', desc: 'Manage slots', screen: 'AppointmentScreen', tint: '#E4FBF7', color: C.teal },
  { icon: 'ambulance', label: 'Ambulance', desc: '24×7 SOS', screen: 'AmbulanceScreen', tint: '#FFE9ED', color: C.red },
];

const AI_TOOLS = [
  { icon: 'heart-pulse', label: 'Health Score', desc: 'Wellness index', screen: 'HealthScore', tint: '#E4FBF7', color: C.teal },
  { icon: 'account-search-outline', label: 'Smart Match', desc: 'Best-fit doctors', screen: 'SmartMatch', tint: '#EFEAFF', color: C.indigo },
  { icon: 'pill', label: 'Drug Safety', desc: 'Interaction check', screen: 'DrugCheck', tint: '#FFF3E0', color: C.amber },
];

const WELLNESS = [
  { icon: 'cup-water', text: 'Stay hydrated — aim for 8 glasses of water today.', color: C.sky },
  { icon: 'shoe-print', text: '10,000 steps a day keeps your heart strong.', color: C.teal },
  { icon: 'meditation', text: '5 minutes of mindful breathing reduces stress.', color: C.indigo },
];

const TRUST = [
  { icon: 'shield-check', label: 'NABL Certified' },
  { icon: 'lock', label: 'Data Encrypted' },
  { icon: 'star', label: '4.9 Rated' },
  { icon: 'headset', label: '24×7 Support' },
];

// ─── Sub-components ───────────────────────────────────────────────────────
const SectionHeader = ({ title, subtitle, onSeeAll, accentColor = C.primary }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 14 }}>
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ width: 3.5, height: 18, borderRadius: 2, backgroundColor: accentColor }} />
        <Text style={{ color: C.ink, fontSize: 20, fontWeight: '800', letterSpacing: -0.4 }}>{title}</Text>
      </View>
      {subtitle ? (
        <Text style={{ color: C.sub, fontSize: 12.5, marginTop: 4, marginLeft: 11.5, lineHeight: 17, fontWeight: '500' }}>
          {subtitle}
        </Text>
      ) : null}
    </View>
    {onSeeAll ? (
      <TouchableOpacity
        onPress={onSeeAll}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 3, paddingVertical: 4, paddingHorizontal: 6 }}
      >
        <Text style={{ color: C.primary, fontSize: 12.5, fontWeight: '700' }}>See all</Text>
        <Ionicons name="chevron-forward" size={13} color={C.primary} />
      </TouchableOpacity>
    ) : null}
  </View>
);

const QuickAction = ({ item, navigation }) => {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ width: '33.333%', padding: 5, transform: [{ scale }] }}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={() => Animated.spring(scale, { toValue: 0.94, useNativeDriver: true, speed: 50 }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20 }).start()}
        onPress={() => navigation?.navigate?.(item.screen)}
        style={{
          alignItems: 'center', paddingVertical: 16, paddingHorizontal: 8,
          backgroundColor: C.surface, borderRadius: RADIUS.lg,
          borderWidth: 1, borderColor: item.color + '1F',
          ...SHADOW.card,
        }}
      >
        <View style={{
          width: 52, height: 52, borderRadius: 15,
          backgroundColor: item.tint,
          alignItems: 'center', justifyContent: 'center',
          borderWidth: 1, borderColor: item.color + '24',
        }}>
          <MaterialCommunityIcons name={item.icon} size={25} color={item.color} />
        </View>
        <Text style={{ color: C.ink, fontSize: 12, fontWeight: '800', marginTop: 10, textAlign: 'center', letterSpacing: -0.2 }} numberOfLines={1}>
          {item.label}
        </Text>
        <Text style={{ color: C.muted, fontSize: 9.5, fontWeight: '600', marginTop: 2, textAlign: 'center' }} numberOfLines={1}>
          {item.desc}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const DoctorCard = ({ doc, navigation }) => {
  const rating = typeof doc.averageRating === 'number' && doc.averageRating > 0 ? doc.averageRating.toFixed(1) : 'New';
  const fee = doc.fees?.video ?? doc.fees?.clinic ?? 0;
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={() => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 40 }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20 }).start()}
      onPress={() => navigation?.navigate?.('DoctorProfile', { doctorId: doc._id, doctor: doc })}
      style={{ marginRight: 14 }}
    >
      <Animated.View style={{
        width: 180,
        backgroundColor: C.surface,
        borderRadius: RADIUS.lg,
        padding: 16,
        borderWidth: 1,
        borderColor: C.border,
        ...SHADOW.lift,
        transform: [{ scale }],
      }}>
        <View style={{ alignItems: 'center' }}>
          <View style={{ position: 'relative' }}>
            <Image
              source={{ uri: avatarUri(doc.profilePhoto, doc.name) }}
              style={{ width: 72, height: 72, borderRadius: 22, backgroundColor: C.surfaceAlt }}
            />
            <View style={{
              position: 'absolute', bottom: -2, right: -2, width: 18, height: 18,
              borderRadius: 9, backgroundColor: C.green, borderWidth: 2.5, borderColor: '#fff',
            }} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 12 }}>
            <Text style={{ color: C.ink, fontSize: 14.5, fontWeight: '800' }} numberOfLines={1}>{doc.name}</Text>
            {doc.isVerified ? <MaterialCommunityIcons name="check-decagram" size={13} color={C.primary} /> : null}
          </View>
          <Text style={{ color: C.muted, fontSize: 11.5, marginTop: 3, fontWeight: '500' }} numberOfLines={1}>
            {doc.specialization}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 12 }}>
          <View style={{
            flexDirection: 'row', alignItems: 'center', gap: 3,
            backgroundColor: '#FFF7ED', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10,
          }}>
            <Ionicons name="star" size={11} color={C.amber} />
            <Text style={{ color: '#92400E', fontSize: 11, fontWeight: '800' }}>{rating}</Text>
          </View>
          <View style={{ backgroundColor: C.surfaceAlt, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 }}>
            <Text style={{ color: C.primary, fontSize: 11, fontWeight: '800' }}>₹{fee}</Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation?.navigate?.('DoctorProfile', { doctorId: doc._id, doctor: doc })}
          style={{
            marginTop: 14,
            backgroundColor: C.primary,
            borderRadius: RADIUS.sm,
            paddingVertical: 11,
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'center',
            gap: 6,
            shadowColor: C.primary, shadowOpacity: 0.22, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 3,
          }}
        >
          <MaterialCommunityIcons name="calendar-plus" size={13} color="#fff" />
          <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800', letterSpacing: 0.3 }}>Book Consult</Text>
        </TouchableOpacity>
      </Animated.View>
    </TouchableOpacity>
  );
};

const SkeletonDoctor = () => (
  <View style={{
    width: 180, height: 270, backgroundColor: C.surface, borderRadius: RADIUS.lg, marginRight: 14,
    borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center',
  }}>
    <ActivityIndicator color={C.primary} />
  </View>
);

const LivePill = ({ color, text }) => (
  <View style={{
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: color + '18', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start',
  }}>
    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color }} />
    <Text style={{ color, fontSize: 10, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' }}>{text}</Text>
  </View>
);

// ─── Main ─────────────────────────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
  console.log('🏠 HomeScreen rendering at', Date.now());
  const insets = useSafeAreaInsets();
  const { api, dbUser, getAuthToken } = useAuth();
  const [activeTab, setActiveTab] = useState('home');
  const [doctors, setDoctors] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [unread, setUnread] = useState(0);
  const [nextAppt, setNextAppt] = useState(null);
  const [healthScore, setHealthScore] = useState(null);
  const [activeAmb, setActiveAmb] = useState(null);
  const [ambEta, setAmbEta] = useState(null);
  const [ambStatus, setAmbStatus] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const ambSocketRef = useRef(null);

  const load = useCallback(async (mode) => {
    if (mode === 'refresh') setRefreshing(true);
    try {
      const [docRes, nRes, apptRes, hsRes, ambRes] = await Promise.allSettled([
        api.get('/doctors', { params: { limit: 8, sort: 'rating' } }),
        api.get('/notifications/unread-count'),
        api.get('/appointments/upcoming'),
        api.get('/health-score'),
        api.get('/ambulance/requests', { params: { limit: 5 } }),
      ]);
      if (docRes.status === 'fulfilled') setDoctors(docRes.value.data?.data?.doctors ?? []);
      if (nRes.status === 'fulfilled') setUnread(nRes.value.data?.data?.unreadCount ?? 0);
      if (apptRes.status === 'fulfilled') setNextAppt((apptRes.value.data?.data?.appointments ?? [])[0] ?? null);
      if (hsRes.status === 'fulfilled') setHealthScore(hsRes.value.data?.data?.score ?? null);
      if (ambRes.status === 'fulfilled') {
        const active = (ambRes.value.data?.data?.requests ?? []).find((r) => ACTIVE_AMB.includes(r.status));
        setActiveAmb(active ?? null);
        if (active) { setAmbStatus(active.status); setAmbEta(active.estimatedArrivalSeconds ?? null); }
        else { setAmbStatus(null); setAmbEta(null); }
      }
    } catch (_) {} finally {
      setLoadingDocs(false);
      setRefreshing(false);
    }
  }, [api]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const id = activeAmb?._id;
    if (!id) return;
    let socket;
    (async () => {
      const token = await getAuthToken();
      socket = io(SOCKET_URL, { auth: { token }, transports: ['websocket'], reconnection: true });
      ambSocketRef.current = socket;
      socket.on('connect', () => socket.emit('ambulance:track', { requestId: id }));
      socket.on('ambulance:location', ({ etaSeconds, status: st }) => {
        if (etaSeconds != null) setAmbEta(etaSeconds);
        if (st) setAmbStatus(st);
      });
      socket.on('ambulance:arrived', () => {
        setAmbStatus('arrived'); setAmbEta(0);
        setTimeout(() => setActiveAmb(null), 4000);
      });
    })();
    return () => {
      if (socket) {
        socket.emit('ambulance:untrack', { requestId: id });
        socket.removeAllListeners();
        socket.disconnect();
      }
    };
  }, [activeAmb?._id, getAuthToken]);

  const name = dbUser?.name && dbUser.name !== 'KnockMedic User' ? dbUser.name.split(' ')[0] : 'there';

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFBFD' }}>
      <StatusBar barStyle="dark-content" backgroundColor="#EEF4FD" translucent={false} />

      {/* ── Premium Header ── */}
      <LinearGradient
        colors={[C.headerBgStart, C.headerBgEnd, '#FAFBFD']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{
          paddingTop: insets.top + 10,
          paddingHorizontal: GUTTER,
          paddingBottom: 22,
          borderBottomLeftRadius: 28,
          borderBottomRightRadius: 28,
          borderBottomWidth: 1,
          borderBottomColor: C.headerBorder,
          shadowColor: '#0A1B3D',
          shadowOpacity: 0.05,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 6 },
          elevation: 4,
        }}
      >
        <View style={{ width: '100%', maxWidth: CONTENT_MAX, alignSelf: 'center' }}>
          {/* Subtle ambient brand orbs behind content */}
          <View pointerEvents="none" style={{
            position: 'absolute', top: -50, right: -40, width: 200, height: 200,
            borderRadius: 100, backgroundColor: 'rgba(11,95,224,0.045)',
          }} />
          <View pointerEvents="none" style={{
            position: 'absolute', bottom: -20, left: -40, width: 150, height: 150,
            borderRadius: 75, backgroundColor: 'rgba(15,163,127,0.035)',
          }} />

          {/* Brand row */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <LogoWordmark markSize={32} fontSize={20} />
            <View style={{
              flexDirection: 'row', alignItems: 'center', gap: 5,
              backgroundColor: C.greenBg, paddingHorizontal: 11, paddingVertical: 5.5,
              borderRadius: 20, borderWidth: 1, borderColor: 'rgba(15,163,127,0.22)',
              shadowColor: C.green, shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1,
            }}>
              <MaterialCommunityIcons name="shield-check" size={13} color={C.green} />
              <Text style={{ color: C.greenDark, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.5 }}>SECURE</Text>
            </View>
          </View>

          {/* User row */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => navigation?.navigate?.('ProfileScreen')}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1, marginRight: 12 }}
            >
              {/* Elevated dual-ring avatar */}
              <View style={{
                padding: 2.5,
                borderRadius: 28,
                backgroundColor: C.surface,
                borderWidth: 1.5,
                borderColor: 'rgba(11,95,224,0.12)',
                shadowColor: '#0B1B3D',
                shadowOpacity: 0.08,
                shadowRadius: 8,
                shadowOffset: { width: 0, height: 3 },
                elevation: 3,
              }}>
                <Image
                  source={{ uri: avatarUri(dbUser?.avatar, dbUser?.name) }}
                  style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.surfaceAlt }}
                />
                <View style={{
                  position: 'absolute', bottom: 1, right: 1, width: 12, height: 12,
                  borderRadius: 6, backgroundColor: C.green, borderWidth: 2, borderColor: '#FFFFFF',
                }} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={{ color: C.sub, fontSize: 11.5, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase' }}>
                  {greeting()}
                </Text>
                <Text style={{ color: C.ink, fontSize: 22, fontWeight: '900', letterSpacing: -0.5, marginTop: 1 }} numberOfLines={1}>
                  {name}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Notification button with native badge */}
            <TouchableOpacity
              onPress={() => navigation?.navigate?.('NotificationScreen')}
              activeOpacity={0.8}
              style={{
                width: 46, height: 46, borderRadius: RADIUS.md, backgroundColor: C.surface,
                alignItems: 'center', justifyContent: 'center', borderWidth: 1.2, borderColor: '#E4EAF4',
                shadowColor: '#0B1B3D', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3,
              }}
            >
              <Ionicons name="notifications-outline" size={20} color={C.ink} />
              {unread > 0 && (
                <View style={{
                  position: 'absolute', top: -3, right: -3, minWidth: 18, height: 18,
                  borderRadius: 9, backgroundColor: C.red, alignItems: 'center', justifyContent: 'center',
                  paddingHorizontal: 4, borderWidth: 2, borderColor: '#FFFFFF',
                  shadowColor: C.red, shadowOpacity: 0.35, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 2,
                }}>
                  <Text style={{ color: '#fff', fontSize: 9.5, fontWeight: '900' }}>{unread > 9 ? '9+' : unread}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Elevated Search Bar with Gradient Action Button */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => navigation?.navigate?.('SearchScreen')}
            style={{
              flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface,
              borderRadius: RADIUS.md, paddingLeft: 16, paddingRight: 7, height: 54, marginTop: 18,
              borderWidth: 1.5, borderColor: 'rgba(11,95,224,0.12)',
              shadowColor: '#0B1B3D', shadowOpacity: 0.07, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 4,
            }}
          >
            <Ionicons name="search-outline" size={19} color={C.primary} style={{ marginRight: 12 }} />
            <Text style={{ color: C.muted, fontSize: 14, flex: 1, fontWeight: '500' }}>
              Search doctors, labs, hospitals…
            </Text>
            <LinearGradient
              colors={[C.primary, C.primaryDeep]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                borderRadius: 11, paddingHorizontal: 14, paddingVertical: 8,
                flexDirection: 'row', alignItems: 'center', gap: 5,
                shadowColor: C.primary, shadowOpacity: 0.28, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 2,
              }}
            >
              <Ionicons name="search" size={11} color="#fff" />
              <Text style={{ color: '#fff', fontSize: 11.5, fontWeight: '800', letterSpacing: 0.3 }}>Search</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingTop: 26, paddingBottom: 130, gap: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load('refresh')} tintColor={C.primary} />}
      >
        {/* ── Live Status Hub ── */}
        {(activeAmb || nextAppt) ? (
          <View style={{ gap: 14 }}>
            {activeAmb ? (
              <TouchableOpacity
                activeOpacity={0.92}
                onPress={() => navigation?.navigate?.('AmbulanceTracking', { requestId: activeAmb._id })}
              >
                <View style={{ ...CARD, borderLeftWidth: 5, borderLeftColor: C.red, padding: 18, backgroundColor: '#FFF8F8' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <LivePill color={C.red} text="LIVE AMBULANCE" />
                    <View style={{ backgroundColor: C.red + '12', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }}>
                      <Text style={{ color: C.red, fontSize: 11, fontWeight: '800' }}>
                        {AMB_STATUS_LABEL[ambStatus] || ambStatus || 'En route'}
                      </Text>
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={{
                      width: 54, height: 54, borderRadius: RADIUS.md,
                      backgroundColor: C.red + '12', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <MaterialCommunityIcons name="ambulance" size={26} color={C.red} />
                    </View>
                    <View style={{ flex: 1, marginLeft: 14 }}>
                      <Text style={{ color: C.ink, fontSize: 16, fontWeight: '800' }} numberOfLines={1}>
                        {activeAmb.driverName || 'Ambulance dispatched'}
                      </Text>
                      <Text style={{ color: C.sub, fontSize: 12.5, marginTop: 3, fontWeight: '500' }}>
                        {ambStatus === 'arrived'
                          ? 'Arrived at your location'
                          : fmtEtaShort(ambEta)
                            ? `Arriving in ${fmtEtaShort(ambEta)}`
                            : activeAmb.vehicleNumber || 'En route to you'}
                      </Text>
                    </View>
                    <View style={{ backgroundColor: C.red, borderRadius: 13, paddingHorizontal: 16, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                      <MaterialCommunityIcons name="map-marker-radius" size={13} color="#fff" />
                      <Text style={{ color: '#fff', fontWeight: '800', fontSize: 12.5 }}>Track</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ) : null}

            {nextAppt && !activeAmb ? (
              <TouchableOpacity activeOpacity={0.92} onPress={() => navigation?.navigate?.('AppointmentScreen')}>
                <View style={{ ...CARD, borderLeftWidth: 5, borderLeftColor: C.primary, padding: 18, backgroundColor: '#F5F9FF' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <LivePill color={C.primary} text="UPCOMING" />
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.primary + '10', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 }}>
                      <MaterialCommunityIcons name={nextAppt.consultationMode === 'video' ? 'video-outline' : 'hospital-box-outline'} size={11} color={C.primary} />
                      <Text style={{ color: C.primary, fontSize: 11, fontWeight: '800' }}>
                        {nextAppt.consultationMode === 'video' ? 'Video Call' : 'In-Clinic'}
                      </Text>
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Image
                      source={{ uri: avatarUri(nextAppt.doctorPhoto, nextAppt.doctorName) }}
                      style={{ width: 54, height: 54, borderRadius: RADIUS.md, borderWidth: 2, borderColor: C.primary + '20' }}
                    />
                    <View style={{ flex: 1, marginLeft: 14 }}>
                      <Text style={{ color: C.ink, fontSize: 16, fontWeight: '800' }} numberOfLines={1}>
                        {nextAppt.doctorName || 'Doctor'}
                      </Text>
                      <Text style={{ color: C.sub, fontSize: 12.5, marginTop: 3, fontWeight: '500' }}>
                        {fmtDay(nextAppt.dateKey)} · {to12h(nextAppt.startTime)}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => nextAppt.consultationMode === 'video'
                        ? navigation?.navigate?.('VideoCall', { appointmentId: nextAppt._id, doctorName: nextAppt.doctorName })
                        : navigation?.navigate?.('AppointmentScreen')}
                      style={{ backgroundColor: C.primary, borderRadius: 13, paddingHorizontal: 16, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 5 }}
                    >
                      <MaterialCommunityIcons name={nextAppt.consultationMode === 'video' ? 'video' : 'eye-outline'} size={13} color="#fff" />
                      <Text style={{ color: '#fff', fontWeight: '800', fontSize: 12.5 }}>
                        {nextAppt.consultationMode === 'video' ? 'Join' : 'View'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        {/* ── Quick Actions ── */}
        <View>
          <SectionHeader title="Services" subtitle="Your care, one tap away" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5 }}>
            {QUICK_ACTIONS.map((a) => <QuickAction key={a.label} item={a} navigation={navigation} />)}
          </View>
        </View>

        {/* ── Emergency (only when no active ambulance) ── */}
        {!activeAmb ? (
          <TouchableOpacity
            activeOpacity={0.92}
            onPress={() => navigation?.navigate?.('AmbulanceScreen')}
          >
            <LinearGradient
              colors={['#FF4D5E', '#E11D2A']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                borderRadius: RADIUS.lg,
                padding: 18,
                flexDirection: 'row',
                alignItems: 'center',
                overflow: 'hidden',
                shadowColor: C.red, shadowOpacity: 0.3, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 6,
              }}
            >
              <View style={{ position: 'absolute', top: -20, right: -10, width: 90, height: 90, borderRadius: 45, backgroundColor: 'rgba(255,255,255,0.12)' }} />
              <View style={{ position: 'absolute', bottom: -30, right: 80, width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.08)' }} />

              <View style={{
                width: 52, height: 52, borderRadius: RADIUS.md,
                backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center',
              }}>
                <MaterialCommunityIcons name="ambulance" size={26} color="#fff" />
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={{ color: '#fff', fontSize: 16.5, fontWeight: '900', letterSpacing: -0.2 }}>Emergency Ambulance</Text>
                <Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 12.5, marginTop: 3, fontWeight: '500' }}>
                  Tap to book — help arrives in minutes
                </Text>
              </View>
              <View style={{
                backgroundColor: '#fff', borderRadius: 13, paddingHorizontal: 16, paddingVertical: 9,
                flexDirection: 'row', alignItems: 'center', gap: 5,
              }}>
                <MaterialCommunityIcons name="phone-in-talk" size={13} color={C.red} />
                <Text style={{ color: C.red, fontWeight: '900', fontSize: 12.5, letterSpacing: 0.5 }}>SOS</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        ) : null}

        {/* ── AI Health Assistant ── */}
        <View>
          <SectionHeader title="AI Health Assistant" subtitle="Intelligent care, personalised" accentColor={C.teal} />

          {/* Symptom Checker Hero */}
          <TouchableOpacity
            activeOpacity={0.92}
            onPress={() => navigation?.navigate?.('Triage')}
            style={{
              borderRadius: RADIUS.lg, overflow: 'hidden',
              shadowColor: C.teal, shadowOpacity: 0.22, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 6,
            }}
          >
            <LinearGradient
              colors={['#0FA37F', '#0B5FE0']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={{ padding: 20, flexDirection: 'row', alignItems: 'center', overflow: 'hidden' }}
            >
              <View style={{ position: 'absolute', top: -24, right: -12, width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.10)' }} />
              <View style={{ position: 'absolute', bottom: -30, right: 70, width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.06)' }} />

              <View style={{
                width: 56, height: 56, borderRadius: RADIUS.md,
                backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center',
              }}>
                <MaterialCommunityIcons name="robot-happy-outline" size={28} color="#fff" />
                <View style={{
                  position: 'absolute', top: -6, right: -6, width: 22, height: 22, borderRadius: 11,
                  backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
                  shadowColor: '#00256B', shadowOpacity: 0.25, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 3,
                }}>
                  <MaterialCommunityIcons name="star-four-points" size={12} color={C.teal} />
                </View>
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={{ color: '#fff', fontSize: 17, fontWeight: '900', letterSpacing: -0.3 }}>Not feeling well?</Text>
                  <MaterialCommunityIcons name="stethoscope" size={15} color="rgba(255,255,255,0.85)" />
                </View>
                <Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 12.5, marginTop: 3, lineHeight: 18, fontWeight: '500' }}>
                  Describe symptoms, get instant AI triage.
                </Text>
              </View>
              <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="arrow-forward" size={18} color={C.primary} />
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* AI Tools Row */}
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
            {AI_TOOLS.map((t) => (
              <TouchableOpacity
                key={t.label}
                activeOpacity={0.88}
                onPress={() => navigation?.navigate?.(t.screen)}
                style={{
                  flex: 1, backgroundColor: C.surface, borderRadius: RADIUS.lg, padding: 14,
                  borderWidth: 1, borderColor: C.border, ...SHADOW.card, overflow: 'hidden',
                }}
              >
                <MaterialCommunityIcons
                  name="arrow-top-right"
                  size={15}
                  color={C.muted}
                  style={{ position: 'absolute', top: 12, right: 12 }}
                />
                <View style={{
                  width: 42, height: 42, borderRadius: RADIUS.sm, backgroundColor: t.tint,
                  alignItems: 'center', justifyContent: 'center', marginBottom: 10,
                  borderWidth: 1, borderColor: t.color + '22',
                }}>
                  <MaterialCommunityIcons name={t.icon} size={21} color={t.color} />
                </View>
                {t.screen === 'HealthScore' && healthScore != null ? (
                  <Text style={{ color: t.color, fontSize: 21, fontWeight: '900' }}>
                    {healthScore}<Text style={{ fontSize: 11, color: C.muted, fontWeight: '700' }}>/100</Text>
                  </Text>
                ) : null}
                <Text style={{ color: C.ink, fontSize: 12.5, fontWeight: '800', marginTop: t.screen === 'HealthScore' && healthScore != null ? 4 : 9 }}>
                  {t.label}
                </Text>
                <Text style={{ color: C.muted, fontSize: 10.5, marginTop: 2, fontWeight: '500' }} numberOfLines={1}>{t.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Top Doctors ── */}
        <View>
          <SectionHeader title="Top Doctors" subtitle="Highly rated, available now" onSeeAll={() => navigation?.navigate?.('DoctorsScreen')} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -GUTTER, paddingLeft: GUTTER }}
            contentContainerStyle={{ paddingRight: GUTTER }}
          >
            {loadingDocs ? (
              <>{[0, 1, 2].map((i) => <SkeletonDoctor key={i} />)}</>
            ) : doctors.length === 0 ? (
              <View style={{ width: 300, height: 90, alignItems: 'center', justifyContent: 'center' }}>
                <MaterialCommunityIcons name="doctor" size={28} color={C.muted} style={{ marginBottom: 6 }} />
                <Text style={{ color: C.muted, fontWeight: '500', fontSize: 13 }}>No doctors yet — seed the database.</Text>
              </View>
            ) : (
              doctors.map((d) => <DoctorCard key={d._id} doc={d} navigation={navigation} />)
            )}
          </ScrollView>
        </View>

        {/* ── Today's Vitals ── */}
        <View>
          <SectionHeader title="Today's Vitals" subtitle="Your health at a glance" accentColor={C.red} />
          <View style={{ ...CARD, padding: 20, flexDirection: 'row', alignItems: 'center' }}>
            {VITALS.map((v) => <Ring key={v.label} {...v} />)}
          </View>
        </View>

        {/* ── Promo ── */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation?.navigate?.('LabTestScreen')}
          style={{ ...CARD, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}
        >
          <View style={{
            width: 56, height: 56, borderRadius: RADIUS.md, backgroundColor: '#E4FBF7',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <MaterialCommunityIcons name="test-tube" size={26} color={C.teal} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Text style={{ color: C.ink, fontSize: 15.5, fontWeight: '800' }}>Lab tests, half price</Text>
              <View style={{ backgroundColor: C.green + '15', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 8 }}>
                <Text style={{ color: C.green, fontSize: 9.5, fontWeight: '800', letterSpacing: 0.4 }}>50% OFF</Text>
              </View>
            </View>
            <Text style={{ color: C.sub, fontSize: 12.5, fontWeight: '500' }}>
              Full-body checkup packages · use code <Text style={{ fontWeight: '800', color: C.teal }}>HEALTH50</Text>
            </Text>
          </View>
          <View style={{
            width: 34, height: 34, borderRadius: 17, backgroundColor: C.surfaceAlt,
            alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.border,
          }}>
            <Ionicons name="chevron-forward" size={16} color={C.muted} />
          </View>
        </TouchableOpacity>

        {/* ── Medical Packages — Coming Soon (premium teaser) ── */}
        <MedicalPackagesBanner />

        {/* ── Dynamic Daily Wellness & Trust Strip ── */}
        <DailyWellnessSection />
      </ScrollView>

      <BottomNav activeTab={activeTab} onTabPress={setActiveTab} navigation={navigation} />
    </View>
  );
}