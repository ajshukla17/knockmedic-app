import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, StatusBar,
  ActivityIndicator, Alert, Linking, Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useAuth } from '../../context/AuthContext';

import { C } from '../../theme';

export default function VideoCallScreen({ navigation, route }) {
  const { api } = useAuth();
  const appointmentId = route?.params?.appointmentId;
  const doctorName = route?.params?.doctorName || 'your doctor';

  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [video, setVideo]     = useState(null);   // { joinUrl, roomName, displayName }
  const endedRef = useRef(false);

  // Start (create/activate) the session on mount
  useEffect(() => {
    if (!appointmentId) { setError('Missing appointment'); setLoading(false); return; }
    let active = true;
    (async () => {
      try {
        const res = await api.post(`/video/${appointmentId}/start`);
        if (active) setVideo(res.data?.data?.video || null);
      } catch (e) {
        if (active) setError(e.response?.data?.message || e.message || 'Could not start the call');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [api, appointmentId]);

  const endCall = useCallback(async (goBack = true) => {
    if (endedRef.current) { if (goBack) navigation?.goBack?.(); return; }
    endedRef.current = true;
    try { await api.post(`/video/${appointmentId}/end`); } catch (_) {}
    if (goBack) navigation?.goBack?.();
  }, [api, appointmentId, navigation]);

  const confirmEnd = () => {
    Alert.alert('End consultation?', 'Are you sure you want to leave the call?', [
      { text: 'Stay', style: 'cancel' },
      { text: 'End Call', style: 'destructive', onPress: () => endCall(true) },
    ]);
  };

  // Build a Jitsi URL with the display name prefilled + lobby/prejoin tuned for mobile.
  const jitsiUrl = video?.joinUrl
    ? `${video.joinUrl}#config.prejoinPageEnabled=false&userInfo.displayName=${encodeURIComponent(video.displayName || 'Patient')}`
    : null;

  // Present a desktop User-Agent so meet.jit.si serves its full web client and
  // does NOT try to bounce into the native Jitsi app. On mobile UAs it emits an
  // Android `intent://…scheme=org.jitsi.meet` redirect, which a WebView cannot
  // load → net::ERR_UNKNOWN_URL_SCHEME. Desktop UA avoids that entirely.
  const DESKTOP_UA =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 ' +
    '(KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36';

  // Second line of defence: if any navigation to a non-http(s) scheme still
  // happens (intent://, org.jitsi.meet://, market://, tel:, etc.), block it so
  // the WebView stays on the call page instead of throwing ERR_UNKNOWN_URL_SCHEME.
  const handleShouldStart = useCallback((request) => {
    const url = request?.url || '';
    if (/^https?:/i.test(url) || url === 'about:blank' || url.startsWith('blob:')) return true;
    return false; // cancel deep-link / custom-scheme navigations, keep the call in-page
  }, []);

  // ── Loading ──
  if (loading) {
    return (
      <View style={[styles.root, styles.center]}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.teal} />
        <Text style={styles.dim}>Connecting your consultation…</Text>
      </View>
    );
  }

  // ── Error ──
  if (error || !jitsiUrl) {
    return (
      <View style={[styles.root, styles.center, { padding: 30 }]}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <Text style={{ fontSize: 44, marginBottom: 12 }}>📵</Text>
        <Text style={styles.errTitle}>{error || 'Call unavailable'}</Text>
        <TouchableOpacity onPress={() => navigation?.goBack?.()} style={styles.backCta}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Call ──
  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={styles.liveDot} />
          <Text style={styles.topTitle} numberOfLines={1}>Consultation with {doctorName}</Text>
        </View>
        <TouchableOpacity onPress={() => Linking.openURL(video.joinUrl)} style={styles.browserBtn}>
          <Text style={styles.browserBtnText}>Open in browser</Text>
        </TouchableOpacity>
      </View>

      {/* Jitsi room */}
      <WebView
        source={{ uri: jitsiUrl }}
        style={{ flex: 1, backgroundColor: C.bg }}
        userAgent={DESKTOP_UA}
        onShouldStartLoadWithRequest={handleShouldStart}
        setSupportMultipleWindows={false}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        mediaCapturePermissionGrantType="grant"
        originWhitelist={['*']}
        onPermissionRequest={(e) => { try { e?.nativeEvent?.grant?.(e.nativeEvent.resources); } catch (_) {} }}
        startInLoadingState
        renderLoading={() => (
          <View style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: C.bg }]}>
            <ActivityIndicator size="large" color={C.teal} />
          </View>
        )}
      />

      {/* End call bar */}
      <View style={styles.bottomBar}>
        <Text style={styles.hint}>
          {Platform.OS === 'android' ? 'Allow camera & mic if prompted.' : 'Camera & mic enabled for the call.'}
        </Text>
        <TouchableOpacity onPress={confirmEnd} style={styles.endBtn} activeOpacity={0.85}>
          <Text style={styles.endIcon}>📞</Text>
          <Text style={styles.endText}>End Call</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { alignItems: 'center', justifyContent: 'center' },
  dim: { color: C.sub, marginTop: 14, fontSize: 14 },
  errTitle: { color: C.text, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  backCta: { marginTop: 18, backgroundColor: C.brand, paddingHorizontal: 24, paddingVertical: 11, borderRadius: 12 },

  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: Platform.OS === 'ios' ? 54 : 18, paddingBottom: 12, backgroundColor: C.card, borderBottomWidth: 1, borderBottomColor: C.border },
  liveDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: C.red },
  topTitle: { color: C.text, fontSize: 14, fontWeight: '700', maxWidth: 200 },
  browserBtn: { backgroundColor: 'rgba(15,111,255,0.18)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  browserBtnText: { color: '#7FB0FF', fontSize: 11, fontWeight: '700' },

  bottomBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, paddingBottom: Platform.OS === 'ios' ? 30 : 16, backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.border },
  hint: { color: C.sub, fontSize: 11, flex: 1, marginRight: 12 },
  endBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.red, paddingHorizontal: 22, paddingVertical: 12, borderRadius: 14 },
  endIcon: { fontSize: 16, transform: [{ rotate: '135deg' }] },
  endText: { color: '#fff', fontWeight: '800', fontSize: 14 },
});
