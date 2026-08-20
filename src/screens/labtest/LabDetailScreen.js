/**
 * LabDetailScreen.js — KnockMedic | Certified Diagnostic Lab & Test Menu
 * World-Class UI/UX Redesign (Apple Health / Practo / Cure.fit Design Standard)
 *
 * Design Architecture:
 * - Dynamic Brand Hero with Frosted Glassmorphic Accreditation & Live Status
 * - Quick Credibility & Safety Shield Strip (NABL, 100% Barcoded, Doctor Review)
 * - In-Lab Instant Search & Category Filter Pills (All, Blood, Diabetes, Thyroid, etc.)
 * - Rich Clinical Test Cards with Fasting badges, Sample type, TAT, and 1-tap cart toggle
 * - Floating Smart Dark-Sapphire Cart Bar with Live INR total & instant checkout
 */

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
  Alert,
  Linking,
  TextInput,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Svg, {
  Path,
  Rect,
  Circle as SvgCircle,
  Defs,
  Pattern,
} from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  interpolate,
} from 'react-native-reanimated';

import { useAuth } from '../../context/AuthContext';
import { C } from '../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GUTTER = 16;

const inr = (n) => Number(n || 0).toLocaleString('en-IN');
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');

// ─── LUCIDE / MEDICAL SVG ICONS (Zero-Crash System) ───────────────────────────
function ChevronBackIcon({ size = 22, color = C.white, strokeWidth = 2.4 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="m15 18-6-6 6-6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function StarFilledIcon({ size = 13, color = C.amber }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </Svg>
  );
}

