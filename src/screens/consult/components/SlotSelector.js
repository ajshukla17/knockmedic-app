import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

/**
 * Standard default slots across morning, afternoon, and evening
 */
export const DEFAULT_SLOTS = [
  { time: '09:30 AM', category: 'morning' },
  { time: '10:30 AM', category: 'morning' },
  { time: '11:45 AM', category: 'morning' },
  { time: '01:30 PM', category: 'afternoon' },
  { time: '03:00 PM', category: 'afternoon' },
  { time: '04:30 PM', category: 'afternoon' },
  { time: '06:00 PM', category: 'evening' },
  { time: '07:30 PM', category: 'evening' },
  { time: '09:00 PM', category: 'evening' },
];

/**
 * Helper to extract formatted time string from string or object
 */
export function getSlotTimeString(slot) {
  if (!slot) return '';
  if (typeof slot === 'string') return slot;
  return slot.time || slot.startTime || '';
}

/**
 * Get device's local YYYY-MM-DD ISO string
 */
export function getTodayLocalIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Helper to check if a slot is in the past relative to current local device time.
 * bufferMinutes = 15 minutes lead time.
 */
export function isSlotPast(slot, isoDate = '', bufferMinutes = 15) {
  const slotTime = getSlotTimeString(slot);
  if (!isoDate || !slotTime) return false;

  const todayIso = getTodayLocalIso();
  if (isoDate !== todayIso) {
    return false; // Future date is always upcoming
  }

  // Parse 12-hour format e.g. "04:30 PM" or "4:30 PM"
  const match = slotTime.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return false;

  let [_, hStr, mStr, meridiem] = match;
  let hours = parseInt(hStr, 10);
  const minutes = parseInt(mStr, 10);

  if (meridiem.toUpperCase() === 'PM' && hours < 12) hours += 12;
  if (meridiem.toUpperCase() === 'AM' && hours === 12) hours = 0;

  const now = new Date();
  const slotMinutes = hours * 60 + minutes;
  const currentMinutes = now.getHours() * 60 + now.getMinutes() + bufferMinutes;

  return slotMinutes <= currentMinutes;
}

/**
 * Find the first available upcoming slot for a given date
 */
export function getFirstAvailableSlot(slots = DEFAULT_SLOTS, isoDate = '') {
  for (const s of slots) {
    const timeStr = getSlotTimeString(s);
    if (!isSlotPast(timeStr, isoDate)) {
      return timeStr;
    }
  }
  return null;
}

