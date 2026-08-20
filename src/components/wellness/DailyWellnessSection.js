import React, { useState, useEffect, useCallback } from "react";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  Easing,
} from "react-native-reanimated";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { C } from "../../theme";
import wellnessTipsService from "../../services/wellnessTipsService";
import WellnessTipCard from "./WellnessTipCard";
import WellnessTipDetailModal from "./WellnessTipDetailModal";
import TrustStatsStrip from "./TrustStatsStrip";

/**
 * High-definition Skeleton Card Loader
 */
function WellnessSkeletonCard() {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        borderWidth: 1.5,
        borderColor: "#E8ECF4",
        padding: 18,
        marginBottom: 14,
        shadowColor: "#0B1B3D",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 12,
      }}
      className="w-full"
    >
      <View className="flex-row items-center gap-3.5 mb-3.5">
        <View className="w-[50px] h-[50px] rounded-[17px] bg-slate-200 dark:bg-slate-800" />
        <View className="flex-1 gap-2">
          <View className="w-28 h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full" />
          <View className="w-48 h-5 bg-slate-200 dark:bg-slate-800 rounded-md" />
        </View>
        <View className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800" />
      </View>
      <View className="w-full h-3.5 bg-slate-100 dark:bg-slate-800 rounded-md mb-2" />
      <View className="w-3/4 h-3.5 bg-slate-100 dark:bg-slate-800 rounded-md mb-4" />
      <View className="pt-3 border-t border-slate-100 dark:border-slate-800 flex-row justify-between items-center">
        <View className="w-32 h-3 bg-slate-200 dark:bg-slate-800 rounded-md" />
        <View className="w-20 h-6 bg-slate-200 dark:bg-slate-800 rounded-full" />
      </View>
    </View>
  );
}

/**
 * DailyWellnessSection
 * Complete dynamic daily wellness habit engine and trust reassurance widget.
 */
export function DailyWellnessSection({ className = "" }) {
  const [tips, setTips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shuffleSalt, setShuffleSalt] = useState(0);
  const [selectedTip, setSelectedTip] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Reanimated header entrance & refresh spin
  const headerOpacity = useSharedValue(0);
  const headerTranslateY = useSharedValue(15);
  const refreshRotation = useSharedValue(0);

  const fetchTips = useCallback(async (salt = 0) => {
    try {
      setLoading(true);
      const data = await wellnessTipsService.getDailyTips(new Date(), salt);
      setTips(data);
    } catch (err) {
      console.warn("[DailyWellnessSection] Load error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    headerOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.quad) });
    headerTranslateY.value = withTiming(0, { duration: 500, easing: Easing.out(Easing.quad) });
    fetchTips(0);
  }, [fetchTips]);

  const handleRefresh = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (_) {}
    refreshRotation.value = withTiming(refreshRotation.value + 360, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    });
    const nextSalt = shuffleSalt + 1;
    setShuffleSalt(nextSalt);
    fetchTips(nextSalt);
  };

  const handleOpenDetail = (tip) => {
    setSelectedTip(tip);
    setModalVisible(true);
  };

  const handleQuickToggle = async (tipId) => {
    const res = await wellnessTipsService.toggleTipCompletion(tipId);
    if (res.success) {
      setTips((prev) =>
        prev.map((t) =>
          t.id === tipId
            ? {
                ...t,
                completed: res.completed,
                currentProgress: res.completed ? t.targetProgress : 0,
                streak: res.completed ? t.streak + 1 : Math.max(1, t.streak - 1),
              }
            : t
        )
      );
      if (selectedTip && selectedTip.id === tipId) {
        setSelectedTip((prev) => ({
          ...prev,
          completed: res.completed,
          currentProgress: res.completed ? prev.targetProgress : 0,
        }));
      }
    }
  };

  const handleIncrementProgress = async (tipId, delta) => {
    const res = await wellnessTipsService.incrementProgress(tipId, delta);
    if (res) {
      setTips((prev) =>
        prev.map((t) =>
          t.id === tipId
            ? { ...t, currentProgress: res.newProgress, completed: res.isCompleted }
            : t
        )
      );
      if (selectedTip && selectedTip.id === tipId) {
        setSelectedTip((prev) => ({
          ...prev,
          currentProgress: res.newProgress,
          completed: res.isCompleted,
        }));
      }
    }
  };

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerTranslateY.value }],
  }));

  const refreshAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${refreshRotation.value}deg` }],
  }));

  return (
    <View className={`w-full ${className}`}>
      {/* ── 1. SECTION HEADER ─────────────────────────────────────────── */}
      <Animated.View
        style={headerAnimatedStyle}
        className="flex-row justify-between items-end mb-4"
      >
        <View className="flex-1 mr-3">
          <View className="flex-row items-center gap-2">
            <View className="w-1.5 h-5 rounded-full bg-[#0FA37F]" />
            <Text className="text-[21px] font-black text-slate-900 dark:text-white tracking-tight">
              Daily Wellness
            </Text>
            <View className="bg-emerald-100/80 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200">
              <Text className="text-[10px] font-black text-emerald-800 dark:text-emerald-300 uppercase tracking-wide">
                Daily 3
              </Text>
            </View>
          </View>
          <Text className="text-[13px] text-slate-500 dark:text-slate-400 font-medium ml-3.5 mt-1">
            Small habits, big health impact
          </Text>
        </View>

        {/* Manual Refresh / Shuffle Action */}
        <Pressable
          onPress={handleRefresh}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          className="flex-row items-center gap-1.5 px-3.5 py-2 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm active:opacity-70"
          accessible
          accessibilityRole="button"
          accessibilityLabel="Shuffle daily wellness habits"
        >
          <Animated.View style={refreshAnimatedStyle}>
            <Ionicons name="refresh" size={14} color="#0FA37F" />
          </Animated.View>
          <Text className="text-[12.5px] font-extrabold text-slate-800 dark:text-slate-200">
            Shuffle
          </Text>
        </Pressable>
      </Animated.View>

      {/* ── 2. DYNAMIC TIP CARDS LIST ─────────────────────────────────── */}
      <View className="w-full mb-6">
        {loading ? (
          <>
            <WellnessSkeletonCard />
            <WellnessSkeletonCard />
            <WellnessSkeletonCard />
          </>
        ) : (
          tips.map((tip, index) => (
            <WellnessTipCard
              key={tip.id}
              tip={tip}
              index={index}
              onPress={handleOpenDetail}
              onQuickToggle={handleQuickToggle}
            />
          ))
        )}
      </View>

      {/* ── 3. TRUST & REASSURANCE STRIP ──────────────────────────────── */}
      <TrustStatsStrip />

      {/* ── 4. HABIT DETAIL BOTTOM SHEET MODAL ────────────────────────── */}
      <WellnessTipDetailModal
        tip={selectedTip}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onToggleComplete={handleQuickToggle}
        onIncrementProgress={handleIncrementProgress}
      />
    </View>
  );
}

export default DailyWellnessSection;
