import React from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons, Ionicons, FontAwesome5 } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

/**
 * AppointmentPaymentMethodSelector
 * Conditionally rendered payment method selector shown ONLY for Clinic Visits when the doctor accepts Cash on Clinic.
 */
export function AppointmentPaymentMethodSelector({
  selectedMode = "clinic",
  doctorAcceptsCash = false,
  selectedPaymentMethod = "online", // 'online' | 'cash_on_clinic'
  onSelectPaymentMethod,
  total = "0.00",
}) {
  // Hide completely if not Clinic Visit or if doctor hasn't enabled Cash on Clinic
  if (selectedMode !== "clinic" || !doctorAcceptsCash) {
    return null;
  }

  const handleSelect = (method) => {
    try {
      Haptics.selectionAsync();
    } catch (_) {}
    onSelectPaymentMethod(method);
  };

  const isOnline = selectedPaymentMethod === "online";
  const isCash = selectedPaymentMethod === "cash_on_clinic";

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
        marginBottom: 20,
      }}
    >
      {/* Section Header */}
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center gap-2.5">
          <View className="w-8 h-8 rounded-full bg-emerald-100 items-center justify-center">
            <MaterialIcons name="payment" size={18} color="#0FA37F" />
          </View>
          <Text className="text-[17px] font-black text-slate-900 dark:text-white">
            Payment Method
          </Text>
        </View>

        <View className="bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
          <Text className="text-[10.5px] font-bold text-emerald-800 uppercase tracking-wider">
            In-Person Available
          </Text>
        </View>
      </View>

      <View className="gap-3">
        {/* Option 1: Online Payment */}
        <Pressable
          onPress={() => handleSelect("online")}
          style={{
            borderRadius: 18,
            overflow: "hidden",
            backgroundColor: isOnline ? "#EFF6FF" : "#F8FAFC",
            borderWidth: 1.5,
            borderColor: isOnline ? "#3B82F6" : "#E2E8F0",
            padding: 16,
          }}
          accessible
          accessibilityRole="radio"
          accessibilityState={{ checked: isOnline }}
          accessibilityLabel="Pay Online via UPI, Cards, Netbanking"
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3.5 flex-1">
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  backgroundColor: isOnline ? "#3B82F6" : "#E2E8F0",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <MaterialIcons
                  name="credit-card"
                  size={20}
                  color={isOnline ? "#FFFFFF" : "#64748B"}
                />
              </View>

              <View className="flex-1">
                <View className="flex-row items-center gap-1.5 mb-0.5">
                  <Text className="text-[14px] font-black text-slate-900 dark:text-white">
                    Pay Online
                  </Text>
                  <View className="bg-blue-100 px-1.5 py-0.2 rounded-sm">
                    <Text className="text-[9.5px] font-bold text-blue-800">
                      INSTANT
                    </Text>
                  </View>
                </View>
                <Text className="text-[11.5px] font-medium text-slate-500">
                  Instant hold via UPI, Debit/Credit Card, Netbanking
                </Text>
              </View>
            </View>

            {/* Radio / Check Circle */}
            <View
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                borderWidth: 2,
                borderColor: isOnline ? "#3B82F6" : "#CBD5E1",
                backgroundColor: isOnline ? "#3B82F6" : "transparent",
                alignItems: "center",
                justifyContent: "center",
                marginLeft: 10,
              }}
            >
              {isOnline && <MaterialIcons name="check" size={12} color="#FFFFFF" />}
            </View>
          </View>
        </Pressable>

        {/* Option 2: Cash on Clinic */}
        <Pressable
          onPress={() => handleSelect("cash_on_clinic")}
          style={{
            borderRadius: 18,
            overflow: "hidden",
            backgroundColor: isCash ? "#ECFDF5" : "#F8FAFC",
            borderWidth: 1.5,
            borderColor: isCash ? "#0FA37F" : "#E2E8F0",
            padding: 16,
          }}
          accessible
          accessibilityRole="radio"
          accessibilityState={{ checked: isCash }}
          accessibilityLabel="Cash on Clinic, pay in cash at the clinic counter"
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3.5 flex-1">
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  backgroundColor: isCash ? "#0FA37F" : "#E2E8F0",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FontAwesome5
                  name="money-bill-wave"
                  size={17}
                  color={isCash ? "#FFFFFF" : "#64748B"}
                />
              </View>

              <View className="flex-1">
                <View className="flex-row items-center gap-1.5 mb-0.5">
                  <Text className="text-[14px] font-black text-slate-900 dark:text-white">
                    Cash on Clinic
                  </Text>
                  <View className="bg-emerald-100 px-1.5 py-0.2 rounded-sm">
                    <Text className="text-[9.5px] font-black text-emerald-800">
                      PAY IN PERSON
                    </Text>
                  </View>
                </View>
                <Text className="text-[11.5px] font-medium text-slate-500">
                  Pay ₹{total} in cash at clinic front desk during your visit
                </Text>
              </View>
            </View>

            {/* Radio / Check Circle */}
            <View
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                borderWidth: 2,
                borderColor: isCash ? "#0FA37F" : "#CBD5E1",
                backgroundColor: isCash ? "#0FA37F" : "transparent",
                alignItems: "center",
                justifyContent: "center",
                marginLeft: 10,
              }}
            >
              {isCash && <MaterialIcons name="check" size={12} color="#FFFFFF" />}
            </View>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

export default AppointmentPaymentMethodSelector;
