import React from 'react';
import { View, Text, TextInput, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { C } from '../../../theme';

/**
 * InstantConsultHeader
 * 
 * Clean, stable header with deep rich gradient, stable LIVE badge,
 * frosted back button, and focused search input.
 */
export default function InstantConsultHeader({
  insets,
  search,
  onSearchChange,
  onClearSearch,
  onBack,
  activeFilter,
  totalDoctors = 0,
}) {
  // Search focus animation
  const searchBorderGlow = useSharedValue(0);

  // Back button press scale
  const backScale = useSharedValue(1);

  const animatedSearchStyle = useAnimatedStyle(() => ({
    borderColor: searchBorderGlow.value ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.25)',
    borderWidth: searchBorderGlow.value ? 2 : 1,
    shadowOpacity: searchBorderGlow.value ? 0.25 : 0.08,
  }));

  const animatedBackStyle = useAnimatedStyle(() => ({
    transform: [{ scale: backScale.value }],
  }));

  const handleSearchFocus = () => {
    searchBorderGlow.value = withTiming(1, { duration: 150 });
  };

  const handleSearchBlur = () => {
    searchBorderGlow.value = withTiming(0, { duration: 150 });
  };

  const handleBackPressIn = () => {
    backScale.value = withSpring(0.92, { damping: 12, stiffness: 250 });
  };

  const handleBackPressOut = () => {
    backScale.value = withSpring(1, { damping: 12, stiffness: 250 });
  };

  const handleBack = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    onBack?.();
  };

  const handleClear = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    onClearSearch?.();
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#061C3D', '#0B3B6D', '#0F766E']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.gradientContainer,
          { paddingTop: (insets?.top || 20) + 12 }
        ]}
      >
        {/* Top bar with frosted back button and Title */}
        <View style={styles.topRow}>
          <Animated.View style={animatedBackStyle}>
            <TouchableOpacity
              onPressIn={handleBackPressIn}
              onPressOut={handleBackPressOut}
              onPress={handleBack}
              activeOpacity={0.9}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={styles.backButtonWrap}
            >
              {Platform.OS === 'ios' ? (
                <BlurView intensity={25} tint="light" style={styles.frostedBack}>
                  <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
                </BlurView>
              ) : (
                <View style={styles.androidGlassBack}>
                  <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>

          <View style={styles.titleContainer}>
            <View style={styles.titleRow}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                Doctors Available Now
              </Text>
              {/* Stable LIVE Micro-Badge */}
              <View
                style={styles.liveBadge}
                accessible={true}
                accessibilityLabel="Live doctor status active"
              >
                <View style={styles.liveDotOuter}>
                  <View style={styles.liveDotInner} />
                </View>
                <Text style={styles.liveBadgeText}>LIVE</Text>
              </View>
            </View>

            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {totalDoctors > 0
                ? `${totalDoctors} verified specialist${totalDoctors === 1 ? '' : 's'} ready to connect`
                : 'Connect instantly by chat or audio call in ~2 min'}
            </Text>
          </View>
        </View>

        {/* Search Bar with Focus Animation and Clear Button */}
        <Animated.View style={[styles.searchBarContainer, animatedSearchStyle]}>
          <Ionicons name="search" size={18} color="#94A3B8" style={styles.searchIcon} />
          <TextInput
            value={search}
            onChangeText={onSearchChange}
            onFocus={handleSearchFocus}
            onBlur={handleSearchBlur}
            placeholder="Search by doctor name, specialty, symptom…"
            placeholderTextColor="#94A3B8"
            returnKeyType="search"
            style={styles.searchInput}
            accessible={true}
            accessibilityLabel="Search doctors by name or specialty"
          />
          {Boolean(search && search.length > 0) && (
            <TouchableOpacity
              onPress={handleClear}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.clearButton}
              accessibilityRole="button"
              accessibilityLabel="Clear search input"
            >
              <Ionicons name="close-circle" size={19} color="#64748B" />
            </TouchableOpacity>
          )}
        </Animated.View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: C.bg,
    overflow: 'hidden',
  },
  gradientContainer: {
    paddingBottom: 22,
    paddingHorizontal: 18,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    position: 'relative',
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  backButtonWrap: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  frostedBack: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  androidGlassBack: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  titleContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.4,
    flexShrink: 1,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.22)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.45)',
  },
  liveDotOuter: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#34D399',
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveDotInner: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },
  liveBadgeText: {
    color: '#6EE7B7',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.82)',
    fontSize: 12.5,
    marginTop: 2,
    fontWeight: '500',
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 50,
    shadowColor: '#061C3D',
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 4,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '500',
    paddingVertical: 0,
  },
  clearButton: {
    padding: 4,
  },
});
