/**
 * KnockMedic — Consult Doctors Screen
 * React Native / Expo (SDK 54, RN 0.81.5)
 * NativeWind v4 | Reanimated v3 | Expo Linear Gradient | Expo Blur
 *
 * Install deps:
 *   npx expo install expo-linear-gradient expo-blur
 */

import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Pressable,
  StatusBar,
  Dimensions,
  StyleSheet,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  withSpring,
  interpolate,
  Easing,
  FadeInDown,
  FadeInRight,
  SlideInRight,
  ZoomIn,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Design Tokens ──────────────────────────────────────────────────────────
import { C } from '../../theme';
// ─── Pulsing Dot Component ───────────────────────────────────────────────────
function PulseDot({ color = C.teal, size = 8 }) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.7);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.6, { duration: 800, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 800, easing: Easing.in(Easing.quad) })
      ),
      -1,
      false
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.2, { duration: 800 }),
        withTiming(0.7, { duration: 800 })
      ),
      -1,
      false
    );
  }, []);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <View style={{ width: size + 8, height: size + 8, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: size + 8,
            height: size + 8,
            borderRadius: (size + 8) / 2,
            backgroundColor: color,
          },
          ringStyle,
        ]}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

// ─── Specialty Pill ─────────────────────────────────────────────────────────
const SPECIALTIES = [
  { id: '1', icon: 'heart-pulse',        label: 'Cardiology', active: true },
  { id: '2', icon: 'brain',              label: 'Neurology' },
  { id: '3', icon: 'tooth-outline',      label: 'Dental' },
  { id: '4', icon: 'eye-outline',        label: 'Eye Care' },
  { id: '5', icon: 'bone',               label: 'Ortho' },
  { id: '6', icon: 'dna',                label: 'Genetics' },
  { id: '7', icon: 'human-pregnant',     label: 'Gynecology' },
  { id: '8', icon: 'baby-face-outline',  label: 'Pediatrics' },
];

