import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

import { C } from '../../theme';
const sevColor = (s) => (s === 'major' ? C.red : s === 'moderate' ? C.amber : s === 'minor' ? C.indigo : C.muted);
const sevIcon = (s) => (s === 'major' ? 'alert-octagon' : s === 'moderate' ? 'alert' : 'information');

export default function DrugCheckScreen({ navigation }) {
  const { api } = useAuth();
  const insets = useSafeAreaInsets();
  const [input, setInput] = useState('');
  const [drugs, setDrugs] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const add = () => { const v = input.trim(); if (v && !drugs.includes(v)) setDrugs((d) => [...d, v]); setInput(''); };
  const remove = (d) => setDrugs((x) => x.filter((y) => y !== d));

  const check = useCallback(async () => {
    if (drugs.length < 2) return;
    try { setLoading(true); setResult(null);
      const res = await api.post('/drug-check', { drugs });
      setResult(res.data?.data || null);
    } catch (e) { setResult({ error: e.response?.data?.message || e.message }); }
    finally { setLoading(false); }
  }, [api, drugs]);

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[C.primary, C.primaryDeep]} style={[s.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()} style={s.back}><Ionicons name="chevron-back" size={22} color="#fff" /></TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={s.hTitle}>Drug Safety</Text>
          <Text style={s.hSub}>Check medicine interactions</Text>
        </View>
        <MaterialCommunityIcons name="shield-search" size={22} color="#fff" />
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40, maxWidth: 720, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
        <Text style={s.label}>Add the medicines you're taking</Text>
        <View style={s.inputRow}>
          <TextInput value={input} onChangeText={setInput} onSubmitEditing={add} placeholder="e.g. Combiflam, Ecosprin"
            placeholderTextColor={C.muted} style={s.input} returnKeyType="done" />
          <TouchableOpacity onPress={add} style={s.addBtn}><Ionicons name="add" size={22} color="#fff" /></TouchableOpacity>
        </View>

        <View style={s.chips}>
          {drugs.map((d) => (
            <View key={d} style={s.chip}>
              <MaterialCommunityIcons name="pill" size={13} color={C.primary} />
              <Text style={s.chipText}>{d}</Text>
              <TouchableOpacity onPress={() => remove(d)}><Ionicons name="close" size={14} color={C.muted} /></TouchableOpacity>
            </View>
          ))}
        </View>

        <TouchableOpacity onPress={check} disabled={drugs.length < 2 || loading} style={[s.checkBtn, (drugs.length < 2 || loading) && { opacity: 0.5 }]}>
          {loading ? <ActivityIndicator color="#fff" /> : <><MaterialCommunityIcons name="shield-search" size={18} color="#fff" /><Text style={s.checkText}>Check interactions</Text></>}
        </TouchableOpacity>
        {drugs.length < 2 && <Text style={s.hint}>Add at least two medicines.</Text>}

        {result?.error && <Text style={{ color: C.red, marginTop: 16 }}>{result.error}</Text>}

        {result && !result.error && (
          <View style={{ marginTop: 22 }}>
            <View style={[s.verdict, { backgroundColor: sevColor(result.highestSeverity) + '14', borderColor: sevColor(result.highestSeverity) + '40' }]}>
              <MaterialCommunityIcons name={result.count ? sevIcon(result.highestSeverity) : 'shield-check'} size={26} color={result.count ? sevColor(result.highestSeverity) : C.teal} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ color: C.ink, fontWeight: '800', fontSize: 15 }}>
                  {result.count ? `${result.count} interaction${result.count > 1 ? 's' : ''} found` : 'No known interactions'}
                </Text>
                <Text style={{ color: C.sub, fontSize: 12, marginTop: 2 }}>
                  {result.count ? `Highest severity: ${result.highestSeverity}` : 'These medicines look safe together'}
                </Text>
              </View>
            </View>

            {result.interactions?.map((it, i) => (
              <View key={i} style={[s.interaction, { borderLeftColor: sevColor(it.severity) }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <View style={[s.sevTag, { backgroundColor: sevColor(it.severity) }]}><Text style={s.sevTagText}>{(it.severity || 'note').toUpperCase()}</Text></View>
                  <Text style={s.pair} numberOfLines={1}>{(it.drugs || []).join('  +  ')}</Text>
                </View>
                <Text style={s.note}>{it.note}</Text>
                <Text style={s.source}>Source: {it.source === 'rxnav' ? 'RxNav (NIH)' : 'KnockMedic safety DB'}</Text>
              </View>
            ))}

            <View style={s.disclaimer}>
              <Ionicons name="information-circle-outline" size={15} color={C.muted} />
              <Text style={s.disclaimerText}>{result.disclaimer}</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: Platform.OS === 'ios' ? 54 : 18, paddingBottom: 16, paddingHorizontal: 16 },
  back: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  hTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
  hSub: { color: 'rgba(255,255,255,0.8)', fontSize: 11, marginTop: 1 },
  label: { color: C.ink, fontSize: 15, fontWeight: '800', marginBottom: 12 },
  inputRow: { flexDirection: 'row', gap: 10 },
  input: { flex: 1, backgroundColor: C.surface, borderRadius: 14, paddingHorizontal: 16, height: 52, borderWidth: 1, borderColor: C.border, color: C.ink, fontSize: 15 },
  addBtn: { width: 52, height: 52, borderRadius: 14, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#E8F0FF', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 7 },
  chipText: { color: C.ink, fontSize: 13, fontWeight: '600' },
  checkBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.primary, borderRadius: 16, paddingVertical: 16, marginTop: 20 },
  checkText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  hint: { color: C.muted, fontSize: 12, textAlign: 'center', marginTop: 8 },
  verdict: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, padding: 16, borderWidth: 1 },
  interaction: { backgroundColor: C.surface, borderRadius: 14, padding: 14, marginTop: 12, borderWidth: 1, borderColor: C.border, borderLeftWidth: 4 },
  sevTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  sevTagText: { color: '#fff', fontSize: 9, fontWeight: '800' },
  pair: { flex: 1, color: C.ink, fontSize: 14, fontWeight: '800' },
  note: { color: C.sub, fontSize: 13, lineHeight: 19 },
  source: { color: C.muted, fontSize: 11, marginTop: 6 },
  disclaimer: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginTop: 16, backgroundColor: C.surface, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: C.border },
  disclaimerText: { flex: 1, color: C.muted, fontSize: 11, lineHeight: 16 },
});
