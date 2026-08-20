import React from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { C } from "../../theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * WellnessTipCard
 * Ultra-premium wellness habit card with:
 * - Glassmorphic ambient gradient background
 * - 3-stop vibrant category icon badge with glossy ring
 * - Fire streak badge with warm amber glow
 * - Embedded high-definition progress bar
 * - Tactile quick-log action with celebratory feedback
 */
export function WellnessTipCard({
  tip,
  onPress,
  onQuickToggle,
  index = 0,
}) {
  const scale = useSharedValue(1);
  const chevronShift = useSharedValue(0);

  const categoryMeta = tip.categoryMeta || {};
  const isDone = tip.completed || (tip.targetProgress > 0 && tip.currentProgress >= tip.targetProgress);
  const progressRatio = tip.targetProgress > 0 ? (tip.currentProgress / tip.targetProgress) : 0;
  const progressPercent = Math.min(100, Math.round(progressRatio * 100));

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const chevronAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: chevronShift.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.975, { damping: 15, stiffness: 320 });
    chevronShift.value = withTiming(4, { duration: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 320 });
    chevronShift.value = withTiming(0, { duration: 150 });
  };

  const handleCardPress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    onPress?.(tip);
  };

  const handleCheckPress = (e) => {
    e.stopPropagation();
    try {
      Haptics.notificationAsync(
        isDone
          ? Haptics.NotificationFeedbackType.Warning
          : Haptics.NotificationFeedbackType.Success
      );
    } catch (_) {}
    onQuickToggle?.(tip.id);
  };

  // Category-specific color accents
  const primaryColor = categoryMeta.accent || C.green;
  const gradientColors = categoryMeta.colors || ["#0FA37F", "#0B8265"];

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handleCardPress}
      style={[
        cardAnimatedStyle,
        {
          borderRadius: 24,
          borderWidth: 1.5,
          borderColor: isDone ? "#6EE7B7" : "rgba(226, 232, 240, 0.85)",
          shadowColor: isDone ? "#10B981" : "#0F172A",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: isDone ? 0.12 : 0.06,
          shadowRadius: 16,
          elevation: isDone ? 4 : 2,
          marginBottom: 14,
          overflow: "hidden",
        },
      ]}
      className="w-full bg-white dark:bg-slate-900"
      accessible
      accessibilityRole="button"
      accessibilityLabel={`${tip.title}. ${tip.shortText}. ${isDone ? "Completed" : "Incomplete"}`}
    >
      {/* Background Soft Gradient */}
      <LinearGradient
        colors={
          isDone
            ? ["#F0FDF4", "#FFFFFF", "#ECFDF5"]
            : ["#FFFFFF", "#FAFCFF", "#F8FAFC"]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ padding: 18 }}
      >
        {/* Top Header Row */}
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-row items-center gap-3.5 flex-1 mr-3">
            {/* Category Icon Badge */}
            <View
              style={{
                shadowColor: gradientColors[0],
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.28,
                shadowRadius: 10,
                elevation: 4,
              }}
            >
              <LinearGradient
                colors={gradientColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 17,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 1.5,
                  borderColor: "rgba(255, 255, 255, 0.4)",
                }}
              >
                <MaterialCommunityIcons
                  name={categoryMeta.icon || "heart-pulse"}
                  size={26}
                  color="#FFFFFF"
                />
              </LinearGradient>
            </View>

            {/* Category Label, Streak & Title */}
            <View className="flex-1">
              <View className="flex-row items-center gap-2 mb-0.5">
                <View
                  style={{ backgroundColor: categoryMeta.badgeBg || "rgba(15,163,127,0.12)" }}
                  className="px-2.5 py-0.5 rounded-full"
                >
                  <Text
                    style={{ color: primaryColor }}
                    className="text-[11px] font-extrabold uppercase tracking-wider"
                  >
                    {categoryMeta.label}
                  </Text>
                </View>

                {tip.streak > 1 && (
                  <View className="flex-row items-center bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-full border border-amber-200/90">
                    <Text className="text-[10.5px] font-black text-amber-700 dark:text-amber-300">
                      🔥 {tip.streak}d streak
                    </Text>
                  </View>
                )}
              </View>

              <Text
                numberOfLines={1}
                className="text-[16px] font-black text-slate-900 dark:text-white tracking-tight"
              >
                {tip.title}
              </Text>
            </View>
          </View>

          {/* Quick Done Checkbox Button */}
          <Pressable
            onPress={handleCheckPress}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: isDone ? "#10B981" : "#F1F5F9",
              borderWidth: 1.5,
              borderColor: isDone ? "#059669" : "#E2E8F0",
              shadowColor: isDone ? "#10B981" : "transparent",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: isDone ? 0.35 : 0,
              shadowRadius: 8,
              elevation: isDone ? 3 : 0,
            }}
            accessible
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isDone }}
            accessibilityLabel={`Mark ${tip.title} as ${isDone ? "incomplete" : "complete"}`}
          >
            <Ionicons
              name={isDone ? "checkmark-sharp" : "add"}
              size={18}
              color={isDone ? "#FFFFFF" : "#64748B"}
            />
          </Pressable>
        </View>

        {/* Description Snippet */}
        <Text
          numberOfLines={2}
          className="text-[13.5px] text-slate-600 dark:text-slate-300 leading-[20px] font-medium mb-3.5"
        >
          {tip.shortText}
        </Text>

        {/* Progress Bar & Footer */}
        <View className="pt-3 border-t border-slate-100/90 dark:border-slate-800 flex-row items-center justify-between">
          {tip.progressType !== "boolean" ? (
            <View className="flex-1 mr-4">
              <View className="flex-row items-center justify-between mb-1.5">
                <Text className="text-[11.5px] font-bold text-slate-500">
                  {tip.currentProgress} of {tip.targetProgress} {tip.unit} logged
                </Text>
                <Text
                  style={{ color: primaryColor }}
                  className="text-[12px] font-black"
                >
                  {progressPercent}%
                </Text>
              </View>

              <View className="h-2 bg-slate-100 dark:bg-slate-700/80 rounded-full overflow-hidden">
                <LinearGradient
                  colors={gradientColors}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{
                    width: `${Math.max(5, progressPercent)}%`,
                    height: "100%",
                    borderRadius: 99,
                  }}
                />
              </View>
            </View>
          ) : (
            <View className="flex-row items-center gap-2">
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: isDone ? "#10B981" : "#94A3B8",
                }}
              />
              <Text className="text-[12px] font-bold text-slate-600 dark:text-slate-300">
                {isDone ? "Daily target accomplished" : "Tap card to log progress"}
              </Text>
            </View>
          )}

          {/* Animated Details Pill */}
          <Animated.View
            style={chevronAnimatedStyle}
            className="flex-row items-center bg-slate-100/90 dark:bg-slate-800 px-3 py-1.5 rounded-full border border-slate-200/60 dark:border-slate-700"
          >
            <Text
              style={{ color: primaryColor }}
              className="text-[12px] font-extrabold mr-0.5"
            >
              Details
            </Text>
            <Ionicons name="chevron-forward" size={13} color={primaryColor} />
          </Animated.View>
        </View>
      </LinearGradient>
    </AnimatedPressable>
  );
}

export default WellnessTipCard;