function SpecialtyPill({ item, index }) {
  const [pressed, setPressed] = useState(false);
  const scale = useSharedValue(1);

  const handlePress = () => {
    scale.value = withSequence(
      withTiming(0.92, { duration: 80 }),
      withSpring(1, { damping: 12 })
    );
  };

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View entering={FadeInRight.delay(index * 60).springify()} style={animStyle}>
      <Pressable
        onPress={handlePress}
        style={[
          styles.specialtyPill,
          item.active && { borderColor: C.teal, backgroundColor: C.tealDim },
        ]}
      >
        <MaterialCommunityIcons name={item.icon} size={18} color={item.active ? C.teal : C.textSecondary} />
        <Text
          style={[
            styles.specialtyLabel,
            item.active && { color: C.teal },
          ]}
        >
          {item.label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

// ─── Available Now Card ──────────────────────────────────────────────────────
const AVAILABLE_DOCTORS = [
  {
    id: '1',
    name: 'Dr. Priya Sharma',
    spec: 'General Physician',
    rating: 4.9,
    reviews: 312,
    fee: '₹399',
    wait: '~2 min',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBcH0DLCuQBXJRHuBZYr4my8pPoCsXXq64wtTmSiRIBJmIxcHDMpjY1m9yY273EmrMJhMD96paU1Rdve6pQkamxtAdjptsdv92YWymem5KSP1J2PGbP4QQvcv2Cv1msC-IkQ9bPSChYosmhslzSD6XZaQL9de7WPWXvr94eFEEwU_TwKt1DSVkqFTrA9Ism0ftTmY1qCJ8dniZEVByEzrgxrIR6g1tSaO1L89tYnWwQxNoa1p9irV7fgaiPVzBPIOkBQ0QgwHZ2EI-6',
  },
  {
    id: '2',
    name: 'Dr. Rajat Gupta',
    spec: 'Internal Medicine',
    rating: 4.8,
    reviews: 278,
    fee: '₹450',
    wait: '~5 min',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAT6X5tusIQgk5DzTSl8vUbjsH89pSrKC0e9KIM79p3He-2-zszKrmH9ibXm3zTM4TOAz8hYhVmLXMeik69x4ne_NbLwcSYb9Fio24S4uND9L-SIKGxhUXsMugrJHIkKHxm8gRKHLs7-mRhOITpSNzbW4NwPg2xhuvx78qNmXjhfprnu9rdZEPj8rRe8mJwFr7YZIVg3cXK8BGzg-GtwgW003lUXjTSlhPrBtXzXzWGM0AYOofe3W2nmhlSfESH8Tn0jNGLV1FRtZTw',
  },
  {
    id: '3',
    name: 'Dr. Meera Nair',
    spec: 'Dermatologist',
    rating: 4.95,
    reviews: 421,
    fee: '₹599',
    wait: '~1 min',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBzCi3hjWxESn1vpIdn5d0Win8C_x2GyL0uVdaj8DVvMahh_bMFo_0bYY0a0XH-4CcSBGLBrBn43cTeoJCwbDOuNGvd1MHbII1w-B0ebRYMOXOf3t5nvv0p4Fvm9w8nRqfWGfUeLdFEq_hvGQgSBN-m-GDpLFDvTCm-lT3q4mqYReTq3OL9MPG4WXQfp9YhHCP_oUpxyK4UHTivl3IQTVIB3a1VT212qWDPwmtn25E_G7jjNSlTNBewQ46IE19_LtWUyMUmH3zYtec4',
  },
];

function AvailableNowCard({ doctor, index, onBook }) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePress = () => {
    scale.value = withSequence(
      withTiming(0.95, { duration: 80 }),
      withSpring(1, { damping: 10 })
    );
  };

  return (
    <Animated.View
      entering={FadeInRight.delay(index * 100).springify()}
      style={[animStyle, { marginRight: 14 }]}
    >
      <Pressable onPress={handlePress} style={styles.availableCard}>
        {/* Glow bg */}
        <LinearGradient
          colors={['rgba(45,126,255,0.06)', 'transparent']}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />

        {/* Avatar + online dot */}
        <View style={{ alignItems: 'center', marginBottom: 10 }}>
          <View style={styles.avatarWrapper}>
            <Image
              source={{ uri: doctor.avatar }}
              style={styles.avatarImg}
            />
            {/* Online badge */}
            <View style={styles.onlineBadge}>
              <PulseDot color={C.teal} size={6} />
            </View>
          </View>
        </View>

        <Text style={styles.cardDoctorName} numberOfLines={1}>{doctor.name}</Text>
        <Text style={styles.cardDoctorSpec} numberOfLines={1}>{doctor.spec}</Text>

        {/* Rating row */}
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={11} color={C.amber} />
          <Text style={styles.ratingText}>{doctor.rating}</Text>
          <Text style={styles.reviewCount}>({doctor.reviews})</Text>
        </View>

        {/* Wait time chip */}
        <View style={styles.waitChip}>
          <Ionicons name="flash" size={11} color={C.teal} />
          <Text style={styles.waitText}>{doctor.wait}</Text>
        </View>

        {/* Footer */}
        <View style={styles.cardFooter}>
          <Text style={styles.feeText}>{doctor.fee}</Text>
          <TouchableOpacity style={styles.callBtn} activeOpacity={0.8} onPress={onBook}>
            <LinearGradient
              colors={[C.teal, '#00A882']}
              style={styles.callBtnGrad}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.callBtnText}>Call Now</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── Top Consultant Card ─────────────────────────────────────────────────────
const TOP_CONSULTANTS = [
  {
    id: '1',
    name: 'Dr. Ankit Mehra',
    spec: 'Senior Cardiologist',
    exp: '18+ yrs',
    rating: 4.95,
    reviews: 892,
    fee: '₹799',
    online: true,
    tag: 'Top Rated',
    tagColor: C.amber,
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAd65JWE_2LrlvhTRIkIwo0AnAKPJU9PlFrONphYiAucHPA9afQHWVokuYlI90ybvx8It4FtAJl8TWF9qCkcVa8azH5-m4NoIpuhRKschRFzAGjvqrdinhYfmKCaBBjSlymPfmNx4tbJDoA2vLl2AvRyLcUcov4QQEbmhJsvj83-7ojXPYXd93fgA9nh75kbkYdq1k7wQNoqUp28lABWX0yRzxV1LBwbjdFIEHKC2UEZeemz9g29YohVqH9SrMDlZR1S7frio4RVePr',
  },
  {
    id: '2',
    name: 'Dr. Sarah Khan',
    spec: 'Endocrinologist',
    exp: '12+ yrs',
    rating: 4.89,
    reviews: 631,
    fee: '₹599',
    online: true,
    tag: 'Highly Recommended',
    tagColor: C.teal,
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBzCi3hjWxESn1vpIdn5d0Win8C_x2GyL0uVdaj8DVvMahh_bMFo_0bYY0a0XH-4CcSBGLBrBn43cTeoJCwbDOuNGvd1MHbII1w-B0ebRYMOXOf3t5nvv0p4Fvm9w8nRqfWGfUeLdFEq_hvGQgSBN-m-GDpLFDvTCm-lT3q4mqYReTq3OL9MPG4WXQfp9YhHCP_oUpxyK4UHTivl3IQTVIB3a1VT212qWDPwmtn25E_G7jjNSlTNBewQ46IE19_LtWUyMUmH3zYtec4',
  },
  {
    id: '3',
    name: 'Dr. Vikram Bose',
    spec: 'Neurologist',
    exp: '22+ yrs',
    rating: 4.97,
    reviews: 1203,
    fee: '₹999',
    online: false,
    tag: 'Expert',
    tagColor: C.primary,
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBcH0DLCuQBXJRHuBZYr4my8pPoCsXXq64wtTmSiRIBJmIxcHDMpjY1m9yY273EmrMJhMD96paU1Rdve6pQkamxtAdjptsdv92YWymem5KSP1J2PGbP4QQvcv2Cv1msC-IkQ9bPSChYosmhslzSD6XZaQL9de7WPWXvr94eFEEwU_TwKt1DSVkqFTrA9Ism0ftTmY1qCJ8dniZEVByEzrgxrIR6g1tSaO1L89tYnWwQxNoa1p9irV7fgaiPVzBPIOkBQ0QgwHZ2EI-6',
  },
];

function ConsultantCard({ doctor, index, onBook }) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePress = () => {
    scale.value = withSequence(
      withTiming(0.97, { duration: 80 }),
      withSpring(1, { damping: 12 })
    );
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 80).springify()}
      style={[animStyle, { marginBottom: 14 }]}
    >
      <Pressable onPress={handlePress} style={styles.consultantCard}>
        {/* Left accent line */}
        <View style={[styles.accentLine, { backgroundColor: doctor.tagColor }]} />

        <Image source={{ uri: doctor.avatar }} style={styles.consultantAvatar} />

        <View style={{ flex: 1, paddingLeft: 14 }}>
          {/* Name + Status */}
          <View style={styles.consultantHeader}>
            <Text style={styles.consultantName} numberOfLines={1}>{doctor.name}</Text>
            {doctor.online ? (
              <View style={styles.onlineChip}>
                <PulseDot size={5} color={C.teal} />
                <Text style={styles.onlineChipText}>Live</Text>
              </View>
            ) : (
              <View style={[styles.onlineChip, { backgroundColor: 'hsla(0, 0%, 100%, 0.80)' }]}>
                <Text style={[styles.onlineChipText, { color: C.textSecondary }]}>Offline</Text>
              </View>
            )}
          </View>

          <Text style={styles.consultantSpec}>{doctor.spec}</Text>

          {/* Tag pill */}
          <View style={[styles.tagPill, { borderColor: doctor.tagColor + '40', backgroundColor: doctor.tagColor + '12' }]}>
            <Text style={[styles.tagText, { color: doctor.tagColor }]}>{doctor.tag}</Text>
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="star" size={11} color={C.amber} />
              <Text style={styles.statVal}>{doctor.rating}</Text>
              <Text style={styles.statSub}>({doctor.reviews})</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <MaterialCommunityIcons name="briefcase-outline" size={11} color={C.textMuted} />
              <Text style={styles.statVal}>{doctor.exp}</Text>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.consultantFooter}>
            <View>
              <Text style={styles.feeLabel}>Consultation fee</Text>
              <Text style={styles.consultantFee}>{doctor.fee}</Text>
            </View>
            <TouchableOpacity activeOpacity={0.8} onPress={onBook}>
              <LinearGradient
                colors={[C.primary, '#1A5FCC']}
                style={styles.bookBtn}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.bookBtnText}>Book Now</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── How It Works Step ───────────────────────────────────────────────────────
