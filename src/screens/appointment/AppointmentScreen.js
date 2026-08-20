import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  StatusBar,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useAuth } from "../../context/AuthContext";

// Modular Sub-components
import AppointmentsHeroHeader from "./components/AppointmentsHeroHeader";
import CheckupPromoBanner from "./components/CheckupPromoBanner";
import AppointmentTabs from "./components/AppointmentTabs";
import UpcomingAppointmentCard from "./components/UpcomingAppointmentCard";
import HealthReportsCarousel from "./components/HealthReportsCarousel";
import AppointmentsSkeleton from "./components/AppointmentsSkeleton";
import BottomNav from "../../components/BottomNav";

// ─── Helpers & Formatters ───────────────────────────────────────────────────────
const AVATAR_PALETTES = [
  { bg: "#EBF5FF", text: "#0B5FE0", ring: "#BFDBFE" },
  { bg: "#ECFDF5", text: "#0FA37F", ring: "#A7F3D0" },
  { bg: "#F5F3FF", text: "#7C3AED", ring: "#DDD6FE" },
  { bg: "#FEF3C7", text: "#D97706", ring: "#FDE68A" },
  { bg: "#EFF6FF", text: "#2563EB", ring: "#BFDBFE" },
];

const initialsOf = (name = "") =>
  name
    .replace(/^Dr\.?\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => (w && w[0] ? w[0].toUpperCase() : ""))
    .join("") || "DR";

const paletteFor = (str = "") => {
  const code = [...str].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return AVATAR_PALETTES[code % AVATAR_PALETTES.length];
};

