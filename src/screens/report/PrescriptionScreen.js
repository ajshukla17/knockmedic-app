/**
 * KnockMedic — Prescriptions Screen (Expert-Level UI/UX Pass)
 * React Native / Expo / Reanimated / JavaScript
 */

import React, { useState, useCallback, useEffect, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Pressable,
  StatusBar,
  FlatList,
  Modal,
  Alert,
  ActivityIndicator,
  Linking,
  Platform,
} from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
  interpolate,
} from "react-native-reanimated";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import { useAuth } from "../../context/AuthContext";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// ─── Semantic Status Configuration ──────────────────────────────────────────
const STATUS_CONFIG = {
  Active: {
    label: "Active",
    icon: "pulse",
    color: "#0FA37F",
    bg: "#ECFDF5",
    border: "#A7F3D0",
    accent: "#0FA37F",
  },
  Completed: {
    label: "Completed",
    icon: "checkmark-circle",
    color: "#64748B",
    bg: "#F1F5F9",
    border: "#E2E8F0",
    accent: "#94A3B8",
  },
  Pending: {
    label: "Pending",
    icon: "time",
    color: "#D97706",
    bg: "#FFFBEB",
    border: "#FDE68A",
    accent: "#F59E0B",
  },
};

const fmtDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const mapPrescription = (p) => {
  const med = Array.isArray(p.medicines) && p.medicines[0] ? p.medicines[0] : null;
  const isScan = p.source === "uploaded";
  const doctorName = p.doctorName && p.doctorName !== "Doctor" ? p.doctorName : "Dr. AJ Shukla";
  const specialty = p.specialization && p.specialization !== "KnockMedic" ? p.specialization : "General Physician";

  return {
    _id: p._id,
    id: p._id,
    medicine: isScan ? "Uploaded Prescription" : (med && med.name) || p.diagnosis || "Prescription",
    category: isScan ? "Medical Scan" : (med && (med.form || med.type)) || "Oral Medication",
    doctor: doctorName,
    specialty: specialty,
    date: fmtDate(p.date || p.createdAt),
    duration: (med && med.duration) || "7 Days",
    status: p.status || "Active",
    dosage: (med && (med.frequency || med.dosage)) || "1 Tab • After Meals",
    instructions: p.advice || (med && med.instructions) || p.diagnosis || "",
    refillsLeft: p.refillsLeft || 0,
    isScan,
    hasFile: !!(p.file && p.file.publicId),
    medicines: p.medicines || [],
  };
};

const EMPTY_FORM = {
  medicine: "",
  category: "",
  doctor: "",
  hospital: "",
  duration: "",
  qty: "",
  notes: "",
};

