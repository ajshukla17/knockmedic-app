import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StatusBar,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  useAnimatedScrollHandler,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useAuth } from "../../context/AuthContext";

// Modular Sub-components
import AppointmentStepProgress from "./components/AppointmentStepProgress";
import AppointmentDoctorCard from "./components/AppointmentDoctorCard";
import ConsultationModeCard from "./components/ConsultationModeCard";
import AppointmentDateSelector from "./components/AppointmentDateSelector";
import AppointmentTimeSlots, { isSlotPastForDate } from "./components/AppointmentTimeSlots";
import AppointmentPaymentMethodSelector from "./components/AppointmentPaymentMethodSelector";
import AppointmentPatientForm from "./components/AppointmentPatientForm";
import AppointmentTrustBanner from "./components/AppointmentTrustBanner";
import FareBreakdownModal from "./components/FareBreakdownModal";
import AppointmentStickyBar from "./components/AppointmentStickyBar";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Helper: Build the next N calendar days starting from today
const buildDateStrip = (count = 14) => {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = [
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
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      day: days[d.getDay()],
      date: String(d.getDate()),
      month: months[d.getMonth()],
      isoDate: d.toISOString().split("T")[0], // "YYYY-MM-DD"
    };
  });
};

const DATES = buildDateStrip(14);

const MODE_KEY = { video: "video", clinic: "clinic" };

/**
 * ConfirmAppointment Screen
 * Extraordinary booking flow experience with high-trust visual polish,
 * categorized time slots, transparent fare breakdown, and smooth Reanimated micro-interactions.
 */
