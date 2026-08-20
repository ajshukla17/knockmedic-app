import React, { useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { C } from "../../../theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * DoctorAvailabilityBanner
 * High-visibility live availability beacon with interactive "Book Now" CTA pill.
 */
export function DoctorAvailabilityBanner({
  doctor,
  onBookPress,
}) {
  const beaconScale = useSharedValue(1);
  const arrowShift = useSharedValue(0);

  const isAccepting = doctor?.acceptingAppointments !== false;

  useEffect(() => {
    beaconScale.value = withRepeat(
      withSequence(
        withTiming(1.6, { duration: 1200, easing: Easing.out(Easing.ease) }),
        withTiming(1, { duration: 1200, easing: Easing.in(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const beaconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: beaconScale.value }],
    opacity: interpolate(beaconScale.value, [1, 1.6], [0.8, 0.2], Extrapolation.CLAMP),
  }));

  const arrowAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: arrowShift.value }],
  }));

  const handlePressIn = () => {
    arrowShift.value = withSpring(4, { damping: 12, stiffness: 300 });
  };

  const handlePressOut = () => {
    arrowShift.value = withSpring(0, { damping: 12, stiffness: 300 });
  };

  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (_) {}
    onBookPress?.();
  };

  return (
    <View className="px-4 mt-4">
      <AnimatedPressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: isAccepting ? "#F0FDF4" : "#FEF2F2",
          borderRadius: 20,
          paddingHorizontal: 16,
          paddingVertical: 13,
          borderWidth: 1.5,
          borderColor: isAccepting ? "#86EFAC" : "#FECACA",
          shadowColor: isAccepting ? "#10B981" : "#EF4444",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 10,
          elevation: 2,
        }}
        accessible
        accessibilityRole="button"
        accessibilityLabel={
          isAccepting
            ? "Doctor is accepting appointments. Book now."
            : "Doctor is currently unavailable."
        }
      >
        {/* Beacon & Status Text */}
        <View className="flex-row items-center gap-3">
          <View className="relative w-4 h-4 items-center justify-center">
            {isAccepting && (
              <Animated.View
                style={[
                  beaconAnimatedStyle,
                  {
                    position: "absolute",
                    width: 14,
                    height: 14,
                    borderRadius: 7,
                    backgroundColor: "#10B981",
                  },
                ]}
              />
            )}
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: isAccepting ? "#059669" : "#EF4444",
              }}
            />
          </View>

          <Text
            style={{ color: isAccepting ? "#065F46" : "#991B1B" }}
            className="text-[13.5px] font-black"
          >
            {isAccepting ? "Accepting Consultations Today" : "Currently Unavailable"}
          </Text>
        </View>

        {/* CTA Pill */}
        {isAccepting && (
          <View className="flex-row items-center gap-1 bg-emerald-600 px-3 py-1.5 rounded-full shadow-sm">
            <Text className="text-[12px] font-extrabold text-white">
              Book Now
            </Text>
            <Animated.View style={arrowAnimatedStyle}>
              <MaterialIcons name="arrow-forward" size={13} color="#FFFFFF" />
            </Animated.View>
          </View>
        )}
      </AnimatedPressable>
    </View>
  );
}

export default DoctorAvailabilityBanner;
