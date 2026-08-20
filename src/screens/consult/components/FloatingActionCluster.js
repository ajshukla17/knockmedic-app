import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { C } from '../../../theme';

/**
 * FloatingActionCluster
 * 
 * Visual & UX Rationale:
 * - Elevated floating action cluster positioned above bottom nav.
 * - Provides immediate tactile manual refresh with spinning animation.
 * - Displays subtle "Live Sync Active" badge to reassure the user that doctor availability is streaming in real-time.
 */
export default function FloatingActionCluster({
  isRefreshing = false,
  onRefresh,
  bottomOffset = 80,
  lastUpdatedTime,
}) {
  const spinValue = useSharedValue(0);
  const buttonScale = useSharedValue(1);

  // Trigger smooth continuous spin when refreshing
  useEffect(() => {
    if (isRefreshing) {
      spinValue.value = withTiming(360, {
        duration: 900,
        easing: Easing.linear,
      });
    } else {
      spinValue.value = 0;
    }
  }, [isRefreshing]);

  const animatedSpinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spinValue.value}deg` }],
  }));

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const handlePressIn = () => {
    buttonScale.value = withSpring(0.9, { damping: 14, stiffness: 280 });
  };

  const handlePressOut = () => {
    buttonScale.value = withSpring(1, { damping: 14, stiffness: 280 });
  };

  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (_) {}
    onRefresh?.();
  };

  return (
    <View style={[styles.container, { bottom: bottomOffset }]} pointerEvents="box-none">
      <View style={styles.clusterRow}>
        {/* Subtle Live Sync Reassurance Tag */}
        <View style={styles.syncTag}>
          <View style={styles.syncDot} />
          <Text style={styles.syncText}>
            {isRefreshing ? 'Syncing…' : 'Live Sync Active'}
          </Text>
        </View>

        {/* Floating Refresh Button */}
        <Animated.View style={animatedButtonStyle}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={handlePress}
            style={styles.refreshButton}
            accessibilityRole="button"
            accessibilityLabel="Refresh available doctors list"
          >
            <Animated.View style={animatedSpinStyle}>
              <Ionicons name="refresh" size={20} color="#FFFFFF" />
            </Animated.View>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 18,
    alignItems: 'flex-end',
  },
  clusterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  syncTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(10, 27, 61, 0.82)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  syncDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34D399',
  },
  syncText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  refreshButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
});
