import React from "react";
import { View, Text, Pressable, Linking, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { C } from "../../../theme";

/**
 * DoctorClinicTab
 * In-clinic address, directions trigger, and consultation fee breakdown by channel.
 */
export function DoctorClinicTab({ doctor }) {
  const addr = doctor?.clinicAddress;
  const fullAddress =
    typeof addr === "object" && addr !== null
      ? [addr.line1, addr.line2, addr.city, addr.state, addr.pincode]
          .filter(Boolean)
          .join(", ")
      : typeof addr === "string"
      ? addr
      : doctor?.fullClinicAddress || "Bangalore Clinic Center";

  const handleOpenMaps = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    const query = encodeURIComponent(
      `${doctor?.clinicName || "Doctor Clinic"}, ${fullAddress}`
    );
    const url = Platform.select({
      ios: `maps:0,0?q=${query}`,
      android: `geo:0,0?q=${query}`,
    });
    Linking.openURL(url).catch(() => {
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
    });
  };

  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 20,
        borderWidth: 1.5,
        borderColor: "rgba(226, 232, 240, 0.85)",
        shadowColor: "#0A1E4A",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.05,
        shadowRadius: 16,
        elevation: 3,
        marginBottom: 16,
      }}
    >
      {/* Section Header */}
      <View className="flex-row items-center gap-3 mb-4">
        <LinearGradient
          colors={["#0FA37F", "#0B8265"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: 38,
            height: 38,
            borderRadius: 13,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <MaterialIcons name="domain" size={20} color="#FFFFFF" />
        </LinearGradient>
        <Text className="text-[17px] font-black text-slate-900 dark:text-white tracking-tight">
          Clinic & Practice Location
        </Text>
      </View>

      {/* Clinic Name */}
      <Text className="text-[16px] font-black text-slate-900 dark:text-white mb-2">
        {doctor?.clinicName || "KnockMedic Health Center"}
      </Text>

      {/* Address Block with Map Button */}
      <View className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 mb-5">
        <View className="flex-row items-start gap-3 mb-3">
          <MaterialIcons name="place" size={20} color="#0FA37F" style={{ marginTop: 2 }} />
          <Text className="flex-1 text-[13.5px] text-slate-600 dark:text-slate-300 leading-5 font-medium">
            {fullAddress}
          </Text>
        </View>

        <Pressable
          onPress={handleOpenMaps}
          className="flex-row items-center justify-center gap-2 bg-white dark:bg-slate-800 py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm active:opacity-75"
        >
          <MaterialCommunityIcons name="directions" size={18} color="#0FA37F" />
          <Text className="text-[13px] font-extrabold text-[#0FA37F]">
            Get GPS Directions
          </Text>
        </Pressable>
      </View>

      {/* Consultation Fee Breakdown */}
      <Text className="text-[11.5px] font-extrabold uppercase tracking-wider text-slate-400 mb-3">
        Consultation Rates by Channel
      </Text>

      <View className="flex-row flex-wrap gap-2.5">
        {doctor?.fees?.clinic != null && (
          <View className="flex-1 min-w-[140px] bg-emerald-50/90 dark:bg-emerald-950/40 p-3.5 rounded-2xl border border-emerald-200/80">
            <View className="flex-row items-center gap-2 mb-1">
              <MaterialIcons name="local-hospital" size={16} color="#0FA37F" />
              <Text className="text-[11.5px] font-bold text-emerald-800 dark:text-emerald-300">
                In-Clinic Visit
              </Text>
            </View>
            <Text className="text-[16px] font-black text-slate-900 dark:text-white">
              ₹{doctor.fees.clinic || 500}
            </Text>
          </View>
        )}

        {doctor?.fees?.video != null && (
          <View className="flex-1 min-w-[140px] bg-blue-50/90 dark:bg-blue-950/40 p-3.5 rounded-2xl border border-blue-200/80">
            <View className="flex-row items-center gap-2 mb-1">
              <MaterialIcons name="videocam" size={16} color="#0B5FE0" />
              <Text className="text-[11.5px] font-bold text-blue-800 dark:text-blue-300">
                Video Consult
              </Text>
            </View>
            <Text className="text-[16px] font-black text-slate-900 dark:text-white">
              ₹{doctor.fees.video || 400}
            </Text>
          </View>
        )}

        {doctor?.fees?.emergency != null && doctor.fees.emergency > 0 && (
          <View className="flex-1 min-w-[140px] bg-rose-50/90 dark:bg-rose-950/40 p-3.5 rounded-2xl border border-rose-200/80">
            <View className="flex-row items-center gap-2 mb-1">
              <MaterialIcons name="emergency" size={16} color="#EF4444" />
              <Text className="text-[11.5px] font-bold text-rose-800 dark:text-rose-300">
                SOS Emergency
              </Text>
            </View>
            <Text className="text-[16px] font-black text-slate-900 dark:text-white">
              ₹{doctor.fees.emergency}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default DoctorClinicTab;
