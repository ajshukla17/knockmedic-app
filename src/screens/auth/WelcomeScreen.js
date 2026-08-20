/**
 * WelcomeScreen.js
 * First screen of the auth flow (after the splash).
 * Art direction: "the pulse of care" — a heart-monitor sweep is the signature,
 * on a warm near-white canvas with a Blue/Teal/Red brand system.
 * Fully responsive: sizing scales to the viewport, layout keeps balanced
 * top/bottom gaps on every screen size, and it scrolls when space is tight.
 */

import React, { useEffect, useRef, useMemo } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Animated,
  Easing,
  StyleSheet,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { KnockMedicLogo } from "../../components/KnockMedicLogo";
import { C } from "../../theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);

// ── Brand system (local to the welcome art direction) ────────────────────────
const CANVAS = "#F6F8F7";  // warm near-white, faint green tint
const INK    = "#0A2540";  // deep clinical navy
const BLUE   = C.primary;  // #0B5FE0 — primary action / trust
const TEAL   = C.green;    // #0FA37F — brand / vitals energy
const RED    = "#FF4D4F";  // emergency / the medical "+"
const ECG_D  = "M0 35 H70 L82 35 L90 14 L100 56 L110 35 L128 35 L138 26 L146 44 L156 35 H360";

const FEATURES = [
  { lib: "mci", icon: "ambulance", grad: [RED, "#E11D48"],  title: "Ambulance",    desc: "Live GPS tracking" },
  { lib: "ion", icon: "videocam",  grad: [BLUE, "#0842B0"], title: "Video Doctor", desc: "Online in 3 min" },
  { lib: "mci", icon: "pill",      grad: [TEAL, "#0C7E62"], title: "Medicine",     desc: "30-min delivery" },
];

const STATS = [
  { value: "4.9", unit: "★", label: "App Rating" },
  { value: "50K", unit: "+", label: "Patients" },
  { value: "3", unit: "min", label: "Avg. Response" },
];

const AVATARS = [
  { initials: "S", bg: TEAL },
  { initials: "R", bg: BLUE },
  { initials: "A", bg: "#6366F1" },
  { initials: "P", bg: RED },
];

const FeatureIcon = ({ f, size }) =>
  f.lib === "mci" ? (
    <MaterialCommunityIcons name={f.icon} size={size} color="#fff" />
  ) : (
    <Ionicons name={f.icon} size={size} color="#fff" />
  );

