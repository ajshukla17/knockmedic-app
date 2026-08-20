import React from "react";
import { View, Text } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

/**
 * AppointmentTrustBanner
 * Reassuring credibility cards right above payment to reduce conversion drop-off.
 */
export function AppointmentTrustBanner() {
  const TRUST_ITEMS = [
    {
      icon: "verified-user",
      title: "Board Certified",
      subtitle: "NABL & MCI Verified",
      color: "#0FA37F",
      bg: "#ECFDF5",
      border: "#A7F3D0",
    },
    {
      icon: "lock",
      title: "256-Bit Encrypted",
      subtitle: "100% Secure Checkout",
      color: "#0B5FE0",
      bg: "#EFF6FF",
      border: "#BFDBFE",
    },
    {
      icon: "update",
      title: "Free Cancellation",
      subtitle: "Up to 2 hrs before",
      color: "#D97706",
      bg: "#FFFBEB",
      border: "#FDE68A",
    },
  ];

  return (
    <View className="w-full flex-row gap-2.5 mb-6">
      {TRUST_ITEMS.map((item) => (
        <View
          key={item.title}
          style={{
            flex: 1,
            backgroundColor: item.bg,
            borderRadius: 18,
            paddingVertical: 12,
            paddingHorizontal: 8,
            alignItems: "center",
            borderWidth: 1,
            borderColor: item.border,
          }}
        >
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: "rgba(255, 255, 255, 0.8)",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 4,
            }}
          >
            <MaterialIcons name={item.icon} size={18} color={item.color} />
          </View>
          <Text
            style={{ color: item.color }}
            className="text-[10.5px] font-black text-center"
          >
            {item.title}
          </Text>
          <Text className="text-[9.5px] font-medium text-slate-500 text-center mt-0.5">
            {item.subtitle}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default AppointmentTrustBanner;
