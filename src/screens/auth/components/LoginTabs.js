import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { C } from "../../../theme";

/**
 * LoginTabs
 * Segmented control tab switcher between Email and Phone OTP modes.
 * Features a spring-sliding active pill indicator, subtle elevation on active tab,
 * and tactile haptic feedback on tab change.
 */
export function LoginTabs({ activeMode = "email", onTabChange }) {
  const [containerWidth, setContainerWidth] = useState(0);
  const tabProgress = useSharedValue(activeMode === "email" ? 0 : 1);

  const handleTabPress = (mode) => {
    if (mode === activeMode) return;
    try {
      Haptics.selectionAsync();
    } catch (_) {}
    tabProgress.value = withSpring(mode === "email" ? 0 : 1, {
      damping: 18,
      stiffness: 220,
    });
    onTabChange?.(mode);
  };

  const pillWidth = containerWidth > 0 ? (containerWidth - 8) / 2 : 0;

  const indicatorAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      width: pillWidth,
      transform: [{ translateX: tabProgress.value * pillWidth }],
    };
  }, [pillWidth]);

  return (
    <View
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
      className="w-full bg-slate-100 dark:bg-slate-800/80 rounded-2xl p-1 mb-6 flex-row relative"
      accessibilityRole="tablist"
    >
      {/* Sliding Active Background Pill */}
      {containerWidth > 0 && (
        <Animated.View
          style={[
            indicatorAnimatedStyle,
            {
              position: "absolute",
              top: 4,
              bottom: 4,
              left: 4,
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              shadowColor: C.green,
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.14,
              shadowRadius: 8,
              elevation: 3,
            },
          ]}
        />
      )}

      {/* Email Tab */}
      <Pressable
        onPress={() => handleTabPress("email")}
        accessibilityRole="tab"
        accessibilityLabel="Sign in with Email"
        accessibilityState={{ selected: activeMode === "email" }}
        className="flex-1 py-3 items-center justify-center flex-row z-10 rounded-xl"
      >
        <Ionicons
          name="mail-outline"
          size={17}
          color={activeMode === "email" ? C.green : "#94A3B8"}
          style={{ marginRight: 8 }}
        />
        <Text
          style={{
            fontSize: 14,
            fontWeight: activeMode === "email" ? "800" : "600",
            color: activeMode === "email" ? C.ink : "#64748B",
            letterSpacing: 0.2,
          }}
        >
          Email
        </Text>
      </Pressable>

      {/* Phone OTP Tab */}
      <Pressable
        onPress={() => handleTabPress("otp")}
        accessibilityRole="tab"
        accessibilityLabel="Sign in with Phone OTP"
        accessibilityState={{ selected: activeMode === "otp" }}
        className="flex-1 py-3 items-center justify-center flex-row z-10 rounded-xl"
      >
        <Ionicons
          name="phone-portrait-outline"
          size={17}
          color={activeMode === "otp" ? C.green : "#94A3B8"}
          style={{ marginRight: 8 }}
        />
        <Text
          style={{
            fontSize: 14,
            fontWeight: activeMode === "otp" ? "800" : "600",
            color: activeMode === "otp" ? C.ink : "#64748B",
            letterSpacing: 0.2,
          }}
        >
          Phone OTP
        </Text>
      </Pressable>
    </View>
  );
}

export default LoginTabs;
