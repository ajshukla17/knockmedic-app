import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, KeyboardAvoidingView, Platform, Keyboard,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

import { C } from '../../theme';
const sevColor = (s) => (s === 'emergency' ? C.red : s === 'medium' ? C.amber : C.teal);
const sevLabel = (s) => (s === 'emergency' ? 'Emergency' : s === 'medium' ? 'See a doctor soon' : 'Low concern');

export default function TriageScreen({ navigation }) {
  const { api } = useAuth();
  const insets = useSafeAreaInsets();
  const [sessionId, setSessionId] = useState(null);
  const [items, setItems] = useState([]); // {role:'user'|'ai', text? , triage?}
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [emergency, setEmergency] = useState(null);
  const [initError, setInitError] = useState(null);
  const [kbHeight, setKbHeight]   = useState(0);
  const scrollRef = useRef(null);

  useEffect(() => {
    (async () => {
      try { const res = await api.post('/triage/sessions', {}); setSessionId(res.data?.data?.session?._id || null); }
      catch (e) { setInitError(e.response?.data?.message || e.message); }
    })();
  }, [api]);

  // Lift the input bar above the keyboard. With Android edge-to-edge the window
  // doesn't resize, so we track the keyboard height manually and pad the bar.
  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const onShow = (e) => {
      setKbHeight(e?.endCoordinates?.height ?? 0);
      setTimeout(() => scrollRef.current?.scrollToEnd?.({ animated: true }), 60);
    };
    const onHide = () => setKbHeight(0);
    const s1 = Keyboard.addListener(showEvt, onShow);
    const s2 = Keyboard.addListener(hideEvt, onHide);
    return () => { s1.remove(); s2.remove(); };
  }, []);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || !sessionId || sending) return;
    setItems((p) => [...p, { role: 'user', text }]);
    setInput('');
    setSending(true);
    setTimeout(() => scrollRef.current?.scrollToEnd?.({ animated: true }), 100);
    try {
      const res = await api.post(`/triage/sessions/${sessionId}/messages`, { text });
      const d = res.data?.data;
      setItems((p) => [...p, { role: 'ai', triage: d.triage, context: d.appointmentContext }]);
      if (d.emergency?.isEmergency) setEmergency(d.emergency);
    } catch (e) {
      setItems((p) => [...p, { role: 'ai', error: e.response?.data?.message || e.message }]);
    } finally {
      setSending(false);
      setTimeout(() => scrollRef.current?.scrollToEnd?.({ animated: true }), 100);
    }
  }, [api, input, sessionId, sending]);

  return (
    <KeyboardAvoidingView style={s.root} behavior={undefined}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[C.primary, C.primaryDeep]} style={[s.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()} style={s.back}><Ionicons name="chevron-back" size={22} color="#fff" /></TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={s.hTitle}>Symptom Checker</Text>
          <Text style={s.hSub}>AI triage · describe symptoms in any language</Text>
        </View>
        <MaterialCommunityIcons name="robot-happy-outline" size={22} color="#fff" />
      </LinearGradient>

      {emergency && (
        <View style={s.emergencyBar}>
          <MaterialCommunityIcons name="alert-octagon" size={20} color="#fff" />
          <Text style={s.emergencyText}>This may be an emergency.</Text>
          <TouchableOpacity onPress={() => navigation?.navigate?.('AmbulanceScreen')} style={s.emergencyBtn}>
            <Text style={s.emergencyBtnText}>Get help</Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView ref={scrollRef} contentContainerStyle={{ padding: 16, paddingBottom: 20, maxWidth: 760, width: '100%', alignSelf: 'center' }} showsVerticalScrollIndicator={false}>
        {items.length === 0 && !initError && (
          <View style={s.intro}>
            <MaterialCommunityIcons name="stethoscope" size={40} color={C.primary} />
            <Text style={s.introTitle}>How are you feeling?</Text>
            <Text style={s.introBody}>Describe your symptoms — e.g. "मुझे दो दिन से बुखार और सिरदर्द है" or "chest tightness when walking". I'll assess severity and suggest the right specialist.</Text>
          </View>
        )}
        {initError && <Text style={{ color: C.red, textAlign: 'center', marginTop: 30 }}>{initError}</Text>}

        {items.map((m, i) => m.role === 'user' ? (
          <View key={i} style={s.userBubble}><Text style={s.userText}>{m.text}</Text></View>
        ) : m.error ? (
          <View key={i} style={s.aiCard}><Text style={{ color: C.red }}>{m.error}</Text></View>
        ) : (
          <View key={i} style={s.aiCard}>
            <View style={[s.sevPill, { backgroundColor: sevColor(m.triage.severity) + '18' }]}>
              <View style={[s.sevDot, { backgroundColor: sevColor(m.triage.severity) }]} />
              <Text style={{ color: sevColor(m.triage.severity), fontWeight: '800', fontSize: 12 }}>{sevLabel(m.triage.severity)}</Text>
            </View>
            <Text style={s.reasoning}>{m.triage.reasoning}</Text>
            <View style={s.specRow}>
              <MaterialCommunityIcons name="doctor" size={16} color={C.primary} />
              <Text style={s.specText}>Recommended: <Text style={{ fontWeight: '800' }}>{m.triage.recommendedSpecialist}</Text></Text>
            </View>
            {m.triage.suggestedQuestions?.length > 0 && (
              <View style={{ marginTop: 10, gap: 6 }}>
                {m.triage.suggestedQuestions.map((q, qi) => (
                  <TouchableOpacity key={qi} onPress={() => setInput(q)} style={s.q}><Text style={s.qText}>{q}</Text></TouchableOpacity>
                ))}
              </View>
            )}
            {m.triage.severity !== 'emergency' && (
              <TouchableOpacity onPress={() => navigation?.navigate?.('SmartMatch', { specialization: m.triage.recommendedSpecialist, triageSessionId: sessionId })} style={s.bookBtn}>
                <Text style={s.bookText}>Find a {m.triage.recommendedSpecialist}</Text>
                <Ionicons name="arrow-forward" size={15} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        ))}
        {sending && <View style={s.aiCard}><ActivityIndicator color={C.primary} /></View>}
      </ScrollView>

      <View style={[s.inputBar, { paddingBottom: (kbHeight > 0 ? kbHeight - (insets.bottom || 0) : (insets.bottom || 0)) + 12 }]}>
        <TextInput value={input} onChangeText={setInput} placeholder="Describe your symptoms…" placeholderTextColor={C.muted} style={s.input} multiline />
        <TouchableOpacity onPress={send} disabled={!input.trim() || sending || !sessionId} style={[s.sendBtn, (!input.trim() || sending) && { opacity: 0.5 }]}>
          <Ionicons name="send" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: Platform.OS === 'ios' ? 54 : 18, paddingBottom: 14, paddingHorizontal: 16 },
  back: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  hTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
  hSub: { color: 'rgba(255,255,255,0.8)', fontSize: 11, marginTop: 1 },
  emergencyBar: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.red, paddingHorizontal: 16, paddingVertical: 12 },
  emergencyText: { color: '#fff', fontWeight: '700', fontSize: 13, flex: 1 },
  emergencyBtn: { backgroundColor: '#fff', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10 },
  emergencyBtnText: { color: C.red, fontWeight: '800', fontSize: 12 },
  intro: { alignItems: 'center', paddingTop: 40, paddingHorizontal: 20 },
  introTitle: { color: C.ink, fontSize: 18, fontWeight: '800', marginTop: 14 },
  introBody: { color: C.sub, fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 8 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: C.primary, borderRadius: 18, borderBottomRightRadius: 4, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 10, maxWidth: '85%' },
  userText: { color: '#fff', fontSize: 14, lineHeight: 19 },
  aiCard: { alignSelf: 'flex-start', backgroundColor: C.surface, borderRadius: 18, borderBottomLeftRadius: 4, padding: 14, marginBottom: 10, maxWidth: '92%', borderWidth: 1, borderColor: C.border },
  sevPill: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99, marginBottom: 8 },
  sevDot: { width: 7, height: 7, borderRadius: 4 },
  reasoning: { color: C.ink, fontSize: 14, lineHeight: 20 },
  specRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  specText: { color: C.sub, fontSize: 13 },
  q: { backgroundColor: C.bg, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: C.border },
  qText: { color: C.primary, fontSize: 12, fontWeight: '600' },
  bookBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: C.primary, borderRadius: 12, paddingVertical: 11, marginTop: 12 },
  bookText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, padding: 12, paddingBottom: Platform.OS === 'ios' ? 28 : 12, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.border },
  input: { flex: 1, backgroundColor: C.bg, borderRadius: 18, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, maxHeight: 110, color: C.ink, fontSize: 14, borderWidth: 1, borderColor: C.border },
  sendBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
});
