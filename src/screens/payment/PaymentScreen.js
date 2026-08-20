import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, StatusBar,
  ActivityIndicator, Alert, Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

import { C } from '../../theme';

// Build the Razorpay Checkout HTML loaded inside the WebView.
// Added proper viewport scaling and 100vh enforcement to ensure it opens in FULLSCREEN.
const checkoutHtml = ({ keyId, orderId, amount, name, description, prefill }) => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      background-color: #FFFFFF;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    /* Force Razorpay container to take full height */
    .razorpay-container, .razorpay-modal { height: 100vh !important; }
  </style>
</head>
<body>
  <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  <script>
    function post(o){ try { window.ReactNativeWebView.postMessage(JSON.stringify(o)); } catch(e){} }
    var options = {
      key: ${JSON.stringify(keyId)},
      order_id: ${JSON.stringify(orderId)},
      amount: ${JSON.stringify(amount)},
      currency: "INR",
      name: "KnockMedic",
      description: ${JSON.stringify(description || 'Healthcare payment')},
      prefill: ${JSON.stringify(prefill || {})},
      theme: { color: "#0B5FE0" },
      handler: function(resp){ post({ type: 'success', resp: resp }); },
      modal: { ondismiss: function(){ post({ type: 'dismiss' }); }, escape: true, backdropclose: false }
    };
    try {
      var rzp = new Razorpay(options);
      rzp.on('payment.failed', function(resp){ post({ type: 'failed', error: resp.error }); });
      rzp.open();
    } catch (e) { post({ type: 'error', message: String(e) }); }
  </script>
