/**
 * MedicalPackagesBanner — premium "Coming Soon" hero teaser for the Home screen.
 *
 * Purely visual / non-functional for now. Self-contained and easy to remove once
 * the real Medical Packages feature ships: delete this file and its single
 * <MedicalPackagesBanner /> usage in HomeScreen.
 *
 * "Notify Me" is decorative — it toggles a local, in-memory acknowledgement only.
 * No navigation, no network, no business logic.
 */
import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Dimensions, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, { Polyline } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSpring,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { C } from '../theme';

const { width: W } = Dimensions.get('window');
const GUTTER = 20;
const CARD_W = W - GUTTER * 2;           // aligns with search bar / stat cards above
const RADIUS = 20;                        // matches HomeScreen RADIUS.lg (stat + promo cards)

const CYAN = '#22D3B0';                   // bright brand cyan for glows + accents
const TEAL = C.teal;                      // KnockMedic logo teal (#0FA37F)
const CHAMPAGNE = '#EAD9A6';

const PREVIEWS = [
  { icon: 'human-handsup', label: 'Full Body' },
  { icon: 'account-heart', label: 'Senior Care' },
  { icon: 'human-female',  label: "Women's Health" },
];

// Frosted-glass surface: real blur where supported, with a translucent base so it
// still reads as glass if the platform no-ops the blur.
function Glass({ style, borderColor = 'rgba(255,255,255,0.14)', intensity = 16, children }) {
  return (
    <View style={[styles.glass, { borderColor }, style]}>
      <BlurView
        intensity={intensity}
        tint="light"
        experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}

export default function MedicalPackagesBanner() {
  const [notified, setNotified] = useState(false);

  // 1) Slow horizontal drift of the ECG motif so it feels alive.
  const drift = useSharedValue(0);
  // 2) Pulsing "live/upcoming" dot inside the badge.
  const pulse = useSharedValue(0);
  // 3) Press-scale for the CTA.
  const press = useSharedValue(1);

  useEffect(() => {
    drift.value = withRepeat(withTiming(-26, { duration: 6500, easing: Easing.inOut(Easing.quad) }), -1, true);
    pulse.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, []);

  const ecgStyle = useAnimatedStyle(() => {
    'worklet';
    return { transform: [{ translateX: drift.value }] };
  });
  const dotStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      opacity: interpolate(pulse.value, [0, 1], [0.4, 1]),
      transform: [{ scale: interpolate(pulse.value, [0, 1], [0.85, 1.2]) }],
    };
  });
  const ctaStyle = useAnimatedStyle(() => {
    'worklet';
    return { transform: [{ scale: press.value }] };
  });

  return (
    <View style={styles.shadowWrap}>
      <View style={styles.card}>
        {/* Base multi-stop gradient: near-black teal → KnockMedic teal → deep navy */}
        <LinearGradient
          colors={['#0A1F1C', '#0D4034', '#081521']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Cyan glow in the top-right corner */}
        <View style={styles.cyanGlow} />
        {/* Soft radial highlight behind the badge/heading area */}
        <View style={styles.badgeGlow} />
        {/* Depth orb bottom-left */}
        <View style={styles.orbBottom} />

        {/* Animated ECG / heartbeat motif */}
        <Animated.View style={[styles.pulseWrap, ecgStyle]} pointerEvents="none">
          <Svg width={CARD_W + 40} height={72} viewBox="0 0 340 72" preserveAspectRatio="none">
            <Polyline
              points="0,36 50,36 64,36 72,14 82,60 92,36 140,36 168,36 179,9 191,63 203,36 250,36 300,36 340,36"
              fill="none"
              stroke={CYAN}
              strokeWidth={2}
              strokeOpacity={0.18}
            />
          </Svg>
        </Animated.View>

        {/* Diagonal sheen */}
        <LinearGradient
          colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.7, y: 0.6 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* Content */}
        <View style={styles.body}>
          {/* Badge — glass pill with pulsing dot */}
          <Glass style={styles.comingPill} borderColor="rgba(234,217,166,0.35)" intensity={22}>
            <Animated.View style={[styles.pulseDot, dotStyle]} />
            <Text style={styles.comingText}>COMING SOON</Text>
          </Glass>

          <Text style={styles.headline}>Medical Packages</Text>
          <Text style={styles.subtext}>
            Curated health packages tailored to you — launching soon.
          </Text>

          {/* Preview chips — glassmorphic, horizontally scrollable */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipScroll}
            contentContainerStyle={styles.chipRow}
          >
            {PREVIEWS.map((p) => (
              <Glass key={p.label} style={styles.chip}>
                <MaterialCommunityIcons name={p.icon} size={13} color={CYAN} />
                <Text style={styles.chipText}>{p.label}</Text>
              </Glass>
            ))}
          </ScrollView>

          {/* CTA — solid teal-gradient focal button with press-scale + glow */}
          <Animated.View style={[styles.ctaWrap, ctaStyle]}>
            <Pressable
              onPress={() => setNotified(true)}
              onPressIn={() => { press.value = withSpring(0.97, { damping: 15, stiffness: 320 }); }}
              onPressOut={() => { press.value = withSpring(1, { damping: 15, stiffness: 320 }); }}
              accessibilityRole="button"
              accessibilityLabel="Notify me when Medical Packages launch"
            >
              <LinearGradient
                colors={notified ? ['#34D399', '#0FA37F'] : [CYAN, TEAL]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.cta}
              >
                <Ionicons
                  name={notified ? 'checkmark-circle' : 'notifications'}
                  size={16}
                  color="#04241E"
                />
                <Text style={styles.ctaText}>{notified ? "We'll notify you" : 'Notify Me'}</Text>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadowWrap: {
    borderRadius: RADIUS,
    shadowColor: '#04231D',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },
  card: {
    borderRadius: RADIUS,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  cyanGlow: {
    position: 'absolute',
    top: -60,
    right: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(34,211,176,0.20)',
  },
  badgeGlow: {
    position: 'absolute',
    top: 4,
    left: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(15,163,127,0.16)',
  },
  orbBottom: {
    position: 'absolute',
    bottom: -80,
    left: -50,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(9,32,44,0.45)',
  },
  pulseWrap: { position: 'absolute', left: 0, right: 0, bottom: 24 },
  body: { paddingVertical: 26, paddingHorizontal: 22 },

  glass: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderRadius: 999,
  },
  comingPill: {
    alignSelf: 'flex-start',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 16,
  },
  pulseDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: CYAN },
  comingText: { fontSize: 10, fontWeight: '800', letterSpacing: 2, color: CHAMPAGNE },

  headline: { fontSize: 27, fontWeight: '900', color: '#F4FBF9', letterSpacing: -0.7 },
  subtext: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.7)',   // muted but ≥4.5:1 on the dark card
    lineHeight: 17,
    marginTop: 7,
    maxWidth: '94%',
  },

  chipScroll: { marginTop: 18, marginHorizontal: -2 },
  chipRow: { gap: 8, paddingHorizontal: 2, paddingRight: 12 },
  chip: { gap: 5, paddingHorizontal: 11, paddingVertical: 7 },
  chipText: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.9)', letterSpacing: 0.2 },

  ctaWrap: {
    alignSelf: 'flex-start',
    marginTop: 22,
    borderRadius: 14,
    shadowColor: TEAL,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 8,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    paddingHorizontal: 22,
    paddingVertical: 13,
  },
  ctaText: { fontSize: 14, fontWeight: '900', color: '#04241E', letterSpacing: 0.2 },
});
