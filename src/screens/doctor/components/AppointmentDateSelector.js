import React, { useEffect } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { MaterialIcons, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

/**
 * AppointmentDateSelector
 * Horizontal date strip with urgency badge and calendar picker trigger.
 */
export function AppointmentDateSelector({
  dates = [],
  selectedIndex = 0,
  onSelectDate,
  availableSlotsCount = 0,
  onOpenCalendarModal,
}) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const badgeAnimatedStyle = useAnimatedStyle(() => {
    "worklet";
    return {
      transform: [{ scale: pulse.value }],
    };
  });

  const handleDatePress = (index) => {
    try {
      Haptics.selectionAsync();
    } catch (_) {}
    onSelectDate(index);
  };

  return (
    <View className="w-full mb-6">
      {/* Header Row: Title & Slots Left Badge */}
      <View className="flex-row items-center justify-between mb-3 px-1">
        <View className="flex-row items-center gap-2">
          <MaterialIcons name="event" size={17} color="#0FA37F" />
          <Text className="text-[15px] font-black text-slate-900 dark:text-white">
            Select Consultation Date
          </Text>
        </View>

        {/* Urgency Badge */}
        {availableSlotsCount > 0 ? (
          <Animated.View
            style={[
              badgeAnimatedStyle,
              {
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
                backgroundColor: "#FEF2F2",
                paddingHorizontal: 9,
                paddingVertical: 3.5,
                borderRadius: 99,
                borderWidth: 1,
                borderColor: "#FECACA",
              },
            ]}
          >
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: "#EF4444",
              }}
            />
            <Text className="text-[10.5px] font-black text-rose-700">
              {availableSlotsCount} slots left
            </Text>
          </Animated.View>
        ) : null}
      </View>

      {/* Date Scroll Strip with Calendar Picker Button */}
      <View className="relative">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 2, gap: 10 }}
        >
          {dates.map((d, index) => {
            const isSelected = selectedIndex === index;
            return (
              <Pressable
                key={d.isoDate}
                onPress={() => handleDatePress(index)}
                style={{
                  width: 68,
                  borderRadius: 20,
                  overflow: "hidden",
                  backgroundColor: isSelected ? "#0FA37F" : "#F8FAFC",
                  borderWidth: isSelected ? 0 : 1.5,
                  borderColor: "rgba(226, 232, 240, 0.9)",
                  shadowColor: isSelected ? "#0FA37F" : "transparent",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: isSelected ? 0.28 : 0,
                  shadowRadius: 10,
                  elevation: isSelected ? 4 : 0,
                }}
                accessible
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${d.day}, ${d.date} ${d.month}`}
              >
                {isSelected ? (
                  <LinearGradient
                    colors={["#0FA37F", "#0B8265"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ paddingVertical: 14, alignItems: "center" }}
                  >
                    <Text className="text-[10.5px] font-black text-white/80 uppercase tracking-wider mb-0.5">
                      {d.day}
                    </Text>
                    <Text className="text-[22px] font-black text-white leading-7">
                      {d.date}
                    </Text>
                    <Text className="text-[10px] font-bold text-white/85 uppercase tracking-wide mt-0.5">
                      {d.month}
                    </Text>
                  </LinearGradient>
                ) : (
                  <View style={{ paddingVertical: 14, alignItems: "center" }}>
                    <Text className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                      {d.day}
                    </Text>
                    <Text className="text-[21px] font-black text-slate-800 dark:text-white leading-7">
                      {d.date}
                    </Text>
                    <Text className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mt-0.5">
                      {d.month}
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

export default AppointmentDateSelector;
