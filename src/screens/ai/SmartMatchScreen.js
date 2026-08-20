import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image, StyleSheet,
  StatusBar, ActivityIndicator, Switch, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { useAuth } from '../../context/AuthContext';

import { C } from '../../theme';
const SPECS = ['General Physician', 'Cardiologist', 'Dermatologist', 'Pediatrician', 'Neurologist', 'Orthopedist', 'Gynecologist', 'Psychiatrist'];
const avatarUri = (a, n) => a || `https://ui-avatars.com/api/?name=${encodeURIComponent(n || 'Dr')}&background=0B5FE0&color=fff&size=120`;
const scoreColor = (s) => (s >= 80 ? C.teal : s >= 60 ? C.amber : C.muted);

export default function SmartMatchScreen({ navigation, route }) {
  const { api } = useAuth();
  const insets = useSafeAreaInsets();
  const [spec, setSpec] = useState(route?.params?.specialization || null);
  const triageSessionId = route?.params?.triageSessionId ?? null;
  const [useLoc, setUseLoc] = useState(true);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const run = useCallback(async () => {
    try {
      setLoading(true); setSearched(true);
      const params = { limit: 12 };
      if (spec) params.specialization = spec;
      if (useLoc) {
        try {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status === 'granted') {
            const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
            params.longitude = pos.coords.longitude; params.latitude = pos.coords.latitude;
          }
        } catch (_) {}
      }
      const res = await api.get('/match/doctors', { params });
      setResults(res.data?.data?.results ?? []);
    } catch (_) { setResults([]); }
    finally { setLoading(false); }
  }, [api, spec, useLoc]);

  useEffect(() => { if (route?.params?.specialization) run(); /* auto-run from triage */ }, []);

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[C.primary, C.primaryDeep]} style={[s.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()} style={s.back}><Ionicons name="chevron-back" size={22} color="#fff" /></TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={s.hTitle}>Smart Doctor Match</Text>
          <Text style={s.hSub}>Ranked by fit for you</Text>
        </View>
        <MaterialCommunityIcons name="target" size={22} color="#fff" />
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 40, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
        <Text style={s.label}>Specialty</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, paddingHorizontal: 16 }} contentContainerStyle={{ gap: 8 }}>
          {SPECS.map((sp) => {
            const active = spec === sp;
            return (
              <TouchableOpacity key={sp} onPress={() => setSpec(active ? null : sp)} style={[s.chip, active && { backgroundColor: C.primary, borderColor: C.primary }]}>
                <Text style={[s.chipText, active && { color: '#fff' }]}>{sp}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={s.locRow}>
          <MaterialCommunityIcons name="map-marker-radius" size={18} color={C.primary} />
          <Text style={s.locText}>Use my location for proximity ranking</Text>
          <Switch value={useLoc} onValueChange={setUseLoc} trackColor={{ true: C.primary }} />
        </View>

        <TouchableOpacity onPress={run} disabled={loading} style={s.findBtn}>
          {loading ? <ActivityIndicator color="#fff" /> : <><MaterialCommunityIcons name="creation" size={18} color="#fff" /><Text style={s.findText}>Find best doctors</Text></>}
        </TouchableOpacity>

        {searched && !loading && results.length === 0 && <Text style={s.empty}>No matching doctors found.</Text>}

        {results.map((d, i) => (
          <TouchableOpacity key={d._id} activeOpacity={0.9} onPress={() => navigation?.navigate?.('DoctorProfile', { doctorId: d._id, doctor: d, triageSessionId })} style={s.card}>
            {i === 0 && <View style={s.bestTag}><MaterialCommunityIcons name="trophy" size={11} color="#fff" /><Text style={s.bestText}>BEST MATCH</Text></View>}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Image source={{ uri: avatarUri(d.profilePhoto, d.name) }} style={s.avatar} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={s.name} numberOfLines={1}>{d.name}</Text>
                <Text style={s.spec} numberOfLines={1}>{d.specialization}{d.experience ? ` · ${d.experience} yrs` : ''}</Text>
              </View>
              <View style={s.scoreWrap}>
                <Text style={[s.score, { color: scoreColor(d.matchScore) }]}>{d.matchScore}</Text>
                <Text style={s.scoreLbl}>MATCH</Text>
              </View>
            </View>
            <View style={s.factors}>
              {(d.factors || []).filter((f) => f.impact > 0).slice(0, 3).map((f, fi) => (
                <View key={fi} style={s.factor}><Ionicons name="checkmark" size={11} color={C.teal} /><Text style={s.factorText}>{f.name}</Text></View>
              ))}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: Platform.OS === 'ios' ? 54 : 18, paddingBottom: 14, paddingHorizontal: 16 },
  back: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  hTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
  hSub: { color: 'rgba(255,255,255,0.8)', fontSize: 11, marginTop: 1 },
  label: { color: C.ink, fontSize: 14, fontWeight: '800', marginBottom: 12 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 99, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border },
  chipText: { color: C.sub, fontSize: 12, fontWeight: '600' },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.surface, borderRadius: 14, padding: 14, marginTop: 16, borderWidth: 1, borderColor: C.border },
  locText: { flex: 1, color: C.ink, fontSize: 13, fontWeight: '600' },
  findBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.primary, borderRadius: 16, paddingVertical: 16, marginTop: 16 },
  findText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  empty: { color: C.muted, textAlign: 'center', marginTop: 24 },
  card: { backgroundColor: C.surface, borderRadius: 18, padding: 16, marginTop: 14, borderWidth: 1, borderColor: C.border },
  bestTag: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: C.amber, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, marginBottom: 10 },
  bestText: { color: '#fff', fontSize: 9, fontWeight: '800' },
  avatar: { width: 56, height: 56, borderRadius: 16, backgroundColor: C.bg },
  name: { color: C.ink, fontSize: 15, fontWeight: '800' },
  spec: { color: C.muted, fontSize: 12, marginTop: 2 },
  scoreWrap: { alignItems: 'center' },
  score: { fontSize: 24, fontWeight: '900' },
  scoreLbl: { color: C.muted, fontSize: 9, fontWeight: '700' },
  factors: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  factor: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#ECFDF3', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  factorText: { color: '#166534', fontSize: 11, fontWeight: '600' },
});
