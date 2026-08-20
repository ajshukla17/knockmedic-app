import React, { useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  Easing,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * CheckupPromoBanner
 * Premium elevated promo card with:
 * - Gradient-badge icon
 * - Pill-shaped "Book" CTA with arrow slide micro-animation on press
 * - Subtle entrance animation (fade + slide-up)
 */
export function CheckupPromoBanner({ onPress }) {
  const translateY = useSharedValue(20);
  const opacity = useSharedValue(0);
  const arrowTranslateX = useSharedValue(0);
  const cardScale = useSharedValue(1);

  useEffect(() => {
    translateY.value = withDelay(
      280,
      withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) })
    );
    opacity.value = withDelay(
      280,
      withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) })
    );
  }, []);

  const bannerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { scale: cardScale.value }],
    opacity: opacity.value,
  }));

  const arrowAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: arrowTranslateX.value }],
  }));

  const handlePressIn = () => {
    cardScale.value = withSpring(0.98, { damping: 10, stiffness: 350 });
    arrowTranslateX.value = withSpring(4, { damping: 10, stiffness: 350 });
  };

  const handlePressOut = () => {
    cardScale.value = withSpring(1, { damping: 10, stiffness: 350 });
    arrowTranslateX.value = withSpring(0, { damping: 10, stiffness: 350 });
  };

  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    if (onPress) onPress();
  };

  return (
    <Animated.View style={bannerAnimatedStyle} className="px-4 mt-4">
      <AnimatedPressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "#FFFFFF",
          borderRadius: 22,
          padding: 14,
          borderWidth: 1.5,
          borderColor: "rgba(226, 232, 240, 0.9)",
          shadowColor: "#0A1E4A",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.05,
          shadowRadius: 12,
          elevation: 2,
        }}
        accessible
        accessibilityRole="button"
        accessibilityLabel="Book a checkup with 500+ doctors"
      >
        {/* Gradient Icon Badge */}
        <LinearGradient
          colors={["#0B5FE0", "#0FA37F"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: 44,
            height: 44,
            borderRadius: 15,
            alignItems: "center",
            justifyContent: "center",
            marginRight: 12,
            shadowColor: "#0B5FE0",
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.25,
            shadowRadius: 6,
            elevation: 3,
          }}
        >
          <MaterialCommunityIcons name="stethoscope" size={22} color="#FFFFFF" />
        </LinearGradient>

        {/* Text Details */}
        <View className="flex-1 mr-2">
          <Text className="text-[14.5px] font-black text-slate-900 dark:text-white tracking-tight">
            Need a checkup?
          </Text>
          <Text className="text-[11.5px] font-medium text-slate-500 mt-0.5">
            Consult with 500+ top verified specialists
          </Text>
        </View>

        {/* Pill "Book" CTA with Arrow Micro-animation */}
        <LinearGradient
          colors={["#0B5FE0", "#0944A0"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 8,
            paddingHorizontal: 13,
            borderRadius: 99,
            gap: 4,
            shadowColor: "#0B5FE0",
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.25,
            shadowRadius: 6,
            elevation: 2,
          }}
        >
          <Text className="text-[12.5px] font-black text-white">Book</Text>
          <Animated.View style={arrowAnimatedStyle}>
            <Ionicons name="arrow-forward" size={13} color="#FFFFFF" />
          </Animated.View>
        </LinearGradient>
      </AnimatedPressable>
    </Animated.View>
  );
}

export default CheckupPromoBanner;
