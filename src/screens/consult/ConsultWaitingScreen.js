import React, { useRef, useState, useEffect } from 'react';
import { View, Text, Image, StatusBar, TouchableOpacity, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { C } from '../../theme';

const avatarFor = (d = {}) => d.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(d.name || 'Dr')}&background=0F766E&color=fff&size=200`;

// Combine a 'YYYY-MM-DD' date with a '10:00 AM' slot into a real Date.
const parseTarget = (dateIso, slot) => {
  if (!dateIso) return null;
  const d = new Date(dateIso);
  if (Number.isNaN(d.getTime())) return null;
  const m = /(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec(slot || '');
  let hh = 9, mm = 0;
  if (m) { hh = parseInt(m[1], 10) % 12; if (/pm/i.test(m[3] || '')) hh += 12; mm = parseInt(m[2], 10); }
  const t = new Date(d); t.setHours(hh, mm, 0, 0);
  return t;
};

const pad = (n) => String(n).padStart(2, '0');

export default function ConsultWaitingScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { consultationId, doctor = {}, scheduledDate, slot, dateLabel } = route?.params || {};

  const target = useRef(parseTarget(scheduledDate, slot)).current;
  const [remaining, setRemaining] = useState(() => (target ? target.getTime() - Date.now() : 0));
  const notified5 = useRef(false);
  const startedNav = useRef(false);

  const goToChat = () => {
    if (startedNav.current) return;
    startedNav.current = true;
    navigation?.replace?.('ChatConsult', { consultationId, doctor });
  };

  useEffect(() => {
    const tick = setInterval(() => {
      const rem = target ? target.getTime() - Date.now() : 0;
      setRemaining(rem);

      // 5-minute heads-up (once).
      if (!notified5.current && rem > 0 && rem <= 5 * 60 * 1000) {
        notified5.current = true;
        Alert.alert('Chat consultation soon', `Your chat consultation with ${doctor.name || 'the doctor'} begins in about 5 minutes.`);
      }

      // Time reached → notify + navigate.
      if (rem <= 0 && !startedNav.current) {
        clearInterval(tick);
        Alert.alert(
          'Your chat consultation is starting',
          `Connecting you with ${doctor.name || 'the doctor'} now.`,
          [{ text: 'Join now', onPress: goToChat }],
          { onDismiss: goToChat },
        );
      }
    }, 1000);
    return () => clearInterval(tick);
  }, [target]);

  const ready = remaining <= 0;
  const totalSec = Math.max(0, Math.floor(remaining / 1000));
  const dd = Math.floor(totalSec / 86400);
  const hh = Math.floor((totalSec % 86400) / 3600);
  const mm = Math.floor((totalSec % 3600) / 60);
  const ss = totalSec % 60;
  const countdown = dd > 0 ? `${dd}d ${pad(hh)}h ${pad(mm)}m` : `${pad(hh)}:${pad(mm)}:${pad(ss)}`;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="light-content" backgroundColor={C.green} />

      {/* Header */}
      <LinearGradient colors={['#0F766E', '#0B5FE0']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ paddingTop: insets.top + 12, paddingBottom: 22, paddingHorizontal: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
        <TouchableOpacity onPress={() => navigation?.navigate?.('Home')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} accessibilityLabel="Back to home"
          style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 12, letterSpacing: -0.3 }}>Chat scheduled</Text>
        <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 }}>We’ll notify you when it’s time to join</Text>
      </LinearGradient>

      <View style={{ flex: 1, padding: 20, gap: 18, maxWidth: 640, width: '100%', alignSelf: 'center' }}>
        {/* Doctor + status */}
        <View style={{ backgroundColor: C.surface, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: C.border, alignItems: 'center' }}>
          <Image source={{ uri: avatarFor(doctor) }} style={{ width: 92, height: 92, borderRadius: 28, backgroundColor: C.surfaceAlt }} />
          <Text style={{ fontSize: 19, fontWeight: '800', color: C.ink, marginTop: 12 }} numberOfLines={1}>{doctor.name || 'Doctor'}</Text>
          <Text style={{ fontSize: 13, color: C.sub, marginTop: 2 }} numberOfLines={1}>{doctor.specialization || 'Specialist'}</Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: (ready ? C.green : C.amber) + '18', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99, marginTop: 12 }}>
            <MaterialCommunityIcons name={ready ? 'chat-processing' : 'clock-outline'} size={14} color={ready ? C.green : C.amber} />
            <Text style={{ fontSize: 12, fontWeight: '800', color: ready ? C.green : C.amber }}>
              {ready ? 'Ready to join' : 'Upcoming chat consultation'}
            </Text>
          </View>
        </View>

        {/* Countdown */}
        <View style={{ backgroundColor: C.surface, borderRadius: 22, padding: 22, borderWidth: 1, borderColor: C.border, alignItems: 'center' }}>
          <Text style={{ fontSize: 12, fontWeight: '800', color: C.muted, letterSpacing: 1, textTransform: 'uppercase' }}>
            {ready ? 'Starting now' : 'Begins in'}
          </Text>
          <Text style={{ fontSize: 44, fontWeight: '900', color: ready ? C.green : C.ink, letterSpacing: 1, marginTop: 6, fontVariant: ['tabular-nums'] }}>
            {ready ? '00:00' : countdown}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 }}>
            <Ionicons name="calendar-outline" size={14} color={C.sub} />
            <Text style={{ fontSize: 13, color: C.sub, fontWeight: '600' }}>{dateLabel || 'Today'} · {slot || 'Scheduled'}</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 4 }}>
          <Ionicons name="notifications-outline" size={16} color={C.muted} style={{ marginTop: 1 }} />
          <Text style={{ flex: 1, fontSize: 12.5, color: C.muted, lineHeight: 18 }}>
            You’ll get a notification a few minutes before your slot, and the chat will open automatically at your scheduled time.
          </Text>
        </View>
      </View>

      {/* Join */}
      <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 14 }}>
        <TouchableOpacity activeOpacity={0.9} disabled={!ready} onPress={goToChat}
          style={{ height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, backgroundColor: ready ? C.green : C.muted }}>
          <Ionicons name="chatbubble-ellipses" size={19} color="#fff" />
          <Text style={{ color: '#fff', fontSize: 15, fontWeight: '800' }}>{ready ? 'Join chat now' : `Available at ${slot || 'your slot'}`}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