export default function WelcomeScreen({ navigation }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Responsive scale helpers (base = iPhone 11 / 375×812).
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const sw = clamp(width / 375, 0.85, 1.35);          // width scale (bounded for tablets)
  const ms = (n, f = 0.5) => n + (n * sw - n) * f;    // moderate scale
  const isShort = height < 720;
  const isCompact = width < 360;

  const D = useMemo(() => ({
    hero: clamp(height * 0.29, 180, 340),
    h1: clamp(ms(32), 26, 42),
    body: clamp(ms(14), 13, 17),
    gap: clamp(ms(20), 14, 30),           // vertical rhythm between blocks
    logoMark: clamp(ms(40), 34, 52),
    logoFont: clamp(ms(22), 19, 28),
    featIcon: clamp(ms(46), 42, 58),
    statVal: clamp(ms(22), 19, 28),
    avatar: clamp(ms(30), 26, 38),
    radius: clamp(ms(28), 22, 34),
  }), [width, height]);

  const s = useMemo(() => makeStyles(D, isCompact), [D, isCompact]);

  // ── Animations ──
  const logoAnim = useRef(new Animated.Value(0)).current;
  const heroAnim = useRef(new Animated.Value(0)).current;
  const headAnim = useRef(new Animated.Value(0)).current;
  const featAnim = useRef(new Animated.Value(0)).current;
  const btnAnim  = useRef(new Animated.Value(0)).current;
  const pulse    = useRef(new Animated.Value(1)).current;
  const sweep    = useRef(new Animated.Value(0)).current;
  const floatA   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(110, [
      Animated.timing(logoAnim, { toValue: 1, duration: 500, easing: Easing.out(Easing.back(1.2)), useNativeDriver: true }),
      Animated.timing(heroAnim, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(headAnim, { toValue: 1, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(featAnim, { toValue: 1, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(btnAnim,  { toValue: 1, duration: 380, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.025, duration: 950, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 950, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(sweep, { toValue: 1, duration: 2000, easing: Easing.linear, useNativeDriver: false })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatA, { toValue: 1, duration: 1700, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(floatA, { toValue: 0, duration: 1700, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const slideUp = (a, dist = 20) => ({
    opacity: a,
    transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [dist, 0] }) }],
  });
  const logoStyle = { opacity: logoAnim, transform: [{ scale: logoAnim.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1] }) }] };
  const sweepOffset = sweep.interpolate({ inputRange: [0, 1], outputRange: [0, -430] });
  const floatUp = floatA.interpolate({ inputRange: [0, 1], outputRange: [0, -7] });
  const floatDown = floatA.interpolate({ inputRange: [0, 1], outputRange: [0, 7] });

  return (
    <SafeAreaView style={s.safe} edges={["top", "bottom"]}>
      <StatusBar barStyle="dark-content" backgroundColor={CANVAS} />

      {/* Warm canvas + restrained brand-tinted glows */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={[s.glow, { top: -110, left: -80, backgroundColor: "rgba(15,163,127,0.10)" }]} />
        <View style={[s.glow, { top: 120, right: -100, width: 220, height: 220, borderRadius: 110, backgroundColor: "rgba(11,95,224,0.08)" }]} />
        <View style={[s.glow, { bottom: -60, left: 40, width: 180, height: 180, borderRadius: 90, backgroundColor: "rgba(255,77,79,0.05)" }]} />
      </View>

      <Animated.ScrollView
        contentContainerStyle={[s.scroll, { paddingBottom: D.gap * 0.8 }]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* ── TOP: header ── */}
        <View style={s.headerRow}>
          <Animated.View style={logoStyle}>
            <KnockMedicLogo markSize={D.logoMark} fontSize={D.logoFont} />
          </Animated.View>
          <View style={s.statusPill}>
            <View style={s.statusDot} />
            <Text style={s.statusText}>247 online</Text>
          </View>
        </View>

        {/* ── MIDDLE: hero + copy + proof (grows to balance the gaps) ── */}
        <View style={s.middle}>
          {/* Hero */}
          <Animated.View style={[s.hero, slideUp(heroAnim, 26)]}>
            <Image source={require("../../assets/images/Doctor.png")} style={s.heroImg} resizeMode="cover" />
            <LinearGradient colors={["rgba(6,26,54,0)", "rgba(6,26,54,0.25)", "rgba(6,26,54,0.9)"]} style={StyleSheet.absoluteFill} />

            <View style={s.ecgWrap} pointerEvents="none">
              <Svg width="100%" height="70" viewBox="0 0 360 70" preserveAspectRatio="none">
                <Path d={ECG_D} stroke={TEAL} strokeWidth={1.5} fill="none" opacity={0.35} strokeLinecap="round" strokeLinejoin="round" />
                <AnimatedPath d={ECG_D} stroke="#5FF0C6" strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={[26, 620]} strokeDashoffset={sweepOffset} />
              </Svg>
            </View>

            <Animated.View style={[s.chip, s.chipTop, { transform: [{ translateY: floatUp }] }]}>
              <View style={[s.chipDot, { backgroundColor: TEAL }]} />
              <Text style={s.chipText}>Dr. Mehta is online</Text>
            </Animated.View>
            <Animated.View style={[s.chip, s.chipMid, { transform: [{ translateY: floatDown }] }]}>
              <MaterialCommunityIcons name="ambulance" size={14} color={RED} />
              <Text style={s.chipText}>Ambulance · ETA 4 min</Text>
            </Animated.View>

            <View style={s.ratingBadge}>
              <Ionicons name="star" size={12} color="#FFC53D" />
              <Text style={s.ratingText}>4.9 · 12k reviews</Text>
            </View>
          </Animated.View>

          {/* Eyebrow + headline */}
          <Animated.View style={[s.headBlock, slideUp(headAnim)]}>
            <View style={s.eyebrow}>
              <View style={s.eyebrowDot} />
              <Text style={s.eyebrowText}>24/7 EMERGENCY HEALTHCARE</Text>
            </View>
            <Text style={s.headline}>
              Emergency care,{"\n"}
              <Text style={s.headlineAccent}>at your doorstep.</Text>
            </Text>
            <Text style={s.subtext}>Doctors, ambulances, and medicine — all within minutes. Your health, our priority.</Text>
          </Animated.View>

          {/* Vitals-monitor stat strip */}
          <Animated.View style={[s.statsRow, slideUp(headAnim)]}>
            {STATS.map((st, i) => (
              <React.Fragment key={st.label}>
                {i > 0 && <View style={s.statDivider} />}
                <View style={s.statItem}>
                  <View style={s.statValueRow}>
                    <Text style={s.statValue}>{st.value}</Text>
                    <Text style={s.statUnit}>{st.unit}</Text>
                  </View>
                  <Text style={s.statLabel}>{st.label}</Text>
                </View>
              </React.Fragment>
            ))}
          </Animated.View>

          {/* Feature tiles — hidden on very short screens to preserve rhythm */}
          {!isShort && (
            <Animated.View style={[s.features, slideUp(featAnim)]}>
              {FEATURES.map((f) => (
                <View key={f.title} style={s.featureCard}>
                  <LinearGradient colors={f.grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.featureIconWrap}>
                    <FeatureIcon f={f} size={Math.round(D.featIcon * 0.48)} />
                  </LinearGradient>
                  <Text style={s.featureTitle}>{f.title}</Text>
                  <Text style={s.featureDesc}>{f.desc}</Text>
                </View>
              ))}
            </Animated.View>
          )}

          {/* Social proof */}
          <Animated.View style={[s.proofRow, slideUp(featAnim)]}>
            <View style={s.avatarStack}>
              {AVATARS.map((a, i) => (
                <View key={i} style={[s.avatar, { backgroundColor: a.bg, marginLeft: i === 0 ? 0 : -D.avatar * 0.33, zIndex: AVATARS.length - i }]}>
                  <Text style={s.avatarText}>{a.initials}</Text>
                </View>
              ))}
            </View>
            <Text style={s.proofText}>
              Trusted by <Text style={s.proofStrong}>50,000+</Text> patients
            </Text>
          </Animated.View>
        </View>

        {/* ── BOTTOM: CTAs + trust ── */}
        <Animated.View style={[s.btnBlock, slideUp(btnAnim)]}>
          <Animated.View style={{ transform: [{ scale: pulse }] }}>
            <TouchableOpacity style={s.btnPrimaryWrap} activeOpacity={0.85} onPress={() => navigation.navigate("CreateAccount")}>
              <LinearGradient colors={[BLUE, "#0842B0"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.btnPrimary}>
                <Text style={s.btnPrimaryText}>Get Started — It's Free</Text>
                <View style={s.btnArrowChip}>
                  <Ionicons name="arrow-forward" size={17} color={BLUE} />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity style={s.btnSecondary} activeOpacity={0.75} onPress={() => navigation.navigate("Login")}>
            <Text style={s.btnSecondaryText}>Already have an account? </Text>
            <Text style={s.btnSecondaryAccent}>Sign In</Text>
          </TouchableOpacity>

          <View style={s.trustRow}>
            <Ionicons name="lock-closed" size={12} color={C.muted} />
            <Text style={s.trustText}>Secure · HIPAA Compliant · 24/7 Support</Text>
          </View>
        </Animated.View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const CARD = "rgba(255,255,255,0.86)";

// Styles are built from the responsive scale `D` so every dimension adapts.
function makeStyles(D, isCompact) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: CANVAS },
    scroll: { flexGrow: 1, justifyContent: "space-between", paddingHorizontal: isCompact ? 16 : 22, paddingTop: D.gap * 0.5 },
    glow: { position: "absolute", width: 260, height: 260, borderRadius: 130 },

    // Header
    headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    statusPill: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(15,163,127,0.10)", borderWidth: 1, borderColor: "rgba(15,163,127,0.25)", borderRadius: 99, paddingHorizontal: 11, paddingVertical: 5 },
    statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: TEAL },
    statusText: { color: "#0C7E62", fontSize: 11, fontWeight: "800", letterSpacing: 0.2 },

    // Middle group — grows so top/bottom gaps stay balanced
    middle: { flexShrink: 1, justifyContent: "center", paddingVertical: D.gap * 0.5 },

    // Hero
    hero: { height: D.hero, borderRadius: D.radius, overflow: "hidden", backgroundColor: "#DDE6EA", elevation: 9, shadowColor: "#06223F", shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.2, shadowRadius: 28 },
    heroImg: { width: "100%", height: "100%" },
    ecgWrap: { position: "absolute", left: 0, right: 0, bottom: 58, height: 70 },
    chip: { position: "absolute", flexDirection: "row", alignItems: "center", gap: 7, backgroundColor: "rgba(255,255,255,0.95)", borderRadius: 99, paddingHorizontal: 12, paddingVertical: 7, elevation: 4, shadowColor: "#06223F", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 10 },
    chipTop: { top: 16, left: 14 },
    chipMid: { top: 62, right: 14 },
    chipDot: { width: 8, height: 8, borderRadius: 4 },
    chipText: { fontSize: 11.5, fontWeight: "700", color: INK },
    ratingBadge: { position: "absolute", bottom: 16, left: 16, flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "rgba(10,37,64,0.55)", borderWidth: 1, borderColor: "rgba(255,255,255,0.18)", borderRadius: 99, paddingHorizontal: 11, paddingVertical: 6 },
    ratingText: { color: "#fff", fontSize: 11, fontWeight: "700", letterSpacing: 0.2 },

    // Eyebrow + headline
    headBlock: { marginTop: D.gap, alignItems: "center" },
    eyebrow: { flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 12, backgroundColor: "rgba(255,77,79,0.08)", borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5 },
    eyebrowDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: RED },
    eyebrowText: { fontSize: 10.5, fontWeight: "800", letterSpacing: 1.6, color: RED },
    headline: { fontSize: D.h1, fontWeight: "900", color: INK, textAlign: "center", lineHeight: D.h1 * 1.22, letterSpacing: -0.8 },
    headlineAccent: { color: TEAL },
    subtext: { marginTop: 12, fontSize: D.body, color: "#51637A", textAlign: "center", lineHeight: D.body * 1.5, paddingHorizontal: 6 },

    // Stats
    statsRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: D.gap, backgroundColor: CARD, borderWidth: 1, borderColor: "rgba(255,255,255,0.9)", borderRadius: 20, paddingVertical: 15, elevation: 2, shadowColor: "#06223F", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 16 },
    statItem: { flex: 1, alignItems: "center" },
    statValueRow: { flexDirection: "row", alignItems: "flex-start" },
    statValue: { fontSize: D.statVal, fontWeight: "900", color: INK, letterSpacing: -0.5, fontVariant: ["tabular-nums"] },
    statUnit: { fontSize: 12, fontWeight: "800", color: TEAL, marginTop: 3, marginLeft: 1 },
    statLabel: { marginTop: 3, fontSize: 10, color: "#7C8AA0", fontWeight: "700", letterSpacing: 0.4, textTransform: "uppercase" },
    statDivider: { width: 1, height: 32, backgroundColor: "#E7ECEA" },

    // Features
    features: { flexDirection: "row", gap: 10, marginTop: D.gap },
    featureCard: { flex: 1, backgroundColor: CARD, borderWidth: 1, borderColor: "rgba(255,255,255,0.95)", borderRadius: 20, paddingVertical: 16, paddingHorizontal: 8, alignItems: "center", elevation: 2, shadowColor: "#06223F", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.07, shadowRadius: 9 },
    featureIconWrap: { width: D.featIcon, height: D.featIcon, borderRadius: 15, alignItems: "center", justifyContent: "center", marginBottom: 9 },
    featureTitle: { fontSize: 12, fontWeight: "800", color: INK, textAlign: "center" },
    featureDesc: { marginTop: 3, fontSize: 10, color: "#7C8AA0", textAlign: "center" },

    // Social proof
    proofRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginTop: D.gap },
    avatarStack: { flexDirection: "row", alignItems: "center" },
    avatar: { width: D.avatar, height: D.avatar, borderRadius: D.avatar / 2, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: CANVAS },
    avatarText: { color: "#fff", fontSize: 12, fontWeight: "800" },
    proofText: { fontSize: 13, color: "#51637A", fontWeight: "600" },
    proofStrong: { color: INK, fontWeight: "900" },

    // Buttons
    btnBlock: { gap: 12, marginTop: D.gap },
    btnPrimaryWrap: { borderRadius: 18, elevation: 10, shadowColor: BLUE, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.4, shadowRadius: 20 },
    btnPrimary: { borderRadius: 18, paddingVertical: 16, paddingLeft: 26, paddingRight: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    btnPrimaryText: { color: "#fff", fontSize: clampFont(D.body + 2), fontWeight: "800", letterSpacing: 0.3 },
    btnArrowChip: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" },
    btnSecondary: { flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 14, borderRadius: 18, borderWidth: 1, borderColor: "#E3E9E7", backgroundColor: "rgba(255,255,255,0.6)" },
    btnSecondaryText: { color: "#51637A", fontSize: 14, fontWeight: "500" },
    btnSecondaryAccent: { color: BLUE, fontSize: 14, fontWeight: "800" },

    // Trust
    trustRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 4 },
    trustText: { color: C.muted, fontSize: 10.5, letterSpacing: 0.2, fontWeight: "600" },
  });
}

const clampFont = (n) => Math.max(15, Math.min(18, n));
