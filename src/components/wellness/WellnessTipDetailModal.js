import React from "react";
import { View, Text, Modal, Pressable, ScrollView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { C } from "../../theme";

/**
 * WellnessTipDetailModal
 * High-craft clinical bottom sheet providing:
 * - Evidence-based clinical habit rationale
 * - Gamified streak and progress display
 * - Interactive counter & completion actions
 */
export function WellnessTipDetailModal({
  tip,
  visible,
  onClose,
  onToggleComplete,
  onIncrementProgress,
}) {
  if (!tip) return null;

  const categoryMeta = tip.categoryMeta || {};
  const gradientColors = categoryMeta.colors || ["#0FA37F", "#0B8265"];
  const isDone = tip.completed || (tip.targetProgress > 0 && tip.currentProgress >= tip.targetProgress);
  const progressRatio = tip.targetProgress > 0 ? tip.currentProgress / tip.targetProgress : 0;
  const progressPercent = Math.min(100, Math.round(progressRatio * 100));

  const handleToggle = () => {
    try {
      Haptics.notificationAsync(
        isDone
          ? Haptics.NotificationFeedbackType.Warning
          : Haptics.NotificationFeedbackType.Success
      );
    } catch (_) {}
    onToggleComplete?.(tip.id);
  };

  const handleAdjust = (delta) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (_) {}
    onIncrementProgress?.(tip.id, delta);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-slate-950/60 justify-end">
        <Pressable className="flex-1" onPress={onClose} />

        <View className="bg-white dark:bg-slate-900 rounded-t-[36px] p-6 pb-10 border-t border-slate-100 dark:border-slate-800 max-w-[540px] w-full self-center shadow-2xl">
          {/* Sheet Handle */}
          <View className="w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full self-center mb-6" />

          {/* Hero Banner Header */}
          <View className="flex-row items-start justify-between mb-5">
            <View className="flex-row items-center gap-3.5 flex-1 mr-3">
              <View
                style={{
                  shadowColor: gradientColors[0],
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.3,
                  shadowRadius: 10,
                  elevation: 4,
                }}
              >
                <LinearGradient
                  colors={gradientColors}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 18,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1.5,
                    borderColor: "rgba(255, 255, 255, 0.4)",
                  }}
                >
                  <MaterialCommunityIcons
                    name={categoryMeta.icon || "heart-pulse"}
                    size={28}
                    color="#FFFFFF"
                  />
                </LinearGradient>
              </View>

              <View className="flex-1">
                <View className="flex-row items-center gap-2 mb-1">
                  <View
                    style={{ backgroundColor: categoryMeta.badgeBg || "rgba(15,163,127,0.12)" }}
                    className="px-2.5 py-0.5 rounded-full"
                  >
                    <Text
                      style={{ color: categoryMeta.accent || "#0FA37F" }}
                      className="text-[11px] font-extrabold uppercase tracking-wider"
                    >
                      {categoryMeta.label}
                    </Text>
                  </View>

                  <View className="flex-row items-center bg-amber-100/90 dark:bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-200">
                    <Text className="text-[11px] font-black text-amber-800 dark:text-amber-300">
                      🔥 {tip.streak}d streak
                    </Text>
                  </View>
                </View>

                <Text className="text-[19px] font-black text-slate-900 dark:text-white tracking-tight">
                  {tip.title}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center active:opacity-70"
            >
              <Ionicons name="close" size={18} color="#64748B" />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} className="max-h-[360px] my-2">
            {/* Progress Card Container */}
            <View className="bg-slate-50 dark:bg-slate-800/70 rounded-2xl p-4 mb-4 border border-slate-200/60 dark:border-slate-700/60">
              <View className="flex-row justify-between items-center mb-2.5">
                <Text className="text-[13px] font-extrabold text-slate-800 dark:text-slate-200">
                  Today's Habit Target
                </Text>
                <Text
                  style={{ color: categoryMeta.accent || "#0FA37F" }}
                  className="text-[13px] font-black"
                >
                  {isDone ? "Goal Achieved ✓" : `${progressPercent}% Complete`}
                </Text>
              </View>

              {tip.progressType !== "boolean" ? (
                <View className="mt-1">
                  <View className="h-3 bg-slate-200/80 dark:bg-slate-700 rounded-full overflow-hidden mb-2.5">
                    <LinearGradient
                      colors={gradientColors}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={{
                        width: `${Math.max(5, progressPercent)}%`,
                        height: "100%",
                      }}
                    />
                  </View>
                  <View className="flex-row justify-between items-center">
                    <Text className="text-[12.5px] font-bold text-slate-600 dark:text-slate-400">
                      Logged: {tip.currentProgress} {tip.unit}
                    </Text>
                    <Text className="text-[12.5px] font-extrabold text-slate-800 dark:text-slate-200">
                      Daily Goal: {tip.targetProgress} {tip.unit}
                    </Text>
                  </View>
                </View>
              ) : (
                <View className="flex-row items-center gap-2 mt-1">
                  <Ionicons
                    name={isDone ? "checkmark-circle" : "ellipse-outline"}
                    size={20}
                    color={isDone ? "#10B981" : "#94A3B8"}
                  />
                  <Text className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                    {isDone
                      ? "You've successfully completed this habit for today!"
                      : "Tap below once you've completed this wellness activity."}
                  </Text>
                </View>
              )}
            </View>

            {/* Medical Article / Insight */}
            <View className="mb-4 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-900/40">
              <View className="flex-row items-center gap-2 mb-2">
                <MaterialCommunityIcons name="shield-check" size={16} color="#0FA37F" />
                <Text className="text-[12px] font-extrabold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                  Clinical Evidence & Rationale
                </Text>
              </View>
              <Text className="text-[14px] text-slate-700 dark:text-slate-300 leading-6 font-medium">
                {tip.article || tip.shortText}
              </Text>
            </View>
          </ScrollView>

          {/* Interactive Action Area */}
          <View className="pt-3 border-t border-slate-100 dark:border-slate-800">
            {tip.progressType === "counter" ? (
              <View className="flex-row items-center gap-3">
                <Pressable
                  onPress={() => handleAdjust(-1)}
                  className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 items-center justify-center active:opacity-70 border border-slate-200 dark:border-slate-700"
                >
                  <Ionicons name="remove" size={24} color="#64748B" />
                </Pressable>

                <Pressable
                  onPress={() => handleAdjust(1)}
                  className="flex-1 h-14 rounded-2xl overflow-hidden active:opacity-90 shadow-md"
                >
                  <LinearGradient
                    colors={gradientColors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    className="w-full h-full items-center justify-center flex-row gap-2"
                  >
                    <Ionicons name="add" size={22} color="#FFFFFF" />
                    <Text className="text-white font-black text-[16px]">
                      Log +1 {tip.unit}
                    </Text>
                  </LinearGradient>
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={handleToggle}
                className="w-full h-14 rounded-2xl overflow-hidden active:opacity-90 shadow-md"
              >
                <LinearGradient
                  colors={
                    isDone
                      ? ["#10B981", "#059669"]
                      : gradientColors
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  className="w-full h-full items-center justify-center flex-row gap-2"
                >
                  <Ionicons
                    name={isDone ? "checkmark-circle" : "checkbox-outline"}
                    size={22}
                    color="#FFFFFF"
                  />
                  <Text className="text-white font-black text-[16px]">
                    {isDone ? "Completed for Today ✓" : "Mark as Completed"}
                  </Text>
                </LinearGradient>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default WellnessTipDetailModal;