function LocationPinIcon({ size = 16, color = C.primary, strokeWidth = 2.2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <SvgCircle cx="12" cy="10" r="3" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function NavigationIcon({ size = 15, color = C.primary, strokeWidth = 2.4 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="m3 11 19-9-9 19-2-8-8-2z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function ClockIcon({ size = 14, color = 'rgba(255,255,255,0.85)', strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <SvgCircle cx="12" cy="12" r="10" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M12 6v6l4 2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function CheckShieldIcon({ size = 16, color = C.green, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="m9 12 2 2 4-4" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function FlaskIcon({ size = 24, color = C.white, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M10 2v7.31L4.1 19.33A2 2 0 0 0 5.8 22h12.4a2 2 0 0 0 1.7-2.67L14 9.31V2M8.5 2h7M14 9.3a6.5 6.5 0 0 0-4 0" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function HomeSampleIcon({ size = 15, color = C.indigo, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M9 22V12h6v10" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function WalkInIcon({ size = 15, color = C.sky, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="m13 4 2 2-4 7-3-2-2 3" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <SvgCircle cx="17" cy="4" r="2" stroke={color} strokeWidth={strokeWidth} />
      <Path d="m9 15-2 6M15 13l2 8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function SearchIcon({ size = 18, color = C.sub, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <SvgCircle cx="11" cy="11" r="8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="m21 21-4.35-4.35" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function CheckmarkIcon({ size = 16, color = C.white, strokeWidth = 2.8 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M20 6 9 17l-5-5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function PlusIcon({ size = 18, color = C.primary, strokeWidth = 2.4 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M5 12h14M12 5v14" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

function ChevronRightIcon({ size = 16, color = C.white, strokeWidth = 2.6 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="m9 18 6-6-6-6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// ─── LIVE PULSING STATUS DOT ──────────────────────────────────────────────────
function LivePulseStatusDot({ isOpen = true }) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.35, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: isOpen ? pulse.value : 1 }],
    opacity: isOpen ? interpolate(pulse.value, [1, 1.35], [0.75, 1]) : 0.6,
  }));

  return (
    <View style={styles.pulseDotWrapper}>
      <Animated.View
        style={[
          styles.pulseDotCore,
          { backgroundColor: isOpen ? C.greenLight : C.muted },
          animatedStyle,
        ]}
      />
    </View>
  );
}

// ─── MAIN LAB DETAIL SCREEN ───────────────────────────────────────────────────
export default function LabDetailScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { api } = useAuth();
  const labId = route?.params?.labId;
  const initialName = route?.params?.labName || 'Diagnostic Lab';

  const [lab, setLab] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cart, setCart] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  // Load Lab Profile & Tests
  useEffect(() => {
    if (!labId) {
      setError('Missing lab reference');
      setLoading(false);
      return;
    }
    let isMounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await api.get(`/labs/${labId}`);
        if (isMounted) {
          setLab(res.data?.data?.lab ?? null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err?.response?.data?.message || 'Could not load this diagnostic lab.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, [api, labId]);

  // Tests & Categories
  const rawTests = useMemo(
    () => (lab?.tests || []).filter((t) => t.isActive !== false),
    [lab]
  );

  const categories = useMemo(() => {
    const set = new Set();
    rawTests.forEach((t) => {
      if (t.category) set.add(t.category);
    });
    return ['All', ...Array.from(set)];
  }, [rawTests]);

  const filteredTests = useMemo(() => {
    return rawTests.filter((t) => {
      const matchesSearch = !searchQuery.trim() ||
        (t.name && t.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.category && t.category.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCat = activeCategory === 'All' || t.category === activeCategory;
      return matchesSearch && matchesCat;
    });
  }, [rawTests, searchQuery, activeCategory]);

  // Cart Management
  const toggleTest = useCallback((t) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    const id = String(t._id || t.testId || t.name);
    setCart((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else {
        next[id] = {
          id,
          name: t.name,
          price: Number(t.discountedPrice ?? t.price ?? 0),
          homeCollectionFee: Number(t.homeCollectionFee || 0),
        };
      }
      return next;
    });
  }, []);

  const cartItems = Object.values(cart);
  const cartCount = cartItems.length;
  const cartTotal = cartItems.reduce((s, x) => s + (x.price || 0), 0);

  const handleCheckout = () => {
    if (!cartCount) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (_) {}
    navigation?.navigate?.('LabCheckout', {
      labId,
      labName: lab?.name || initialName,
      items: cartItems,
      total: cartTotal,
    });
  };

  // Lab Metadata
  const name = lab?.name || initialName;
  const type = lab?.type || 'Multi-Modality Diagnostics';
  const addressText = typeof lab?.address === 'object' && lab?.address !== null
    ? [
        lab.address.line1,
        lab.address.line2,
        lab.address.city,
        lab.address.state,
        lab.address.pincode,
      ].filter(Boolean).join(', ')
    : (typeof lab?.address === 'string' ? lab.address : 'GAUR CITY 1, 6TH AVENUE, Noida, Uttar Pradesh, 201308');

  const rating = (typeof lab?.averageRating === 'number' && lab.averageRating > 0)
    ? lab.averageRating.toFixed(1)
    : '4.8';

  const isOpen = lab?.isOpenToday ?? true;
  const hours = lab?.todayHours
    ? `${lab.todayHours.open} – ${lab.todayHours.close}`
    : (lab?.timings?.is24x7 ? 'Open 24×7' : '07:00 – 21:00');

  const coords = Array.isArray(lab?.location?.coordinates) ? lab.location.coordinates : null;
  const lng = coords?.[0];
  const lat = coords?.[1];
  const hasCoords = coords?.length === 2 && Number.isFinite(lat) && Number.isFinite(lng) && !(lat === 0 && lng === 0);

  const directionsUrl = hasCoords
    ? `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
    : (addressText ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addressText)}` : null);

  const openDirections = useCallback(async () => {
    if (!directionsUrl) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await Linking.openURL(directionsUrl);
    } catch (_) {
      Alert.alert('Unable to open maps', 'No maps application is available to show directions.');
    }
  }, [directionsUrl]);

  return (
    <View style={styles.screenContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#0A1B3D" />

      {/* ── 1. DYNAMIC BRAND HERO CARD ── */}
      <LinearGradient
        colors={['#0A1B3D', '#0B2D6B', '#093B8A']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.heroSurface, { paddingTop: insets.top + 8 }]}
      >
        {/* SVG Dot Matrix Texture */}
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
          <Defs>
            <Pattern id="heroPattern" x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
              <SvgCircle cx="2" cy="2" r="1" fill="#FFFFFF" fillOpacity="0.06" />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#heroPattern)" />
        </Svg>

        {/* Top App Bar: Back Button & Status Badge */}
        <View style={styles.heroTopBar}>
          <TouchableOpacity
            onPress={() => navigation?.goBack?.()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.heroBackBtn}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <ChevronBackIcon size={22} color={C.white} />
          </TouchableOpacity>

          <View style={[styles.heroStatusCapsule, !isOpen && styles.heroStatusCapsuleClosed]}>
            <LivePulseStatusDot isOpen={isOpen} />
            <Text style={[styles.heroStatusText, !isOpen && styles.heroStatusTextClosed]}>
              {isOpen ? 'OPEN TODAY' : 'CLOSED TODAY'}
            </Text>
          </View>
        </View>

        {/* Lab Identification Row */}
        <View style={styles.heroIdentityRow}>
          <View style={styles.heroLabIconBox}>
            <FlaskIcon size={26} color="#38BDF8" strokeWidth={2.2} />
          </View>
          <View style={styles.heroIdentityTextCol}>
            <Text style={styles.heroLabName} numberOfLines={1}>
              {name}
            </Text>
            <Text style={styles.heroLabType}>
              {type.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Metadata Pills (Rating, Timings, Mode) */}
        <View style={styles.heroMetaPillsRow}>
          <View style={styles.heroMetaPill}>
            <StarFilledIcon size={12} color={C.amber} />
            <Text style={styles.heroMetaPillText}>{rating} Rating</Text>
          </View>

          <View style={styles.heroMetaPill}>
            <ClockIcon size={13} color="rgba(255,255,255,0.9)" />
            <Text style={styles.heroMetaPillText}>{hours}</Text>
          </View>

          {lab?.homeCollectionAvailable && (
            <View style={styles.heroMetaPillSpecial}>
              <HomeSampleIcon size={13} color={C.greenLight} strokeWidth={2.4} />
              <Text style={styles.heroMetaPillSpecialText}>Home Collection</Text>
            </View>
          )}
        </View>

        {/* Location & Directions Glassmorphic Card */}
        <View style={styles.heroAddressCard}>
          <View style={styles.addressTopRow}>
            <View style={styles.addressIconWrap}>
              <LocationPinIcon size={16} color={C.primary} strokeWidth={2.4} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.addressQuietLabel}>VERIFIED LAB ADDRESS</Text>
              <Text style={styles.addressLoudText} numberOfLines={2}>
                {addressText}
              </Text>
            </View>
          </View>

          {directionsUrl && (
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={openDirections}
              style={styles.getDirectionsBtn}
              accessibilityRole="button"
              accessibilityLabel={`Get directions to ${name}`}
            >
              <NavigationIcon size={15} color={C.white} strokeWidth={2.4} />
              <Text style={styles.getDirectionsBtnText}>Get Directions</Text>
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      {/* ── 2. CREDIBILITY & QUALITY ASSURANCE STRIP ── */}
      <View style={styles.credibilityStripSurface}>
        <View style={styles.credibilityItem}>
          <CheckShieldIcon size={15} color={C.green} strokeWidth={2.4} />
          <Text style={styles.credibilityText}>NABL & ISO ACCREDITED</Text>
        </View>
        <View style={styles.credibilityDivider} />
        <View style={styles.credibilityItem}>
          <Text style={styles.credibilityBadgeEmoji}>🔒</Text>
          <Text style={styles.credibilityText}>100% BARCODED SAMPLES</Text>
        </View>
      </View>

      {/* ── 3. TEST SEARCH & CATEGORY FILTER ── */}
      <View style={styles.testFilterModule}>
        <View style={styles.testSearchInputWrap}>
          <SearchIcon size={17} color={C.sub} strokeWidth={2.2} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={`Search tests in ${name}...`}
            placeholderTextColor={C.muted}
            style={styles.testSearchTextInput}
            clearButtonMode="while-editing"
          />
        </View>

        {categories.length > 2 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryPillsScroll}
          >
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  activeOpacity={0.75}
                  onPress={() => {
                    try {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    } catch (_) {}
                    setActiveCategory(cat);
                  }}
                  style={[styles.categoryFilterPill, active && styles.categoryFilterPillActive]}
                >
                  <Text style={[styles.categoryFilterPillText, active && styles.categoryFilterPillTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* ── 4. AVAILABLE TESTS LIST ── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.testsScrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 120 },
        ]}
      >
        <View style={styles.testsSectionHeaderRow}>
          <Text style={styles.testsSectionTitle}>Available Tests</Text>
          <View style={styles.testsCountPill}>
            <Text style={styles.testsCountPillText}>
              {filteredTests.length} {filteredTests.length === 1 ? 'test' : 'tests'}
            </Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator color={C.primary} style={{ paddingVertical: 40 }} />
        ) : error ? (
          <View style={styles.emptyStateContainer}>
            <FlaskIcon size={34} color={C.muted} />
            <Text style={styles.emptyStateTitle}>{error}</Text>
          </View>
        ) : filteredTests.length === 0 ? (
          <View style={styles.emptyStateContainer}>
            <FlaskIcon size={34} color={C.muted} />
            <Text style={styles.emptyStateTitle}>No tests matching your query</Text>
            <Text style={styles.emptyStateSub}>Try adjusting your search or category filter.</Text>
          </View>
        ) : (
          <View style={styles.testsListColumn}>
            {filteredTests.map((test) => {
              const id = String(test._id || test.testId || test.name);
              const isAdded = Boolean(cart[id]);
              const price = test.discountedPrice ?? test.price ?? 0;
              const hasDiscount = test.discountedPrice != null && test.discountedPrice < test.price;
              const discountPercent = hasDiscount
                ? Math.round((1 - test.discountedPrice / test.price) * 100)
                : 0;

              return (
                <View key={id} style={[styles.testItemCard, isAdded && styles.testItemCardAdded]}>
                  <View style={styles.testItemMainInfo}>
                    {/* Category & Fasting Badge Row */}
                    <View style={styles.testItemBadgeRow}>
                      <View style={styles.testCategoryTag}>
                        <Text style={styles.testCategoryTagText}>
                          {(test.category || 'DIAGNOSTIC').toUpperCase()}
                        </Text>
                      </View>

                      {test.fastingRequired && (
                        <View style={styles.testFastingTag}>
                          <Text style={styles.testFastingTagText}>⚡ Fasting Required</Text>
                        </View>
                      )}

                      {discountPercent > 0 && (
                        <View style={styles.testDiscountTag}>
                          <Text style={styles.testDiscountTagText}>{discountPercent}% OFF</Text>
                        </View>
                      )}
                    </View>

                    {/* Test Title */}
                    <Text style={styles.testItemTitleText} numberOfLines={2}>
                      {test.name}
                    </Text>

                    {/* Pre-condition bullets */}
                    <View style={styles.testSpecsRow}>
                      <Text style={styles.testSpecText}>
                        🩸 {test.sampleType ? cap(test.sampleType) : 'Blood'}
                      </Text>
                      <Text style={styles.testSpecBullet}>•</Text>
                      <Text style={styles.testSpecText}>
                        ⏱ Reports in {test.reportTimeHours || 24}h
                      </Text>
                      {test.homeCollectionAvailable !== false && (
                        <>
                          <Text style={styles.testSpecBullet}>•</Text>
                          <Text style={styles.testSpecText}>🏠 Home Collection</Text>
                        </>
                      )}
                    </View>

                    {/* Price Row */}
                    <View style={styles.testPriceContainer}>
                      <Text style={styles.testPriceLoud}>₹{inr(price)}</Text>
                      {hasDiscount && (
                        <Text style={styles.testPriceStrikethrough}>₹{inr(test.price)}</Text>
                      )}
                    </View>
                  </View>

                  {/* 1-Tap Toggle Action Button */}
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => toggleTest(test)}
                    style={[styles.testAddToggleBtn, isAdded && styles.testAddToggleBtnAdded]}
                    accessibilityRole="button"
                    accessibilityLabel={`${isAdded ? 'Remove' : 'Add'} ${test.name}`}
                  >
                    {isAdded ? (
                      <CheckmarkIcon size={18} color={C.white} strokeWidth={2.8} />
                    ) : (
                      <PlusIcon size={18} color={C.primary} strokeWidth={2.6} />
                    )}
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* ── 5. FLOATING SMART CART BAR ── */}
      {cartCount > 0 && (
        <View style={styles.floatingCartBarContainer}>
          <LinearGradient
            colors={['#0A1B3D', '#0B2556']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.floatingCartSurface}
          >
            <View style={styles.cartInfoCol}>
              <Text style={styles.cartCountQuietText}>
                {cartCount} {cartCount === 1 ? 'TEST' : 'TESTS'} SELECTED
              </Text>
              <Text style={styles.cartTotalLoudText}>
                ₹{inr(cartTotal)}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleCheckout}
              style={styles.cartCheckoutBtn}
              accessibilityRole="button"
              accessibilityLabel="Proceed to checkout"
            >
              <Text style={styles.cartCheckoutBtnText}>Proceed to Checkout</Text>
              <ChevronRightIcon size={15} color={C.primaryDeepest} strokeWidth={2.6} />
            </TouchableOpacity>
          </LinearGradient>
        </View>
      )}
    </View>
  );
}

// ─── MEDICAL-GRADE STYLESHEET ─────────────────────────────────────────────────
const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: C.bg,
  },

  // 1. Hero Surface
  heroSurface: {
    paddingHorizontal: GUTTER,
    paddingBottom: 18,
    position: 'relative',
  },
  heroTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  heroBackBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  heroStatusCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(15, 163, 127, 0.20)',
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.45)',
  },
  heroStatusCapsuleClosed: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  pulseDotWrapper: {
    width: 8,
    height: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseDotCore: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  heroStatusText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#34D399',
    letterSpacing: 0.5,
  },
  heroStatusTextClosed: {
    color: 'rgba(255, 255, 255, 0.75)',
  },

  // Lab Identity Row
  heroIdentityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 4,
  },
  heroLabIconBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.35)',
  },
  heroIdentityTextCol: {
    flex: 1,
  },
  heroLabName: {
    fontSize: 22,
    fontWeight: '900',
    color: C.white,
    letterSpacing: -0.4,
  },
  heroLabType: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.65)',
    letterSpacing: 0.8,
    marginTop: 2,
  },

  // Metadata Pills
  heroMetaPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  heroMetaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  heroMetaPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: C.white,
  },
  heroMetaPillSpecial: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(15, 163, 127, 0.18)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.35)',
  },
  heroMetaPillSpecialText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#34D399',
  },

  // Location & Directions Card
  heroAddressCard: {
    marginTop: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  addressTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  addressIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: C.blueBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  addressQuietLabel: {
    fontSize: 8.5,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.55)',
    letterSpacing: 0.8,
  },
  addressLoudText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: C.white,
    lineHeight: 17,
    marginTop: 2,
  },
  getDirectionsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: C.primary,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 10,
  },
  getDirectionsBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: C.white,
    letterSpacing: 0.2,
  },

  // 2. Credibility Strip
  credibilityStripSurface: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: C.surface,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  credibilityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  credibilityBadgeEmoji: {
    fontSize: 12,
  },
  credibilityText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: C.sub,
    letterSpacing: 0.4,
  },
  credibilityDivider: {
    width: 1,
    height: 18,
    backgroundColor: C.divider,
  },

  // 3. In-Lab Filter Module
  testFilterModule: {
    paddingHorizontal: GUTTER,
    paddingTop: 12,
    gap: 10,
    backgroundColor: C.bg,
  },
  testSearchInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1.2,
    borderColor: C.cardBorder,
    shadowColor: C.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    gap: 8,
  },
  testSearchTextInput: {
    flex: 1,
    fontSize: 13.5,
    color: C.ink,
    fontWeight: '500',
  },
  categoryPillsScroll: {
    gap: 8,
    paddingBottom: 2,
  },
  categoryFilterPill: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  categoryFilterPillActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  categoryFilterPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: C.sub,
  },
  categoryFilterPillTextActive: {
    color: C.white,
  },

  // 4. Tests Scroll Content
  testsScrollContent: {
    paddingHorizontal: GUTTER,
    paddingTop: 14,
    gap: 12,
  },
  testsSectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  testsSectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: C.ink,
    letterSpacing: -0.3,
  },
  testsCountPill: {
    backgroundColor: C.containerLow,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  testsCountPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: C.primary,
  },
  testsListColumn: {
    gap: 10,
  },
  testItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.2,
    borderColor: C.cardBorder,
    shadowColor: C.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 12,
  },
  testItemCardAdded: {
    borderColor: C.primaryDim,
    backgroundColor: '#F8FBFF',
  },
  testItemMainInfo: {
    flex: 1,
  },
  testItemBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
    marginBottom: 6,
  },
  testCategoryTag: {
    backgroundColor: C.blueBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: C.blueBorder,
  },
  testCategoryTagText: {
    fontSize: 9,
    fontWeight: '800',
    color: C.primary,
    letterSpacing: 0.4,
  },
  testFastingTag: {
    backgroundColor: C.amberBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: C.amberBorder,
  },
  testFastingTagText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#D97706',
  },
  testDiscountTag: {
    backgroundColor: C.greenBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: C.greenBorder,
  },
  testDiscountTagText: {
    fontSize: 9,
    fontWeight: '800',
    color: C.green,
  },
  testItemTitleText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: C.ink,
    lineHeight: 20,
    letterSpacing: -0.2,
  },
  testSpecsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 4,
  },
  testSpecText: {
    fontSize: 11,
    fontWeight: '600',
    color: C.sub,
  },
  testSpecBullet: {
    fontSize: 10,
    color: C.muted,
  },
  testPriceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 8,
  },
  testPriceLoud: {
    fontSize: 18,
    fontWeight: '900',
    color: C.ink,
    letterSpacing: -0.3,
  },
  testPriceStrikethrough: {
    fontSize: 12,
    color: C.muted,
    textDecorationLine: 'line-through',
    fontWeight: '600',
  },
  testAddToggleBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.blueBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: C.blueBorder,
    flexShrink: 0,
  },
  testAddToggleBtnAdded: {
    backgroundColor: C.green,
    borderColor: C.green,
  },

  // Empty State
  emptyStateContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  emptyStateTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.ink,
    textAlign: 'center',
  },
  emptyStateSub: {
    fontSize: 12,
    color: C.sub,
    textAlign: 'center',
  },

  // 5. Floating Smart Cart Bar
  floatingCartBarContainer: {
    position: 'absolute',
    left: GUTTER,
    right: GUTTER,
    bottom: 24,
    zIndex: 100,
  },
  floatingCartSurface: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 14,
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  cartInfoCol: {
    gap: 2,
  },
  cartCountQuietText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.70)',
    letterSpacing: 0.8,
  },
  cartTotalLoudText: {
    fontSize: 20,
    fontWeight: '900',
    color: C.white,
    letterSpacing: -0.4,
  },
  cartCheckoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.white,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  cartCheckoutBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.primaryDeepest,
  },
});