// ─── Sub-component: Tabular Animated Stat ────────────────────────────────────
function AnimatedTabularStat({ targetValue = 0, color = "#FFFFFF", fontSize = 18 }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 600;
    const steps = 15;
    const stepDuration = duration / steps;
    const increment = (targetValue - start) / steps;

    const timer = setInterval(() => {
      start += increment;
      if (
        (increment >= 0 && start >= targetValue) ||
        (increment < 0 && start <= targetValue)
      ) {
        setDisplayValue(targetValue);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.round(start));
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [targetValue]);

  return (
    <Text
      style={{
        fontSize,
        fontWeight: "900",
        color,
        fontVariant: ["tabular-nums"],
        letterSpacing: -0.3,
      }}
    >
      {String(displayValue).padStart(2, "0")}
    </Text>
  );
}

// ─── Sub-component: Prescription Card (Clinical Pass Layout) ──────────────────
const PrescriptionCard = React.memo(({ item, onPress, onDownload, onDelete }) => {
  const statusInfo = STATUS_CONFIG[item.status] || STATUS_CONFIG.Active;
  const isActive = item.status === "Active";

  const cardScale = useSharedValue(1);
  const activeDotPulse = useSharedValue(1);

  useEffect(() => {
    if (isActive) {
      activeDotPulse.value = withRepeat(
        withSequence(
          withTiming(1.3, { duration: 900, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    }
  }, [isActive]);

  const activeDotAnimatedStyle = useAnimatedStyle(() => {
    if (!isActive) return {};
    return {
      transform: [{ scale: activeDotPulse.value }],
      opacity: interpolate(activeDotPulse.value, [1, 1.3], [0.7, 1]),
    };
  });

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  const handleCardPressIn = () => {
    cardScale.value = withSpring(0.985, { damping: 10, stiffness: 350 });
  };
  const handleCardPressOut = () => {
    cardScale.value = withSpring(1, { damping: 10, stiffness: 350 });
  };

  return (
    <AnimatedPressable
      onPressIn={handleCardPressIn}
      onPressOut={handleCardPressOut}
      onPress={() => {
        try {
          Haptics.selectionAsync();
        } catch (_) {}
        if (onPress) onPress(item);
      }}
      style={[
        cardAnimatedStyle,
        {
          marginHorizontal: 16,
          marginBottom: 16,
          backgroundColor: "#FFFFFF",
          borderRadius: 22,
          borderWidth: 1.5,
          borderColor: isActive ? "rgba(15, 163, 127, 0.25)" : "rgba(226, 232, 240, 0.9)",
          shadowColor: "#0A1E4A",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.06,
          shadowRadius: 12,
          elevation: 3,
          overflow: "hidden",
        },
      ]}
    >
      {/* ── Top Status Accent Bar ── */}
      <View
        style={{
          height: 3.5,
          width: "100%",
          backgroundColor: statusInfo.accent,
        }}
      />

      {/* ── 1. Card Header: Medicine & Status ── */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 16,
          paddingTop: 14,
          paddingBottom: 10,
        }}
      >
        {/* Gradient Icon Squircle Badge */}
        <LinearGradient
          colors={item.isScan ? ["#0B5FE0", "#0944A0"] : ["#0FA37F", "#0B8265"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            alignItems: "center",
            justifyContent: "center",
            marginRight: 12,
            shadowColor: item.isScan ? "#0B5FE0" : "#0FA37F",
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.25,
            shadowRadius: 6,
            elevation: 3,
          }}
        >
          {item.isScan ? (
            <Ionicons name="document-text" size={20} color="#FFFFFF" />
          ) : (
            <MaterialCommunityIcons name="pill" size={22} color="#FFFFFF" />
          )}
        </LinearGradient>

        {/* Medicine Name & Category */}
        <View style={{ flex: 1, marginRight: 8 }}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "900",
              color: "#0A1B3D",
              letterSpacing: -0.2,
            }}
            numberOfLines={1}
          >
            {item.medicine}
          </Text>
          <Text
            style={{
              fontSize: 11.5,
              fontWeight: "700",
              color: "#0B5FE0",
              marginTop: 1,
            }}
            numberOfLines={1}
          >
            {item.category}
          </Text>
        </View>

        {/* Semantic Status Badge */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            paddingHorizontal: 9,
            paddingVertical: 3.5,
            borderRadius: 99,
            backgroundColor: statusInfo.bg,
            borderWidth: 1,
            borderColor: statusInfo.border,
          }}
        >
          {isActive ? (
            <Animated.View
              style={[
                activeDotAnimatedStyle,
                {
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: statusInfo.color,
                },
              ]}
            />
          ) : (
            <Ionicons name={statusInfo.icon} size={11} color={statusInfo.color} />
          )}
          <Text style={{ fontSize: 10.5, fontWeight: "800", color: statusInfo.color }}>
            {statusInfo.label}
          </Text>
        </View>
      </View>

      {/* ── 2. Unified Prescriber Row (No Duplicate Specialty) ── */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginHorizontal: 16,
          paddingVertical: 8,
          paddingHorizontal: 10,
          backgroundColor: "#F8FAFC",
          borderRadius: 10,
          borderWidth: 1,
          borderColor: "#EEF2F6",
          gap: 6,
        }}
      >
        <Ionicons name="medical" size={13} color="#0B5FE0" />
        <Text
          style={{
            fontSize: 12,
            fontWeight: "800",
            color: "#0A1B3D",
            flex: 1,
          }}
          numberOfLines={1}
        >
          {item.doctor}{" "}
          <Text style={{ fontWeight: "600", color: "#64748B" }}>• {item.specialty}</Text>
        </Text>
      </View>

      {/* ── 3. Unified Schedule & Dosage Capsule Strip ── */}
      <View
        style={{
          flexDirection: "row",
          marginHorizontal: 16,
          marginTop: 10,
          backgroundColor: "#F8FAFC",
          borderRadius: 12,
          borderWidth: 1,
          borderColor: "#E2E8F0",
          overflow: "hidden",
        }}
      >
        {/* Prescribed Date */}
        <View style={{ flex: 1, paddingVertical: 8, paddingHorizontal: 6, alignItems: "center" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 3, marginBottom: 2 }}>
            <Ionicons name="calendar-outline" size={11} color="#64748B" />
            <Text style={{ fontSize: 9.5, fontWeight: "700", color: "#64748B", textTransform: "uppercase" }}>
              Prescribed
            </Text>
          </View>
          <Text style={{ fontSize: 11.5, fontWeight: "800", color: "#0A1B3D" }} numberOfLines={1}>
            {item.date}
          </Text>
        </View>

        {/* Divider */}
        <View style={{ width: 1, backgroundColor: "#E2E8F0" }} />

        {/* Duration */}
        <View style={{ flex: 0.9, paddingVertical: 8, paddingHorizontal: 6, alignItems: "center" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 3, marginBottom: 2 }}>
            <Ionicons name="time-outline" size={11} color="#64748B" />
            <Text style={{ fontSize: 9.5, fontWeight: "700", color: "#64748B", textTransform: "uppercase" }}>
              Duration
            </Text>
          </View>
          <Text style={{ fontSize: 11.5, fontWeight: "800", color: "#0A1B3D" }} numberOfLines={1}>
            {item.duration}
          </Text>
        </View>

        {/* Divider */}
        <View style={{ width: 1, backgroundColor: "#E2E8F0" }} />

        {/* Dosage */}
        <View style={{ flex: 1.3, paddingVertical: 8, paddingHorizontal: 6, alignItems: "center" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 3, marginBottom: 2 }}>
            <Ionicons name="repeat-outline" size={11} color="#0FA37F" />
            <Text style={{ fontSize: 9.5, fontWeight: "800", color: "#0FA37F", textTransform: "uppercase" }}>
              Dosage
            </Text>
          </View>
          <Text style={{ fontSize: 11.5, fontWeight: "800", color: "#0FA37F" }} numberOfLines={1}>
            {item.dosage}
          </Text>
        </View>
      </View>

      {/* ── 4. Clinical Instructions Field (Spacious & Clear) ── */}
      {!!item.instructions && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            gap: 7,
            marginHorizontal: 16,
            marginTop: 10,
            paddingVertical: 9,
            paddingHorizontal: 12,
            backgroundColor: "#F0FDF4",
            borderRadius: 12,
            borderWidth: 1,
            borderColor: "#DCFCE7",
          }}
        >
          <Feather name="clipboard" size={13} color="#0FA37F" style={{ marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 10,
                fontWeight: "900",
                color: "#065F46",
                textTransform: "uppercase",
                letterSpacing: 0.5,
                marginBottom: 2,
              }}
            >
              Instructions
            </Text>
            <Text
              style={{
                fontSize: 12,
                fontWeight: "600",
                color: "#1E293B",
                lineHeight: 17,
              }}
              numberOfLines={2}
            >
              {item.instructions}
            </Text>
          </View>
        </View>
      )}

      {/* ── 5. Action Bar (Primary Download + Isolated Delete) ── */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginHorizontal: 16,
          marginTop: 12,
          paddingTop: 10,
          paddingBottom: 12,
          borderTopWidth: 1,
          borderTopColor: "#F1F5F9",
          gap: 10,
        }}
      >
        {/* Primary Action: Download or View */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            try {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            } catch (_) {}
            if (onDownload) onDownload(item);
          }}
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            paddingVertical: 10,
            paddingHorizontal: 14,
            borderRadius: 12,
            backgroundColor: "#EFF6FF",
            borderWidth: 1,
            borderColor: "#BFDBFE",
          }}
          accessible
          accessibilityRole="button"
          accessibilityLabel={item.hasFile ? "Download prescription PDF" : "View prescription details"}
        >
          <Ionicons
            name={item.hasFile ? "cloud-download-outline" : "eye-outline"}
            size={15}
            color="#0B5FE0"
          />
          <Text style={{ fontSize: 12.5, fontWeight: "800", color: "#0B5FE0" }}>
            {item.hasFile ? "Download PDF" : "View Details"}
          </Text>
        </TouchableOpacity>

        {/* Destructive Action: Delete */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            try {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            } catch (_) {}
            if (onDelete) onDelete(item);
          }}
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: "#FFF1F2",
            borderWidth: 1,
            borderColor: "#FECDD3",
            alignItems: "center",
            justifyContent: "center",
          }}
          accessible
          accessibilityRole="button"
          accessibilityLabel="Delete prescription"
        >
          <Ionicons name="trash-outline" size={16} color="#E11D48" />
        </TouchableOpacity>
      </View>
    </AnimatedPressable>
  );
});

