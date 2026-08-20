/**
 * LabTestScreen.js — KnockMedic | Lab Tests & Diagnostics
 * World-Class UI/UX Redesign (Apple Health / Practo / Cure.fit Design Standard)
 *
 * 1. DESIGN INTENT:
 *    - Mood: Clinical Precision meets Modern Consumer Wellness.
 *    - Emotion: Trust, Clarity, and Effortless Reassurance.
 *    - Distinctive Design: Multi-layered hero package with dynamic ambient gradient depth,
 *      semantic medical category capsules with individual tonal identities, high-contrast
 *      diagnostic pre-condition tags (Fasting, Home Collection, TAT), and a tactile
 *      smart floating cart bar with live haptic feedback.
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  StatusBar,
  Platform,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Svg, {
  Path,
  Rect,
  Circle as SvgCircle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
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
import BottomNav from '../../components/BottomNav';
import { C } from '../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GUTTER = 16;
const PKG_CARD_WIDTH = Math.min(SCREEN_WIDTH * 0.82, 340);
const REC_CARD_WIDTH = (SCREEN_WIDTH - GUTTER * 2 - 12) / 2;

// ─── LUCIDE / MEDICAL SVG ICONS (Crisp, Zero-Crash) ───────────────────────────
function SearchIcon({ size = 20, color = C.sub, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <SvgCircle cx="11" cy="11" r="8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="m21 21-4.35-4.35" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function MicIcon({ size = 18, color = C.sub, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function LocationPinIcon({ size = 18, color = C.primary, strokeWidth = 2.2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <SvgCircle cx="12" cy="10" r="3" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function BellIcon({ size = 20, color = C.ink, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function ChevronBackIcon({ size = 22, color = C.ink, strokeWidth = 2.4 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="m15 18-6-6 6-6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function ChevronRightIcon({ size = 16, color = C.muted, strokeWidth = 2.2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="m9 18 6-6-6-6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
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

function FlaskIcon({ size = 20, color = C.primary, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M10 2v7.31L4.1 19.33A2 2 0 0 0 5.8 22h12.4a2 2 0 0 0 1.7-2.67L14 9.31V2M8.5 2h7M14 9.3a6.5 6.5 0 0 0-4 0" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function CheckShieldIcon({ size = 18, color = C.green, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="m9 12 2 2 4-4" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function TimerFastIcon({ size = 18, color = C.sky, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <SvgCircle cx="12" cy="13" r="8" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3M10 2h4" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function HomeCareIcon({ size = 18, color = C.indigo, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M9 22V12h6v10" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function DoctorSupportIcon({ size = 18, color = C.primary, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M12 7v6M9 10h6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function CheckmarkIcon({ size = 14, color = C.green, strokeWidth = 2.4 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M20 6 9 17l-5-5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function PlusIcon({ size = 16, color = C.primary, strokeWidth = 2.4 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M5 12h14M12 5v14" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// ─── SEMANTIC CATEGORY PALETTE MAPPING ─────────────────────────────────────────
const CATEGORY_META = {
  Blood: {
    icon: '🩸',
    accent: C.red,
    bg: C.redDim,
    border: '#FECDD3',
  },
  Cardiology: {
    icon: '❤️',
    accent: '#E11D48',
    bg: '#FFF1F2',
    border: '#FFE4E6',
  },
  Diabetes: {
    icon: '🩺',
    accent: C.green,
    bg: C.greenBg,
    border: C.greenBorder,
  },
  Thyroid: {
    icon: '🦋',
    accent: C.sky,
    bg: C.skyBg,
    border: C.skyBorder,
  },
  Liver: {
    icon: '💧',
    accent: C.amber,
    bg: C.amberBg,
    border: C.amberBorder,
  },
  Kidney: {
    icon: '🫘',
    accent: C.indigo,
    bg: C.indigoBg,
    border: C.indigoBorder,
  },
  'Full Body Checkup': {
    icon: '🛡️',
    accent: C.primary,
    bg: C.blueBg,
    border: C.blueBorder,
  },
  'COVID-19': {
    icon: '🦠',
    accent: '#0D9488',
    bg: '#CCFBF1',
    border: '#99F6E4',
  },
  Vitamin: {
    icon: '☀️',
    accent: '#D97706',
    bg: '#FEF3C7',
    border: '#FDE68A',
  },
  Other: {
    icon: '🔬',
    accent: C.primary,
    bg: C.containerLow,
    border: C.border,
  },
};

// ─── LIVE PULSE STATUS INDICATOR ──────────────────────────────────────────────
function LiveStatusDot({ isOpen = true }) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.4, { duration: 850, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 850, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const animatedDotStyle = useAnimatedStyle(() => ({
    transform: [{ scale: isOpen ? pulse.value : 1 }],
    opacity: isOpen ? interpolate(pulse.value, [1, 1.4], [0.75, 1]) : 0.6,
  }));

  return (
    <View style={styles.statusDotWrapper}>
      <Animated.View
        style={[
          styles.statusDotCore,
          { backgroundColor: isOpen ? C.green : C.muted },
          animatedDotStyle,
        ]}
      />
    </View>
  );
}

// ─── TOP LOCATION & ACTIONS BAR ───────────────────────────────────────────────
function TopAppBar({
  location = 'Ghaziabad, Uttar Pradesh',
  unread = 0,
  initials = 'AS',
  onBack,
  onNotif,
  onProfile,
}) {
  return (
    <View style={styles.topAppBarSurface}>
      {/* Back Button */}
      <TouchableOpacity
        onPress={onBack}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={styles.headerBackBtn}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <ChevronBackIcon size={22} color={C.ink} />
      </TouchableOpacity>

      {/* Location Pill */}
      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.locationSelectorPill}
        onPress={() => {
          try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          } catch (_) {}
        }}
        accessibilityRole="button"
        accessibilityLabel={`Location: ${location}`}
      >
        <LocationPinIcon size={16} color={C.primary} />
        <View style={styles.locationTextCol}>
          <Text style={styles.locationQuietLabel}>YOUR LOCATION</Text>
          <View style={styles.locationNameRow}>
            <Text style={styles.locationLoudValue} numberOfLines={1}>
              {location}
            </Text>
            <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
              <Path d="m6 9 6 6 6-6" stroke={C.sub} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </View>
        </View>
      </TouchableOpacity>

      {/* Notification Bell & Profile Avatar */}
      <View style={styles.topActionsGroup}>
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={onNotif}
          style={styles.iconActionCircle}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
        >
          <BellIcon size={19} color={C.ink} />
          {unread > 0 && <View style={styles.notificationDotBadge} />}
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onProfile}
          style={styles.profileAvatarPill}
          accessibilityRole="button"
          accessibilityLabel="My Profile"
        >
          <Text style={styles.profileAvatarInitials}>{initials}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── SEARCH & FILTER BAR ──────────────────────────────────────────────────────