function HowStep({ icon, label, subtitle, index, isLast }) {
  return (
    <Animated.View entering={FadeInDown.delay(index * 120).springify()} style={styles.howStep}>
      <View style={{ alignItems: 'center', flex: 1 }}>
        <LinearGradient
          colors={index === 2 ? [C.teal, '#00A882'] : [C.surface2, C.surface3]}
          style={styles.howIcon}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name={icon} size={24} color={index === 2 ? '#fff' : C.primary} />
        </LinearGradient>
        {!isLast && (
          <View style={styles.howConnector}>
            {[0, 1, 2].map(i => (
              <View key={i} style={styles.howDot} />
            ))}
          </View>
        )}
        <Text style={styles.howLabel}>{label}</Text>
        <Text style={styles.howSub}>{subtitle}</Text>
      </View>
    </Animated.View>
  );
}

// ─── Package Card ────────────────────────────────────────────────────────────
function PackageCard({ title, desc, price, originalPrice, colors, accentText, index }) {
  return (
    <Animated.View entering={ZoomIn.delay(index * 100).springify()} style={{ flex: 1 }}>
      <TouchableOpacity activeOpacity={0.9}>
        <LinearGradient
          colors={colors}
          style={styles.packageCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {accentText && (
            <View style={styles.packageBadge}>
              <Text style={styles.packageBadgeText}>{accentText}</Text>
            </View>
          )}
          <Text style={styles.packageTitle}>{title}</Text>
          <Text style={styles.packageDesc}>{desc}</Text>
          <View style={{ marginTop: 16 }}>
            {originalPrice && (
              <Text style={styles.packageOriginal}>{originalPrice}</Text>
            )}
            <Text style={styles.packagePrice}>{price}</Text>
          </View>
          <View style={styles.packageArrow}>
            <Ionicons name="arrow-forward" size={18} color="rgba(255,255,255,0.6)" />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function ConsultDoctorsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchText, setSearchText] = useState('');

  const searchScale = useSharedValue(1);
  const searchBorderOpacity = useSharedValue(0);

  const searchAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: searchScale.value }],
    borderColor: `rgba(45,126,255,${searchBorderOpacity.value})`,
    borderWidth: 1,
  }));

  const handleSearchFocus = () => {
    searchScale.value = withSpring(1.01, { damping: 15 });
    searchBorderOpacity.value = withTiming(0.6, { duration: 200 });
  };

  const handleSearchBlur = () => {
    searchScale.value = withSpring(1, { damping: 15 });
    searchBorderOpacity.value = withTiming(0, { duration: 200 });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />

      {/* ── Header ── */}
      <Animated.View entering={FadeInDown.duration(400)} style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.headerInner}>
          <TouchableOpacity
            onPress={() => navigation?.goBack()}
            style={styles.backBtn}
            activeOpacity={0.8}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="chevron-back" size={22} color={C.textPrimary} />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Consult Doctors</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <PulseDot size={5} color={C.teal} />
              <Text style={styles.headerSub}>1,240 doctors online</Text>
            </View>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIconBtn} activeOpacity={0.8} onPress={() => navigation?.navigate?.('NotificationScreen')}>
            <Ionicons name="notifications-outline" size={22} color={C.textPrimary} />
            {/* Unread badge */}
            <View style={styles.notifBadge} />
          </TouchableOpacity>
          <View style={styles.avatarSmall}>
            <Image
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCJwzjLjZBpE8yqzeKTk87g6Nkh4ICgnW5s-h22-H7FZd6Qu4cjy-imtKv8MxBF9nhr-t9phw5s58AUckUKvqJ7KKLf948XSQ32EC-LVvsuyCMQ6NWfbBwd2go2ihRh1mDfx0wKAnZJxZxrSiJXzVzEe28ujKT3E5mktKkexfxgSlYg73YvJdTYE7HPnJtzvNZuhxJ5uKdI7MXucTj99s3S8ssWQI3nA5AIEoUG49mClF9_jyCfFU_VYL2UlFKGKP8JmjHbOIBQhqpY' }}
              style={{ width: '100%', height: '100%', borderRadius: 20 }}
            />
          </View>
        </View>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40, maxWidth: 760, width: '100%', alignSelf: 'center' }]}
        bounces={true}
      >
        {/* ── Search Bar ── */}
        <Animated.View style={[styles.searchBar, searchAnimStyle]}>
          <Ionicons name="search" size={18} color={C.textMuted} style={{ marginRight: 10 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search doctors, specialties…"
            placeholderTextColor={C.textMuted}
            value={searchText}
            onChangeText={setSearchText}
            onFocus={handleSearchFocus}
            onBlur={handleSearchBlur}
          />
          <TouchableOpacity style={styles.filterChip} activeOpacity={0.8}>
            <Ionicons name="options-outline" size={13} color={C.primary} />
            <Text style={styles.filterChipText}>Filter</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Hero Banner ── */}
        <Animated.View entering={FadeInDown.delay(80).springify()} style={{ marginBottom: 28 }}>
          <LinearGradient
            colors={['#0C2B6E', '#0A3D5C', '#073D3A']}
            style={styles.heroBanner}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {/* Decorative blobs */}
            <View style={[styles.heroBlob, { top: -30, right: -30, width: 130, height: 130, backgroundColor: 'rgba(45,126,255,0.15)' }]} />
            <View style={[styles.heroBlob, { bottom: -20, left: 60, width: 90, height: 90, backgroundColor: 'rgba(0,212,170,0.12)' }]} />

            <View style={styles.heroBadge}>
              <Ionicons name="flash" size={12} color={C.teal} />
              <Text style={styles.heroBadgeText}>Instant Connect</Text>
            </View>

            <Text style={styles.heroHeadline}>Talk to a Doctor{'\n'}in 60 Seconds</Text>
            <Text style={styles.heroSub}>Verified specialists. Real prescriptions. Always on.</Text>

            <View style={styles.heroFeatures}>
              {['500+ Verified Doctors', '15 Specialties', '24×7 Available'].map((f, i) => (
                <View key={i} style={styles.heroFeatureRow}>
                  <Ionicons name="checkmark-circle" size={14} color={C.teal} style={{ marginRight: 7 }} />
                  <Text style={styles.heroFeatureText}>{f}</Text>
                </View>
              ))}
            </View>

            <View style={styles.heroStats}>
              <View style={styles.heroStat}>
                <Text style={styles.heroStatNum}>2 min</Text>
                <Text style={styles.heroStatLabel}>Avg. Wait</Text>
              </View>
              <View style={styles.heroStatDiv} />
              <View style={styles.heroStat}>
                <Text style={styles.heroStatNum}>98%</Text>
                <Text style={styles.heroStatLabel}>Satisfaction</Text>
              </View>
              <View style={styles.heroStatDiv} />
              <View style={styles.heroStat}>
                <Text style={styles.heroStatNum}>50K+</Text>
                <Text style={styles.heroStatLabel}>Consults Done</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.heroCTA} activeOpacity={0.85} onPress={() => navigation?.navigate?.('DoctorsScreen')}>
              <LinearGradient
                colors={[C.teal, '#00A882']}
                style={styles.heroCTAGrad}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name="videocam" size={18} color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.heroCTAText}>Book Video Call Now</Text>
              </LinearGradient>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>

        {/* ── Specialties ── */}
        <Animated.View entering={FadeInDown.delay(120).springify()} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Specialties</Text>
            <TouchableOpacity>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}><Text style={styles.seeAll}>See All</Text><Ionicons name="chevron-forward" size={13} color={C.primary} /></View>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20 }}>
            {SPECIALTIES.map((item, i) => (
              <SpecialtyPill key={item.id} item={item} index={i} />
            ))}
          </ScrollView>
        </Animated.View>

        {/* ── Available Now ── */}
        <Animated.View entering={FadeInDown.delay(160).springify()} style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <PulseDot size={8} color={C.teal} />
              <Text style={styles.sectionTitle}>Available Now</Text>
            </View>
            <TouchableOpacity>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}><Text style={styles.seeAll}>See All</Text><Ionicons name="chevron-forward" size={13} color={C.primary} /></View>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20 }}>
            {AVAILABLE_DOCTORS.map((doc, i) => (
              <AvailableNowCard key={doc.id} doctor={doc} index={i} onBook={() => navigation?.navigate?.('DoctorsScreen')} />
            ))}
          </ScrollView>
        </Animated.View>

        {/* ── Top Consultants ── */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Consultants</Text>
            <TouchableOpacity>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}><Text style={styles.seeAll}>See All</Text><Ionicons name="chevron-forward" size={13} color={C.primary} /></View>
            </TouchableOpacity>
          </View>
          {TOP_CONSULTANTS.map((doc, i) => (
            <ConsultantCard key={doc.id} doctor={doc} index={i} onBook={() => navigation?.navigate?.('DoctorsScreen')} />
          ))}
        </Animated.View>

        {/* ── Premium Packages ── */}
        <Animated.View entering={FadeInDown.delay(220).springify()} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Premium Packages</Text>
            <TouchableOpacity>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}><Text style={styles.seeAll}>View All</Text><Ionicons name="chevron-forward" size={13} color={C.primary} /></View>
            </TouchableOpacity>
          </View>
          <View style={{ flexDirection: 'row', gap: 14 }}>
            <PackageCard
              index={0}
              title="3-Session Pack"
              desc="30 day validity"
              price="₹999"
              originalPrice="₹1,499"
              accentText="33% OFF"
              colors={['#3061cc', '#6083ca']}
            />
            <PackageCard
              index={1}
              title="Unlimited Monthly"
              desc="Best for families"
              price="₹2,499"
              colors={['#394ae9', '#073528']}
            />
          </View>
        </Animated.View>

        {/* ── How It Works ── */}
        <Animated.View entering={FadeInDown.delay(240).springify()} style={[styles.section, { marginBottom: 40 }]}>
          <Text style={[styles.sectionTitle, { textAlign: 'center', marginBottom: 24 }]}>How It Works</Text>
          <View style={styles.howRow}>
            <HowStep index={0} icon="search" label="Find Doctor" subtitle="Search by specialty" isLast={false} />
            <HowStep index={1} icon="card" label="Pay Securely" subtitle="UPI / Cards / Wallets" isLast={false} />
            <HowStep index={2} icon="videocam" label="Start Call" subtitle="HD video consult" isLast />
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.bg,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 16,
    backgroundColor: C.bg,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  headerInner: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.surface2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: C.textPrimary,
    letterSpacing: -0.3,
  },
  headerSub: {
    fontSize: 12,
    color: C.teal,
    fontWeight: '500',
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerIconBtn: { position: 'relative', padding: 4 },
  notifBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.errorRed,
    borderWidth: 1.5,
    borderColor: C.bg,
  },
  avatarSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: C.primary,
  },

  // Scroll
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },

  // Search
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 13,
    marginBottom: 24,
  },
  searchInput: {
    flex: 1,
    color: C.textPrimary,
    fontSize: 15,
    fontWeight: '400',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.primaryGlow,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.borderActive,
  },
  filterChipText: {
    color: C.primary,
    fontSize: 12,
    fontWeight: '600',
  },

  // Hero
  heroBanner: {
    borderRadius: 24,
    padding: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(45,126,255,0.2)',
  },
  heroBlob: {
    position: 'absolute',
    borderRadius: 999,
    // blur approximated via opacity
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,212,170,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(0,212,170,0.35)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 14,
  },
  heroBadgeText: { color: C.teal, fontSize: 12, fontWeight: '700' },
  heroHeadline: {
    fontSize: 28,
    fontWeight: '800',
    color: C.textPrimary,
    lineHeight: 34,
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  heroSub: { color: 'rgba(200,215,240,0.75)', fontSize: 14, marginBottom: 18, lineHeight: 20 },
  heroFeatures: { marginBottom: 20, gap: 6 },
  heroFeatureRow: { flexDirection: 'row', alignItems: 'center' },
  heroFeatureText: { color: 'rgba(180,200,235,0.8)', fontSize: 13, fontWeight: '500' },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    padding: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  heroStat: { flex: 1, alignItems: 'center' },
  heroStatNum: { color: C.textPrimary, fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  heroStatLabel: { color: C.textSecondary, fontSize: 11, marginTop: 2 },
  heroStatDiv: { width: 1, height: 32, backgroundColor: 'rgba(255,255,255,0.1)' },
  heroCTA: { borderRadius: 16, overflow: 'hidden' },
  heroCTAGrad: {
    flexDirection: 'row',
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  heroCTAText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: -0.2 },

  // Section
  section: { marginBottom: 28 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: { color: C.textPrimary, fontSize: 18, fontWeight: '700', letterSpacing: -0.3 },
  seeAll: { color: C.primary, fontSize: 13, fontWeight: '600' },

  // Specialty Pill
  specialtyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: C.surface1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.border,
    marginRight: 10,
  },
  specialtyLabel: { color: C.textSecondary, fontSize: 13, fontWeight: '600' },

  // Available Card
  availableCard: {
    width: 160,
    backgroundColor: C.surface1,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },
  avatarWrapper: { position: 'relative', width: 64, height: 64 },
  avatarImg: { width: 64, height: 64, borderRadius: 18 },
  onlineBadge: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: C.surface1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardDoctorName: { color: C.textPrimary, fontSize: 13, fontWeight: '700', textAlign: 'center', marginBottom: 2 },
  cardDoctorSpec: { color: C.textSecondary, fontSize: 11, textAlign: 'center', marginBottom: 8 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, marginBottom: 8 },
  ratingText: { color: C.textPrimary, fontSize: 12, fontWeight: '700' },
  reviewCount: { color: C.textMuted, fontSize: 11 },
  waitChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,212,170,0.1)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(0,212,170,0.2)',
    marginBottom: 12,
  },
  waitText: { color: C.teal, fontSize: 11, fontWeight: '600' },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  feeText: { color: C.textPrimary, fontSize: 14, fontWeight: '800' },
  callBtn: { borderRadius: 10, overflow: 'hidden' },
  callBtnGrad: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  callBtnText: { color: '#fff', fontSize: 11, fontWeight: '700' },

  // Consultant Card
  consultantCard: {
    flexDirection: 'row',
    backgroundColor: C.surface1,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },
  accentLine: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, borderRadius: 3 },
  consultantAvatar: { width: 80, height: 80, borderRadius: 18 },
  consultantHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 },
  consultantName: { color: C.textPrimary, fontSize: 15, fontWeight: '700', flex: 1, marginRight: 8 },
  onlineChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,212,170,0.12)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
  },
  onlineChipText: { color: C.teal, fontSize: 11, fontWeight: '700' },
  consultantSpec: { color: C.textSecondary, fontSize: 12, marginBottom: 8 },
  tagPill: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 10,
  },
  tagText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statIcon: { fontSize: 11 },
  statVal: { color: C.textPrimary, fontSize: 12, fontWeight: '700' },
  statSub: { color: C.textMuted, fontSize: 11 },
  statDivider: { width: 1, height: 14, backgroundColor: C.border, marginHorizontal: 10 },
  consultantFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  feeLabel: { color: C.textMuted, fontSize: 10, marginBottom: 2 },
  consultantFee: { color: C.primary, fontSize: 18, fontWeight: '800' },
  bookBtn: { borderRadius: 12, overflow: 'hidden' },
  bookBtnText: { color: '#fff', fontSize: 13, fontWeight: '700', paddingHorizontal: 18, paddingVertical: 9 },

  // Packages
  packageCard: {
    borderRadius: 20,
    padding: 18,
    minHeight: 150,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    position: 'relative',
  },
  packageBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,179,71,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,179,71,0.4)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 10,
  },
  packageBadgeText: { color: C.amber, fontSize: 10, fontWeight: '800' },
  packageTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '700', marginBottom: 4 },
  packageDesc: { color: 'rgba(200,215,240,0.6)', fontSize: 12 },
  packageOriginal: { color: 'rgba(200,215,240,0.4)', fontSize: 12, textDecorationLine: 'line-through', marginBottom: 2 },
  packagePrice: { color: C.textPrimary, fontSize: 24, fontWeight: '800' },
  packageArrow: { position: 'absolute', bottom: 14, right: 14 },

  // How it works
  howRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  howStep: { flex: 1, alignItems: 'center' },
  howIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  howConnector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
    position: 'absolute',
    right: -20,
    top: 22,
  },
  howDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: C.border },
  howLabel: { color: C.textPrimary, fontSize: 12, fontWeight: '700', textAlign: 'center', marginBottom: 4 },
  howSub: { color: C.textMuted, fontSize: 11, textAlign: 'center' },
});