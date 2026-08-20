import React, { useEffect } from "react";
import { View, Text } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { C } from "../../../theme";

/**
 * TrustBadge
 * Clean clinical security indicator with a gently pulsing shield icon
 * to reinforce patient privacy and encryption trust without distraction.
 */
export function TrustBadge({ className = "" }) {
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.18, {
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
        }),
        withTiming(1, {
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
        })
      ),
      -1,
      true
    );
  }, []);

  const animatedShieldStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  return (
    <View
      className={`flex-row items-center justify-center self-center py-2 px-4 rounded-full bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/50 mt-4 ${className}`}
      accessible
      accessibilityRole="text"
      accessibilityLabel="Secure Login, End-to-End Encrypted"
    >
      <Animated.View style={[animatedShieldStyle, { marginRight: 6 }]}>
        <Ionicons name="shield-checkmark" size={14} color={C.green} />
      </Animated.View>
      <Text
        style={{
          fontSize: 11.5,
          fontWeight: "700",
          color: "#047857", // emerald-700
          letterSpacing: 0.3,
        }}
      >
        Secure Login · End-to-End Encrypted
      </Text>
    </View>
  );
}

export default TrustBadge;