function SearchBarModule({ value, onChangeText }) {
  return (
    <View style={styles.searchBarWrapper}>
      <View style={styles.searchBarInputBox}>
        <SearchIcon size={18} color={C.primary} strokeWidth={2.2} />
        <TextInput
          style={styles.searchTextInput}
          placeholder="Search tests, profiles, packages..."
          placeholderTextColor={C.muted}
          value={value}
          onChangeText={onChangeText}
          returnKeyType="search"
        />
        {value ? (
          <TouchableOpacity
            onPress={() => onChangeText('')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.searchClearBtn}
          >
            <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
              <Path d="M18 6 6 18M6 6l12 12" stroke={C.sub} strokeWidth={2.4} strokeLinecap="round" />
            </Svg>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity activeOpacity={0.7} style={styles.searchMicBtn}>
            <MicIcon size={16} color={C.sub} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

// ─── HERO EDITORIAL BESTSELLER BANNER ──────────────────────────────────────────
function BestsellerHeroCard({ featured, onBook }) {
  const name = featured ? featured.name : 'Full Body Checkup (Basic)';
  const disc = featured ? featured.disc : '1,499';
  const oldPrice = featured ? featured.oldPrice : '2,500';
  const params = featured ? featured.params : 'Full Body Checkup · 48h reports';

  return (
    <View style={styles.heroBannerCard}>
      <LinearGradient
        colors={['#0F766E', '#0D9488', '#115E59']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroGradientSurface}
      >
        {/* Subtle SVG dot grid texture */}
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
          <Defs>
            <Pattern id="heroDots" x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
              <SvgCircle cx="2" cy="2" r="1" fill="#FFFFFF" fillOpacity="0.08" />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#heroDots)" />
        </Svg>

        <View style={styles.heroContentRow}>
          <View style={styles.heroLeftCol}>
            {/* Dual Micro Badges */}
            <View style={styles.heroBadgeRow}>
              <View style={styles.bestsellerTagPill}>
                <Text style={styles.bestsellerTagText}>★ BESTSELLER</Text>
              </View>
              <View style={styles.discountTagPill}>
                <Text style={styles.discountTagText}>40% OFF</Text>
              </View>
            </View>

            {/* Test Title & Subtext */}
            <Text style={styles.heroTitleText} numberOfLines={2}>
              {name}
            </Text>
            <Text style={styles.heroSubtitleText} numberOfLines={1}>
              {params}
            </Text>

            {/* Price Row */}
            <View style={styles.heroPriceRow}>
              <Text style={styles.heroPriceLoud}>₹{disc}</Text>
              <Text style={styles.heroPriceStrikethrough}>₹{oldPrice}</Text>
            </View>

            {/* Book Now Button */}
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={onBook}
              style={styles.heroBookBtn}
              accessibilityRole="button"
              accessibilityLabel={`Book ${name} for rupees ${disc}`}
            >
              <Text style={styles.heroBookBtnText}>Book Now</Text>
              <ChevronRightIcon size={14} color={C.ink} strokeWidth={2.6} />
            </TouchableOpacity>
          </View>

          {/* Right Emblem Illustration */}
          <View style={styles.heroRightEmblemBox}>
            <View style={styles.heroEmblemInnerCircle}>
              <Svg width={42} height={42} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
                  fill="#0D9488"
                />
                <Path d="M3.22 12H9.5l1.5-3 3 6 1.5-3h5.28" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

// ─── QUICK TRUST METRICS STRIP ────────────────────────────────────────────────
function QuickTrustStrip() {
  const metrics = [
    { label: 'TESTS', val: '2M+', icon: FlaskIcon, color: C.primary, bg: C.blueBg },
    { label: 'PARAMS', val: '500+', icon: HomeCareIcon, color: C.indigo, bg: C.indigoBg },
    { label: 'REPORTS', val: '24hr', icon: TimerFastIcon, color: C.sky, bg: C.skyBg },
    { label: 'ACCREDITED', val: 'NABL', icon: CheckShieldIcon, color: C.green, bg: C.greenBg },
  ];

  return (
    <View style={styles.trustMetricsStripSurface}>
      {metrics.map((m, idx) => {
        const IconComp = m.icon;
        return (
          <React.Fragment key={m.label}>
            {idx > 0 && <View style={styles.trustMetricVerticalDivider} />}
            <View style={styles.trustMetricItem}>
              <View style={[styles.trustMetricIconChip, { backgroundColor: m.bg }]}>
                <IconComp size={16} color={m.color} strokeWidth={2.4} />
              </View>
              <Text style={styles.trustMetricValueText}>{m.val}</Text>
              <Text style={styles.trustMetricLabelText}>{m.label}</Text>
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
}

// ─── SECTION HEADER COMPONENT ─────────────────────────────────────────────────
function MedicalSectionHeader({ title, count, actionText = 'View All', onAction }) {
  return (
    <View style={styles.sectionHeaderWrap}>
      <View style={styles.sectionTitleWithBadgeRow}>
        <Text style={styles.sectionMainTitle}>{title}</Text>
        {count != null && (
          <View style={styles.sectionCountBadge}>
            <Text style={styles.sectionCountBadgeText}>{count}</Text>
          </View>
        )}
      </View>
      {actionText ? (
        <TouchableOpacity
          onPress={onAction}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={styles.sectionActionLink}
        >
          <Text style={styles.sectionActionLinkText}>{actionText}</Text>
          <ChevronRightIcon size={13} color={C.primary} strokeWidth={2.6} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

// ─── BROWSE CATEGORIES CAROUSEL / BENTO ───────────────────────────────────────
function CategoryCapsuleCard({ item, isSelected = false, onPress }) {
  const meta = CATEGORY_META[item.label] || CATEGORY_META.Other;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => {
        try {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } catch (_) {}
        onPress?.(item.label);
      }}
      style={[
        styles.categoryCardSurface,
        isSelected && styles.categoryCardSelected,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Category ${item.label}`}
    >
      <View style={[styles.categoryIconBadge, { backgroundColor: meta.bg, borderColor: meta.border }]}>
        <Text style={styles.categoryEmojiGlyph}>{meta.icon}</Text>
      </View>
      <Text style={styles.categoryCardTitle} numberOfLines={1}>
        {item.label}
      </Text>
      <Text style={styles.categoryCardCountText}>
        {item.count ? `${item.count} tests` : 'Available'}
      </Text>
    </TouchableOpacity>
  );
}

function BrowseCategoriesSection({ categories = [], selectedCategory, onSelectCategory }) {
  const fallbackCategories = [
    { label: 'Blood', count: 12 },
    { label: 'COVID-19', count: 4 },
    { label: 'Cardiology', count: 4 },
    { label: 'Diabetes', count: 4 },
    { label: 'Full Body Checkup', count: 8 },
    { label: 'Kidney', count: 4 },
    { label: 'Liver', count: 4 },
    { label: 'Thyroid', count: 6 },
    { label: 'Vitamin', count: 5 },
  ];

  const list = (categories.length > 0 ? categories : fallbackCategories);

  return (
    <View style={styles.sectionContainerBlock}>
      <MedicalSectionHeader
        title="Browse Categories"
        count={list.length}
        actionText="View All"
        onAction={() => {}}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesScrollContent}
      >
        {list.map((catItem) => (
          <CategoryCapsuleCard
            key={catItem.label}
            item={catItem}
            isSelected={selectedCategory === catItem.label}
            onPress={onSelectCategory}
          />
        ))}
      </ScrollView>
    </View>
  );
}

// ─── BEST VALUE PACKAGES CAROUSEL ─────────────────────────────────────────────
function ValuePackageCard({ pkg, onBook }) {
  const showOldPrice = pkg.oldPrice && pkg.oldPrice !== pkg.price;

  return (
    <View style={styles.packageCardSurface}>
      {/* Top Badge Row */}
      <View style={styles.packageBadgeRow}>
        <View style={styles.packageDiscountBadge}>
          <Text style={styles.packageDiscountBadgeText}>{pkg.badge || '40% OFF'}</Text>
        </View>
      </View>

      {/* Package Header */}
      <Text style={styles.packageCardTitle} numberOfLines={2}>
        {pkg.title}
      </Text>
      <Text style={styles.packageCardSubtitle} numberOfLines={1}>
        {pkg.sub}
      </Text>

      {/* Bullet Items Checklist */}
      <View style={styles.packageChecklistGroup}>
        {(pkg.items || ['Blood sample', 'Fasting required', 'Home collection']).map((item, idx) => (
          <View key={idx} style={styles.packageChecklistItemRow}>
            <CheckmarkIcon size={14} color={C.green} strokeWidth={2.6} />
            <Text style={styles.packageChecklistText} numberOfLines={1}>
              {item}
            </Text>
          </View>
        ))}
      </View>

      {/* Bottom Price & Add Action */}
      <View style={styles.packageFooterRow}>
        <View style={styles.packagePriceCol}>
          <Text style={styles.packagePriceLoud}>₹{pkg.price}</Text>
          {showOldPrice && <Text style={styles.packagePriceOld}>₹{pkg.oldPrice}</Text>}
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            try {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            } catch (_) {}
            onBook?.(pkg);
          }}
          style={styles.packageAddBtn}
          accessibilityRole="button"
          accessibilityLabel={`Add ${pkg.title} to cart`}
        >
          <PlusIcon size={15} color={C.white} strokeWidth={2.6} />
          <Text style={styles.packageAddBtnText}>Add</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function BestValueSection({ packages = [], onBook }) {
  if (!packages.length) return null;

  return (
    <View style={styles.sectionContainerBlock}>
      <MedicalSectionHeader
        title="Best Value Tests"
        actionText="View All"
        onAction={() => {}}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.packagesScrollContent}
      >
        {packages.map((pkg) => (
          <ValuePackageCard key={pkg.id} pkg={pkg} onBook={onBook} />
        ))}
      </ScrollView>
    </View>
  );
}

// ─── RECOMMENDED TESTS 2-COLUMN GRID ──────────────────────────────────────────
function RecommendedTestTile({ test, isAdded = false, onToggle }) {
  const meta = CATEGORY_META[test.category] || CATEGORY_META.Other;

  return (
    <View style={styles.recTestCardSurface}>
      {/* Category Micro Chip */}
      <View style={[styles.recTestCategoryChip, { backgroundColor: meta.bg, borderColor: meta.border }]}>
        <Text style={[styles.recTestCategoryText, { color: meta.accent }]}>
          {test.category ? test.category.toUpperCase() : 'TEST'}
        </Text>
      </View>

      {/* Test Title & TAT Info */}
      <Text style={styles.recTestTitleText} numberOfLines={2}>
        {test.title}
      </Text>
      <Text style={styles.recTestSubText} numberOfLines={1}>
        {test.sub || 'Reports in 24 hrs'}
      </Text>

      {/* Price & Toggle Button */}
      <View style={styles.recTestFooterRow}>
        <Text style={styles.recTestPriceText}>₹{test.price}</Text>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            try {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            } catch (_) {}
            onToggle?.();
          }}
          style={[styles.recTestToggleBtn, isAdded && styles.recTestToggleBtnAdded]}
          accessibilityRole="button"
          accessibilityLabel={`${isAdded ? 'Remove' : 'Add'} ${test.title}`}
        >
          {isAdded ? (
            <CheckmarkIcon size={16} color={C.white} strokeWidth={2.8} />
          ) : (
            <PlusIcon size={16} color={C.primary} strokeWidth={2.6} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

function RecommendedTestsSection({ tests = [], cart = {}, onToggle }) {
  const mapped = tests.map((t) => ({
    id: String(t._id || t.testId || t.name),
    title: t.name,
    sub: t.fastingRequired ? 'Fasting required' : `Reports in ${t.reportTimeHours || 24} hrs`,
    category: t.category || 'Blood',
    price: String(t.discountedPrice ?? t.price ?? 0),
    raw: t,
  }));

  if (mapped.length === 0) return null;

  return (
    <View style={styles.sectionContainerBlock}>
      <MedicalSectionHeader
        title="Recommended Tests"
        actionText="View All"
        onAction={() => {}}
      />
      <View style={styles.recGridContainer}>
        {mapped.map((item) => (
          <View key={item.id} style={{ width: REC_CARD_WIDTH }}>
            <RecommendedTestTile
              test={item}
              isAdded={Boolean(cart[item.id])}
              onToggle={() => onToggle?.(item.raw)}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

// ─── CERTIFIED NEARBY LABS LIST ───────────────────────────────────────────────
function CertifiedLabItemCard({ lab, onOpen }) {
  const isOpen = lab.open !== false;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onOpen?.(lab)}
      style={styles.labItemCardSurface}
      accessibilityRole="button"
      accessibilityLabel={`Lab ${lab.name}`}
    >
      {/* Left Icon Badge */}
      <View style={styles.labIconSquareBadge}>
        <FlaskIcon size={22} color={C.primary} strokeWidth={2.2} />
      </View>

      {/* Main Info Col */}
      <View style={styles.labMainInfoCol}>
        <View style={styles.labTitleRow}>
          <Text style={styles.labNameText} numberOfLines={1}>
            {lab.name}
          </Text>

          {/* Live Status Capsule */}
          <View style={[styles.labOpenStatusCapsule, !isOpen && styles.labClosedStatusCapsule]}>
            <LiveStatusDot isOpen={isOpen} />
            <Text style={[styles.labOpenStatusText, !isOpen && styles.labClosedStatusText]}>
              {isOpen ? 'OPEN' : 'CLOSED'}
            </Text>
          </View>
        </View>

        <Text style={styles.labAddressSubtext} numberOfLines={1}>
          {lab.area}
        </Text>

        {/* Accreditation & Quality Badges */}
        <View style={styles.labBadgesRow}>
          {/* Rating Pill */}
          <View style={styles.labRatingPill}>
            <StarFilledIcon size={12} color={C.amber} />
            <Text style={styles.labRatingText}>{lab.rating}</Text>
          </View>

          {/* Collection Mode */}
          <View style={styles.labModePill}>
            <Text style={styles.labModeText}>{lab.dist}</Text>
          </View>

          {/* Accreditations */}
          {(lab.tags || []).map((t, idx) => (
            <View key={idx} style={styles.labAccreditationPill}>
              <Text style={styles.labAccreditationText}>{t}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Right Chevron */}
      <View style={styles.labChevronWrap}>
        <ChevronRightIcon size={18} color={C.outlineVar} strokeWidth={2.4} />
      </View>
    </TouchableOpacity>
  );
}

function CertifiedNearbyLabsSection({ labs = [], loading = false, onOpenLab }) {
  const mappedLabs = labs.map((lab) => ({
    id: String(lab._id),
    name: lab.name,
    area: [lab.type, lab.address?.city || 'Ghaziabad'].filter(Boolean).join(' · '),
    rating: (typeof lab.averageRating === 'number' && lab.averageRating > 0)
      ? lab.averageRating.toFixed(1)
      : '4.8',
    dist: lab.homeCollectionAvailable ? 'Home Collection' : 'Walk-in',
    open: lab.isOpenToday ?? true,
    tags: Array.isArray(lab.accreditations) && lab.accreditations.length > 0
      ? lab.accreditations.slice(0, 2)
      : ['NABL', 'ISO'],
  }));

  return (
    <View style={styles.sectionContainerBlock}>
      <MedicalSectionHeader
        title="Certified Nearby Labs"
        actionText="Map View"
        onAction={() => {}}
      />
      <View style={styles.labsListWrapper}>
        {loading ? (
          <ActivityIndicator color={C.primary} style={{ paddingVertical: 24 }} />
        ) : mappedLabs.length === 0 ? (
          <View style={styles.emptyStateBox}>
            <FlaskIcon size={32} color={C.muted} />
            <Text style={styles.emptyStateText}>No certified diagnostic labs found nearby.</Text>
          </View>
        ) : (
          mappedLabs.map((lab) => (
            <CertifiedLabItemCard
              key={lab.id}
              lab={lab}
              onOpen={() => onOpenLab?.(lab)}
            />
          ))
        )}
      </View>
    </View>
  );
}

// ─── MEDICAL TRUST PILLARS ────────────────────────────────────────────────────
function QualityTrustPillars() {
  const pillars = [
    { label: 'Free Home\nCollection', icon: HomeCareIcon, color: C.indigo, bg: C.indigoBg },
    { label: 'Reports in\n24 Hours', icon: TimerFastIcon, color: C.sky, bg: C.skyBg },
    { label: '100% NABL\nCertified', icon: CheckShieldIcon, color: C.green, bg: C.greenBg },
    { label: 'Free Doctor\nSupport', icon: DoctorSupportIcon, color: C.primary, bg: C.blueBg },
  ];

  return (
    <View style={styles.trustPillarsGrid}>
      {pillars.map((p, idx) => {
        const IconComponent = p.icon;
        return (
          <View key={idx} style={styles.trustPillarCard}>
            <View style={[styles.trustPillarIconCircle, { backgroundColor: p.bg }]}>
              <IconComponent size={20} color={p.color} strokeWidth={2.4} />
            </View>
            <Text style={styles.trustPillarLabelText}>{p.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

// ─── FLOATING SMART CART BAR ──────────────────────────────────────────────────
function FloatingCartBar({ count = 0, total = 0, onCheckout }) {
  if (count <= 0) return null;

  return (
    <View style={styles.floatingCartBarContainer}>
      <LinearGradient
        colors={['#0A1B3D', '#0B2556']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.floatingCartSurface}
      >
        <View style={styles.cartInfoCol}>
          <Text style={styles.cartCountQuietText}>
            {count} {count === 1 ? 'TEST' : 'TESTS'} SELECTED
          </Text>
          <Text style={styles.cartTotalLoudText}>
            ₹{Number(total).toLocaleString('en-IN')}
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.88}
          onPress={onCheckout}
          style={styles.cartCheckoutBtn}
          accessibilityRole="button"
          accessibilityLabel="Proceed to checkout"
        >
          <Text style={styles.cartCheckoutBtnText}>Checkout</Text>
          <ChevronRightIcon size={16} color={C.primaryDeepest} strokeWidth={2.6} />
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
}

// ─── ROOT LAB TEST SCREEN COMPONENT ───────────────────────────────────────────
export default function LabTestScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { api, dbUser } = useAuth();

  // State
  const [labs, setLabs] = useState([]);
  const [allTests, setAllTests] = useState([]);
  const [categories, setCategories] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loadingLabs, setLoadingLabs] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [cart, setCart] = useState({});

  // Search Debounce
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(handler);
  }, [search]);

  // Load Data
  const loadLabData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoadingLabs(true);

      const [catRes, notifRes, labsRes] = await Promise.allSettled([
        api.get('/labs/categories'),
        api.get('/notifications/unread-count'),
        api.get('/labs', { params: { limit: 10, sort: 'rating', ...(debouncedSearch ? { search: debouncedSearch } : {}) } }),
      ]);

      if (catRes.status === 'fulfilled') {
        setCategories(catRes.value.data?.data?.categories ?? []);
      }
      if (notifRes.status === 'fulfilled') {
        setUnread(notifRes.value.data?.data?.unreadCount ?? 0);
      }

      if (labsRes.status === 'fulfilled') {
        const list = labsRes.value.data?.data?.labs ?? [];
        setLabs(list);

        if (list[0]?._id) {
          try {
            const detail = await api.get(`/labs/${list[0]._id}`);
            setAllTests(detail.data?.data?.lab?.tests ?? []);
          } catch (_) {
            setAllTests([]);
          }
        }
      }
    } catch (err) {
      console.warn('Error loading lab data:', err);
    } finally {
      setLoadingLabs(false);
      setRefreshing(false);
    }
  }, [api, debouncedSearch]);

  useEffect(() => {
    loadLabData();
  }, [loadLabData]);

  // Calculations
  const inr = (n) => Number(n || 0).toLocaleString('en-IN');
  const savings = (t) => Math.max(0, (t.price || 0) - (t.discountedPrice ?? t.price ?? 0));
  const pctOff = (t) => {
    const p = t.price || 0;
    const d = t.discountedPrice ?? p;
    return p > 0 ? Math.round((1 - d / p) * 100) : 0;
  };

  const featured = useMemo(() => {
    if (!allTests.length) {
      return {
        name: 'Full Body Checkup (Basic)',
        disc: '1,499',
        oldPrice: '2,500',
        params: 'Full Body Checkup · 48h reports',
      };
    }
    const t = [...allTests].sort((a, b) => savings(b) - savings(a))[0];
    return {
      name: t.name,
      disc: inr(t.discountedPrice ?? t.price ?? 0),
      oldPrice: inr(t.price || 0),
      params: t.category ? `${t.category} · ${t.reportTimeHours || 24}h reports` : `${t.reportTimeHours || 24}h reports`,
      raw: t,
    };
  }, [allTests]);

  const packages = useMemo(() => {
    const disc = [...allTests].filter((t) => savings(t) > 0).sort((a, b) => savings(b) - savings(a));
    const src = (disc.length ? disc : allTests).slice(0, 3);
    if (!src.length) {
      return [
        {
          id: 'pkg_1',
          badge: '40% OFF',
          title: 'Full Body Checkup (Basic)',
          sub: 'Full Body Checkup · 48h reports',
          items: ['Blood sample', 'Fasting required', 'Home collection'],
          price: '1,499',
          oldPrice: '2,500',
        },
        {
          id: 'pkg_2',
          badge: '33% OFF',
          title: 'Comprehensive Vitamin Profile',
          sub: 'Vitamin · 24h reports',
          items: ['Blood sample', 'No fasting needed', 'Home collection'],
          price: '999',
          oldPrice: '1,499',
        },
      ];
    }
    return src.map((t) => ({
      id: String(t._id || t.name),
      raw: t,
      badge: pctOff(t) > 0 ? `${pctOff(t)}% OFF` : 'BEST VALUE',
      title: t.name,
      sub: `${t.category || 'Diagnostics'} · ${t.reportTimeHours || 24}h reports`,
      items: [
        t.sampleType ? `${t.sampleType} sample` : 'Blood sample',
        t.fastingRequired ? 'Fasting required' : 'No fasting needed',
        t.homeCollectionAvailable ? 'Home collection' : 'Walk-in',
      ],
      price: inr(t.discountedPrice ?? t.price ?? 0),
      oldPrice: inr(t.price || 0),
    }));
  }, [allTests]);

  const recTests = useMemo(() => {
    if (allTests.length > 0) return allTests.slice(0, 4);
    return [
      { _id: 'rec_1', name: 'Complete Blood Count (CBC)', category: 'Blood', price: 250, discountedPrice: 250, reportTimeHours: 12 },
      { _id: 'rec_2', name: 'Lipid Profile', category: 'Cardiology', price: 499, discountedPrice: 499, fastingRequired: true },
      { _id: 'rec_3', name: 'HbA1c (Diabetes)', category: 'Diabetes', price: 450, discountedPrice: 450, reportTimeHours: 24 },
      { _id: 'rec_4', name: 'Thyroid Profile (T3 T4 TSH)', category: 'Thyroid', price: 499, discountedPrice: 499, reportTimeHours: 24 },
    ];
  }, [allTests]);

  const mappedCategories = useMemo(
    () => (categories || []).map((c) => ({ label: c.category, count: c.count })),
    [categories]
  );

  // Cart Handlers
  const toggleTest = useCallback((t) => {
    const id = String(t._id || t.testId || t.name);
    setCart((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = { id, name: t.name, price: Number(t.discountedPrice ?? t.price ?? 0), homeCollectionFee: Number(t.homeCollectionFee || 0) };
      return next;
    });
  }, []);

  const addTestToCart = useCallback((t) => {
    if (!t) return;
    const id = String(t._id || t.testId || t.name);
    setCart((prev) => (prev[id] ? prev : { ...prev, [id]: { id, name: t.name, price: Number(t.discountedPrice ?? t.price ?? 0), homeCollectionFee: Number(t.homeCollectionFee || 0) } }));
  }, []);

  const cartItems = Object.values(cart);
  const cartCount = cartItems.length;
  const cartTotal = cartItems.reduce((s, x) => s + (x.price || 0), 0);

  const handleCheckout = () => {
    if (!cartCount) return;
    const labId = labs[0]?._id || 'default_lab';
    navigation?.navigate?.('LabCheckout', {
      labId,
      labName: labs[0]?.name || 'KnockMedic Diagnostics',
      items: cartItems,
      total: cartTotal,
    });
  };

  const initials = (dbUser?.name || 'AS').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'AS';
  const defAddr = (dbUser?.addresses || []).find((a) => a.isDefault) || (dbUser?.addresses || [])[0];
  const userLocation = defAddr ? [defAddr.city, defAddr.state].filter(Boolean).join(', ') : 'Ghaziabad, Uttar Pradesh';

  return (
    <SafeAreaView edges={['top']} style={styles.screenContainer}>
      <StatusBar barStyle="dark-content" backgroundColor={C.surface} />

      {/* ── 1. Top Location & Header App Bar ── */}
      <TopAppBar
        location={userLocation}
        unread={unread}
        initials={initials}
        onBack={() => navigation?.goBack?.()}
        onNotif={() => navigation?.navigate?.('NotificationScreen')}
        onProfile={() => navigation?.navigate?.('ProfileScreen')}
      />

      {/* ── 2. Scrollable Body Content ── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 120 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadLabData(true)}
            tintColor={C.primary}
            colors={[C.primary]}
          />
        }
      >
        {/* Search Bar */}
        <SearchBarModule value={search} onChangeText={setSearch} />

        {/* Editorial Bestseller Hero Banner */}
        <BestsellerHeroCard
          featured={featured}
          onBook={() => {
            if (featured?.raw) addTestToCart(featured.raw);
            else Alert.alert('Checkup Added', 'Full Body Checkup (Basic) added to your selection.');
          }}
        />

        {/* Quick Trust Metrics Strip */}
        <QuickTrustStrip />

        {/* Browse Categories Bento */}
        <BrowseCategoriesSection
          categories={mappedCategories}
          selectedCategory={selectedCategory}
          onSelectCategory={(catName) => {
            setSelectedCategory(catName === selectedCategory ? null : catName);
            setSearch(catName === selectedCategory ? '' : catName);
          }}
        />

        {/* Best Value Packages */}
        <BestValueSection
          packages={packages}
          onBook={(pkg) => {
            if (pkg?.raw) addTestToCart(pkg.raw);
            else Alert.alert('Package Added', `${pkg.title} has been added to your cart.`);
          }}
        />

        {/* Recommended Tests 2-Column Grid */}
        <RecommendedTestsSection
          tests={recTests}
          cart={cart}
          onToggle={toggleTest}
        />

        {/* Certified Nearby Diagnostic Labs */}
        <CertifiedNearbyLabsSection
          labs={labs}
          loading={loadingLabs}
          onOpenLab={(lab) => {
            navigation?.navigate?.('LabDetail', { labId: lab.id, labName: lab.name });
          }}
        />

        {/* Quality Trust Pillars */}
        <QualityTrustPillars />
      </ScrollView>

      {/* ── 3. Floating Smart Cart Bar ── */}
      <FloatingCartBar
        count={cartCount}
        total={cartTotal}
        onCheckout={handleCheckout}
      />

      {/* ── 4. Unified Bottom Navigation ── */}
      <BottomNav activeTab="lab" navigation={navigation} />
    </SafeAreaView>
  );
}

// ─── MEDICAL-GRADE STYLESHEET ─────────────────────────────────────────────────
const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: C.bg,
  },

  // 1. Top App Bar
  topAppBarSurface: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: C.surface,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  headerBackBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: C.containerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationSelectorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.containerLow,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    flex: 1,
    marginHorizontal: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  locationTextCol: {
    flex: 1,
  },
  locationQuietLabel: {
    fontSize: 8.5,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.8,
  },
  locationNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  locationLoudValue: {
    fontSize: 12.5,
    fontWeight: '800',
    color: C.ink,
    flex: 1,
  },
  topActionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconActionCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: C.containerLow,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: C.border,
  },
  notificationDotBadge: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: C.error,
    borderWidth: 1.5,
    borderColor: C.surface,
  },
  profileAvatarPill: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: C.blueBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: C.blueBorder,
  },
  profileAvatarInitials: {
    fontSize: 13,
    fontWeight: '800',
    color: C.primary,
  },

  // 2. Scroll Content
  scrollContent: {
    paddingTop: 12,
    gap: 20,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },

  // 3. Search Bar
  searchBarWrapper: {
    paddingHorizontal: GUTTER,
  },
  searchBarInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1.2,
    borderColor: C.cardBorder,
    shadowColor: C.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 10,
  },
  searchTextInput: {
    flex: 1,
    fontSize: 14,
    color: C.ink,
    fontWeight: '500',
  },
  searchClearBtn: {
    padding: 4,
  },
  searchMicBtn: {
    padding: 4,
  },

  // 4. Hero Editorial Bestseller Banner
  heroBannerCard: {
    marginHorizontal: GUTTER,
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: '#0F766E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.20,
    shadowRadius: 14,
    elevation: 5,
  },
  heroGradientSurface: {
    padding: 18,
    position: 'relative',
  },
  heroContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroLeftCol: {
    flex: 1,
    paddingRight: 10,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  bestsellerTagPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 12,
  },
  bestsellerTagText: {
    fontSize: 9.5,
    fontWeight: '900',
    color: '#0F766E',
    letterSpacing: 0.4,
  },
  discountTagPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  discountTagText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: C.white,
    letterSpacing: 0.3,
  },
  heroTitleText: {
    fontSize: 19,
    fontWeight: '800',
    color: C.white,
    lineHeight: 25,
    letterSpacing: -0.3,
  },
  heroSubtitleText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 4,
  },
  heroPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 10,
  },
  heroPriceLoud: {
    fontSize: 24,
    fontWeight: '900',
    color: C.white,
    letterSpacing: -0.5,
  },
  heroPriceStrikethrough: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.65)',
    textDecorationLine: 'line-through',
  },
  heroBookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.white,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  heroBookBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.ink,
  },
  heroRightEmblemBox: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmblemInnerCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },

  // 5. Quick Trust Metrics Strip
  trustMetricsStripSurface: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    marginHorizontal: GUTTER,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: C.cardBorder,
    shadowColor: C.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  trustMetricItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 2,
  },
  trustMetricIconChip: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  trustMetricValueText: {
    fontSize: 14.5,
    fontWeight: '900',
    color: C.ink,
    letterSpacing: -0.3,
  },
  trustMetricLabelText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: C.sub,
    letterSpacing: 0.3,
    marginTop: 1,
  },
  trustMetricVerticalDivider: {
    width: StyleSheet.hairlineWidth,
    height: 36,
    backgroundColor: C.divider,
  },

  // 6. Section Headers
  sectionContainerBlock: {
    gap: 12,
  },
  sectionHeaderWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: GUTTER,
  },
  sectionTitleWithBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionMainTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: C.ink,
    letterSpacing: -0.3,
  },
  sectionCountBadge: {
    backgroundColor: C.containerLow,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  sectionCountBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: C.primary,
  },
  sectionActionLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  sectionActionLinkText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: C.primary,
  },

  // 7. Categories Carousel
  categoriesScrollContent: {
    paddingHorizontal: GUTTER,
    gap: 10,
  },
  categoryCardSurface: {
    width: 96,
    backgroundColor: C.surface,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.cardBorder,
    shadowColor: C.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 6,
  },
  categoryCardSelected: {
    borderColor: C.primary,
    backgroundColor: C.blueBg,
  },
  categoryIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.2,
  },
  categoryEmojiGlyph: {
    fontSize: 20,
  },
  categoryCardTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: C.ink,
    textAlign: 'center',
  },
  categoryCardCountText: {
    fontSize: 10,
    fontWeight: '600',
    color: C.muted,
  },

  // 8. Best Value Packages
  packagesScrollContent: {
    paddingHorizontal: GUTTER,
    gap: 14,
  },
  packageCardSurface: {
    width: PKG_CARD_WIDTH,
    backgroundColor: C.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.cardBorder,
    shadowColor: C.cardShadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  packageBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  packageDiscountBadge: {
    backgroundColor: C.greenBg,
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.greenBorder,
  },
  packageDiscountBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: C.green,
    letterSpacing: 0.3,
  },
  packageCardTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: C.ink,
    lineHeight: 21,
    letterSpacing: -0.2,
  },
  packageCardSubtitle: {
    fontSize: 12,
    color: C.sub,
    fontWeight: '500',
    marginTop: 3,
  },
  packageChecklistGroup: {
    marginTop: 12,
    gap: 7,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.divider,
  },
  packageChecklistItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  packageChecklistText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: C.sub,
    flex: 1,
  },
  packageFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.divider,
  },
  packagePriceCol: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  packagePriceLoud: {
    fontSize: 20,
    fontWeight: '900',
    color: C.ink,
    letterSpacing: -0.4,
  },
  packagePriceOld: {
    fontSize: 12.5,
    fontWeight: '600',
    color: C.muted,
    textDecorationLine: 'line-through',
  },
  packageAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  packageAddBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.white,
  },

  // 9. Recommended Tests 2-Col Grid
  recGridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: GUTTER,
  },
  recTestCardSurface: {
    backgroundColor: C.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: C.cardBorder,
    shadowColor: C.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    justifyContent: 'space-between',
    minHeight: 145,
  },
  recTestCategoryChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    borderWidth: 1,
    marginBottom: 8,
  },
  recTestCategoryText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  recTestTitleText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: C.ink,
    lineHeight: 18,
  },
  recTestSubText: {
    fontSize: 11,
    color: C.sub,
    fontWeight: '500',
    marginTop: 3,
  },
  recTestFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.divider,
  },
  recTestPriceText: {
    fontSize: 16.5,
    fontWeight: '900',
    color: C.ink,
    letterSpacing: -0.3,
  },
  recTestToggleBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: C.blueBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.blueBorder,
  },
  recTestToggleBtnAdded: {
    backgroundColor: C.green,
    borderColor: C.green,
  },

  // 10. Certified Nearby Labs List
  labsListWrapper: {
    paddingHorizontal: GUTTER,
    gap: 12,
  },
  labItemCardSurface: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: C.surface,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: C.cardBorder,
    shadowColor: C.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  labIconSquareBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: C.blueBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.2,
    borderColor: C.blueBorder,
  },
  labMainInfoCol: {
    flex: 1,
    minWidth: 0,
  },
  labTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  labNameText: {
    fontSize: 15,
    fontWeight: '800',
    color: C.ink,
    flex: 1,
  },
  statusDotWrapper: {
    width: 8,
    height: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDotCore: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  labOpenStatusCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.greenBg,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.greenBorder,
  },
  labOpenStatusText: {
    fontSize: 9,
    fontWeight: '800',
    color: C.green,
    letterSpacing: 0.4,
  },
  labClosedStatusCapsule: {
    backgroundColor: C.containerLow,
    borderColor: C.border,
  },
  labClosedStatusText: {
    color: C.muted,
  },
  labAddressSubtext: {
    fontSize: 12,
    color: C.sub,
    fontWeight: '500',
    marginTop: 2,
  },
  labBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  labRatingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FFFBEB',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  labRatingText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#D97706',
  },
  labModePill: {
    backgroundColor: C.containerLow,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderWidth: 1,
    borderColor: C.border,
  },
  labModeText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: C.sub,
  },
  labAccreditationPill: {
    backgroundColor: C.blueBg,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderWidth: 1,
    borderColor: C.blueBorder,
  },
  labAccreditationText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: C.primary,
    letterSpacing: 0.3,
  },
  labChevronWrap: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateBox: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 8,
  },
  emptyStateText: {
    fontSize: 13,
    color: C.sub,
    fontWeight: '600',
  },

  // 11. Trust Pillars
  trustPillarsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: GUTTER,
    marginTop: 10,
    marginBottom: 10,
  },
  trustPillarCard: {
    width: (SCREEN_WIDTH - GUTTER * 2 - 12) / 2,
    backgroundColor: C.surface,
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: C.cardBorder,
    shadowColor: C.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  trustPillarIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustPillarLabelText: {
    fontSize: 12,
    fontWeight: '700',
    color: C.ink,
    lineHeight: 16,
    flex: 1,
  },

  // 12. Floating Smart Cart Bar
  floatingCartBarContainer: {
    position: 'absolute',
    left: GUTTER,
    right: GUTTER,
    bottom: 85,
    zIndex: 100,
  },
  floatingCartSurface: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 20,
    paddingHorizontal: 20,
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
    fontSize: 10,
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
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  cartCheckoutBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: C.primaryDeepest,
  },
});
