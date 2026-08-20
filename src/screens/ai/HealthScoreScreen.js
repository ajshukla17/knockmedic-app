import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar,
  ActivityIndicator, RefreshControl, Animated, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

import { C } from '../../theme';
const bandColor = (b) => (b === 'Excellent' ? C.teal : b === 'Good' ? '#22C55E' : b === 'Fair' ? C.amber : C.red);
const statusColor = (s) => (s === 'good' ? C.teal : s === 'high' ? C.red : s === 'medium' ? C.amber : s === 'low' ? '#22C55E' : C.muted);

const ScoreRing = ({ score = 0, color }) => {
  const size = 180, stroke = 14, r = (size - stroke) / 2, circ = 2 * Math.PI * r;
  const anim = useRef(new Animated.Value(0)).current;
  const [off, setOff] = useState(circ);
  useEffect(() => {
    const id = anim.addListener(({ value }) => setOff(circ * (1 - value)));
    Animated.timing(anim, { toValue: score / 100, duration: 1200, useNativeDriver: false }).start();
    return () => anim.removeListener(id);
  }, [score]);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size/2} cy={size/2} r={r} stroke={C.border} strokeWidth={stroke} fill="none" />
        <Circle cx={size/2} cy={size/2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeDasharray={circ} strokeDashoffset={off} strokeLinecap="round" transform={`rotate(-90 ${size/2} ${size/2})`} />
      </Svg>
      <Text style={{ fontSize: 48, fontWeight: '900', color: C.ink }}>{score}</Text>
      <Text style={{ fontSize: 12, color: C.muted, fontWeight: '700', letterSpacing: 1 }}>OUT OF 100</Text>
    </View>
  );
};

export default function HealthScoreScreen({ navigation }) {
  const { api } = useAuth();
  const insets = useSafeAreaInsets();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async (mode) => {
    try { mode === 'refresh' ? setRefreshing(true) : setLoading(true);
      const res = await api.get('/health-score');
      setData(res.data?.data || null); setError(null);
    } catch (e) { setError(e.response?.data?.message || e.message); }
    finally { setLoading(false); setRefreshing(false); }
  }, [api]);
  useEffect(() => { load(); }, [load]);

  // Recompute when returning to this screen (e.g. after editing health details)
  // so the freshly updated score is shown without a manual pull-to-refresh.
  useEffect(() => {
    const unsub = navigation?.addListener?.('focus', () => load('refresh'));
    return unsub;
  }, [navigation, load]);

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[C.primary, C.primaryDeep]} style={[s.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()} style={s.back}><Ionicons name="chevron-back" size={22} color="#fff" /></TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={s.hTitle}>Health Score</Text>
          <Text style={s.hSub}>Your wellness index</Text>
        </View>
        <MaterialCommunityIcons name="heart-pulse" size={22} color="#fff" />
      </LinearGradient>

      {loading ? (
        <View style={s.center}><ActivityIndicator size="large" color={C.primary} /></View>
      ) : error ? (
        <View style={s.center}><Text style={{ color: C.sub }}>{error}</Text></View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40, maxWidth: 720, width: '100%', alignSelf: 'center' }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load('refresh')} tintColor={C.primary} />}>
          <View style={s.card}>
            <View style={{ alignItems: 'center' }}>
              <ScoreRing score={data.score} color={bandColor(data.band)} />
              <View style={[s.bandPill, { backgroundColor: bandColor(data.band) + '18' }]}>
                <MaterialCommunityIcons name="heart-pulse" size={14} color={bandColor(data.band)} />
                <Text style={{ color: bandColor(data.band), fontWeight: '800', fontSize: 13 }}>{data.band}</Text>
              </View>
            </View>
            <Text style={s.summary}>{data.summary}</Text>
            {(data.bmi != null || data.age != null) && (
              <View style={s.metaRow}>
                {data.bmi != null && <View style={s.metaBox}><Text style={s.metaVal}>{data.bmi}</Text><Text style={s.metaLbl}>BMI</Text></View>}
                {data.age != null && <View style={s.metaBox}><Text style={s.metaVal}>{data.age}</Text><Text style={s.metaLbl}>AGE</Text></View>}
              </View>
            )}
          </View>

          <Text style={s.section}>What's affecting your score</Text>
          {data.factors?.map((f, i) => (
            <View key={i} style={s.factorRow}>
              <View style={[s.dot, { backgroundColor: statusColor(f.status) }]} />
              <View style={{ flex: 1 }}>
                <Text style={s.factorName}>{f.name}</Text>
                <Text style={s.factorDetail}>{f.detail}</Text>
              </View>
              {f.penalty > 0 ? <Text style={{ color: C.red, fontWeight: '800', fontSize: 13 }}>-{f.penalty}</Text>
                : <Ionicons name="checkmark-circle" size={18} color={C.teal} />}
            </View>
          ))}

          <Text style={s.section}>Recommendations</Text>
          {data.recommendations?.map((r, i) => (
            <View key={i} style={s.recRow}>
              <MaterialCommunityIcons name="lightbulb-on-outline" size={18} color={C.amber} />
              <Text style={s.recText}>{r}</Text>
            </View>
          ))}

          <TouchableOpacity onPress={() => navigation?.navigate?.('UpdateHealth')} style={s.cta}>
            <MaterialCommunityIcons name="clipboard-edit-outline" size={18} color="#fff" />
            <Text style={s.ctaText}>Update health details to improve score</Text>
            <Ionicons name="arrow-forward" size={16} color="#fff" />
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: Platform.OS === 'ios' ? 54 : 18, paddingBottom: 16, paddingHorizontal: 16 },
  back: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  hTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
  hSub: { color: 'rgba(255,255,255,0.8)', fontSize: 11, marginTop: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: C.surface, borderRadius: 24, padding: 22, borderWidth: 1, borderColor: C.border, alignItems: 'center' },
  bandPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 99, marginTop: 14 },
  summary: { color: C.sub, fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 16 },
  metaRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  metaBox: { backgroundColor: C.bg, borderRadius: 14, paddingHorizontal: 22, paddingVertical: 10, alignItems: 'center' },
  metaVal: { color: C.ink, fontSize: 18, fontWeight: '900' },
  metaLbl: { color: C.muted, fontSize: 10, fontWeight: '700', marginTop: 1 },
  section: { color: C.ink, fontSize: 16, fontWeight: '800', marginTop: 24, marginBottom: 12 },
  factorRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.border },
  dot: { width: 10, height: 10, borderRadius: 5 },
  factorName: { color: C.ink, fontSize: 14, fontWeight: '700' },
  factorDetail: { color: C.muted, fontSize: 12, marginTop: 2 },
  recRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', backgroundColor: '#FFFBEB', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#FDE9B8' },
  recText: { flex: 1, color: '#7A5A00', fontSize: 13, lineHeight: 19 },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.primary, borderRadius: 16, paddingVertical: 16, marginTop: 22 },
  ctaText: { color: '#fff', fontWeight: '800', fontSize: 14 },
});