</body>
</html>`;

export default function PaymentScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { api } = useAuth();
  const { purpose, referenceId, amount, title, successScreen, successParams } = route?.params || {};

  const [phase, setPhase] = useState('loading'); // loading | checkout | verifying | error
  const [html, setHtml] = useState(null);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0); // Used to trigger useEffect retry
  const doneRef = useRef(false);
  const paidRef = useRef(false);       // set true once payment is confirmed
  const releasedRef = useRef(false);   // guard so we release the slot only once

  // Appointment holds are reserved for a few minutes pending payment. If the user
  // backs out or the payment fails, release the hold so the slot frees for others.
  const isAppointment = purpose === 'appointment' || purpose === 'video';
  const releaseHold = useCallback(async () => {
    if (!isAppointment || paidRef.current || releasedRef.current || !referenceId) return;
    releasedRef.current = true;
    try { await api.patch(`/appointments/${referenceId}/release`); } catch (_) {}
  }, [api, isAppointment, referenceId]);

  const finish = useCallback((ok, message) => {
    if (doneRef.current) return;
    doneRef.current = true;
    Alert.alert(
      ok ? 'Payment Successful' : 'Payment Incomplete',
      message || (ok ? 'Your booking is confirmed.' : 'You can complete payment later from your bookings.'),
      [{ text: 'OK', onPress: () => (successScreen ? navigation?.replace?.(successScreen, successParams || {}) : navigation?.goBack?.()) }],
    );
  }, [navigation, successScreen, successParams]);

  // 1. Create the order
  useEffect(() => {
    if (!purpose || !referenceId) { setError('Missing payment details'); setPhase('error'); return; }
    
    let active = true;
    setPhase('loading');
    
    (async () => {
      try {
        const res = await api.post('/payments/order', { purpose, referenceId });
        const d = res.data?.data;
        if (!active) return;
        
        setHtml(checkoutHtml({
          keyId: d.keyId,
          orderId: d.order.id,
          amount: d.order.amount,
          description: title || 'KnockMedic',
          prefill: d.prefill,
        }));
        setPhase('checkout');
      } catch (e) {
        if (active) { 
          setError(e.response?.data?.message || e.message || 'Could not start payment'); 
          setPhase('error'); 
        }
      }
    })();
    
    return () => { active = false; };
  }, [api, purpose, referenceId, title, retryKey]);

  // 2. Handle checkout result
  const onMessage = useCallback(async (event) => {
    let msg;
    try { msg = JSON.parse(event.nativeEvent.data); } catch { return; }

    if (msg.type === 'success' && msg.resp) {
      setPhase('verifying');
      try {
        await api.post('/payments/verify', {
          razorpay_order_id: msg.resp.razorpay_order_id,
          razorpay_payment_id: msg.resp.razorpay_payment_id,
          razorpay_signature: msg.resp.razorpay_signature,
        });
        paidRef.current = true; // payment confirmed → keep the slot
        finish(true);
      } catch (e) {
        // Verification failed → the booking wasn't confirmed, free the slot.
        await releaseHold();
        finish(false, e.response?.data?.message || 'We could not verify the payment. If money was deducted, it will be reconciled.');
      }
    } else if (msg.type === 'failed') {
      await releaseHold();
      finish(false, msg.error?.description || 'Payment failed. Please try again.');
    } else if (msg.type === 'dismiss' || msg.type === 'error') {
      // User closed the checkout without paying → release the reserved slot.
      await releaseHold();
      finish(false, 'Payment cancelled — the slot has been released.');
    }
  }, [api, finish, releaseHold]);

  // Safety net: if the user leaves this screen any other way (hardware/nav back)
  // without a confirmed payment, release the hold on unmount.
  useEffect(() => {
    return () => { releaseHold(); };
  }, [releaseHold]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* We hide our custom header when WebView is active to give Razorpay 100% of the screen */}
      {phase !== 'checkout' && (
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color={C.text} />
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.hTitle}>Secure Checkout</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 }}>
              <MaterialCommunityIcons name="shield-check-outline" size={13} color={C.primary} />
              <Text style={styles.hSub}>256-bit SSL Encrypted</Text>
            </View>
          </View>
          {amount != null && (
            <View style={styles.amountPill}>
              <Text style={styles.amount}>₹{amount}</Text>
            </View>
          )}
        </View>
      )}

      {/* ─── Checkout Phase (Full Screen WebView) ─── */}
      {phase === 'checkout' && html && (
        <WebView
          source={{ html, baseUrl: 'https://checkout.razorpay.com' }}
          onMessage={onMessage}
          javaScriptEnabled
          domStorageEnabled
          originWhitelist={['*']}
          mixedContentMode="always"
          startInLoadingState
          renderLoading={() => (
            <View style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: '#FFFFFF' }]}>
              <ActivityIndicator size="large" color={C.primary} />
            </View>
          )}
          style={{ flex: 1, backgroundColor: '#FFFFFF' }}
        />
      )}

      {/* ─── Loading & Verifying Phases ─── */}
      {(phase === 'loading' || phase === 'verifying') && (
        <View style={styles.body}>
          <View style={styles.statusCard}>
            <View style={[styles.iconWrap, phase === 'verifying' && { backgroundColor: C.teal + '15' }]}>
              <MaterialCommunityIcons 
                name={phase === 'verifying' ? 'shield-check-outline' : 'credit-card-check-outline'} 
                size={36} 
                color={phase === 'verifying' ? C.teal : C.primary} 
              />
            </View>
            <Text style={styles.cardTitle}>
              {phase === 'verifying' ? 'Verifying Payment' : 'Initializing Gateway'}
            </Text>
            <Text style={styles.cardSub}>
              {phase === 'verifying' 
                ? 'Almost there! We are securely confirming your transaction with the bank.' 
                : 'We are securely connecting to Razorpay. Please do not close the app.'}
            </Text>
            <ActivityIndicator 
              size="small" 
              color={phase === 'verifying' ? C.teal : C.primary} 
              style={{ marginTop: 24 }} 
            />
          </View>
        </View>
      )}

      {/* ─── Error Phase ─── */}
      {phase === 'error' && (
        <View style={styles.body}>
          <View style={styles.statusCard}>
            <View style={[styles.iconWrap, { backgroundColor: C.red + '15' }]}>
              <MaterialCommunityIcons name="alert-circle-outline" size={36} color={C.red} />
            </View>
            <Text style={styles.cardTitle}>Payment Incomplete</Text>
            <Text style={styles.cardSub}>{error || 'Something went wrong. Please try again.'}</Text>
            
            <View style={{ width: '100%', gap: 10, marginTop: 24 }}>
              <TouchableOpacity 
                style={[styles.cta, { backgroundColor: C.primary }]} 
                onPress={() => setRetryKey(k => k + 1)}
              >
                <Ionicons name="refresh" size={18} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.ctaText}>Try Again</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.cta, { backgroundColor: '#F1F5F9' }]} 
                onPress={() => (successScreen ? navigation?.replace?.(successScreen, successParams || {}) : navigation?.goBack?.())}
              >
                <Text style={[styles.ctaText, { color: C.text }]}>Go Back</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.noteBox}>
              <MaterialCommunityIcons name="information-outline" size={14} color={C.muted} />
              <Text style={styles.note}>
                {isAppointment
                  ? 'This slot is only reserved once payment is complete. Tap “Try Again” to pay, or the slot will be released for others.'
                  : "Don't worry, your booking is saved. You can pay later from the bookings section."}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { 
    flex: 1, 
    backgroundColor: '#F8FAFC' 
  },
  body: { 
    flex: 1, 
    backgroundColor: '#F8FAFC',
    alignItems: 'center', 
    justifyContent: 'center',
    padding: 24,
  },
  center: { 
    flex: 1, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hTitle: { color: '#0F172A', fontSize: 17, fontWeight: '800' },
  hSub: { color: '#64748B', fontSize: 11.5, fontWeight: '600' },
  amountPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  amount: { color: C.primary, fontSize: 16, fontWeight: '900' },

  // Status Card
  statusCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  cardTitle: { color: '#0F172A', fontSize: 19, fontWeight: '800', textAlign: 'center' },
  cardSub: { color: '#64748B', fontSize: 13.5, textAlign: 'center', marginTop: 8, lineHeight: 20, fontWeight: '500' },

  // Buttons
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    width: '100%',
  },
  ctaText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },

  // Note Box
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F8FAFC',
    padding: 14,
    borderRadius: 12,
    marginTop: 20,
    gap: 8,
  },
  note: { color: '#64748B', fontSize: 11.5, lineHeight: 16, fontWeight: '500', flex: 1 },
});