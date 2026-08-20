import React, { useRef, useState, useMemo, useEffect } from 'react';
import {
  View,
  ScrollView,
  StatusBar,
  useWindowDimensions,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../../theme';

// Modular Sub-Components
import ConsultDoctorHeader from './components/ConsultDoctorHeader';
import ConsultStatsRow from './components/ConsultStatsRow';
import AboutSection from './components/AboutSection';
import ConsultationTypeSelector from './components/ConsultationTypeSelector';
import DateSelector from './components/DateSelector';
import SlotSelector, {
  DEFAULT_SLOTS,
  isSlotPast,
  getFirstAvailableSlot,
  getTodayLocalIso,
} from './components/SlotSelector';
import StickyContinueBar from './components/StickyContinueBar';

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * CONSULT PROFILE & BOOKING SCREEN
 * ══════════════════════════════════════════════════════════════════════════════
 * 
 * Functional & Real-Time Rationale:
 * 1. Date Generator:
 *    - Uses exact local timezone YYYY-MM-DD to avoid UTC conversion day-skips.
 * 2. Slot Filtering & Section Hiding:
 *    - On Today's date, slots past current device time (+15 min buffer) are disabled.
 *    - Sections where all slots are in the past are omitted.
 *    - Automatically picks the first available upcoming slot on mount / date change.
 * 3. 60-Second Real-Time Clock Tick:
 *    - Re-evaluates availability so slots rollover as time passes.
 * 4. Reactive CTA Button:
 *    - Immediately transitions to active state with dynamic fee when a slot is chosen.
 * ══════════════════════════════════════════════════════════════════════════════
 */

const feeOf = (d = {}) => d?.fees?.video ?? d?.fees?.clinic ?? 399;

const buildNextDays = (count = 14) => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return {
      dow: days[d.getDay()],
      dom: d.getDate(),
      month: months[d.getMonth()],
      iso: `${year}-${month}-${day}`,
    };
  });
};

export default function ConsultProfileScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const doctor = route?.params?.doctor || {};

  const DATES = useRef(buildNextDays(14)).current;

  // Booking UI State
  const [type, setType] = useState('chat'); // chat | audio | emergency
  const [dateIdx, setDateIdx] = useState(0);

  // Selected date ISO string
  const selectedDateObj = DATES[dateIdx] || DATES[0];
  const selectedIsoDate = selectedDateObj?.iso || getTodayLocalIso();

  // Dynamic slot initialized to first available slot for today
  const [slot, setSlot] = useState(() => getFirstAvailableSlot(DEFAULT_SLOTS, DATES[0]?.iso || getTodayLocalIso()));

  // 60-second clock tick to refresh past-time status in real time
  const [timeTick, setTimeTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeTick((t) => t + 1);
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // When date changes, if current slot is invalid on the new date, auto-select first available
  useEffect(() => {
    if (type !== 'emergency') {
      const isCurrentPast = isSlotPast(slot, selectedIsoDate);
      if (isCurrentPast || !slot) {
        const nextAvailable = getFirstAvailableSlot(DEFAULT_SLOTS, selectedIsoDate);
        setSlot(nextAvailable);
      }
    }
  }, [dateIdx, selectedIsoDate, type, timeTick]);

  // Pricing calculations
  const baseFee = feeOf(doctor);
  const FEES = useMemo(
    () => ({
      chat: Math.round(baseFee * 0.7),
      audio: baseFee,
      emergency: Math.round(baseFee * 1.6),
    }),
    [baseFee]
  );

  const rating =
    typeof doctor?.averageRating === 'number' && doctor.averageRating > 0
      ? doctor.averageRating.toFixed(1)
      : '4.9';

  // Slot validity check
  const isSelectedSlotValid = useMemo(() => {
    if (type === 'emergency') return true;
    if (!slot) return false;
    return !isSlotPast(slot, selectedIsoDate);
  }, [type, slot, selectedIsoDate, timeTick]);

  const isContinueEnabled = type === 'emergency' || Boolean(slot && isSelectedSlotValid);

  const disabledReason = !slot
    ? 'Select a Time Slot to Continue'
    : !isSelectedSlotValid
    ? 'Please Select an Upcoming Slot'
    : '';

  // Proceed to Checkout
  const proceed = () => {
    if (!isContinueEnabled) return;

    navigation?.navigate?.('ConsultCheckout', {
      doctor,
      type,
      fee: FEES[type],
      date: type === 'emergency' ? null : selectedDateObj?.iso,
      dateLabel:
        type === 'emergency'
          ? 'Immediate Connection'
          : `${selectedDateObj?.dow}, ${selectedDateObj?.dom} ${selectedDateObj?.month}`,
      slot: type === 'emergency' ? 'Immediate' : slot,
    });
  };

  return (
    <View style={styles.screenContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#061C3D" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: (insets?.bottom || 24) + 180 }
        ]}
      >
        {/* 1. Hero Doctor Header */}
        <ConsultDoctorHeader
          doctor={doctor}
          rating={rating}
          onBack={() => navigation?.goBack?.()}
          insets={insets}
        />

        {/* 2. Floating Stats Row */}
        <ConsultStatsRow doctor={doctor} />

        {/* 3. About Section */}
        <AboutSection doctor={doctor} />

        {/* 4. Core "Choose Consultation & Schedule" Card */}
        <View style={styles.bookingCardContainer}>
          <View style={styles.bookingCard}>
            {/* Step 1: Consultation Type */}
            <ConsultationTypeSelector
              selectedType={type}
              fees={FEES}
              onSelectType={setType}
            />

            {/* Step 2 & 3: Date & Slot Selection (Only for scheduled Chat / Audio) */}
            {type !== 'emergency' && (
              <>
                <View style={styles.sectionDivider} />

                {/* Step 2: Date Selector */}
                <DateSelector
                  dates={DATES}
                  selectedDateIdx={dateIdx}
                  onSelectDateIdx={setDateIdx}
                />

                <View style={styles.sectionDivider} />

                {/* Step 3: Slot Selector */}
                <SlotSelector
                  selectedSlot={slot}
                  selectedIsoDate={selectedIsoDate}
                  onSelectSlot={(newSlot) => setSlot(newSlot)}
                />
              </>
            )}
          </View>
        </View>
      </ScrollView>

      {/* 5. Sticky Bottom Bar */}
      <StickyContinueBar
        insets={insets}
        type={type}
        fee={FEES[type]}
        isEnabled={isContinueEnabled}
        disabledReason={disabledReason}
        onProceed={proceed}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: C.bg,
  },
  scrollContent: {
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  bookingCardContainer: {
    paddingHorizontal: 20,
    marginTop: 16,
  },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E6ECF8',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 18,
  },
});
