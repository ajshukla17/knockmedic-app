import React, { useRef, useState, useEffect } from 'react';
import { View, Text, Image, StatusBar, TouchableOpacity, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { C } from '../../theme';

const avatarFor = (d = {}) => d.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(d.name || 'Dr')}&background=0F766E&color=fff&size=240`;

// Animated audio bar.
function Bar({ delay }) {
  const h = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(h, { toValue: 1, duration: 400, delay, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
      Animated.timing(h, { toValue: 0.3, duration: 400, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
    ]));
    loop.start();
    return () => loop.stop();
  }, []);
  return <Animated.View style={{ width: 5, borderRadius: 3, backgroundColor: '#6CF8BB', height: h.interpolate({ inputRange: [0, 1], outputRange: [8, 44] }) }} />;
}

function Waveform() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, height: 48 }}>
      {Array.from({ length: 11 }).map((_, i) => <Bar key={i} delay={i * 90} />)}
    </View>
  );
}

const ControlBtn = ({ icon, label, active, danger, onPress }) => (
  <View style={{ alignItems: 'center', gap: 8 }}>
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}
      style={{ width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center',
        backgroundColor: danger ? C.red : active ? '#fff' : 'rgba(255,255,255,0.14)' }}>
      <Ionicons name={icon} size={26} color={danger ? '#fff' : active ? C.ink : '#fff'} />
    </TouchableOpacity>
    <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11, fontWeight: '600' }}>{label}</Text>
  </View>
);

export default function AudioCallConsultScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const doctor = route?.params?.doctor || {};
  const mode = route?.params?.mode || 'scheduled'; // scheduled | emergency
  const { dateLabel, slot } = route?.params || {};

  // scheduled → 'ready'; emergency → 'connecting'
  const [phase, setPhase] = useState(mode === 'emergency' ? 'connecting' : 'ready');
  const [secs, setSecs] = useState(0);
  const [mute, setMute] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const [bt, setBt] = useState(false);

  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1.12, duration: 900, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
    ])).start();
  }, []);

  // Emergency: simulate searching → connected.
  useEffect(() => {
    if (phase === 'connecting') {
      const t = setTimeout(() => setPhase('connected'), 3200);
      return () => clearTimeout(t);
    }
  }, [phase]);

  // Call timer once connected.
  useEffect(() => {
    if (phase !== 'connected') return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  const timer = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

  const statusText =
    phase === 'connecting' ? 'Connecting to available doctor…'
    : phase === 'ready' ? 'Scheduled audio consultation'
    : mute ? 'You are muted' : 'Connected · secure line';

  return (
    <LinearGradient colors={['#0B1B3D', '#0F2A5C', '#0F766E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
      <StatusBar barStyle="light-content" backgroundColor="#0B1B3D" />

      <View style={{ flex: 1, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 30, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Top status */}
        <View style={{ alignItems: 'center', gap: 6 }}>
          {mode === 'emergency' && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(185,28,28,0.35)', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99, marginBottom: 6 }}>
              <MaterialCommunityIcons name="phone-alert" size={13} color="#FFD27A" />
              <Text style={{ color: '#FFD27A', fontSize: 11, fontWeight: '800' }}>EMERGENCY CALL</Text>
            </View>
          )}
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '600' }}>{statusText}</Text>
          {phase === 'connected' && <Text style={{ color: '#fff', fontSize: 26, fontWeight: '900', letterSpacing: 1, marginTop: 2 }}>{timer}</Text>}
          {phase === 'ready' && dateLabel && <Text style={{ color: '#fff', fontSize: 15, fontWeight: '700', marginTop: 2 }}>{dateLabel} · {slot}</Text>}
        </View>

        {/* Avatar */}
        <View style={{ alignItems: 'center', gap: 20 }}>
          <View style={{ alignItems: 'center', justifyContent: 'center' }}>
            {(phase === 'connecting' || phase === 'connected') && (
              <Animated.View style={{ position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(108,248,187,0.12)', transform: [{ scale: pulse }] }} />
            )}
            <Image source={{ uri: avatarFor(doctor) }} style={{ width: 150, height: 150, borderRadius: 75, borderWidth: 4, borderColor: 'rgba(255,255,255,0.25)' }} />
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 24, fontWeight: '800' }} numberOfLines={1}>{doctor.name || 'Doctor'}</Text>
            <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, marginTop: 3 }}>{doctor.specialization || 'Specialist'}</Text>
          </View>
          {phase === 'connected' ? <Waveform /> : (
            <View style={{ flexDirection: 'row', gap: 6, height: 48, alignItems: 'center' }}>
              {[0, 1, 2].map((d) => <View key={d} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.5)' }} />)}
            </View>
          )}
        </View>

        {/* Controls */}
        <View style={{ width: '100%', alignItems: 'center', gap: 22 }}>
          {phase === 'ready' ? (
            <TouchableOpacity activeOpacity={0.9} onPress={() => setPhase('connecting')}
              style={{ width: '100%', height: 56, borderRadius: 28, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }}>
              <Ionicons name="call" size={20} color="#fff" />
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>Join Audio Call</Text>
            </TouchableOpacity>
          ) : (
            <>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingHorizontal: 8 }}>
                <ControlBtn icon={mute ? 'mic-off' : 'mic'} label="Mute" active={mute} onPress={() => setMute((v) => !v)} />
                <ControlBtn icon="volume-high" label="Speaker" active={speaker} onPress={() => setSpeaker((v) => !v)} />
                <ControlBtn icon="bluetooth" label="Bluetooth" active={bt} onPress={() => setBt((v) => !v)} />
              </View>
              <ControlBtn icon="call" label="End" danger onPress={() => navigation?.goBack?.()} />
            </>
          )}
        </View>
      </View>
    </LinearGradient>
  );
}