const to12h = (hhmm = "") => {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  if (Number.isNaN(h)) return hhmm;
  const ap = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m || 0).padStart(2, "0")} ${ap}`;
};

const fmtDate = (dateKey = "") => {
  if (!dateKey) return "";
  const d = new Date(`${dateKey}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) return dateKey;
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const mon = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${days[d.getUTCDay()]}, ${d.getUTCDate()} ${mon[d.getUTCMonth()]}`;
};

const getRelativeDay = (dateKey = "") => {
  if (!dateKey) return null;
  const target = new Date(`${dateKey}T00:00:00`);
  const now = new Date();
  target.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  const diffDays = Math.round((target - now) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  if (diffDays > 1 && diffDays <= 7) return `In ${diffDays} days`;
  if (diffDays < 0) return `${Math.abs(diffDays)}d ago`;
  return null;
};

const MODE_META = {
  video: { label: "Video Consult", icon: "videocam", color: "#0B5FE0", bg: "#EFF6FF", border: "#BFDBFE" },
  clinic: { label: "In-Clinic Visit", icon: "business", color: "#0FA37F", bg: "#ECFDF5", border: "#A7F3D0" },
  emergency: { label: "Emergency Visit", icon: "flash", color: "#E11D48", bg: "#FFF1F2", border: "#FECDD3" },
};

const mapAppointment = (a) => {
  const palette = paletteFor(a.doctorName || "Doctor");
  const modeKey = a.consultationMode || "clinic";
  return {
    _id: a._id,
    doctorId: a.doctorId,
    dateKey: a.dateKey,
    startTime: a.startTime,
    doctor: a.doctorName || "Doctor",
    specialty: a.specialization || "General Physician",
    date: fmtDate(a.dateKey),
    relativeDay: getRelativeDay(a.dateKey),
    time: to12h(a.startTime),
    rawTime: a.startTime,
    mode: modeKey,
    modeMeta: MODE_META[modeKey] || MODE_META.clinic,
    avatar: initialsOf(a.doctorName),
    avatarPalette: palette,
    clinicName: a.clinicName || a.specialization || "KnockMedic Clinic",
    fee: `₹${a.fee != null ? a.fee : 0}`,
    paymentMethod: a.paymentMethod || "online",
    paymentStatus: a.paymentStatus || "paid",
    status: a.status || "confirmed",
  };
};

const nextDays = (n = 7) => {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return { dow: days[d.getDay()], dom: d.getDate(), iso: d.toISOString().split("T")[0] };
  });
};

// ─── Reschedule Modal Component ────────────────────────────────────────────────
const RescheduleModal = ({ visible, appt, onClose, onConfirm }) => {
  const { api } = useAuth();
  const DATES = useRef(nextDays(7)).current;
  const [selDate, setSelDate] = useState(0);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selSlot, setSelSlot] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible || !appt || !appt.doctorId) return;
    let active = true;
    setSelSlot(null);
    (async () => {
      try {
        setLoadingSlots(true);
        const res = await api.get(`/appointments/doctors/${appt.doctorId}/slots`, {
          params: { date: DATES[selDate].iso },
        });
        const raw = (res.data && res.data.data && res.data.data.slots) || [];
        if (active) setSlots(raw.filter((s) => !s.isBooked));
      } catch (_) {
        if (active) setSlots([]);
      } finally {
        if (active) setLoadingSlots(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [visible, appt, selDate]);

  const confirm = async () => {
    if (!selSlot) return;
    try {
      setSaving(true);
      await onConfirm(DATES[selDate].iso, selSlot.startTime);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: "rgba(6, 21, 54, 0.65)", justifyContent: "flex-end" }}>
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            padding: 24,
            paddingBottom: Platform.OS === "ios" ? 40 : 28,
            maxHeight: "85%",
          }}
        >
          {/* Sheet Handle */}
          <View
            style={{
              width: 44,
              height: 5,
              backgroundColor: "#CBD5E1",
              borderRadius: 4,
              alignSelf: "center",
              marginBottom: 18,
            }}
          />

          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-[19px] font-black text-slate-900 tracking-tight">
              Reschedule Appointment
            </Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close" size={22} color="#64748B" />
            </TouchableOpacity>
          </View>

          {appt && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                marginBottom: 20,
                padding: 12,
                backgroundColor: "#F8FAFC",
                borderRadius: 16,
                borderWidth: 1,
                borderColor: "#E2E8F0",
              }}
            >
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 16,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: appt.avatarPalette.bg,
                  borderWidth: 1.5,
                  borderColor: appt.avatarPalette.ring,
                }}
              >
                <Text style={{ fontSize: 16, fontWeight: "900", color: appt.avatarPalette.text }}>
                  {appt.avatar}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-[15px] font-black text-slate-900" numberOfLines={1}>
                  {appt.doctor}
                </Text>
                <Text className="text-[12px] font-bold text-blue-600" numberOfLines={1}>
                  {appt.specialty} • {appt.clinicName}
                </Text>
              </View>
            </View>
          )}

          <Text className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2.5">
            Select New Date
          </Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
            {DATES.map((d, i) => {
              const active = selDate === i;
              return (
                <TouchableOpacity
                  key={d.iso}
                  activeOpacity={0.85}
                  onPress={() => {
                    try {
                      Haptics.selectionAsync();
                    } catch (_) {}
                    setSelDate(i);
                  }}
                  style={{
                    width: 58,
                    height: 66,
                    borderRadius: 18,
                    backgroundColor: active ? "#0B5FE0" : "#F8FAFC",
                    borderWidth: 1.5,
                    borderColor: active ? "#0B5FE0" : "#E2E8F0",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 10,
                    gap: 2,
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: "700", color: active ? "rgba(255,255,255,0.85)" : "#64748B" }}>
                    {d.dow}
                  </Text>
                  <Text style={{ fontSize: 18, fontWeight: "900", color: active ? "#FFFFFF" : "#0A1B3D", fontVariant: ["tabular-nums"] }}>
                    {d.dom}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2.5">
            Available Time Slots
          </Text>

          {loadingSlots ? (
            <View style={{ paddingVertical: 24, alignItems: "center" }}>
              <ActivityIndicator color="#0B5FE0" />
            </View>
          ) : slots.length === 0 ? (
            <View className="flex-row items-center gap-2 py-4 mb-3">
              <Ionicons name="calendar-outline" size={20} color="#94A3B8" />
              <Text className="text-[13px] font-medium text-slate-400">
                No available slots on this date.
              </Text>
            </View>
          ) : (
            <View className="flex-row flex-wrap gap-2 mb-6">
              {slots.map((sl) => {
                const active = selSlot && selSlot.startTime === sl.startTime;
                return (
                  <TouchableOpacity
                    key={sl.startTime}
                    activeOpacity={0.85}
                    onPress={() => {
                      try {
                        Haptics.selectionAsync();
                      } catch (_) {}
                      setSelSlot(sl);
                    }}
                    style={{
                      paddingVertical: 10,
                      paddingHorizontal: 15,
                      borderRadius: 12,
                      backgroundColor: active ? "#0B5FE0" : "#F8FAFC",
                      borderWidth: 1.5,
                      borderColor: active ? "#0B5FE0" : "#E2E8F0",
                    }}
                  >
                    <Text style={{ fontSize: 12.5, fontWeight: "800", color: active ? "#FFFFFF" : "#475569" }}>
                      {to12h(sl.startTime)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <TouchableOpacity
            activeOpacity={0.9}
            style={{
              backgroundColor: "#0B5FE0",
              paddingVertical: 16,
              borderRadius: 18,
              alignItems: "center",
              justifyContent: "center",
              opacity: !selSlot || saving ? 0.45 : 1,
              shadowColor: "#0B5FE0",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.25,
              shadowRadius: 10,
              elevation: 4,
            }}
            disabled={!selSlot || saving}
            onPress={confirm}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-[15px] font-black text-white">Confirm New Time</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

// ─── Main Appointments Screen ──────────────────────────────────────────────────
export default function AppointmentsScreen({ navigation }) {
  const { api } = useAuth();
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const [tab, setTab] = useState("upcoming"); // 'upcoming' | 'recent'
  const [rescheduleVisible, setRescheduleVisible] = useState(false);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [upcomingList, setUpcomingList] = useState([]);
  const [recentList, setRecentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async (mode) => {
      try {
        if (mode === "refresh") setRefreshing(true);
        else setLoading(true);

        const [upRes, pastRes] = await Promise.all([
          api.get("/appointments", { params: { filter: "upcoming", limit: 50 } }),
          api.get("/appointments", { params: { filter: "past", limit: 50 } }),
        ]);

        const upData = (upRes.data && upRes.data.data && upRes.data.data.appointments) || [];
        const pastData = (pastRes.data && pastRes.data.data && pastRes.data.data.appointments) || [];
        setUpcomingList(upData.map(mapAppointment));
        setRecentList(pastData.map(mapAppointment));
      } catch (_) {
        setUpcomingList([]);
        setRecentList([]);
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

  const handleReschedule = (item) => {
    setSelectedAppt(item);
    setRescheduleVisible(true);
  };

  const handleRescheduleConfirm = useCallback(
    async (isoDate, startTime) => {
      try {
        await api.patch(`/appointments/${selectedAppt._id}/reschedule`, {
          date: isoDate,
          startTime,
        });
        try {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (_) {}
        Alert.alert("Appointment Rescheduled", "Your appointment time has been successfully updated.");
        load();
      } catch (e) {
        const msg = (e.response && e.response.data && e.response.data.message) || e.message;
        Alert.alert("Reschedule Failed", msg);
      }
    },
    [api, selectedAppt, load]
  );

  const handleCancel = (item) => {
    Alert.alert(
      "Cancel Appointment",
      `Are you sure you wish to cancel your consultation with ${item.doctor}?`,
      [
        { text: "Keep Appointment", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: async () => {
            try {
              await api.patch(`/appointments/${item._id}/cancel`, {
                reason: "Cancelled by patient",
              });
              try {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              } catch (_) {}
              Alert.alert("Appointment Cancelled", "Your booking has been cancelled.");
              load();
            } catch (e) {
              const msg = (e.response && e.response.data && e.response.data.message) || e.message;
              Alert.alert("Cancellation Error", msg);
            }
          },
        },
      ]
    );
  };

  const handleJoin = (item) => {
    if (item.mode === "video") {
      if (navigation && navigation.navigate) {
        navigation.navigate("VideoCall", {
          appointmentId: item._id,
          doctorName: item.doctor,
        });
      }
    } else {
      Alert.alert(
        "Clinic Appointment",
        `Please arrive 10 minutes before your slot at ${item.clinicName} for Dr. ${item.doctor}.`
      );
    }
  };

  const handleRebook = () => {
    if (navigation && navigation.navigate) {
      navigation.navigate("DoctorsScreen");
    }
  };

  const handleViewReport = (item) => {
    Alert.alert("Consultation Summary", `Prescription & Notes from Dr. ${item.doctor} on ${item.date}.`);
  };

  const stats = useMemo(
    () => ({
      total: upcomingList.length + recentList.length,
      completed: recentList.filter((a) => a.status === "completed").length,
      upcoming: upcomingList.length,
      cancelled: recentList.filter((a) => a.status === "cancelled").length,
    }),
    [upcomingList, recentList]
  );

  const listData = tab === "upcoming" ? upcomingList : recentList;

  return (
    <View className="flex-1 bg-slate-50">
      <StatusBar barStyle="light-content" backgroundColor="#061536" translucent={false} />

      {/* ── 1. Hero Layered Navy-to-Teal Header with Integrated Frosted Stats ── */}
      <AppointmentsHeroHeader
        insets={insets}
        scrollY={scrollY}
        stats={stats}
        unreadCount={upcomingList.length}
        onBack={() => {
          if (navigation && navigation.goBack) navigation.goBack();
        }}
        onNotificationPress={() => {
          if (navigation && navigation.navigate) navigation.navigate("NotificationScreen");
        }}
        onRefresh={() => load("refresh")}
      />

      {/* ── 2. Scrollable Body ── */}
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load("refresh")}
            tintColor="#0FA37F"
          />
        }
        contentContainerStyle={{
          paddingTop: 14,
          paddingBottom: insets.bottom + 100,
          maxWidth: 720,
          width: "100%",
          alignSelf: "center",
        }}
      >
        {/* ── A. Checkup Promo Banner ── */}
        <CheckupPromoBanner
          onPress={() => {
            if (navigation && navigation.navigate) navigation.navigate("DoctorsScreen");
          }}
        />

        {/* ── C. Animated Sliding Pill Tabs ── */}
        <AppointmentTabs
          activeTab={tab}
          onTabChange={setTab}
          upcomingCount={upcomingList.length}
          recentCount={recentList.length}
        />

        {/* ── D. Appointment Cards / Skeleton / Empty State ── */}
        {loading ? (
          <AppointmentsSkeleton />
        ) : listData.length === 0 ? (
          <View
            style={{
              marginHorizontal: 16,
              marginVertical: 24,
              padding: 28,
              backgroundColor: "#FFFFFF",
              borderRadius: 24,
              borderWidth: 1.5,
              borderColor: "rgba(226, 232, 240, 0.85)",
              alignItems: "center",
              shadowColor: "#0A1E4A",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.04,
              shadowRadius: 10,
              elevation: 2,
            }}
          >
            <View
              style={{
                width: 68,
                height: 68,
                borderRadius: 24,
                backgroundColor: "#EFF6FF",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 14,
              }}
            >
              <Ionicons name="calendar-outline" size={32} color="#0B5FE0" />
            </View>

            <Text className="text-[17px] font-black text-slate-900 text-center mb-1.5">
              {tab === "upcoming" ? "No Upcoming Appointments" : "No Past History Yet"}
            </Text>

            <Text className="text-[13px] font-medium text-slate-500 text-center leading-[19px] mb-5 px-3">
              {tab === "upcoming"
                ? "You have no consultations scheduled. Book top-rated doctors across 30+ medical specialties."
                : "Your completed medical visits and consultation records will be archived here."}
            </Text>

            {tab === "upcoming" && (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                  if (navigation && navigation.navigate) navigation.navigate("DoctorsScreen");
                }}
                style={{
                  borderRadius: 16,
                  overflow: "hidden",
                  shadowColor: "#0B5FE0",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.25,
                  shadowRadius: 10,
                  elevation: 4,
                }}
              >
                <LinearGradient
                  colors={["#0B5FE0", "#0944A0"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    paddingVertical: 13,
                    paddingHorizontal: 24,
                  }}
                >
                  <Ionicons name="search" size={16} color="#FFFFFF" />
                  <Text className="text-[14px] font-black text-white">Find a Specialist</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          listData.map((item, idx) => (
            <UpcomingAppointmentCard
              key={item._id || idx}
              item={item}
              isHero={tab === "upcoming" && idx === 0}
              onReschedule={handleReschedule}
              onCancel={handleCancel}
              onJoin={handleJoin}
              onRebook={handleRebook}
              onViewReport={handleViewReport}
            />
          ))
        )}

        {/* ── E. Health Reports Carousel ── */}
        <HealthReportsCarousel />
      </Animated.ScrollView>

      {/* ── 3. App Bottom Navigation Bar ───────────────────────────────── */}
      <BottomNav activeTab="appointments" navigation={navigation} />

      {/* ── 4. Reschedule Bottom Sheet ─────────────────────────────────── */}
      <RescheduleModal
        visible={rescheduleVisible}
        appt={selectedAppt}
        onClose={() => setRescheduleVisible(false)}
        onConfirm={handleRescheduleConfirm}
      />
    </View>
  );
}