export default function ConfirmAppointment({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { api, dbUser } = useAuth();
  const scrollY = useSharedValue(0);

  // ── Route params ────────────────────────────────────────────────────────────
  const doctor = route?.params?.doctor ?? null;
  const doctorId = route?.params?.doctorId ?? doctor?._id;
  const triageSessionId = route?.params?.triageSessionId ?? null;

  // ── UI state ────────────────────────────────────────────────────────────────
  const [selectedMode, setSelectedMode] = useState("video");
  const [paymentMethod, setPaymentMethod] = useState("online"); // 'online' | 'cash_on_clinic'
  const [selectedDateIdx, setSelectedDateIdx] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [patientName, setPatientName] = useState(dbUser?.name ?? "");
  const [age, setAge] = useState(
    dbUser?.age != null ? String(dbUser.age) : ""
  );
  const [gender, setGender] = useState(
    dbUser?.gender
      ? dbUser.gender[0].toUpperCase() + dbUser.gender.slice(1)
      : "Male"
  );
  const [notes, setNotes] = useState("");
  const [breakdownVisible, setBreakdownVisible] = useState(false);

  // Reset paymentMethod to 'online' if switching away from clinic visit
  const handleModeChange = (mode) => {
    setSelectedMode(mode);
    if (mode !== "clinic") {
      setPaymentMethod("online");
    }
  };

  // Backfill patient info if dbUser loads after mount
  useEffect(() => {
    if (!dbUser) return;
    if (dbUser.name) setPatientName((v) => v || dbUser.name);
    if (dbUser.age != null) setAge((v) => v || String(dbUser.age));
    if (dbUser.gender)
      setGender((v) =>
        v === "Male"
          ? dbUser.gender[0].toUpperCase() + dbUser.gender.slice(1)
          : v
      );
  }, [dbUser?.name, dbUser?.age, dbUser?.gender]);

  // ── Async slots state ───────────────────────────────────────────────────────
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // ── Derived amounts ─────────────────────────────────────────────────────────
  const selectedDate = DATES[selectedDateIdx];

  const consultFee =
    selectedMode === "video"
      ? doctor?.fees?.video ?? 500
      : doctor?.fees?.clinic ?? 600;

  const platformFee = 49;
  const gst = Math.round((consultFee + platformFee) * 0.18 * 100) / 100;
  const total = (consultFee + platformFee + gst).toFixed(2);

  // Default mode according to doctor availability
  useEffect(() => {
    const avail = ["video", "clinic"].filter(
      (m) => doctor?.consultationModes?.[m] !== false
    );
    if (avail.length && !avail.includes(selectedMode)) {
      setSelectedMode(avail[0]);
    }
  }, [doctor, selectedMode]);

  // Fetch slots when date or mode changes
  useEffect(() => {
    if (!doctorId) return;
    let active = true;
    (async () => {
      setSlotsLoading(true);
      setSelectedSlot(null);
      try {
        const res = await api.get(
          `/appointments/doctors/${doctorId}/slots`,
          {
            params: { date: selectedDate.isoDate },
          }
        );
        const raw = res.data?.data?.slots ?? [];
        const mapped = raw.map((s) => ({
          startTime: s.startTime,
          endTime: s.endTime,
          time: s.startTime,
          available: !s.isBooked,
        }));
        if (active) setSlots(mapped);
      } catch (_) {
        if (active) setSlots([]);
      } finally {
        if (active) setSlotsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [api, doctorId, selectedDate.isoDate, selectedMode]);

  // Scroll handler for subtle header elevation
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y;
    },
  });

  const headerAnimatedStyle = useAnimatedStyle(() => {
    "worklet";
    const opacity = interpolate(
      scrollY.value,
      [0, 60],
      [0, 1],
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleBackPress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    navigation?.goBack();
  };

  const handleToggleSymptom = (s) => {
    setSelectedSymptoms((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const handleConfirmBooking = useCallback(async () => {
    if (!selectedSlot) {
      Alert.alert(
        "Select Time Slot",
        "Please choose an available consultation time before continuing."
      );
      return;
    }
    if (!patientName.trim()) {
      Alert.alert(
        "Patient Name Required",
        "Please enter the patient's full name."
      );
      return;
    }
    if (!age || isNaN(Number(age)) || Number(age) < 1 || Number(age) > 120) {
      Alert.alert(
        "Valid Age Required",
        "Please enter a realistic age between 1 and 120."
      );
      return;
    }

    setSubmitting(true);
    try {
      const reasonParts = [];
      if (selectedSymptoms.length)
        reasonParts.push(selectedSymptoms.join(", "));
      if (notes.trim()) reasonParts.push(notes.trim());

      const payload = {
        doctorId,
        consultationMode:
          MODE_KEY[selectedMode] || selectedMode || "clinic",
        paymentMethod:
          selectedMode === "clinic" && doctor?.acceptsCashOnClinic
            ? paymentMethod
            : "online",
        date: selectedDate.isoDate,
        startTime: selectedSlot.startTime,
        reason: reasonParts.join(" — ").slice(0, 500),
        patient: {
          name: patientName.trim(),
          age: Number(age),
          gender: gender.toLowerCase(),
          ...(dbUser?.phone ? { phone: dbUser.phone } : {}),
        },
        ...(triageSessionId ? { triageSessionId } : {}),
      };

      const res = await api.post("/appointments", payload);
      const appointment = res.data?.data?.appointment;

      if (payload.paymentMethod === "cash_on_clinic") {
        Alert.alert(
          "Appointment Confirmed 🎉",
          `Your appointment with Dr. ${
            doctor?.name || "Doctor"
          } on ${selectedDate.day}, ${selectedDate.date} ${
            selectedDate.month
          } at ${
            selectedSlot.time || selectedSlot.startTime
          } is confirmed.\n\nPlease remember to carry ₹${total} in cash to pay at the clinic counter upon arrival.`,
          [
            {
              text: "View My Appointments",
              onPress: () => navigation?.replace?.("AppointmentScreen"),
            },
          ]
        );
        return;
      }

      navigation?.navigate?.("PaymentScreen", {
        purpose:
          payload.consultationMode === "video" ? "video" : "appointment",
        referenceId: appointment._id,
        amount: appointment.fee ?? consultFee,
        title: `${doctor?.name || "Doctor"} • ${
          payload.consultationMode === "video"
            ? "Video Consult"
            : "Clinic Visit"
        }`,
        successScreen: "AppointmentScreen",
      });
    } catch (e) {
      const msg =
        e.response?.data?.message ||
        "Booking reservation could not be completed. Please try again.";
      Alert.alert("Booking Failed", msg);
    } finally {
      setSubmitting(false);
    }
  }, [
    api,
    doctorId,
    triageSessionId,
    selectedMode,
    paymentMethod,
    selectedDate,
    selectedSlot,
    patientName,
    age,
    gender,
    selectedSymptoms,
    notes,
    doctor,
    consultFee,
    total,
    dbUser?.phone,
    navigation,
  ]);

  const CONSULTATION_MODES = [
    {
      id: "video",
      label: "Video Consult",
      desc: "15-min HD Video Call from home",
      price: doctor?.fees?.video ? `₹${doctor.fees.video}` : "₹500",
    },
    {
      id: "clinic",
      label: "Clinic Visit",
      desc: "In-person physical examination",
      price: doctor?.fees?.clinic ? `₹${doctor.fees.clinic}` : "₹600",
    },
  ].filter((m) => doctor?.consultationModes?.[m.id] !== false);

  // Real-time minute tick to refresh past slot filtering
  const [timeTick, setTimeTick] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setTimeTick(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const availableSlotsCount = slots.filter(
    (s) => s.available && !isSlotPastForDate(s.startTime, selectedDate?.isoDate)
  ).length;

  // Auto-deselect slot if it elapses into the past
  useEffect(() => {
    if (
      selectedSlot &&
      isSlotPastForDate(selectedSlot.startTime, selectedDate?.isoDate)
    ) {
      setSelectedSlot(null);
    }
  }, [timeTick, selectedSlot, selectedDate?.isoDate]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#FAFBFD" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />

      {/* ── 1. Top App Bar with Frosted Glass Overlay ─────────────────── */}
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 90,
        }}
      >
        <Animated.View
          style={[
            headerAnimatedStyle,
            {
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(255, 255, 255, 0.94)",
              borderBottomWidth: 1,
              borderBottomColor: "rgba(226, 232, 240, 0.8)",
            },
          ]}
        />

        <View
          style={{
            paddingTop: insets.top + 6,
            paddingHorizontal: 16,
            paddingBottom: 12,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Back Button */}
          <Pressable
            onPress={handleBackPress}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              backgroundColor: "#FFFFFF",
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1.5,
              borderColor: "rgba(226, 232, 240, 0.9)",
              shadowColor: "#0A1E4A",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.06,
              shadowRadius: 6,
              elevation: 2,
            }}
            accessible
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <MaterialIcons name="arrow-back" size={20} color="#0B1B3D" />
          </Pressable>

          {/* Screen Title */}
          <Text className="text-[17px] font-black text-slate-900 dark:text-white tracking-tight">
            Confirm Appointment
          </Text>

          {/* Profile Quick Pill */}
          <View
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              backgroundColor: "#ECFDF5",
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1.5,
              borderColor: "#A7F3D0",
            }}
          >
            <MaterialIcons name="verified-user" size={20} color="#0FA37F" />
          </View>
        </View>
      </View>

      {/* ── 2. Scrollable Body ────────────────────────────────────────── */}
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: insets.top + 68,
          paddingBottom: 180,
        }}
      >
        {/* Step 1 of 2 Progress Bar */}
        <AppointmentStepProgress currentStep={1} totalSteps={2} />

        {/* Doctor Summary Hero Card */}
        <AppointmentDoctorCard doctor={doctor} />

        {/* ── SECTION 1: APPOINTMENT DETAILS ─────────────────────────── */}
        <View className="px-4 mb-4">
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 24,
              padding: 20,
              borderWidth: 1.5,
              borderColor: "rgba(226, 232, 240, 0.85)",
              shadowColor: "#0A1E4A",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.05,
              shadowRadius: 16,
              elevation: 3,
            }}
          >
            {/* Section Heading */}
            <View className="flex-row items-center gap-2.5 mb-4">
              <View className="w-8 h-8 rounded-full bg-emerald-100 items-center justify-center">
                <MaterialIcons name="medical-services" size={18} color="#0FA37F" />
              </View>
              <Text className="text-[17px] font-black text-slate-900 dark:text-white">
                Consultation Type
              </Text>
            </View>

            {/* Consultation Channel Selection Cards */}
            <View className="flex-row gap-3 mb-6">
              {CONSULTATION_MODES.map((mode) => (
                <ConsultationModeCard
                  key={mode.id}
                  mode={mode}
                  isSelected={selectedMode === mode.id}
                  onSelect={handleModeChange}
                />
              ))}
            </View>

            {/* Date Selector Row */}
            <AppointmentDateSelector
              dates={DATES}
              selectedIndex={selectedDateIdx}
              onSelectDate={setSelectedDateIdx}
              availableSlotsCount={availableSlotsCount}
            />

            {/* Time Slot Selection Grid */}
            <View className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <View className="flex-row items-center gap-2 mb-3.5 px-1">
                <MaterialIcons name="schedule" size={17} color="#0FA37F" />
                <Text className="text-[15px] font-black text-slate-900 dark:text-white">
                  Available Time Slots
                </Text>
              </View>

              <AppointmentTimeSlots
                slots={slots}
                isoDate={selectedDate?.isoDate}
                loading={slotsLoading}
                selectedSlot={selectedSlot}
                onSelectSlot={setSelectedSlot}
              />
            </View>
          </View>
        </View>

        {/* ── SECTION 2: PATIENT DETAILS ──────────────────────────────── */}
        <View className="px-4">
          <AppointmentPatientForm
            patientName={patientName}
            onChangePatientName={setPatientName}
            age={age}
            onChangeAge={setAge}
            gender={gender}
            onChangeGender={setGender}
            selectedSymptoms={selectedSymptoms}
            onToggleSymptom={handleToggleSymptom}
            notes={notes}
            onChangeNotes={setNotes}
            specialization={doctor?.specialization || "General Physician"}
          />
        </View>

        {/* ── SECTION 3: CONDITIONAL PAYMENT METHOD (CASH ON CLINIC) ─── */}
        <View className="px-4">
          <AppointmentPaymentMethodSelector
            selectedMode={selectedMode}
            doctorAcceptsCash={Boolean(doctor?.acceptsCashOnClinic)}
            selectedPaymentMethod={paymentMethod}
            onSelectPaymentMethod={setPaymentMethod}
            total={total}
          />
        </View>

        {/* ── SECTION 4: TRUST REASSURANCE STRIP ─────────────────────── */}
        <View className="px-4">
          <AppointmentTrustBanner />
        </View>
      </Animated.ScrollView>

      {/* ── 3. Anchored Bottom Payment Bar ────────────────────────────── */}
      <AppointmentStickyBar
        insets={insets}
        total={total}
        selectedDate={selectedDate}
        selectedSlot={selectedSlot}
        paymentMethod={paymentMethod}
        submitting={submitting}
        onConfirm={handleConfirmBooking}
        onOpenBreakdown={() => setBreakdownVisible(true)}
      />

      {/* ── 4. Transparent Fare Breakdown Modal Sheet ─────────────────── */}
      <FareBreakdownModal
        visible={breakdownVisible}
        onClose={() => setBreakdownVisible(false)}
        consultFee={consultFee}
        platformFee={platformFee}
        gst={gst}
        total={total}
        mode={selectedMode}
      />
    </KeyboardAvoidingView>
  );
}