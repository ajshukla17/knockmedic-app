import React from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { C } from "../../../theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * DoctorStickyBookingBar
 * Frosted-glass anchored booking footer with prominent fee and glowing primary CTA.
 */
export function DoctorStickyBookingBar({
  doctor,
  insets,
  onBookAppointment,
}) {
  const scale = useSharedValue(1);

  const feeAmount =
    doctor?.fees?.video ??
    doctor?.fees?.clinic ??
    doctor?.fees?.emergency ??
    500;

  const btnAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 14, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 14, stiffness: 300 });
  };

  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch (_) {}
    onBookAppointment?.();
  };

  return (
    <View
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "rgba(255, 255, 255, 0.96)",
        borderTopWidth: 1,
        borderTopColor: "rgba(226, 232, 240, 0.8)",
        paddingTop: 12,
        paddingBottom: Math.max(insets.bottom, 14) + 6,
        paddingHorizontal: 20,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        shadowColor: "#0A1E4A",
        shadowOffset: { width: 0, height: -6 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 12,
        zIndex: 100,
      }}
    >
      {/* Consultation Fee Display */}
      <View>
        <Text className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
          Consultation Fee
        </Text>
        <View className="flex-row items-baseline gap-1.5 mt-0.5">
          <Text className="text-[24px] font-black text-slate-900 dark:text-white leading-7">
            ₹{feeAmount}
          </Text>
          <Text className="text-[11px] font-bold text-emerald-600">
            inc. GST
          </Text>
        </View>
      </View>

      {/* Primary Action Button */}
      <AnimatedPressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={[
          btnAnimatedStyle,
          {
            borderRadius: 18,
            overflow: "hidden",
            shadowColor: "#0FA37F",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.35,
            shadowRadius: 12,
            elevation: 5,
          },
        ]}
        accessible
        accessibilityRole="button"
        accessibilityLabel={`Book appointment for ₹${feeAmount}`}
      >
        <LinearGradient
          colors={["#0FA37F", "#0B8265", "#065F46"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 24,
            paddingVertical: 14,
          }}
        >
          <MaterialIcons name="calendar-month" size={19} color="#FFFFFF" />
          <Text className="text-[15px] font-black text-white tracking-wide">
            Book Appointment
          </Text>
        </LinearGradient>
      </AnimatedPressable>
    </View>
  );
}

export default DoctorStickyBookingBar;
