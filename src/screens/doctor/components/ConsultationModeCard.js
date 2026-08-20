import React from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { MaterialIcons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * ConsultationModeCard
 * Elevated consultation channel selector (Video Call vs In-Clinic Visit)
 * with animated checkmark, price dominance, and spring press feedback.
 */
export function ConsultationModeCard({
  mode,
  isSelected,
  onSelect,
}) {
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    scale.value = withSpring(0.96, { damping: 14, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 14, stiffness: 300 });
  };

  const handlePress = () => {
    try {
      Haptics.selectionAsync();
    } catch (_) {}
    onSelect(mode.id);
  };

  const cardAnimatedStyle = useAnimatedStyle(() => {
    "worklet";
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const gradientColors =
    mode.id === "video" ? ["#0B5FE0", "#0944A0"] : ["#0FA37F", "#0B8265"];

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      style={[
        cardAnimatedStyle,
        {
          flex: 1,
          borderRadius: 22,
          overflow: "hidden",
          backgroundColor: isSelected ? "transparent" : "#FFFFFF",
          borderWidth: isSelected ? 0 : 1.5,
          borderColor: "rgba(226, 232, 240, 0.9)",
          shadowColor: isSelected ? gradientColors[0] : "#0A1E4A",
          shadowOffset: { width: 0, height: isSelected ? 8 : 2 },
          shadowOpacity: isSelected ? 0.22 : 0.05,
          shadowRadius: isSelected ? 16 : 6,
          elevation: isSelected ? 5 : 2,
        },
      ]}
      accessible
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected }}
      accessibilityLabel={`${mode.label}, ${mode.desc}, fee ${mode.price}`}
    >
      {isSelected ? (
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ padding: 18, position: "relative" }}
        >
          {/* Animated Checkmark Indicator */}
          <View
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              width: 22,
              height: 22,
              borderRadius: 11,
              backgroundColor: "rgba(255, 255, 255, 0.28)",
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1.5,
              borderColor: "#FFFFFF",
            }}
          >
            <MaterialIcons name="check" size={13} color="#FFFFFF" />
          </View>

          {/* Icon Badge */}
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: "rgba(255, 255, 255, 0.2)",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 10,
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.3)",
            }}
          >
            {mode.id === "video" ? (
              <MaterialIcons name="videocam" size={24} color="#FFFFFF" />
            ) : (
              <MaterialCommunityIcons
                name="hospital-building"
                size={22}
                color="#FFFFFF"
              />
            )}
          </View>

          <Text className="text-[14px] font-black text-white mb-0.5">
            {mode.label}
          </Text>
          <Text className="text-[11px] font-semibold text-white/75 mb-3">
            {mode.desc}
          </Text>

          {/* Price Dominant Value */}
          <View className="flex-row items-baseline gap-1">
            <Text className="text-[22px] font-black text-white tracking-tight">
              {mode.price}
            </Text>
            <Text className="text-[10px] font-bold text-white/70">
              inc. fee
            </Text>
          </View>
        </LinearGradient>
      ) : (
        <View style={{ padding: 18 }}>
          {/* Unselected Icon Badge */}
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: mode.id === "video" ? "#EFF6FF" : "#ECFDF5",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 10,
              borderWidth: 1,
              borderColor: mode.id === "video" ? "#BFDBFE" : "#A7F3D0",
            }}
          >
            {mode.id === "video" ? (
              <MaterialIcons name="videocam" size={24} color="#0B5FE0" />
            ) : (
              <MaterialCommunityIcons
                name="hospital-building"
                size={22}
                color="#0FA37F"
              />
            )}
          </View>

          <Text className="text-[14px] font-black text-slate-800 dark:text-white mb-0.5">
            {mode.label}
          </Text>
          <Text className="text-[11px] font-medium text-slate-500 mb-3">
            {mode.desc}
          </Text>

          {/* Unselected Price */}
          <View className="flex-row items-baseline gap-1">
            <Text className="text-[20px] font-black text-slate-900 dark:text-white tracking-tight">
              {mode.price}
            </Text>
            <Text className="text-[10px] font-medium text-slate-400">
              inc. fee
            </Text>
          </View>
        </View>
      )}
    </AnimatedPressable>
  );
}

export default ConsultationModeCard;
