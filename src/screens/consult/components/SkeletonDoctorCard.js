import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';

/**
 * SkeletonDoctorCard
 * 
 * Visual & UX Rationale:
 * - Mirrors the exact geometry of the DoctorAvailableCard to eliminate visual layout shifts (CLS) on load.
 * - Smooth Reanimated opacity breathing shimmer provides immediate feedback that real-time live data is arriving.
 */
export default function SkeletonDoctorCard() {
  const shimmerOpacity = useSharedValue(0.35);

  useEffect(() => {
    shimmerOpacity.value = withRepeat(
      withSequence(
        withTiming(0.85, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.35, { duration: 800, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: shimmerOpacity.value,
  }));

  return (
    <View style={styles.cardContainer}>
      {/* Top info row */}
      <View style={styles.topInfoRow}>
        {/* Avatar skeleton */}
        <Animated.View style={[styles.avatarSkeleton, shimmerStyle]} />

        {/* Info lines skeleton */}
        <View style={styles.detailsColumn}>
          <Animated.View style={[styles.nameLine, shimmerStyle]} />
          <View style={styles.specialtyLineRow}>
            <Animated.View style={[styles.specialtyPill, shimmerStyle]} />
            <Animated.View style={[styles.expPill, shimmerStyle]} />
          </View>
          <Animated.View style={[styles.clinicLine, shimmerStyle]} />

          {/* Badges skeleton */}
          <View style={styles.badgesRow}>
            <Animated.View style={[styles.ratingPill, shimmerStyle]} />
            <Animated.View style={[styles.timePill, shimmerStyle]} />
          </View>
        </View>
      </View>

      {/* Languages tag skeleton */}
      <View style={styles.languagesRow}>
        <Animated.View style={[styles.langDot, shimmerStyle]} />
        <Animated.View style={[styles.langChip1, shimmerStyle]} />
        <Animated.View style={[styles.langChip2, shimmerStyle]} />
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Bottom actions row */}
      <View style={styles.actionsRow}>
        <Animated.View style={[styles.feeBox, shimmerStyle]} />
        <View style={styles.buttonsRow}>
          <Animated.View style={[styles.chatBtn, shimmerStyle]} />
          <Animated.View style={[styles.audioBtn, shimmerStyle]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E6ECF8',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  topInfoRow: {
    flexDirection: 'row',
    gap: 14,
  },
  avatarSkeleton: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: '#E2E8F0',
  },
  detailsColumn: {
    flex: 1,
    gap: 6,
  },
  nameLine: {
    width: '65%',
    height: 16,
    borderRadius: 6,
    backgroundColor: '#CBD5E1',
  },
  specialtyLineRow: {
    flexDirection: 'row',
    gap: 6,
  },
  specialtyPill: {
    width: 80,
    height: 18,
    borderRadius: 6,
    backgroundColor: '#E2E8F0',
  },
  expPill: {
    width: 50,
    height: 18,
    borderRadius: 6,
    backgroundColor: '#E2E8F0',
  },
  clinicLine: {
    width: '50%',
    height: 12,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  ratingPill: {
    width: 56,
    height: 20,
    borderRadius: 8,
    backgroundColor: '#FEF3C7',
  },
  timePill: {
    width: 90,
    height: 20,
    borderRadius: 8,
    backgroundColor: '#D1FAE5',
  },
  languagesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  langDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#E2E8F0',
  },
  langChip1: {
    width: 50,
    height: 16,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },
  langChip2: {
    width: 44,
    height: 16,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  feeBox: {
    width: 70,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#E2E8F0',
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chatBtn: {
    width: 64,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#D1FAE5',
  },
  audioBtn: {
    width: 84,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#DBEAFE',
  },
});
