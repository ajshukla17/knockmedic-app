import React, { useEffect } from "react";
import { View, Text, useWindowDimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { C } from "../../theme";

const TRUST_ITEMS = [
  {
    icon: "shield-check",
    title: "NABL Certified",
    subtitle: "100% Verified Labs",
    color: "#059669",
    bg: "rgba(16, 185, 129, 0.12)",
  },
  {
    icon: "lock",
    title: "Data Encrypted",
    subtitle: "256-bit HIPAA Safe",
    color: "#0B5FE0",
    bg: "rgba(11, 95, 224, 0.12)",
  },
  {
    icon: "star",
    title: "4.9 Rated",
    subtitle: "50,000+ Reviews",
    color: "#D97706",
    bg: "rgba(245, 158, 11, 0.14)",
  },
  {
    icon: "headset",
    title: "24×7 Support",
    subtitle: "Emergency Response",
    color: "#6366F1",
    bg: "rgba(99, 102, 241, 0.12)",
  },
];

function TrustBadgeItem({ item, isCompact }) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <View
      style={{
        width: isCompact ? "48%" : "23%",
        alignItems: "center",
        paddingVertical: 10,
        paddingHorizontal: 4,
      }}
    >
      <Animated.View
        style={[
          iconAnimatedStyle,
          {
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: item.bg,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 8,
            borderWidth: 1,
            borderColor: "rgba(255, 255, 255, 0.9)",
          },
        ]}
      >
        <MaterialCommunityIcons name={item.icon} size={21} color={item.color} />
      </Animated.View>

      <Text
        numberOfLines={1}
        style={{
          color: C.ink,
          fontSize: 12,
          fontWeight: "800",
          textAlign: "center",
          letterSpacing: -0.2,
        }}
      >
        {item.title}
      </Text>

      <Text
        numberOfLines={1}
        style={{
          color: C.sub,
          fontSize: 10,
          fontWeight: "600",
          textAlign: "center",
          marginTop: 2,
        }}
      >
        {item.subtitle}
      </Text>
    </View>
  );
}

/**
 * TrustStatsStrip
 * Trust reassurance bar featuring:
 * - Soft lavender-to-mint glassmorphic gradient background
 * - Responsive 2x2 grid reflow on compact devices (<380px) and 4-across on standard devices
 * - Subtle icon pulse animations
 */
export function TrustStatsStrip({ className = "" }) {
  const { width } = useWindowDimensions();
  const isCompact = width < 380;

  return (
    <View
      style={{
        borderRadius: 22,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "#E8ECF8",
        shadowColor: "#1A2B6B",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.04,
        shadowRadius: 16,
        elevation: 2,
      }}
      className={`w-full ${className}`}
    >
      <LinearGradient
        colors={["#F6F8FE", "#FFFFFF", "#F2F9F6"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          paddingVertical: 16,
          paddingHorizontal: 10,
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: isCompact ? "space-between" : "space-around",
          alignItems: "center",
          rowGap: isCompact ? 10 : 0,
        }}
      >
        {TRUST_ITEMS.map((item) => (
          <TrustBadgeItem key={item.title} item={item} isCompact={isCompact} />
        ))}
      </LinearGradient>
    </View>
  );
}

export default TrustStatsStrip;
