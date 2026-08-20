import React from "react";
import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";

/**
 * AppointmentStepProgress
 * Multi-step booking funnel progress indicator (Step 1 of 2: Details -> Payment)
 */
export function AppointmentStepProgress({ currentStep = 1, totalSteps = 2 }) {
  return (
    <View className="w-full px-4 mb-4">
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 18,
          paddingVertical: 10,
          paddingHorizontal: 14,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          borderWidth: 1,
          borderColor: "rgba(226, 232, 240, 0.8)",
          shadowColor: "#0A1E4A",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.04,
          shadowRadius: 6,
          elevation: 1,
        }}
      >
        {/* Step Label with Pill */}
        <View className="flex-row items-center gap-2.5">
          <LinearGradient
            colors={["#0FA37F", "#0B8265"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 8,
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
            }}
          >
            <MaterialIcons name="event-note" size={12} color="#FFFFFF" />
            <Text className="text-[10.5px] font-black text-white uppercase tracking-wider">
              Step {currentStep} of {totalSteps}
            </Text>
          </LinearGradient>

          <Text className="text-[13px] font-black text-slate-800 dark:text-white">
            Appointment Details
          </Text>
        </View>

        {/* Step Path Pills */}
        <View className="flex-row items-center gap-1.5">
          <View
            style={{
              width: 24,
              height: 5,
              borderRadius: 3,
              backgroundColor: "#0FA37F",
            }}
          />
          <MaterialIcons name="chevron-right" size={14} color="#94A3B8" />
          <View
            style={{
              width: 14,
              height: 5,
              borderRadius: 3,
              backgroundColor: "#E2E8F0",
            }}
          />
          <Text className="text-[11px] font-bold text-slate-400 ml-1">
            Payment
          </Text>
        </View>
      </View>
    </View>
  );
}

export default AppointmentStepProgress;
