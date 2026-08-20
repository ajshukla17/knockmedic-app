import React from "react";
import { Text, Pressable, View, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { C } from "../../../theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * PrimaryButton
 * Solid brand-teal gradient button with tactile press-scale animation (to 0.97),
 * async loading state (replacing arrow with spinner), and distinct disabled styling.
 */
export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  iconName = "arrow-forward",
  className = "",
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (disabled || loading) return;
    scale.value = withSpring(0.97, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const handlePress = () => {
    if (disabled || loading) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (_) {}
    onPress?.();
  };

  // Vibrant teal-to-emerald gradient when active; soft muted slate when disabled
  const gradientColors = disabled
    ? ["#CBD5E1", "#94A3B8"]
    : [C.green, "#0C8366", "#08664F"];

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      disabled={disabled || loading}
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[
        animatedStyle,
        {
          borderRadius: 16,
          shadowColor: disabled ? "transparent" : C.green,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: disabled ? 0 : 0.32,
          shadowRadius: 16,
          elevation: disabled ? 0 : 6,
        },
      ]}
      className={`w-full overflow-hidden rounded-2xl ${className}`}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          height: 56,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 24,
        }}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <View className="flex-row items-center justify-center">
            <Text className="text-[16px] font-extrabold text-white tracking-wide">
              {label}
            </Text>
            {iconName && (
              <View className="ml-2.5 w-6 h-6 rounded-full bg-white/20 items-center justify-center">
                <Ionicons name={iconName} size={15} color="#FFFFFF" />
              </View>
            )}
          </View>
        )}
      </LinearGradient>
    </AnimatedPressable>
  );
}

export default PrimaryButton;
