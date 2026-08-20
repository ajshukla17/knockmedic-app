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
} from "react-native-reanimated";
import { MaterialIcons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { C } from "../../../theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function QuickActionButton({
  item,
  onPress,
}) {
  const scale = useSharedValue(1);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (item.isEmergency) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.08, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    }
  }, [item.isEmergency]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value * (item.isEmergency ? pulse.value : 1) },
    ],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.92, { damping: 12, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 300 });
  };

  const handlePress = () => {
    try {
      Haptics.impactAsync(
        item.isEmergency
          ? Haptics.ImpactFeedbackStyle.Heavy
          : Haptics.ImpactFeedbackStyle.Light
      );
    } catch (_) {}
    onPress?.();
  };

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      style={[
        animatedStyle,
        {
          flex: 1,
          alignItems: "center",
          paddingVertical: 12,
          paddingHorizontal: 4,
          borderRadius: 20,
          backgroundColor: item.bg,
          borderWidth: 1.5,
          borderColor: item.border,
        },
      ]}
      accessible
      accessibilityRole="button"
      accessibilityLabel={item.label}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 12,
          backgroundColor: item.iconBg,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 6,
        }}
      >
        <MaterialCommunityIcons name={item.icon} size={20} color={item.color} />
      </View>
      <Text
        numberOfLines={1}
        style={{ color: item.textColor || item.color }}
        className="text-[11.5px] font-black tracking-tight"
      >
        {item.label}
      </Text>
    </AnimatedPressable>
  );
}

/**
 * DoctorQuickActionBar
 * Color-coded actionable bar for immediate patient interaction channels.
 */
export function DoctorQuickActionBar({
  doctor,
  onVideoCall,
  onChat,
  onEmergency,
  onShare,
}) {
  const ACTIONS = [
    {
      id: "video",
      label: "Video Call",
      icon: "video-outline",
      color: "#0FA37F",
      textColor: "#065F46",
      bg: "#ECFDF5",
      border: "#A7F3D0",
      iconBg: "rgba(16, 185, 129, 0.15)",
      action: onVideoCall,
    },
    {
      id: "chat",
      label: "Chat",
      icon: "chat-processing-outline",
      color: "#0B5FE0",
      textColor: "#1E40AF",
      bg: "#EFF6FF",
      border: "#BFDBFE",
      iconBg: "rgba(11, 95, 224, 0.15)",
      action: onChat,
    },
    {
      id: "emergency",
      label: "SOS Urgent",
      icon: "ambulance",
      isEmergency: true,
      color: "#EF4444",
      textColor: "#991B1B",
      bg: "#FEF2F2",
      border: "#FECACA",
      iconBg: "rgba(239, 68, 68, 0.18)",
      action: onEmergency,
    },
    {
      id: "share",
      label: "Share",
      icon: "share-variant-outline",
      color: "#64748B",
      textColor: "#334155",
      bg: "#F8FAFC",
      border: "#E2E8F0",
      iconBg: "rgba(100, 116, 139, 0.12)",
      action: onShare,
    },
  ];

  return (
    <View className="px-4 mt-4">
      <View className="flex-row items-center gap-2.5">
        {ACTIONS.map((action) => (
          <QuickActionButton
            key={action.id}
            item={action}
            onPress={action.action}
          />
        ))}
      </View>
    </View>
  );
}

export default DoctorQuickActionBar;
