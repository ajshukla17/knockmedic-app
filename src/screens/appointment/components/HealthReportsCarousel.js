import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons, Feather, Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const HEALTH_REPORTS = [
  {
    id: "h1",
    title: "Comprehensive Blood Panel",
    category: "LAB",
    date: "14 Aug 2026",
    doctor: "Dr. Sneha Kapoor",
    gradient: ["#0FA37F", "#0B8265"],
    tagBg: "#ECFDF5",
    tagText: "#0FA37F",
    tagBorder: "#A7F3D0",
    icon: "water-outline",
    fileSize: "2.4 MB PDF",
  },
  {
    id: "h2",
    title: "12-Lead ECG Analysis",
    category: "CARDIO",
    date: "02 Aug 2026",
    doctor: "Dr. Priya Sharma",
    gradient: ["#0B5FE0", "#0944A0"],
    tagBg: "#EFF6FF",
    tagText: "#0B5FE0",
    tagBorder: "#BFDBFE",
    icon: "heart-pulse",
    fileSize: "1.8 MB PDF",
  },
  {
    id: "h3",
    title: "Brain & Spine MRI Scan",
    category: "IMAGING",
    date: "18 Jul 2026",
    doctor: "Dr. Rohan Das",
    gradient: ["#7C3AED", "#6D28D9"],
    tagBg: "#F5F3FF",
    tagText: "#7C3AED",
    tagBorder: "#DDD6FE",
    icon: "radiology-box-outline",
    fileSize: "6.1 MB PDF",
  },
];

/**
 * ReportItemCard
 * Individual card with gradient badge, category chip, and download button with checkmark morph micro-animation.
 */
function ReportItemCard({ report }) {
  const [downloaded, setDownloaded] = useState(false);
  const btnScale = useSharedValue(1);

  const btnAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value }],
  }));

  const handleDownload = () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (_) {}
    setDownloaded(true);
    btnScale.value = withSequence(
      withSpring(1.15, { damping: 4, stiffness: 300 }),
      withSpring(1, { damping: 6, stiffness: 200 })
    );

    setTimeout(() => {
      Alert.alert(
        "Report Downloaded",
        `Saved ${report.title} (${report.fileSize}) to your device downloads.`
      );
      setDownloaded(false);
    }, 400);
  };

  return (
    <View
      style={{
        width: 205,
        marginRight: 12,
        backgroundColor: "#FFFFFF",
        borderRadius: 22,
        borderWidth: 1.5,
        borderColor: "rgba(226, 232, 240, 0.85)",
        padding: 15,
        shadowColor: "#0A1E4A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 2,
      }}
    >
      {/* Top Row: Category Gradient Badge & Date */}
      <View className="flex-row items-center justify-between mb-3">
        {/* Gradient Icon Badge */}
        <LinearGradient
          colors={report.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: 38,
            height: 38,
            borderRadius: 13,
            alignItems: "center",
            justifyContent: "center",
            shadowColor: report.gradient[0],
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.25,
            shadowRadius: 5,
            elevation: 2,
          }}
        >
          <MaterialCommunityIcons name={report.icon} size={19} color="#FFFFFF" />
        </LinearGradient>

        {/* Category Gradient-Tinted Chip */}
        <View
          style={{
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 8,
            backgroundColor: report.tagBg,
            borderWidth: 1,
            borderColor: report.tagBorder,
          }}
        >
          <Text
            style={{
              fontSize: 10,
              fontWeight: "900",
              color: report.tagText,
              letterSpacing: 0.5,
            }}
          >
            {report.category}
          </Text>
        </View>
      </View>

      {/* Title & Metadata */}
      <Text className="text-[14px] font-black text-slate-900 dark:text-white leading-[19px] mb-1" numberOfLines={2}>
        {report.title}
      </Text>

      <Text className="text-[11.5px] font-medium text-slate-500 mb-1" numberOfLines={1}>
        {report.doctor}
      </Text>

      <Text className="text-[10.5px] font-semibold text-slate-400 mb-3">
        {report.date} • {report.fileSize}
      </Text>

      {/* Download Action Button with checkmark morph */}
      <AnimatedPressable
        onPressIn={() => {
          btnScale.value = withSpring(0.93, { damping: 10, stiffness: 350 });
        }}
        onPressOut={() => {
          btnScale.value = withSpring(1, { damping: 10, stiffness: 350 });
        }}
        onPress={handleDownload}
        style={[
          btnAnimatedStyle,
          {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 5,
            paddingVertical: 9,
            borderRadius: 12,
            backgroundColor: downloaded ? "#ECFDF5" : report.tagBg,
            borderWidth: 1,
            borderColor: downloaded ? "#A7F3D0" : report.tagBorder,
          },
        ]}
        accessible
        accessibilityRole="button"
        accessibilityLabel={`Download ${report.title}`}
      >
        {downloaded ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <Ionicons name="checkmark-circle" size={14} color="#0FA37F" />
            <Text style={{ fontSize: 11.5, fontWeight: "900", color: "#0FA37F" }}>
              Saved!
            </Text>
          </View>
        ) : (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <Feather name="download" size={13} color={report.tagText} />
            <Text style={{ fontSize: 11.5, fontWeight: "900", color: report.tagText }}>
              Download PDF
            </Text>
          </View>
        )}
      </AnimatedPressable>
    </View>
  );
}

/**
 * HealthReportsCarousel
 * Section showing horizontal scrollable diagnostic records with domain chips and gradient badges.
 */
export function HealthReportsCarousel() {
  return (
    <View className="mt-6 mb-2">
      {/* Section Header */}
      <View className="flex-row items-end justify-between px-4 mb-3.5">
        <View>
          <Text className="text-[10.5px] font-black text-blue-600 uppercase tracking-[1.4px] mb-1">
            EHR & DOCUMENTS
          </Text>
          <Text className="text-[17px] font-black text-slate-900 dark:text-white tracking-tight">
            Health Reports
          </Text>
        </View>

        <Pressable
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          className="flex-row items-center gap-1"
          onPress={() => {
            try {
              Haptics.selectionAsync();
            } catch (_) {}
            Alert.alert("Health Records", "All consultation records and lab PDFs are archived in your account.");
          }}
        >
          <Text className="text-[12.5px] font-black text-blue-600">View All</Text>
          <Ionicons name="chevron-forward" size={14} color="#0B5FE0" />
        </Pressable>
      </View>

      {/* Horizontal Carousel */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 6 }}
      >
        {HEALTH_REPORTS.map((report) => (
          <ReportItemCard key={report.id} report={report} />
        ))}
      </ScrollView>
    </View>
  );
}

export default HealthReportsCarousel;
