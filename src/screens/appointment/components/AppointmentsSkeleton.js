import React, { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";

/**
 * ShimmerBox
 * Reanimated pulsing skeleton block
 */
function ShimmerBox({ style }) {
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.85, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.4, { duration: 800, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        { backgroundColor: "#E2E8F0", borderRadius: 12 },
        animatedStyle,
        style,
      ]}
    />
  );
}

/**
 * AppointmentsSkeleton
 * Shimmer placeholder layout shown while appointments are loading.
 */
export function AppointmentsSkeleton() {
  return (
    <View className="px-4 mt-2 space-y-4">
      {/* Hero Card Skeleton */}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 24,
          padding: 16,
          borderWidth: 1.5,
          borderColor: "rgba(226, 232, 240, 0.85)",
          marginBottom: 16,
        }}
      >
        {/* Urgency Bar */}
        <View className="flex-row items-center justify-between mb-4">
          <ShimmerBox style={{ width: 120, height: 16, borderRadius: 8 }} />
          <ShimmerBox style={{ width: 70, height: 20, borderRadius: 10 }} />
        </View>

        {/* Doctor Row */}
        <View className="flex-row items-center gap-3.5 mb-4">
          <ShimmerBox style={{ width: 52, height: 52, borderRadius: 18 }} />
          <View className="flex-1 space-y-2">
            <ShimmerBox style={{ width: "65%", height: 16, borderRadius: 8 }} />
            <ShimmerBox style={{ width: "45%", height: 13, borderRadius: 6 }} />
            <ShimmerBox style={{ width: "55%", height: 12, borderRadius: 6 }} />
          </View>
        </View>

        {/* Meta Strip */}
        <ShimmerBox style={{ width: "100%", height: 48, borderRadius: 14, marginBottom: 16 }} />

        {/* Action Button */}
        <ShimmerBox style={{ width: "100%", height: 46, borderRadius: 14 }} />
      </View>

      {/* Second Card Skeleton */}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 24,
          padding: 16,
          borderWidth: 1.5,
          borderColor: "rgba(226, 232, 240, 0.85)",
          marginBottom: 16,
        }}
      >
        <View className="flex-row items-center justify-between mb-4">
          <ShimmerBox style={{ width: 100, height: 16, borderRadius: 8 }} />
          <ShimmerBox style={{ width: 60, height: 20, borderRadius: 10 }} />
        </View>
        <View className="flex-row items-center gap-3.5 mb-4">
          <ShimmerBox style={{ width: 52, height: 52, borderRadius: 18 }} />
          <View className="flex-1 space-y-2">
            <ShimmerBox style={{ width: "70%", height: 16, borderRadius: 8 }} />
            <ShimmerBox style={{ width: "50%", height: 13, borderRadius: 6 }} />
          </View>
        </View>
        <ShimmerBox style={{ width: "100%", height: 42, borderRadius: 14 }} />
      </View>
    </View>
  );
}

export default AppointmentsSkeleton;