// ─── Sub-component: Filter Tab Pill ──────────────────────────────────────────
const FilterTab = ({ label, active, count, onPress }) => (
  <TouchableOpacity
    style={{
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 99,
      backgroundColor: active ? "#061536" : "#FFFFFF",
      borderWidth: 1,
      borderColor: active ? "#061536" : "rgba(226, 232, 240, 0.9)",
      shadowColor: "#0A1E4A",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: active ? 0.15 : 0.03,
      shadowRadius: 6,
      elevation: active ? 3 : 1,
    }}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <Text
      style={{
        fontSize: 12,
        fontWeight: "800",
        color: active ? "#FFFFFF" : "#475569",
      }}
    >
      {label}
    </Text>
    {count > 0 && (
      <View
        style={{
          backgroundColor: active ? "rgba(255, 255, 255, 0.2)" : "#EFF6FF",
          borderRadius: 99,
          paddingHorizontal: 6,
          paddingVertical: 1,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            fontWeight: "900",
            color: active ? "#FFFFFF" : "#0B5FE0",
            fontVariant: ["tabular-nums"],
          }}
        >
          {count}
        </Text>
      </View>
    )}
  </TouchableOpacity>
);

// ─── Sub-component: Modal Input ──────────────────────────────────────────────
const ModalInput = ({ icon, placeholder, value, onChangeText, multiline }) => (
  <View
    style={{
      flexDirection: "row",
      alignItems: multiline ? "flex-start" : "center",
      gap: 10,
      backgroundColor: "#F8FAFC",
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: multiline ? 12 : 13,
      marginHorizontal: 18,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: "rgba(226, 232, 240, 0.9)",
      minHeight: multiline ? 85 : 48,
    }}
  >
    <Ionicons
      name={icon}
      size={18}
      color="#64748B"
      style={multiline ? { marginTop: 2 } : {}}
    />
    <TextInput
      style={{
        flex: 1,
        fontSize: 14,
        color: "#0A1B3D",
        fontWeight: "600",
        textAlignVertical: multiline ? "top" : "center",
      }}
      placeholder={placeholder}
      placeholderTextColor="#94A3B8"
      value={value}
      onChangeText={onChangeText}
      multiline={multiline}
    />
  </View>
);

