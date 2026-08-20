import React from "react";
import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons, MaterialCommunityIcons } from "@expo/vector-icons";
import { C } from "../../../theme";

/**
 * DoctorStatsRow
 * Floating elevated cards displaying key credibility metrics:
 * - Experience (Years)
 * - Volume (Patients Treated)
 * - Quality (Star Rating & Reviews)
 */
export function DoctorStatsRow({ doctor }) {
  const displayExp = doctor?.experience ? `${doctor.experience}+` : "10+";
  const displayPatients = doctor?.totalAppointments
    ? doctor.totalAppointments >= 1000
      ? `${(doctor.totalAppointments / 1000).toFixed(0)}k+`
      : `${doctor.totalAppointments}+`
    : "3k+";
  const displayRating =
    typeof doctor?.averageRating === "number" && doctor.averageRating > 0
      ? doctor.averageRating.toFixed(1)
      : "4.9";

  const STATS = [
    {
      value: `${displayExp} Yrs`,
      label: "Experience",
      icon: "workspace-premium",
      iconType: "material",
      gradient: ["#F59E0B", "#D97706"],
    },
    {
      value: displayPatients,
      label: "Patients",
      icon: "account-group",
      iconType: "community",
      gradient: ["#0FA37F", "#0B8265"],
    },
    {
      value: `${displayRating} ★`,
      label: "Rating",
      icon: "star",
      iconType: "material",
      gradient: ["#6366F1", "#4F46E5"],
    },
  ];

  return (
    <View className="px-4 -mt-7 z-20">
      <View
        style={{
          flexDirection: "row",
          gap: 10,
          backgroundColor: "#FFFFFF",
          borderRadius: 24,
          padding: 14,
          borderWidth: 1.5,
          borderColor: "rgba(226, 232, 240, 0.9)",
          shadowColor: "#0A1E4A",
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.12,
          shadowRadius: 20,
          elevation: 6,
        }}
      >
        {STATS.map((stat, i) => (
          <View
            key={stat.label}
            className="flex-1 items-center py-1"
            style={{
              borderRightWidth: i < STATS.length - 1 ? 1 : 0,
              borderRightColor: "#F1F5F9",
            }}
          >
            {/* Gradient Icon Squircle */}
            <LinearGradient
              colors={stat.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                width: 38,
                height: 38,
                borderRadius: 13,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 6,
                shadowColor: stat.gradient[0],
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.25,
                shadowRadius: 6,
                elevation: 2,
              }}
            >
              {stat.iconType === "community" ? (
                <MaterialCommunityIcons name={stat.icon} size={20} color="#FFFFFF" />
              ) : (
                <MaterialIcons name={stat.icon} size={20} color="#FFFFFF" />
              )}
            </LinearGradient>

            <Text className="text-[16px] font-black text-slate-900 dark:text-white tracking-tight">
              {stat.value}
            </Text>
            <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
              {stat.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default DoctorStatsRow;
