import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity, Image, StatusBar,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { io } from 'socket.io-client';
import { useAuth } from '../../context/AuthContext';
import { C } from '../../theme';

const SOCKET_URL = 'http://10.0.2.2:5000';
const avatarFor = (d = {}) => d.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(d.name || 'Dr')}&background=0F766E&color=fff&size=120`;
const fmt = (iso) => { const d = iso ? new Date(iso) : new Date(); return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }); };
const toItem = (m) => ({ id: String(m._id || Math.random()), role: m.senderRole === 'patient' ? 'me' : 'doc', text: m.text, time: fmt(m.createdAt) });

export default function ChatConsultScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { api, getAuthToken } = useAuth();
  const doctor = route?.params?.doctor || {};
  const consultationId = route?.params?.consultationId;

  const scrollRef = useRef(null);
  const seen = useRef(new Set());
  const socketRef = useRef(null);

  const [items, setItems] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [secs, setSecs] = useState(0);

  useEffect(() => { const t = setInterval(() => setSecs((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  const timer = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  const scrollEnd = () => setTimeout(() => scrollRef.current?.scrollToEnd?.({ animated: true }), 80);

  const addMessages = useCallback((msgs) => {
    const fresh = msgs.filter((m) => { const id = String(m._id); if (seen.current.has(id)) return false; seen.current.add(id); return true; });
    if (!fresh.length) return;
    setItems((p) => [...p, ...fresh.map(toItem)]);
    scrollEnd();
  }, []);

  // Load history.
  useEffect(() => {
    let active = true;
    (async () => {
      if (!consultationId) { setLoading(false); return; }
      try {
        const res = await api.get(`/consultations/${consultationId}/messages`);
        const msgs = res.data?.data?.messages ?? [];
        if (!active) return;
        msgs.forEach((m) => seen.current.add(String(m._id)));
        setItems(msgs.map(toItem));
      } catch (_) { /* keep empty */ }
      finally { if (active) { setLoading(false); scrollEnd(); } }
    })();
    return () => { active = false; };
  }, [api, consultationId]);

  // Live delivery over the consultation room.
  useEffect(() => {
    if (!consultationId) return;
    let socket;
    (async () => {
      const token = await getAuthToken();
      socket = io(SOCKET_URL, { auth: { token }, transports: ['websocket'], reconnection: true });
      socketRef.current = socket;
      socket.on('connect', () => socket.emit('consultation:join', { consultationId }));
      socket.on('consultation:message', (m) => addMessages([m]));
    })();
    return () => { if (socket) { socket.emit('consultation:leave', { consultationId }); socket.removeAllListeners(); socket.disconnect(); } };
  }, [consultationId, getAuthToken, addMessages]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || !consultationId) return;
    setInput('');
    setItems((p) => [...p, { id: `tmp-${Date.now()}`, role: 'me', text, time: fmt() }]); // optimistic
    scrollEnd();
    setTyping(true);
    try {
      const res = await api.post(`/consultations/${consultationId}/messages`, { text });
      const { message, reply } = res.data?.data || {};
      if (message?._id) seen.current.add(String(message._id));       // our echo — already shown
      setTyping(false);
      if (reply) addMessages([reply]);                                // doctor reply
    } catch (e) {
      setTyping(false);
      Alert.alert('Message not sent', e.response?.data?.message || 'Please try again.');
    }
  }, [api, input, consultationId, addMessages]);

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="light-content" backgroundColor={C.green} />

      {/* Top bar */}
      <View style={{ paddingTop: insets.top + 10, paddingBottom: 12, paddingHorizontal: 12, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} accessibilityLabel="Go back"
          style={{ width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Image source={{ uri: avatarFor(doctor) }} style={{ width: 42, height: 42, borderRadius: 21, borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)' }} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#fff', fontSize: 15.5, fontWeight: '800' }} numberOfLines={1}>{doctor.name || 'Doctor'}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 1 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#6CF8BB' }} />
            <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 11.5 }}>{doctor.specialization || 'Online'} · Online</Text>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ color: '#fff', fontSize: 13, fontWeight: '800' }}>{timer}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 9.5 }}>SESSION</Text>
        </View>
      </View>

      {loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={C.green} /></View>
      ) : (
        <ScrollView ref={scrollRef} contentContainerStyle={{ padding: 16, paddingBottom: 16 }} showsVerticalScrollIndicator={false}>
          <View style={{ alignItems: 'center', marginBottom: 14 }}>
            <View style={{ backgroundColor: C.surfaceAlt, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99 }}>
              <Text style={{ fontSize: 10.5, color: C.muted, fontWeight: '700' }}>Consultation started</Text>
            </View>
          </View>

          {items.length === 0 && (
            <View style={{ alignSelf: 'flex-start', maxWidth: '82%', marginBottom: 10 }}>
              <View style={{ backgroundColor: C.surface, borderRadius: 18, borderBottomLeftRadius: 5, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: C.border }}>
                <Text style={{ color: C.ink, fontSize: 14.5, lineHeight: 20 }}>Hello, I’m {doctor.name || 'your doctor'}. Please describe your symptoms and I’ll help you right away.</Text>
              </View>
            </View>
          )}

          {items.map((m) => m.role === 'me' ? (
            <View key={m.id} style={{ alignSelf: 'flex-end', maxWidth: '82%', marginBottom: 10 }}>
              <View style={{ backgroundColor: C.green, borderRadius: 18, borderBottomRightRadius: 5, paddingHorizontal: 14, paddingVertical: 10 }}>
                <Text style={{ color: '#fff', fontSize: 14.5, lineHeight: 20 }}>{m.text}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, alignSelf: 'flex-end', marginTop: 3 }}>
                <Text style={{ fontSize: 10, color: C.muted }}>{m.time}</Text>
                <Ionicons name="checkmark-done" size={13} color={C.primary} />
              </View>
            </View>
          ) : (
            <View key={m.id} style={{ alignSelf: 'flex-start', maxWidth: '82%', marginBottom: 10 }}>
              <View style={{ backgroundColor: C.surface, borderRadius: 18, borderBottomLeftRadius: 5, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: C.border }}>
                <Text style={{ color: C.ink, fontSize: 14.5, lineHeight: 20 }}>{m.text}</Text>
              </View>
              <Text style={{ fontSize: 10, color: C.muted, marginTop: 3, marginLeft: 4 }}>{m.time}</Text>
            </View>
          ))}

          {typing && (
            <View style={{ alignSelf: 'flex-start', backgroundColor: C.surface, borderRadius: 18, borderBottomLeftRadius: 5, paddingHorizontal: 16, paddingVertical: 12, borderWidth: 1, borderColor: C.border, flexDirection: 'row', gap: 4 }}>
              {[0, 1, 2].map((d) => <View key={d} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: C.muted }} />)}
            </View>
          )}
        </ScrollView>
      )}

      {/* Input bar */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 12, paddingTop: 10, paddingBottom: insets.bottom + 10, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.border }}>
        <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={{ width: 38, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="add-circle-outline" size={26} color={C.muted} />
        </TouchableOpacity>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: C.bg, borderRadius: 22, borderWidth: 1, borderColor: C.border, paddingLeft: 16, paddingRight: 8, minHeight: 44 }}>
          <TextInput value={input} onChangeText={setInput} placeholder="Type your symptoms…" placeholderTextColor={C.muted}
            style={{ flex: 1, fontSize: 14.5, color: C.ink, paddingVertical: 10, maxHeight: 100 }} multiline />
          <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={{ padding: 4 }}>
            <Ionicons name="camera-outline" size={22} color={C.muted} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={input.trim() ? send : undefined} activeOpacity={0.85}
          style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={input.trim() ? 'send' : 'mic'} size={19} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
