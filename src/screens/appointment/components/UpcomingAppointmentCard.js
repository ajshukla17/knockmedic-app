import React, { useEffect } from "react";
import { View, Text, Pressable } from "react-native";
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
import { Ionicons, MaterialCommunityIcons, MaterialIcons, Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const STATUS_CONFIG = {
  confirmed: { label: "Confirmed", icon: "checkmark-circle", color: "#0FA37F", bg: "#ECFDF5", border: "#A7F3D0" },
  booked: { label: "Confirmed", icon: "checkmark-circle", color: "#0FA37F", bg: "#ECFDF5", border: "#A7F3D0" },
  pending: { label: "Pending", icon: "time", color: "#D97706", bg: "#FFFBEB", border: "#FDE68A" },
  pending_payment: { label: "Hold Reserved", icon: "time", color: "#D97706", bg: "#FFFBEB", border: "#FDE68A" },
  completed: { label: "Completed", icon: "checkmark-done-circle", color: "#2563EB", bg: "#EFF6FF", border: "#BFDBFE" },
  cancelled: { label: "Cancelled", icon: "close-circle", color: "#E11D48", bg: "#FFF1F2", border: "#FECDD3" },
};

/**
 * Parses dateKey into individual ticket stub parts
 */
const parseDateParts = (dateKey = "") => {
  if (!dateKey) return { dow: "DAY", dom: "00", mon: "MON" };
  const d = new Date(`${dateKey}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) return { dow: "DAY", dom: "00", mon: "MON" };
  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  return {
    dow: days[d.getUTCDay()],
    dom: String(d.getUTCDate()).padStart(2, "0"),
    mon: months[d.getUTCMonth()],
  };
};

/**
 * UpcomingAppointmentCard (Redesigned as a Clinical Boarding Pass / Ticket)
 * Replaces generic rectangular info cards with an authentic event-ticket layout:
 * - Left Ticket Stub: Large calendar numerals, day-of-week, live status pulse, and fee
 * - Dashed Perforation Line with top/bottom notch cutouts
 * - Right Details Body: Doctor identity, verified credentials, clinic, and channel pill
 * - Dominant Action Bay: Full-width Primary CTA with secondary text-link utility actions
 */
export function UpcomingAppointmentCard({
  item,
  isHero = false,
  onReschedule,
  onCancel,
  onJoin,
  onRebook,
  onViewReport,
}) {
  const isToday = item.relativeDay === "Today";
  const isUpcoming =
    item.status === "confirmed" ||
    item.status === "booked" ||
    item.status === "pending";
  const isCompleted = item.status === "completed";
  const isCancelled = item.status === "cancelled";
  const statusInfo = STATUS_CONFIG[item.status] || STATUS_CONFIG.confirmed;
  const modeMeta = item.modeMeta;
  const dateParts = parseDateParts(item.dateKey);

  // Live pulsing animation for active appointment indicator
  const livePulse = useSharedValue(1);
  const primaryBtnScale = useSharedValue(1);

  useEffect(() => {
    if (isUpcoming) {
      livePulse.value = withRepeat(
        withSequence(
          withTiming(1.35, { duration: 900, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    }
  }, [isUpcoming]);

  const livePulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: livePulse.value }],
    opacity: interpolate(livePulse.value, [1, 1.35], [0.65, 1]),
  }));

  const primaryBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: primaryBtnScale.value }],
  }));

  const handlePrimaryPressIn = () => {
    primaryBtnScale.value = withSpring(0.96, { damping: 10, stiffness: 350 });
  };
  const handlePrimaryPressOut = () => {
    primaryBtnScale.value = withSpring(1, { damping: 10, stiffness: 350 });
  };

  return (
    <View
      style={{
        marginHorizontal: 16,
        marginBottom: 18,
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        borderWidth: 1.5,
        borderColor: isHero ? "#93C5FD" : "rgba(226, 232, 240, 0.9)",
        shadowColor: isHero ? "#0B5FE0" : "#0A1E4A",
        shadowOffset: { width: 0, height: isHero ? 8 : 4 },
        shadowOpacity: isHero ? 0.12 : 0.05,
        shadowRadius: isHero ? 16 : 10,
        elevation: isHero ? 5 : 2,
        overflow: "hidden",
      }}
    >
      {/* ── Top Status Strip ── */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingVertical: 9,
          backgroundColor: isUpcoming ? "#F0FDF4" : "#F8FAFC",
          borderBottomWidth: 1,
          borderBottomColor: isUpcoming ? "#DCFCE7" : "#E2E8F0",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          {isUpcoming && (
            <Animated.View
              style={[
                livePulseStyle,
                {
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: isToday ? "#E11D48" : "#0FA37F",
                },
              ]}
            />
          )}
          <Text
            style={{
              fontSize: 11.5,
              fontWeight: "800",
              color: isToday ? "#BE123C" : isUpcoming ? "#065F46" : "#64748B",
              letterSpacing: 0.2,
            }}
          >
            {item.relativeDay ? `${item.relativeDay.toUpperCase()} • ` : ""}
            CLINICAL APPOINTMENT PASS
          </Text>
        </View>

        {/* Status Pill */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 3.5,
            paddingHorizontal: 8,
            paddingVertical: 2.5,
            borderRadius: 99,
            backgroundColor: statusInfo.bg,
            borderWidth: 1,
            borderColor: statusInfo.border,
          }}
        >
          <Ionicons name={statusInfo.icon} size={11} color={statusInfo.color} />
          <Text style={{ fontSize: 10.5, fontWeight: "800", color: statusInfo.color }}>
            {statusInfo.label}
          </Text>
        </View>
      </View>

      {/* ── Main Ticket Body: Left Date Stub + Perforation + Right Details ── */}
      <View style={{ flexDirection: "row", minHeight: 140 }}>
        {/* ── 1. Left Date Stub ── */}
        <View
          style={{
            width: 88,
            backgroundColor: "#F8FAFC",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 14,
            paddingHorizontal: 6,
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: "900", color: "#64748B", letterSpacing: 1.2 }}>
            {dateParts.dow}
          </Text>

          <Text
            style={{
              fontSize: 28,
              fontWeight: "900",
              color: "#0A1B3D",
              lineHeight: 32,
              marginVertical: 2,
              fontVariant: ["tabular-nums"],
            }}
          >
            {dateParts.dom}
          </Text>

          <Text style={{ fontSize: 12, fontWeight: "900", color: "#0B5FE0", letterSpacing: 0.8 }}>
            {dateParts.mon}
          </Text>

          <View style={{ height: 1, width: 36, backgroundColor: "#E2E8F0", marginVertical: 8 }} />

          <Text style={{ fontSize: 13, fontWeight: "900", color: "#0FA37F", fontVariant: ["tabular-nums"] }}>
            {item.fee}
          </Text>
          <Text style={{ fontSize: 9, fontWeight: "800", color: "#94A3B8", textTransform: "uppercase" }}>
            {item.paymentMethod === "cash_on_service" ? "CASH" : "PAID"}
          </Text>
        </View>

        {/* ── Perforated Dashed Divider Line ── */}
        <View
          style={{
            width: 1,
            backgroundColor: "transparent",
            borderLeftWidth: 1.5,
            borderLeftColor: "#E2E8F0",
            borderStyle: "dashed",
          }}
        />

        {/* ── 2. Right Ticket Details ── */}
        <View style={{ flex: 1, padding: 14, justifyContent: "space-between" }}>
          {/* Doctor Row */}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 15,
                backgroundColor: item.avatarPalette.bg,
                borderWidth: 1.5,
                borderColor: item.avatarPalette.ring,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 15, fontWeight: "900", color: item.avatarPalette.text }}>
                {item.avatar}
              </Text>
            </View>

            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Text style={{ fontSize: 15, fontWeight: "900", color: "#0A1B3D" }} numberOfLines={1}>
                  {item.doctor}
                </Text>
                <MaterialIcons name="verified" size={13} color="#0FA37F" />
              </View>
              <Text style={{ fontSize: 12, fontWeight: "700", color: "#0B5FE0", marginTop: 1 }} numberOfLines={1}>
                {item.specialty}
              </Text>
            </View>
          </View>

          {/* Clinic & Timing Info Capsule */}
          <View
            style={{
              backgroundColor: "#F8FAFC",
              borderRadius: 12,
              paddingVertical: 7,
              paddingHorizontal: 10,
              borderWidth: 1,
              borderColor: "#EEF2F6",
              marginTop: 10,
              gap: 4,
            }}
          >
            {/* Time Slot & Channel */}
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Ionicons name="time-outline" size={13} color="#0A1B3D" />
                <Text style={{ fontSize: 12.5, fontWeight: "900", color: "#0A1B3D", fontVariant: ["tabular-nums"] }}>
                  {item.time}
                </Text>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 3,
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 6,
                  backgroundColor: modeMeta.bg,
                  borderWidth: 1,
                  borderColor: modeMeta.border,
                }}
              >
                <Ionicons name={modeMeta.icon} size={10} color={modeMeta.color} />
                <Text style={{ fontSize: 9.5, fontWeight: "800", color: modeMeta.color }}>
                  {modeMeta.label}
                </Text>
              </View>
            </View>

            {/* Clinic Location */}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Ionicons name="location-outline" size={12} color="#64748B" />
              <Text style={{ fontSize: 11, fontWeight: "600", color: "#64748B", flex: 1 }} numberOfLines={1}>
                {item.clinicName}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* ── 3. Dominant Action Deck (Primary Full-Width + Secondary Actions) ── */}
      <View
        style={{
          padding: 12,
          paddingTop: 10,
          backgroundColor: "#FFFFFF",
          borderTopWidth: 1,
          borderTopColor: "#F1F5F9",
        }}
      >
        {isUpcoming && (
          <View style={{ gap: 8 }}>
            {/* Dominant Primary Action Bar */}
            <AnimatedPressable
              onPressIn={handlePrimaryPressIn}
              onPressOut={handlePrimaryPressOut}
              onPress={() => {
                try {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                } catch (_) {}
                if (onJoin) onJoin(item);
              }}
              style={[
                primaryBtnStyle,
                {
                  borderRadius: 14,
                  overflow: "hidden",
                  shadowColor: item.mode === "video" ? "#0B5FE0" : "#0FA37F",
                  shadowOffset: { width: 0, height: 3 },
                  shadowOpacity: 0.25,
                  shadowRadius: 8,
                  elevation: 3,
                },
              ]}
              accessible
              accessibilityRole="button"
              accessibilityLabel={item.mode === "video" ? "Join Video Call" : "Get Clinic Directions"}
            >
              <LinearGradient
                colors={item.mode === "video" ? ["#0B5FE0", "#0944A0"] : ["#0FA37F", "#0B8265"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                }}
              >
                <Ionicons
                  name={item.mode === "video" ? "videocam" : "navigate"}
                  size={16}
                  color="#FFFFFF"
                />
                <Text style={{ color: "#FFFFFF", fontSize: 13.5, fontWeight: "900", letterSpacing: 0.2 }}>
                  {item.mode === "video" ? "Join Video Consultation" : "Get Clinic Directions"}
                </Text>
              </LinearGradient>
            </AnimatedPressable>

            {/* Secondary Action Links Row */}
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 4 }}>
              <Pressable
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                onPress={() => {
                  try {
                    Haptics.selectionAsync();
                  } catch (_) {}
                  if (onReschedule) onReschedule(item);
                }}
                style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 4 }}
                accessible
                accessibilityRole="button"
                accessibilityLabel="Reschedule Appointment"
              >
                <Ionicons name="calendar-outline" size={14} color="#0B5FE0" />
                <Text style={{ fontSize: 12, fontWeight: "800", color: "#0B5FE0" }}>
                  Reschedule Slot
                </Text>
              </Pressable>

              <Pressable
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                onPress={() => {
                  try {
                    Haptics.selectionAsync();
                  } catch (_) {}
                  if (onCancel) onCancel(item);
                }}
                style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 4 }}
                accessible
                accessibilityRole="button"
                accessibilityLabel="Cancel Appointment"
              >
                <Ionicons name="close-circle-outline" size={14} color="#E11D48" />
                <Text style={{ fontSize: 12, fontWeight: "800", color: "#E11D48" }}>
                  Cancel Booking
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {isCompleted && (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Pressable
              onPress={() => {
                try {
                  Haptics.selectionAsync();
                } catch (_) {}
                if (onViewReport) onViewReport(item);
              }}
              style={{
                flex: 1.2,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                paddingVertical: 11,
                borderRadius: 12,
                backgroundColor: "#EFF6FF",
                borderWidth: 1,
                borderColor: "#BFDBFE",
              }}
            >
              <Ionicons name="document-text-outline" size={15} color="#0B5FE0" />
              <Text style={{ fontSize: 12.5, fontWeight: "800", color: "#0B5FE0" }}>
                View Summary
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                try {
                  Haptics.selectionAsync();
                } catch (_) {}
                if (onRebook) onRebook(item);
              }}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                paddingVertical: 11,
                borderRadius: 12,
                backgroundColor: "#F1F5F9",
                borderWidth: 1,
                borderColor: "#E2E8F0",
              }}
            >
              <Ionicons name="refresh" size={14} color="#0A1B3D" />
              <Text style={{ fontSize: 12.5, fontWeight: "800", color: "#0A1B3D" }}>
                Re-book
              </Text>
            </Pressable>
          </View>
        )}

        {isCancelled && (
          <Pressable
            onPress={() => {
              try {
                Haptics.selectionAsync();
              } catch (_) {}
              if (onRebook) onRebook(item);
            }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              paddingVertical: 11,
              borderRadius: 12,
              backgroundColor: "#EFF6FF",
              borderWidth: 1,
              borderColor: "#BFDBFE",
            }}
          >
            <Ionicons name="calendar-outline" size={15} color="#0B5FE0" />
            <Text style={{ fontSize: 12.5, fontWeight: "800", color: "#0B5FE0" }}>
              Book New Consultation
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

export default UpcomingAppointmentCard;
