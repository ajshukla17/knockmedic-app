import React from "react";
import { View, Text, Pressable, ActivityIndicator, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { MaterialIcons, Ionicons, FontAwesome5 } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * AppointmentStickyBar
 * Frosted-glass bottom payment CTA bar with live fee tally, slot indicator, and breakdown trigger.
 */
export function AppointmentStickyBar({
  insets,
  total = "0.00",
  selectedDate,
  selectedSlot,
  paymentMethod = "online", // 'online' | 'cash_on_clinic'
  submitting = false,
  onConfirm,
  onOpenBreakdown,
}) {
  const scale = useSharedValue(1);

  const isReady = Boolean(selectedSlot);

  const handlePressIn = () => {
    if (!isReady || submitting) return;
    scale.value = withSpring(0.97, { damping: 14, stiffness: 300 });
  };

  const handlePressOut = () => {
    if (!isReady || submitting) return;
    scale.value = withSpring(1, { damping: 14, stiffness: 300 });
  };

  const handlePress = () => {
    if (!isReady) {
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      } catch (_) {}
      return;
    }
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch (_) {}
    onConfirm();
  };

  const btnAnimatedStyle = useAnimatedStyle(() => {
    "worklet";
    return {
      transform: [{ scale: scale.value }],
    };
  });

  return (
    <View
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        backgroundColor: "rgba(255, 255, 255, 0.96)",
        borderTopWidth: 1,
        borderTopColor: "rgba(226, 232, 240, 0.8)",
        paddingTop: 12,
        paddingBottom: Math.max(insets.bottom, 14) + 6,
        paddingHorizontal: 16,
        shadowColor: "#051630",
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.08,
        shadowRadius: 20,
        elevation: 16,
      }}
    >
      {/* Top Details & Total Row */}
      <View className="flex-row items-center justify-between mb-3">
        {/* Payable Total & Breakdown Link */}
        <View>
          <Text className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
            Total Payable Now
          </Text>
          <View className="flex-row items-baseline gap-1.5 mt-0.5">
            <Text className="text-[26px] font-black text-slate-900 dark:text-white leading-7">
              ₹{total}
            </Text>
            <Pressable
              onPress={onOpenBreakdown}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              className="flex-row items-center gap-0.5"
            >
              <Text className="text-[11.5px] font-extrabold text-[#0FA37F]">
                View breakdown
              </Text>
              <MaterialIcons name="expand-more" size={14} color="#0FA37F" />
            </Pressable>
          </View>
        </View>

        {/* Selected Date & Time Badges */}
        <View className="items-end gap-1.5">
          {/* Date Chip */}
          <View className="flex-row items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full border border-slate-200/80">
            <MaterialIcons name="calendar-today" size={11} color="#64748B" />
            <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
              {selectedDate ? `${selectedDate.day}, ${selectedDate.date} ${selectedDate.month}` : "Today"}
            </Text>
          </View>

          {/* Time Slot Chip */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 99,
              backgroundColor: isReady ? "#ECFDF5" : "#FEF3E2",
              borderWidth: 1,
              borderColor: isReady ? "#A7F3D0" : "#FDE68A",
            }}
          >
            <MaterialIcons
              name={isReady ? "schedule" : "error-outline"}
              size={12}
              color={isReady ? "#0FA37F" : "#D97706"}
            />
            <Text
              style={{
                fontSize: 11,
                fontWeight: "800",
                color: isReady ? "#065F46" : "#B45309",
              }}
            >
              {isReady ? selectedSlot.time || selectedSlot.startTime : "Pick a time slot"}
            </Text>
          </View>
        </View>
      </View>

      {/* Primary Action Button */}
      <AnimatedPressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        disabled={submitting}
        style={[
          btnAnimatedStyle,
          {
            borderRadius: 20,
            overflow: "hidden",
            shadowColor: isReady ? "#0FA37F" : "transparent",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: isReady ? 0.35 : 0,
            shadowRadius: 14,
            elevation: isReady ? 6 : 0,
            opacity: submitting ? 0.75 : 1,
          },
        ]}
        accessible
        accessibilityRole="button"
        accessibilityLabel={
          isReady
            ? `Confirm Appointment and proceed to payment of ₹${total}`
            : "Please select a time slot before confirming appointment"
        }
      >
        {isReady ? (
          <LinearGradient
            colors={
              paymentMethod === "cash_on_clinic"
                ? ["#0FA37F", "#0B8265", "#065F46"]
                : ["#0B5FE0", "#0944A0", "#072F73"]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              height: 56,
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 8,
            }}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : paymentMethod === "cash_on_clinic" ? (
              <>
                <FontAwesome5 name="money-bill-wave" size={15} color="#FFFFFF" />
                <Text className="text-[16px] font-black text-white tracking-wide">
                  Book & Pay Cash at Clinic
                </Text>
                <MaterialIcons
                  name="check-circle"
                  size={19}
                  color="rgba(255, 255, 255, 0.9)"
                />
              </>
            ) : (
              <>
                <MaterialIcons name="lock" size={17} color="#FFFFFF" />
                <Text className="text-[16px] font-black text-white tracking-wide">
                  Confirm & Pay ₹{total}
                </Text>
                <MaterialIcons
                  name="arrow-forward"
                  size={19}
                  color="rgba(255, 255, 255, 0.8)"
                />
              </>
            )}
          </LinearGradient>
        ) : (
          <View
            style={{
              height: 56,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#E2E8F0",
              flexDirection: "row",
              gap: 8,
            }}
          >
            <MaterialIcons name="schedule" size={18} color="#94A3B8" />
            <Text className="text-[15px] font-black text-slate-500">
              Select a Time Slot First
            </Text>
          </View>
        )}
      </AnimatedPressable>
    </View>
  );
}

export default AppointmentStickyBar;