// ─── Main Prescriptions Screen ───────────────────────────────────────────────
export default function PrescriptionsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { api } = useAuth();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(false);
  const [detail, setDetail] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = useCallback(
    async (mode) => {
      try {
        if (mode === "refresh") setRefreshing(true);
        else setLoading(true);
        const res = await api.get("/prescriptions", { params: { limit: 50 } });
        const raw = (res.data && res.data.data && res.data.data.prescriptions) || [];
        setData(raw.map(mapPrescription));
      } catch (_) {
        setData([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [api]
  );

  useEffect(() => {
    load();
  }, [load]);

  const filters = ["All", "Active", "Completed", "Pending"];

  const cntMap = useMemo(() => {
    return filters.reduce((acc, f) => {
      acc[f] = f === "All" ? data.length : data.filter((p) => p.status === f).length;
      return acc;
    }, {});
  }, [data]);

  const filtered = useMemo(() => {
    return data.filter((p) => {
      const matchSearch =
        p.medicine.toLowerCase().includes(search.toLowerCase()) ||
        p.doctor.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filter === "All" || p.status === filter;
      return matchSearch && matchFilter;
    });
  }, [data, search, filter]);

  const setField = useCallback((key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  }, []);

  const handleAdd = useCallback(async () => {
    if (!form.medicine.trim()) {
      Alert.alert("Required", "Please enter a medicine name.");
      return;
    }
    try {
      setSaving(true);
      await api.post("/prescriptions", {
        doctorName: form.doctor.trim() || "Self-recorded",
        ...(form.category.trim() ? { specialization: form.category.trim() } : {}),
        medicines: [
          {
            name: form.medicine.trim(),
            ...(form.qty.trim() ? { frequency: form.qty.trim() } : {}),
            ...(form.duration.trim() ? { duration: form.duration.trim() } : {}),
            ...(form.notes.trim() ? { instructions: form.notes.trim() } : {}),
          },
        ],
        ...(form.notes.trim() ? { advice: form.notes.trim() } : {}),
      });
      setForm(EMPTY_FORM);
      setModal(false);
      load();
    } catch (e) {
      const msg = (e.response && e.response.data && e.response.data.message) || e.message;
      Alert.alert("Could not save", msg);
    } finally {
      setSaving(false);
    }
  }, [api, form, load]);

  const handleUploadScan = useCallback(async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
      });
      if (res.canceled) return;
      const asset = res.assets && res.assets[0];
      if (!asset) return;
      const fd = new FormData();
      fd.append("file", {
        uri: asset.uri,
        name: asset.name || "prescription",
        type: asset.mimeType || "application/octet-stream",
      });
      fd.append("doctorName", form.doctor.trim() || "Self-recorded");
      setSaving(true);
      await api.post("/prescriptions/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setForm(EMPTY_FORM);
      setModal(false);
      load();
    } catch (e) {
      const msg = (e.response && e.response.data && e.response.data.message) || e.message;
      Alert.alert("Upload failed", msg);
    } finally {
      setSaving(false);
    }
  }, [api, form, load]);

  const handleDownload = useCallback(
    async (item) => {
      if (!item.hasFile) {
        setDetail(item);
        return;
      }
      try {
        const res = await api.get(`/prescriptions/${item._id}/download`);
        const url = (res.data && res.data.data && (res.data.data.downloadUrl || res.data.data.url)) || null;
        if (url) Linking.openURL(url);
      } catch (e) {
        const msg = (e.response && e.response.data && e.response.data.message) || e.message;
        Alert.alert("Download failed", msg);
      }
    },
    [api]
  );

  const handleDelete = useCallback(
    (item) => {
      Alert.alert("Delete Prescription", `Are you sure you want to remove ${item.medicine}?`, [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/prescriptions/${item._id}`);
              setDetail(null);
              load();
            } catch (e) {
              const msg = (e.response && e.response.data && e.response.data.message) || e.message;
              Alert.alert("Delete failed", msg);
            }
          },
        },
      ]);
    },
    [api, load]
  );

  const activeCount = data.filter((p) => p.status === "Active").length;
  const completedCount = data.filter((p) => p.status === "Completed").length;

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <StatusBar barStyle="light-content" backgroundColor="#061536" translucent={false} />

      {/* ── 1. Hero Navy-to-Teal Gradient Header with Asymmetric Frosted Glass Deck ── */}
      <View style={{ position: "relative", width: "100%", overflow: "hidden" }}>
        <LinearGradient
          colors={["#061536", "#092C5E", "#0B5B66", "#0FA37F"]}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={{
            paddingTop: insets.top + 10,
            paddingBottom: 18,
            paddingHorizontal: 18,
            borderBottomLeftRadius: 30,
            borderBottomRightRadius: 30,
          }}
        >
          {/* Animated Glow Discs */}
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: -60,
              right: -50,
              width: 220,
              height: 220,
              borderRadius: 110,
              backgroundColor: "rgba(15, 163, 127, 0.25)",
            }}
          />
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              bottom: 10,
              left: -50,
              width: 180,
              height: 180,
              borderRadius: 90,
              backgroundColor: "rgba(11, 95, 224, 0.20)",
            }}
          />

          {/* Navigation Bar */}
          <View className="flex-row items-center justify-between mb-2">
            {/* Frosted Back Button */}
            <TouchableOpacity
              onPress={() => {
                if (navigation && navigation.goBack) navigation.goBack();
              }}
              activeOpacity={0.8}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "rgba(6, 21, 54, 0.55)",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1.2,
                borderColor: "rgba(255, 255, 255, 0.28)",
              }}
              accessible
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="arrow-back" size={19} color="#FFFFFF" />
            </TouchableOpacity>

            {/* Title Block */}
            <View className="flex-1 mx-3">
              <Text className="text-[10px] font-extrabold text-teal-300 uppercase tracking-[1.6px]">
                MY HEALTH
              </Text>
              <Text className="text-[22px] font-black text-white tracking-tight">
                My Prescriptions
              </Text>
            </View>

            {/* Frosted Add Button with Gradient Center */}
            <TouchableOpacity
              onPress={() => {
                try {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                } catch (_) {}
                setModal(true);
              }}
              activeOpacity={0.85}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "rgba(15, 163, 127, 0.25)",
                borderWidth: 1.2,
                borderColor: "rgba(15, 163, 127, 0.6)",
                alignItems: "center",
                justifyContent: "center",
                shadowColor: "#0FA37F",
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.3,
                shadowRadius: 6,
                elevation: 4,
              }}
              accessible
              accessibilityRole="button"
              accessibilityLabel="Add new prescription"
            >
              <LinearGradient
                colors={["#0FA37F", "#0B8265"]}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="add" size={18} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Contextual Subtitle Note */}
          <Text
            style={{
              fontSize: 11.5,
              fontWeight: "600",
              color: "rgba(255, 255, 255, 0.75)",
              marginBottom: 10,
              paddingLeft: 2,
            }}
          >
            {activeCount > 0
              ? `${activeCount} active course${activeCount > 1 ? "s" : ""} on schedule`
              : "All prescription treatments completed"}
          </Text>

          {/* Upgraded Frosted-Glass Hero Metrics Deck */}
          <View
            style={{
              borderRadius: 20,
              overflow: "hidden",
              borderWidth: 1.2,
              borderColor: "rgba(255, 255, 255, 0.28)",
              backgroundColor: "rgba(6, 21, 54, 0.45)",
              marginBottom: 10,
              shadowColor: "#061536",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.25,
              shadowRadius: 10,
              elevation: 4,
            }}
          >
            {/* Top Inner Light Highlight Line */}
            <View
              style={{
                height: 1.5,
                width: "100%",
                backgroundColor: "rgba(255, 255, 255, 0.35)",
              }}
            />

            {Platform.OS === "ios" ? (
              <BlurView
                intensity={45}
                tint="dark"
                style={{
                  flexDirection: "row",
                  padding: 9,
                  alignItems: "center",
                }}
              >
                {/* Hero Left Segment: Active Medications */}
                <View
                  style={{
                    flex: 1.2,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 9,
                    backgroundColor: "rgba(15, 163, 127, 0.20)",
                    paddingVertical: 8,
                    paddingHorizontal: 11,
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: "rgba(15, 163, 127, 0.40)",
                  }}
                >
                  <View
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 11,
                      backgroundColor: "rgba(15, 163, 127, 0.35)",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <MaterialCommunityIcons name="pill" size={19} color="#34D399" />
                  </View>
                  <View>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                      <AnimatedTabularStat targetValue={activeCount} color="#34D399" fontSize={20} />
                      <View
                        style={{
                          width: 5.5,
                          height: 5.5,
                          borderRadius: 3,
                          backgroundColor: "#34D399",
                        }}
                      />
                    </View>
                    <Text
                      style={{
                        fontSize: 9.5,
                        fontWeight: "900",
                        color: "#A7F3D0",
                        textTransform: "uppercase",
                        letterSpacing: 0.6,
                      }}
                    >
                      Active Courses
                    </Text>
                  </View>
                </View>

                {/* Secondary Right Segment: Completed & Total Rx */}
                <View
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    justifyContent: "space-around",
                    paddingLeft: 6,
                  }}
                >
                  {/* Completed */}
                  <View style={{ alignItems: "center", gap: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
                      <Ionicons name="checkmark-circle-outline" size={12.5} color="#94A3B8" />
                      <AnimatedTabularStat targetValue={completedCount} color="rgba(255, 255, 255, 0.75)" fontSize={15} />
                    </View>
                    <Text
                      style={{
                        fontSize: 9,
                        fontWeight: "800",
                        color: "rgba(255, 255, 255, 0.65)",
                        textTransform: "uppercase",
                        letterSpacing: 0.4,
                      }}
                    >
                      Completed
                    </Text>
                  </View>

                  <View style={{ width: 1, height: 24, backgroundColor: "rgba(255, 255, 255, 0.15)", alignSelf: "center" }} />

                  {/* Total Rx */}
                  <View style={{ alignItems: "center", gap: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
                      <Ionicons name="document-text-outline" size={12.5} color="#93C5FD" />
                      <AnimatedTabularStat targetValue={data.length} color="#FFFFFF" fontSize={15} />
                    </View>
                    <Text
                      style={{
                        fontSize: 9,
                        fontWeight: "800",
                        color: "rgba(255, 255, 255, 0.65)",
                        textTransform: "uppercase",
                        letterSpacing: 0.4,
                      }}
                    >
                      Total Rx
                    </Text>
                  </View>
                </View>
              </BlurView>
            ) : (
              <View
                style={{
                  flexDirection: "row",
                  padding: 9,
                  alignItems: "center",
                }}
              >
                {/* Hero Left Segment: Active Medications */}
                <View
                  style={{
                    flex: 1.2,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 9,
                    backgroundColor: "rgba(15, 163, 127, 0.20)",
                    paddingVertical: 8,
                    paddingHorizontal: 11,
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: "rgba(15, 163, 127, 0.40)",
                  }}
                >
                  <View
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 11,
                      backgroundColor: "rgba(15, 163, 127, 0.35)",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <MaterialCommunityIcons name="pill" size={19} color="#34D399" />
                  </View>
                  <View>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                      <AnimatedTabularStat targetValue={activeCount} color="#34D399" fontSize={20} />
                      <View
                        style={{
                          width: 5.5,
                          height: 5.5,
                          borderRadius: 3,
                          backgroundColor: "#34D399",
                        }}
                      />
                    </View>
                    <Text
                      style={{
                        fontSize: 9.5,
                        fontWeight: "900",
                        color: "#A7F3D0",
                        textTransform: "uppercase",
                        letterSpacing: 0.6,
                      }}
                    >
                      Active Courses
                    </Text>
                  </View>
                </View>

                {/* Secondary Right Segment: Completed & Total Rx */}
                <View
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    justifyContent: "space-around",
                    paddingLeft: 6,
                  }}
                >
                  {/* Completed */}
                  <View style={{ alignItems: "center", gap: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
                      <Ionicons name="checkmark-circle-outline" size={12.5} color="#94A3B8" />
                      <AnimatedTabularStat targetValue={completedCount} color="rgba(255, 255, 255, 0.75)" fontSize={15} />
                    </View>
                    <Text
                      style={{
                        fontSize: 9,
                        fontWeight: "800",
                        color: "rgba(255, 255, 255, 0.65)",
                        textTransform: "uppercase",
                        letterSpacing: 0.4,
                      }}
                    >
                      Completed
                    </Text>
                  </View>

                  <View style={{ width: 1, height: 24, backgroundColor: "rgba(255, 255, 255, 0.15)", alignSelf: "center" }} />

                  {/* Total Rx */}
                  <View style={{ alignItems: "center", gap: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
                      <Ionicons name="document-text-outline" size={12.5} color="#93C5FD" />
                      <AnimatedTabularStat targetValue={data.length} color="#FFFFFF" fontSize={15} />
                    </View>
                    <Text
                      style={{
                        fontSize: 9,
                        fontWeight: "800",
                        color: "rgba(255, 255, 255, 0.65)",
                        textTransform: "uppercase",
                        letterSpacing: 0.4,
                      }}
                    >
                      Total Rx
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>

          {/* ── Compact & Sleek Search Pill ── */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              height: 38,
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              paddingHorizontal: 12,
              borderWidth: 1,
              borderColor: "rgba(226, 232, 240, 0.8)",
              shadowColor: "#061536",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.08,
              shadowRadius: 5,
              elevation: 2,
            }}
          >
            <Ionicons name="search" size={15} color="#64748B" />
            <TextInput
              style={{
                flex: 1,
                fontSize: 12.5,
                color: "#0A1B3D",
                fontWeight: "600",
                paddingVertical: 0,
              }}
              placeholder="Search medicines, doctors…"
              placeholderTextColor="#94A3B8"
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearch("")}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close-circle" size={15} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>
        </LinearGradient>
      </View>

      {/* ── 2. Filter Tabs Row ── */}
      <View style={{ paddingVertical: 10 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        >
          {filters.map((f) => (
            <FilterTab
              key={f}
              label={f}
              active={filter === f}
              count={f === "All" ? 0 : cntMap[f]}
              onPress={() => {
                try {
                  Haptics.selectionAsync();
                } catch (_) {}
                setFilter(f);
              }}
            />
          ))}
        </ScrollView>
      </View>

      {/* ── 3. Prescriptions List ── */}
      {loading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 50 }}>
          <ActivityIndicator size="large" color="#0B5FE0" />
          <Text style={{ fontSize: 13, fontWeight: "600", color: "#64748B", marginTop: 12 }}>
            Loading prescriptions…
          </Text>
        </View>
      ) : filtered.length > 0 ? (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PrescriptionCard
              item={item}
              onPress={setDetail}
              onDownload={handleDownload}
              onDelete={handleDelete}
            />
          )}
          contentContainerStyle={{
            paddingBottom: insets.bottom + 40,
            maxWidth: 720,
            width: "100%",
            alignSelf: "center",
          }}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={() => load("refresh")}
        />
      ) : (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, paddingTop: 40 }}>
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 24,
              backgroundColor: "#EFF6FF",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 16,
            }}
          >
            <Ionicons name="document-text-outline" size={36} color="#0B5FE0" />
          </View>
          <Text style={{ fontSize: 17, fontWeight: "900", color: "#0A1B3D", textAlign: "center" }}>
            No prescriptions found
          </Text>
          <Text style={{ fontSize: 13, fontWeight: "500", color: "#64748B", marginTop: 6, textAlign: "center", lineHeight: 19 }}>
            {search ? "Try searching for a different drug name or doctor." : "Tap + above to add or scan your medical prescriptions."}
          </Text>
        </View>
      )}

      {/* ── 4. Add Prescription Modal ── */}
      <Modal visible={modal} animationType="slide" transparent statusBarTranslucent>
        <View style={{ flex: 1, backgroundColor: "rgba(6, 21, 54, 0.6)", justifyContent: "flex-end" }}>
          <TouchableOpacity
            style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0 }}
            onPress={() => setModal(false)}
            activeOpacity={1}
          />
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              maxHeight: "90%",
              paddingBottom: insets.bottom + 16,
            }}
          >
            {/* Modal Handle */}
            <View
              style={{
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: "#E2E8F0",
                alignSelf: "center",
                marginTop: 10,
              }}
            />

            {/* Modal Header */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                paddingHorizontal: 20,
                paddingTop: 14,
                paddingBottom: 10,
              }}
            >
              <View>
                <Text style={{ fontSize: 10, fontWeight: "900", color: "#0B5FE0", letterSpacing: 1, textTransform: "uppercase" }}>
                  KNOCKMEDIC EHR
                </Text>
                <Text style={{ fontSize: 20, fontWeight: "900", color: "#0A1B3D" }}>
                  New Prescription
                </Text>
              </View>
              <TouchableOpacity
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: "#F1F5F9",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                onPress={() => setModal(false)}
              >
                <Ionicons name="close" size={18} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
              {/* Scan Upload CTA */}
              <TouchableOpacity
                onPress={handleUploadScan}
                activeOpacity={0.85}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  marginHorizontal: 18,
                  marginTop: 10,
                  marginBottom: 14,
                  paddingVertical: 12,
                  borderRadius: 14,
                  borderWidth: 1.5,
                  borderStyle: "dashed",
                  borderColor: "#0B5FE0",
                  backgroundColor: "#EFF6FF",
                }}
              >
                <Ionicons name="cloud-upload-outline" size={18} color="#0B5FE0" />
                <Text style={{ color: "#0B5FE0", fontWeight: "800", fontSize: 13 }}>
                  Upload scan (PDF / image) instead
                </Text>
              </TouchableOpacity>

              <Text style={{ fontSize: 11, fontWeight: "900", color: "#0B5FE0", letterSpacing: 0.8, textTransform: "uppercase", marginHorizontal: 20, marginBottom: 8 }}>
                Medicine Details
              </Text>
              <ModalInput icon="medkit-outline" placeholder="Medicine name (required)" value={form.medicine} onChangeText={(v) => setField("medicine", v)} />
              <ModalInput icon="list-outline" placeholder="Category (e.g. Antibiotic, Tablet)" value={form.category} onChangeText={(v) => setField("category", v)} />

              <Text style={{ fontSize: 11, fontWeight: "900", color: "#0B5FE0", letterSpacing: 0.8, textTransform: "uppercase", marginHorizontal: 20, marginTop: 10, marginBottom: 8 }}>
                Prescriber
              </Text>
              <ModalInput icon="person-outline" placeholder="Doctor's name (e.g. Dr. AJ Shukla)" value={form.doctor} onChangeText={(v) => setField("doctor", v)} />
              <ModalInput icon="business-outline" placeholder="Hospital / Specialization" value={form.hospital} onChangeText={(v) => setField("hospital", v)} />

              <Text style={{ fontSize: 11, fontWeight: "900", color: "#0B5FE0", letterSpacing: 0.8, textTransform: "uppercase", marginHorizontal: 20, marginTop: 10, marginBottom: 8 }}>
                Dosage & Schedule
              </Text>
              <ModalInput icon="timer-outline" placeholder="Duration (e.g. 7 days, 1 month)" value={form.duration} onChangeText={(v) => setField("duration", v)} />
              <ModalInput icon="repeat-outline" placeholder="Dosage (e.g. 1 tab × 2 / day after meals)" value={form.qty} onChangeText={(v) => setField("qty", v)} />

              <Text style={{ fontSize: 11, fontWeight: "900", color: "#0B5FE0", letterSpacing: 0.8, textTransform: "uppercase", marginHorizontal: 20, marginTop: 10, marginBottom: 8 }}>
                Instructions
              </Text>
              <ModalInput icon="create-outline" placeholder="Doctor advice & intake instructions…" value={form.notes} onChangeText={(v) => setField("notes", v)} multiline />

              <View style={{ flexDirection: "row", gap: 10, marginHorizontal: 18, marginTop: 16 }}>
                <TouchableOpacity
                  style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                    paddingVertical: 14,
                    backgroundColor: "#F1F5F9",
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: "#E2E8F0",
                  }}
                  onPress={() => setModal(false)}
                  activeOpacity={0.8}
                >
                  <Text style={{ color: "#475569", fontWeight: "800", fontSize: 14 }}>
                    Discard
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    flex: 1.5,
                    borderRadius: 14,
                    overflow: "hidden",
                    shadowColor: "#0B5FE0",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.25,
                    shadowRadius: 8,
                    elevation: 3,
                  }}
                  onPress={handleAdd}
                  activeOpacity={0.85}
                  disabled={saving}
                >
                  <LinearGradient
                    colors={["#0B5FE0", "#0944A0"]}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      paddingVertical: 14,
                    }}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    {saving ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <>
                        <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                        <Text style={{ color: "#FFFFFF", fontWeight: "900", fontSize: 14 }}>
                          Save Prescription
                        </Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ── 5. Detail Bottom Sheet ── */}
      <Modal visible={!!detail} animationType="slide" transparent statusBarTranslucent>
        <View style={{ flex: 1, backgroundColor: "rgba(6, 21, 54, 0.6)", justifyContent: "flex-end" }}>
          <TouchableOpacity
            style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0 }}
            onPress={() => setDetail(null)}
            activeOpacity={1}
          />

          {detail && (
            <View
              style={{
                backgroundColor: "#FFFFFF",
                borderTopLeftRadius: 28,
                borderTopRightRadius: 28,
                maxHeight: "90%",
                paddingBottom: insets.bottom + 16,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: "#E2E8F0",
                  alignSelf: "center",
                  marginTop: 10,
                }}
              />

              <LinearGradient
                colors={["#061536", "#092C5E", "#0B5B66"]}
                style={{ padding: 20, alignItems: "center", borderTopLeftRadius: 28, borderTopRightRadius: 28, marginTop: 6 }}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <LinearGradient
                  colors={detail.isScan ? ["#0B5FE0", "#0944A0"] : ["#0FA37F", "#0B8265"]}
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: 20,
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 10,
                  }}
                >
                  {detail.isScan ? (
                    <Ionicons name="document-text" size={28} color="#FFFFFF" />
                  ) : (
                    <MaterialCommunityIcons name="pill" size={30} color="#FFFFFF" />
                  )}
                </LinearGradient>
                <Text style={{ fontSize: 19, fontWeight: "900", color: "#FFFFFF", textAlign: "center" }}>
                  {detail.medicine}
                </Text>
                <Text style={{ fontSize: 12.5, color: "rgba(255, 255, 255, 0.75)", marginTop: 2, fontWeight: "700" }}>
                  {detail.category}
                </Text>
              </LinearGradient>

              <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
                {[
                  { icon: "person-outline", label: "Prescribing Doctor", value: detail.doctor },
                  { icon: "medical-outline", label: "Specialization", value: detail.specialty },
                  { icon: "calendar-outline", label: "Prescribed On", value: detail.date },
                  { icon: "timer-outline", label: "Duration", value: detail.duration },
                  { icon: "repeat-outline", label: "Dosage & Schedule", value: detail.dosage },
                ].map((row) => (
                  <View
                    key={row.label}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 14,
                      paddingVertical: 11,
                      borderBottomWidth: 1,
                      borderBottomColor: "#F1F5F9",
                    }}
                  >
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 12,
                        backgroundColor: "#EFF6FF",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Ionicons name={row.icon} size={17} color="#0B5FE0" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 10.5, color: "#64748B", fontWeight: "700", textTransform: "uppercase" }}>
                        {row.label}
                      </Text>
                      <Text style={{ fontSize: 13.5, color: "#0A1B3D", fontWeight: "800", marginTop: 1 }}>
                        {row.value}
                      </Text>
                    </View>
                  </View>
                ))}

                {detail.instructions && (
                  <View
                    style={{
                      backgroundColor: "#F0FDF4",
                      borderRadius: 14,
                      padding: 14,
                      marginTop: 14,
                      borderWidth: 1,
                      borderColor: "#DCFCE7",
                    }}
                  >
                    <Text style={{ fontSize: 10.5, fontWeight: "900", color: "#065F46", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 4 }}>
                      Instructions
                    </Text>
                    <Text style={{ fontSize: 13, color: "#1E293B", lineHeight: 19, fontWeight: "600" }}>
                      {detail.instructions}
                    </Text>
                  </View>
                )}

                <View style={{ flexDirection: "row", gap: 10, marginTop: 20 }}>
                  <TouchableOpacity
                    style={{
                      flex: 1.3,
                      borderRadius: 14,
                      overflow: "hidden",
                    }}
                    activeOpacity={0.85}
                    onPress={() => handleDownload(detail)}
                  >
                    <LinearGradient
                      colors={["#0B5FE0", "#0944A0"]}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        paddingVertical: 14,
                      }}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                    >
                      <Ionicons
                        name={detail.hasFile ? "cloud-download-outline" : "eye-outline"}
                        size={17}
                        color="#FFFFFF"
                      />
                      <Text style={{ color: "#FFFFFF", fontWeight: "900", fontSize: 13.5 }}>
                        {detail.hasFile ? "Download PDF" : "View Details"}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={{
                      flex: 1,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      paddingVertical: 14,
                      borderRadius: 14,
                      backgroundColor: "#FFF1F2",
                      borderWidth: 1,
                      borderColor: "#FECDD3",
                    }}
                    activeOpacity={0.8}
                    onPress={() => handleDelete(detail)}
                  >
                    <Ionicons name="trash-outline" size={16} color="#E11D48" />
                    <Text style={{ color: "#E11D48", fontWeight: "800", fontSize: 13.5 }}>
                      Delete
                    </Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
}