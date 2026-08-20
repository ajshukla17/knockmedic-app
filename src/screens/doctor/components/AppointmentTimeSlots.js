import React from "react";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

/**
 * Helper to determine if a slot is in the past relative to device time on today's date
 * bufferMinutes = 15 minutes lead time for consultation prep
 */
export function isSlotPastForDate(slotStartTime = "09:00", isoDate = "", bufferMinutes = 15) {
  if (!isoDate || !slotStartTime) return false;

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const todayIso = `${year}-${month}-${day}`;

  if (isoDate !== todayIso) {
    return false; // Future date
  }

  const [h, m] = slotStartTime.split(":").map(Number);
  if (isNaN(h) || isNaN(m)) return false;

  const slotMinutes = h * 60 + m;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  return slotMinutes <= currentMinutes + bufferMinutes;
}

/**
 * Helper to group slots into Morning, Afternoon, Evening buckets
 * and filter out past slots when date is Today.
 */
function groupValidSlots(slots = [], isoDate = "") {
  const morning = [];
  const afternoon = [];
  const evening = [];

  slots.forEach((slot) => {
    const isPast = isSlotPastForDate(slot.startTime, isoDate);
    if (isPast) {
      return; // Filter out past slots for a clean UI
    }

    const hour = parseInt(slot.startTime.split(":")[0], 10);
    if (hour < 12) {
      morning.push(slot);
    } else if (hour < 17) {
      afternoon.push(slot);
    } else {
      evening.push(slot);
    }
  });

  return { morning, afternoon, evening };
}

/**
 * AppointmentTimeSlots
 * Categorized time slot grid (Morning / Afternoon / Evening)
 * with automatic past-time slot filtering for Today, glowing selected chip, and tactile feedback.
 */
export function AppointmentTimeSlots({
  slots = [],
  isoDate = "",
  loading = false,
  selectedSlot = null,
  onSelectSlot,
}) {
  const handleSlotPress = (slot) => {
    if (!slot.available) return;
    try {
      Haptics.selectionAsync();
    } catch (_) {}
    onSelectSlot(slot);
  };

  if (loading) {
    return (
      <View className="py-8 items-center justify-center">
        <ActivityIndicator size="small" color="#0FA37F" />
        <Text className="text-[13px] font-semibold text-slate-500 mt-2.5">
          Retrieving live consultation slots…
        </Text>
      </View>
    );
  }

  const { morning, afternoon, evening } = groupValidSlots(slots, isoDate);
  const totalValidSlots = morning.length + afternoon.length + evening.length;

  if (slots.length === 0 || totalValidSlots === 0) {
    return (
      <View className="py-8 items-center justify-center bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 p-6">
        <View className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700 items-center justify-center mb-2.5">
          <MaterialIcons name="event-busy" size={24} color="#64748B" />
        </View>
        <Text className="text-[15px] font-black text-slate-800 dark:text-white text-center mb-1">
          No remaining slots for this date
        </Text>
        <Text className="text-[12.5px] text-slate-500 text-center">
          All slots for today have passed or are booked. Please choose a future date.
        </Text>
      </View>
    );
  }

  const renderSlotGroup = (title, icon, groupSlots) => {
    if (groupSlots.length === 0) return null;

    const availableCount = groupSlots.filter((s) => s.available).length;
    if (availableCount === 0 && groupSlots.length === 0) return null;

    return (
      <View key={title} className="mb-4">
        {/* Bucket Header */}
        <View className="flex-row items-center gap-1.5 mb-2.5">
          <MaterialIcons name={icon} size={15} color="#0FA37F" />
          <Text className="text-[12px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            {title} ({availableCount} available)
          </Text>
        </View>

        {/* Slots Grid */}
        <View className="flex-row flex-wrap gap-2.5">
          {groupSlots.map((slot) => {
            const isSelected = selectedSlot?.startTime === slot.startTime;
            const isAvailable = slot.available;

            if (!isAvailable) {
              return (
                <View
                  key={slot.startTime}
                  style={{
                    width: "31%",
                    paddingVertical: 12,
                    borderRadius: 14,
                    alignItems: "center",
                    backgroundColor: "#F1F5F9",
                    borderWidth: 1,
                    borderColor: "#E2E8F0",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12.5,
                      fontWeight: "600",
                      color: "#94A3B8",
                      textDecorationLine: "line-through",
                    }}
                  >
                    {slot.time || slot.startTime}
                  </Text>
                </View>
              );
            }

            return (
              <Pressable
                key={slot.startTime}
                onPress={() => handleSlotPress(slot)}
                style={{
                  width: "31%",
                  borderRadius: 14,
                  overflow: "hidden",
                  backgroundColor: isSelected ? "#0FA37F" : "#FFFFFF",
                  borderWidth: isSelected ? 0 : 1.5,
                  borderColor: isSelected
                    ? "transparent"
                    : "rgba(226, 232, 240, 0.9)",
                  shadowColor: isSelected ? "#0FA37F" : "#0A1E4A",
                  shadowOffset: { width: 0, height: isSelected ? 4 : 1 },
                  shadowOpacity: isSelected ? 0.3 : 0.04,
                  shadowRadius: isSelected ? 8 : 4,
                  elevation: isSelected ? 3 : 1,
                }}
                accessible
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${title} slot at ${slot.time || slot.startTime}`}
              >
                {isSelected ? (
                  <LinearGradient
                    colors={["#0FA37F", "#0B8265"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      paddingVertical: 12,
                      alignItems: "center",
                      flexDirection: "row",
                      justifyContent: "center",
                      gap: 4,
                    }}
                  >
                    <Ionicons name="checkmark-circle" size={13} color="#FFFFFF" />
                    <Text className="text-[12.5px] font-black text-white">
                      {slot.time || slot.startTime}
                    </Text>
                  </LinearGradient>
                ) : (
                  <View
                    style={{
                      paddingVertical: 12,
                      alignItems: "center",
                    }}
                  >
                    <Text className="text-[12.5px] font-extrabold text-slate-800 dark:text-white">
                      {slot.time || slot.startTime}
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <View className="w-full">
      {renderSlotGroup("Morning Slots", "wb-sunny", morning)}
      {renderSlotGroup("Afternoon Slots", "brightness-5", afternoon)}
      {renderSlotGroup("Evening Slots", "nights-stay", evening)}
    </View>
  );
}

export default AppointmentTimeSlots;