function SingleSlotChip({ slot, isSelected, isPast, onSelect }) {
  const timeStr = getSlotTimeString(slot);
  const chipScale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: chipScale.value }],
  }));

  const handlePressIn = () => {
    if (isPast) return;
    chipScale.value = withSpring(0.93, { damping: 14, stiffness: 280 });
  };

  const handlePressOut = () => {
    if (isPast) return;
    chipScale.value = withSpring(1, { damping: 14, stiffness: 280 });
  };

  const handlePress = () => {
    if (isPast) return;
    try {
      Haptics.selectionAsync();
    } catch (_) {}
    onSelect?.(timeStr);
  };

  if (isPast) {
    return (
      <View style={styles.disabledSlot}>
        <Text style={styles.disabledSlotText}>{timeStr}</Text>
      </View>
    );
  }

  return (
    <Animated.View style={[styles.slotChipWrapper, animatedStyle]}>
      <TouchableOpacity
        activeOpacity={0.88}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={[
          styles.slotCard,
          isSelected ? styles.slotCardSelected : styles.slotCardUnselected,
        ]}
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        accessibilityLabel={`Time slot ${timeStr}`}
      >
        {isSelected ? (
          <LinearGradient
            colors={['#0FA37F', '#047857']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.contentGradient}
          >
            <Ionicons name="checkmark-circle" size={13} color="#FFFFFF" />
            <Text style={styles.selectedSlotText}>{timeStr}</Text>
          </LinearGradient>
        ) : (
          <View style={styles.contentPlain}>
            <Text style={styles.unselectedSlotText}>{timeStr}</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function SlotSelector({
  slots = DEFAULT_SLOTS,
  selectedSlot = null,
  selectedIsoDate = '',
  onSelectSlot,
}) {
  const selectedStr = getSlotTimeString(selectedSlot);

  const morning = slots.filter((s) => s.category === 'morning');
  const afternoon = slots.filter((s) => s.category === 'afternoon');
  const evening = slots.filter((s) => s.category === 'evening');

  const renderGroup = (title, icon, groupSlots) => {
    if (groupSlots.length === 0) return null;

    // Filter out sections where 100% of the slots have passed for today
    const upcomingCount = groupSlots.filter((s) => !isSlotPast(s, selectedIsoDate)).length;
    if (upcomingCount === 0) {
      return null; // Omit entire section if all slots are past for today
    }

    return (
      <View key={title} style={styles.groupContainer}>
        <View style={styles.groupHeader}>
          <MaterialIcons name={icon} size={15} color="#0FA37F" />
          <Text style={styles.groupTitle}>
            {title} ({upcomingCount} available)
          </Text>
        </View>

        <View style={styles.slotsGrid}>
          {groupSlots.map((s) => {
            const timeStr = getSlotTimeString(s);
            const isPast = isSlotPast(s, selectedIsoDate);
            const isSelected = selectedStr === timeStr;
            return (
              <SingleSlotChip
                key={timeStr}
                slot={s}
                isSelected={isSelected}
                isPast={isPast}
                onSelect={onSelectSlot}
              />
            );
          })}
        </View>
      </View>
    );
  };

  // Check if any slots exist at all for today
  const totalUpcoming = slots.filter((s) => !isSlotPast(s, selectedIsoDate)).length;

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <View style={styles.stepBadge}>
          <Text style={styles.stepNumber}>STEP 3</Text>
        </View>
        <Text style={styles.stepTitle}>Select Time Slot</Text>
      </View>

      {totalUpcoming === 0 ? (
        <View style={styles.noSlotsCard}>
          <MaterialIcons name="event-busy" size={24} color="#64748B" style={{ marginBottom: 6 }} />
          <Text style={styles.noSlotsTitle}>No remaining slots for today</Text>
          <Text style={styles.noSlotsSubtitle}>
            All consultation slots for today have completed. Please pick an upcoming date above.
          </Text>
        </View>
      ) : (
        <>
          {renderGroup('Morning Slots', 'wb-sunny', morning)}
          {renderGroup('Afternoon Slots', 'brightness-5', afternoon)}
          {renderGroup('Evening Slots', 'nights-stay', evening)}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  stepBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  stepNumber: {
    fontSize: 10.5,
    fontWeight: '900',
    color: '#0B5FE0',
    letterSpacing: 0.5,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0A1B3D',
    letterSpacing: -0.2,
  },
  groupContainer: {
    marginBottom: 14,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  groupTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    color: '#475569',
    letterSpacing: 0.4,
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slotChipWrapper: {
    width: '31%',
  },
  slotCard: {
    borderRadius: 13,
    overflow: 'hidden',
    minHeight: 42,
  },
  slotCardSelected: {
    backgroundColor: '#0FA37F', // Solid fallback
    shadowColor: '#0FA37F',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 3,
  },
  slotCardUnselected: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  contentGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 11,
    paddingHorizontal: 6,
    backgroundColor: '#0FA37F',
  },
  contentPlain: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    paddingHorizontal: 6,
    backgroundColor: '#FFFFFF',
  },
  selectedSlotText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  unselectedSlotText: {
    color: '#0A1B3D',
    fontSize: 12,
    fontWeight: '700',
  },
  disabledSlot: {
    width: '31%',
    borderRadius: 13,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 42,
    paddingVertical: 11,
    paddingHorizontal: 6,
  },
  disabledSlotText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    textDecorationLine: 'line-through',
  },
  noSlotsCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  noSlotsTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  noSlotsSubtitle: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 17,
  },
});
