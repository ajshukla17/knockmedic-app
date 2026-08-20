import React from "react";
import { View, Text, Modal, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";

/**
 * FareBreakdownModal
 * Transparent price breakdown bottom sheet explaining consultation fee, platform charge, and GST.
 */
export function FareBreakdownModal({
  visible = false,
  onClose,
  consultFee = 0,
  platformFee = 49,
  gst = 0,
  total = "0.00",
  mode = "video",
}) {
  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(11, 27, 61, 0.65)",
          justifyContent: "flex-end",
        }}
      >
        <Pressable style={{ flex: 1 }} onPress={onClose} />

        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            padding: 24,
            paddingBottom: 36,
            shadowColor: "#051630",
            shadowOffset: { width: 0, height: -8 },
            shadowOpacity: 0.15,
            shadowRadius: 20,
            elevation: 12,
          }}
        >
          {/* Top Drag Indicator */}
          <View className="w-12 h-1.5 rounded-full bg-slate-200 self-center mb-5" />

          {/* Title & Close */}
          <View className="flex-row items-center justify-between mb-5">
            <View className="flex-row items-center gap-2.5">
              <View className="w-8 h-8 rounded-full bg-emerald-100 items-center justify-center">
                <MaterialIcons name="receipt-long" size={18} color="#0FA37F" />
              </View>
              <Text className="text-[18px] font-black text-slate-900 dark:text-white">
                Fare Breakdown & Taxes
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
            >
              <MaterialIcons name="close" size={18} color="#64748B" />
            </Pressable>
          </View>

          {/* Line Items */}
          <View className="gap-3.5 mb-5">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-[14px] font-bold text-slate-800">
                  Doctor Consultation Fee
                </Text>
                <Text className="text-[11.5px] text-slate-400">
                  {mode === "video" ? "15-min HD Video Call" : "Physical In-Clinic Visit"}
                </Text>
              </View>
              <Text className="text-[14.5px] font-black text-slate-900">
                ₹{consultFee.toFixed(2)}
              </Text>
            </View>

            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-[14px] font-bold text-slate-800">
                  Platform & Medical Tech Fee
                </Text>
                <Text className="text-[11.5px] text-slate-400">
                  Encrypted telemetry & digital Rx storage
                </Text>
              </View>
              <Text className="text-[14.5px] font-black text-slate-900">
                ₹{platformFee.toFixed(2)}
              </Text>
            </View>

            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-[14px] font-bold text-slate-800">
                  Government Taxes (GST 18%)
                </Text>
                <Text className="text-[11.5px] text-slate-400">
                  Applicable central & state service taxes
                </Text>
              </View>
              <Text className="text-[14.5px] font-black text-slate-900">
                ₹{gst.toFixed(2)}
              </Text>
            </View>
          </View>

          {/* Divider */}
          <View className="h-[1px] bg-slate-200 mb-4" />

          {/* Total Row */}
          <View className="flex-row items-center justify-between mb-6">
            <View>
              <Text className="text-[11.5px] font-extrabold uppercase tracking-wider text-slate-400">
                Total Payable Amount
              </Text>
              <Text className="text-[12px] font-bold text-emerald-600">
                All inclusive of GST
              </Text>
            </View>
            <Text className="text-[28px] font-black text-[#0FA37F] tracking-tight">
              ₹{total}
            </Text>
          </View>

          {/* Close Action */}
          <Pressable
            onPress={onClose}
            className="w-full bg-slate-900 py-3.5 rounded-2xl items-center active:opacity-90"
          >
            <Text className="text-[14px] font-black text-white">
              Got It
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

export default FareBreakdownModal;
