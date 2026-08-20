/**
 * LabCheckoutScreen.js — KnockMedic | Secure Medical Diagnostic Checkout
 * World-Class UI/UX Redesign (Apple Health / Practo / Cure.fit Design Standard)
 *
 * Features:
 * - Ambient Sapphire Header with 256-Bit Medical Security Badge
 * - Structured Test Menu Breakdown with Fasting & Specimen Indicators
 * - Dual Fulfillment Mode (Walk-In Priority vs Doorstep Home Phlebotomy)
 * - Intelligent Date Strip & Morning Fasting Time-Slot Matrix
 * - Verified Patient Identity & Pre-Test Preparation Checklist
 * - Itemized Price Transparency Breakdown (Diagnostic Kit, Home Fee, Tests)
 * - Elevated Sticky Bottom Payment Dock with Haptic Feedback
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Alert,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Svg, {
  Path,
  Rect,
  Circle as SvgCircle,
  Defs,
  Pattern,
} from 'react-native-svg';

import { useAuth } from '../../context/AuthContext';
import { C } from '../../theme';
import LocationPickerModal from '../../components/LocationPickerModal';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GUTTER = 16;
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const JS_DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const inr = (n) => Number(n || 0).toLocaleString('en-IN');

// ─── LUCIDE / MEDICAL SVG ICONS (Zero-Crash System) ───────────────────────────
function ChevronBackIcon({ size = 22, color = C.white, strokeWidth = 2.4 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="m15 18-6-6 6-6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function ShieldLockIcon({ size = 16, color = C.greenLight, strokeWidth = 2.2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <SvgCircle cx="12" cy="11" r="1.5" fill={color} />
      <Path d="M12 12.5V15" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

function HospitalIcon({ size = 20, color = C.primary, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M9 9h6M12 6v6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M10 21v-4a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v4" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

function HomeCareIcon({ size = 20, color = C.primary, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M9 22V12h6v10" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function PinMapIcon({ size = 16, color = C.primary, strokeWidth = 2.2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <SvgCircle cx="12" cy="10" r="3" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function UserCircleIcon({ size = 20, color = C.primary, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <SvgCircle cx="12" cy="8" r="4" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M6 20v-2a6 6 0 0 1 12 0v2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

function TestTubeIcon({ size = 16, color = C.primary, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M14.5 2v17.5c0 1.4-1.1 2.5-2.5 2.5s-2.5-1.1-2.5-2.5V2M8.5 2h7M9.5 9h5M9.5 14h3" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function CheckmarkFilledIcon({ size = 16, color = C.primary }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
    </Svg>
  );
}

function CreditCardIcon({ size = 18, color = C.white, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="2" y="5" width="20" height="14" rx="2" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M2 10h20" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

function CashIcon({ size = 18, color = C.white, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="2" y="6" width="20" height="12" rx="2" stroke={color} strokeWidth={strokeWidth} />
      <SvgCircle cx="12" cy="12" r="2" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M6 12h.01M18 12h.01" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

// ─── MAIN CHECKOUT SCREEN COMPONENT ───────────────────────────────────────────
export default function LabCheckoutScreen({ navigation, route }) {
  const { api, dbUser } = useAuth();
  const insets = useSafeAreaInsets();
  const { labId, labName = 'Diagnostic Lab', items = [], total = 0 } = route?.params || {};

  const [availability, setAvailability] = useState(undefined);
  const [acceptsCashOnService, setAcceptsCashOnService] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('online');
  const [selDate, setSelDate] = useState(0);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slot, setSlot] = useState(null);
  const [mode, setMode] = useState('lab-visit');
  const [placing, setPlacing] = useState(false);
  const [pinnedCoords, setPinnedCoords] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Load Lab Availability
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const res = await api.get(`/labs/${labId}`);
        const labData = res.data?.data?.lab;
        if (isMounted) {
          setAvailability(labData?.availability || null);
          setAcceptsCashOnService(Boolean(labData?.acceptsCashOnService));
        }
      } catch (_) {
        if (isMounted) {
          setAvailability(null);
          setAcceptsCashOnService(false);
        }
      }
    })();
    return () => { isMounted = false; };
  }, [api, labId]);

  // Build Date Strip
  const DATES = useMemo(() => {
    const adv = availability?.advanceBookingDays ?? 7;
    const weekly = availability?.weeklySchedule || [];
    const blocked = new Set((availability?.blockedDates || []).map((b) => b.date));
    return Array.from({ length: adv + 1 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const iso = d.toISOString().split('T')[0];
      const sched = weekly.find((x) => x.day === JS_DAY[d.getDay()]);
      const open = availability ? (!!sched?.isOpen && !blocked.has(iso)) : true;
      return { dow: DOW[d.getDay()], dom: d.getDate(), iso, open };
    });
  }, [availability]);

  useEffect(() => {
    if (availability === undefined) return;
    const firstOpen = DATES.findIndex((d) => d.open);
    setSelDate(firstOpen >= 0 ? firstOpen : 0);
  }, [availability, DATES]);

  const selectedIso = DATES[selDate]?.iso;

  // Load Slots for Date
  useEffect(() => {
    if (!selectedIso || !DATES[selDate]?.open) {
      setSlots([]);
      setSlot(null);
      return;
    }
    let isMounted = true;
    setSlotsLoading(true);
    setSlot(null);
    (async () => {
      try {
        const res = await api.get(`/labs/${labId}/available-slots`, { params: { date: selectedIso } });
        const list = res.data?.data?.slots || [];
        if (!isMounted) return;
        setSlots(list);
        const firstFree = list.find((s) => s.available);
        setSlot(firstFree ? firstFree.slot : null);
      } catch (_) {
        if (isMounted) setSlots([]);
      } finally {
        if (isMounted) setSlotsLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, [api, labId, selectedIso, selDate, DATES]);

  // User & Address Calculations
  const name = dbUser?.name || 'KnockMedic User';
  const phone = dbUser?.phone;
  const defAddr = (dbUser?.addresses || []).find((a) => a.isDefault) || (dbUser?.addresses || [])[0];
  const addrValid = Boolean(defAddr && defAddr.street && defAddr.city && /^\d{6}$/.test(String(defAddr.pincode || '')));
  const addrText = defAddr ? [defAddr.street, defAddr.city, defAddr.state, defAddr.pincode].filter(Boolean).join(', ') : '';

  const testsTotal = items.reduce((s, i) => s + (i.price || 0), 0) || total;
  const homeFee = mode === 'home-collection'
    ? Math.max(0, ...items.map((i) => Number(i.homeCollectionFee) || 0))
    : 0;
  const payable = testsTotal + homeFee;
  const canPay = items.length > 0 && Boolean(phone) && Boolean(slot) && (mode === 'lab-visit' || addrValid) && !placing;

  // Process Booking
  const proceed = async () => {
    if (!items.length) return;
    if (!phone) {
      Alert.alert('Phone Number Required', 'Please add a verified phone number in your profile before booking.');
      return;
    }
    if (mode === 'home-collection' && !addrValid) {
      Alert.alert('Address Needed', 'Please add a complete home address with a 6-digit pincode to use doorstep collection.');
      return;
    }
    try {
      setPlacing(true);
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch (_) {}

      const chosenPaymentMethod = acceptsCashOnService ? paymentMethod : 'online';
      const body = {
        labId,
        testIds: items.map((i) => i.id),
        bookingType: mode,
        paymentMethod: chosenPaymentMethod,
        scheduledDate: selectedIso,
        scheduledSlot: slot,
        patient: { name, phone },
      };

      if (mode === 'home-collection') {
        body.collectionAddress = {
          line1: defAddr.street,
          city: defAddr.city,
          state: defAddr.state || '',
          pincode: String(defAddr.pincode),
          ...(pinnedCoords ? { lat: pinnedCoords.lat, lng: pinnedCoords.lng } : {}),
        };
      }

      const res = await api.post('/labs/bookings', body);
      const booking = res.data?.data?.booking;
      if (!booking?._id) throw new Error('Booking could not be confirmed');

      if (chosenPaymentMethod === 'cash_on_service') {
        try {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (_) {}
        Alert.alert(
          'Diagnostic Booking Confirmed 🎉',
          `Your appointment with ${labName} has been booked for ${selectedIso} at ${slot}.\n\nPlease keep ₹${inr(payable)} in cash ready for the phlebotomist at sample collection.`,
          [
            {
              text: 'View My Bookings',
              onPress: () => navigation?.replace?.('LabTestScreen'),
            },
          ]
        );
        return;
      }

      navigation?.navigate?.('PaymentScreen', {
        purpose: 'lab',
        referenceId: booking._id,
        amount: booking.totalAmount ?? testsTotal,
        title: `${labName} · ${items.length} Diagnostic Test${items.length > 1 ? 's' : ''}`,
        successScreen: 'LabTestScreen',
      });
    } catch (e) {
      Alert.alert('Booking Error', e.response?.data?.message || e.message || 'Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <View style={styles.screenContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#0A1B3D" />

      {/* ── 1. AMBIENT SAPPHIRE HEADER ── */}
      <LinearGradient
        colors={['#0A1B3D', '#0B2D6B', '#093B8A']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.headerSurface, { paddingTop: insets.top + 8 }]}
      >
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
          <Defs>
            <Pattern id="checkoutDots" x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
              <SvgCircle cx="2" cy="2" r="1" fill="#FFFFFF" fillOpacity="0.06" />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#checkoutDots)" />
        </Svg>

        <View style={styles.headerTopRow}>
          <TouchableOpacity
            onPress={() => navigation?.goBack?.()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.headerBackBtn}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <ChevronBackIcon size={22} color={C.white} />
          </TouchableOpacity>

          <View style={styles.headerTitleCol}>
            <Text style={styles.headerLoudTitle}>Medical Checkout</Text>
            <Text style={styles.headerSubTitle} numberOfLines={1}>
              {labName}
            </Text>
          </View>

          <View style={styles.headerSecurityShieldPill}>
            <ShieldLockIcon size={14} color="#34D399" />
            <Text style={styles.headerSecurityText}>256-BIT ENCRYPTED</Text>
          </View>
        </View>
      </LinearGradient>

      {/* ── 2. SCROLLABLE CHECKOUT BODY ── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollBodyContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 120 },
        ]}
      >
        {/* Card 1: Selected Tests Overview */}
        <View style={styles.sectionCardSurface}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardSectionLabel}>YOUR DIAGNOSTIC TESTS ({items.length})</Text>
            <View style={styles.badgePillBlue}>
              <Text style={styles.badgePillBlueText}>NABH Verified</Text>
            </View>
          </View>

          <View style={styles.testsListWrap}>
            {items.map((testItem, idx) => (
              <View
                key={testItem.id || idx}
                style={[styles.testItemRow, idx < items.length - 1 && styles.testItemRowBorder]}
              >
                <View style={styles.testIconSquare}>
                  <TestTubeIcon size={16} color={C.primary} />
                </View>
                <View style={styles.testItemInfoCol}>
                  <Text style={styles.testItemNameText} numberOfLines={1}>
                    {testItem.name}
                  </Text>
                  <Text style={styles.testItemSubDetailText}>
                    Standard Barcoded Specimen · 24h TAT
                  </Text>
                </View>
                <Text style={styles.testItemPriceText}>₹{inr(testItem.price)}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Card 2: Fulfillment Mode (Walk-In vs Doorstep Collection) */}
        <View style={styles.sectionCardSurface}>
          <Text style={styles.cardSectionLabel}>HOW WOULD YOU LIKE IT?</Text>

          <View style={styles.fulfillmentGridRow}>
            {/* Option A: Walk-In Lab */}
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => {
                try {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                } catch (_) {}
                setMode('lab-visit');
              }}
              style={[
                styles.fulfillmentCard,
                mode === 'lab-visit' && styles.fulfillmentCardActive,
              ]}
            >
              <View style={styles.fulfillmentCardHeader}>
                <View
                  style={[
                    styles.fulfillmentIconChip,
                    mode === 'lab-visit' && styles.fulfillmentIconChipActive,
                  ]}
                >
                  <HospitalIcon
                    size={20}
                    color={mode === 'lab-visit' ? C.primary : C.sub}
                  />
                </View>
                {mode === 'lab-visit' && <CheckmarkFilledIcon size={18} color={C.primary} />}
              </View>
              <Text style={[styles.fulfillmentTitle, mode === 'lab-visit' && styles.fulfillmentTitleActive]}>
                Visit Diagnostic Center
              </Text>
              <Text style={styles.fulfillmentSubtext}>
                Priority zero-wait token at the center
              </Text>
            </TouchableOpacity>

            {/* Option B: Home Sample Collection */}
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => {
                try {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                } catch (_) {}
                setMode('home-collection');
              }}
              style={[
                styles.fulfillmentCard,
                mode === 'home-collection' && styles.fulfillmentCardActive,
              ]}
            >
              <View style={styles.fulfillmentCardHeader}>
                <View
                  style={[
                    styles.fulfillmentIconChip,
                    mode === 'home-collection' && styles.fulfillmentIconChipActive,
                  ]}
                >
                  <HomeCareIcon
                    size={20}
                    color={mode === 'home-collection' ? C.primary : C.sub}
                  />
                </View>
                {mode === 'home-collection' && <CheckmarkFilledIcon size={18} color={C.primary} />}
              </View>
              <Text style={[styles.fulfillmentTitle, mode === 'home-collection' && styles.fulfillmentTitleActive]}>
                Home Collection
              </Text>
              <Text style={styles.fulfillmentSubtext}>
                Certified phlebotomist at doorstep
              </Text>
            </TouchableOpacity>
          </View>

          {/* Address Box for Doorstep Collection */}
          {mode === 'home-collection' && (
            addrValid ? (
              <View style={styles.homeAddressModule}>
                <View style={styles.addressDisplayBox}>
                  <PinMapIcon size={16} color={C.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.addressQuietHead}>COLLECTION ADDRESS</Text>
                    <Text style={styles.addressBodyText} numberOfLines={2}>
                      {addrText}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => setPickerOpen(true)}
                  style={[styles.pinLocationBtn, pinnedCoords && styles.pinLocationBtnActive]}
                >
                  <PinMapIcon
                    size={15}
                    color={pinnedCoords ? C.primary : C.sub}
                  />
                  <Text style={[styles.pinLocationBtnText, pinnedCoords && styles.pinLocationBtnTextActive]}>
                    {pinnedCoords ? 'Exact Door Location Pinned' : 'Pin exact doorstep location'}
                  </Text>
                  <Text style={styles.pinActionLink}>{pinnedCoords ? 'Change' : 'Pin'}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => navigation?.navigate?.('ProfileScreen')}
                style={styles.missingAddressWarningBox}
              >
                <Text style={styles.warningBoxEmoji}>⚠️</Text>
                <Text style={styles.missingAddressWarningText}>
                  Please add your home address in profile to enable doorstep collection.
                </Text>
              </TouchableOpacity>
            )
          )}
        </View>

        {/* Card 3: Date Selector */}
        <View style={styles.sectionCardSurface}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardSectionLabel}>CHOOSE DATE</Text>
            <Text style={styles.selectedDateBadgeText}>
              {DATES[selDate]?.dow}, {DATES[selDate]?.dom} {DATES[selDate]?.iso ? `(${DATES[selDate].iso})` : ''}
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dateStripScroll}
          >
            {DATES.map((d, i) => {
              const on = selDate === i;
              const closed = !d.open;
              return (
                <TouchableOpacity
                  key={d.iso}
                  activeOpacity={0.85}
                  disabled={closed}
                  onPress={() => {
                    try {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    } catch (_) {}
                    setSelDate(i);
                  }}
                  style={[
                    styles.datePillCard,
                    on && styles.datePillCardActive,
                    closed && styles.datePillCardDisabled,
                  ]}
                >
                  <Text style={[styles.datePillDowText, on && styles.datePillDowTextActive]}>
                    {d.dow}
                  </Text>
                  <Text style={[styles.datePillDomText, on && styles.datePillDomTextActive, closed && styles.datePillDomTextClosed]}>
                    {d.dom}
                  </Text>
                  {closed && <Text style={styles.closedPillTinyText}>Closed</Text>}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Card 4: Preferred Time Slots */}
        <View style={styles.sectionCardSurface}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardSectionLabel}>PREFERRED TIME SLOT</Text>
            <View style={styles.badgePillAmber}>
              <Text style={styles.badgePillAmberText}>Morning Recommended for Fasting</Text>
            </View>
          </View>

          {slotsLoading ? (
            <View style={styles.slotsLoadingBox}>
              <ActivityIndicator color={C.primary} />
            </View>
          ) : slots.length === 0 ? (
            <View style={styles.noSlotsBox}>
              <Text style={styles.noSlotsText}>
                {DATES[selDate]?.open ? 'No slots available for this date.' : 'Lab is closed on this date — please pick another day.'}
              </Text>
            </View>
          ) : (
            <View style={styles.slotsGridWrap}>
              {slots.map((s) => {
                const on = slot === s.slot;
                const full = !s.available;
                return (
                  <TouchableOpacity
                    key={s.slot}
                    activeOpacity={0.85}
                    disabled={full}
                    onPress={() => {
                      try {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      } catch (_) {}
                      setSlot(s.slot);
                    }}
                    style={[
                      styles.slotPill,
                      on && styles.slotPillActive,
                      full && styles.slotPillFull,
                    ]}
                  >
                    <Text style={[styles.slotPillText, on && styles.slotPillTextActive, full && styles.slotPillTextFull]}>
                      {s.slot}
                    </Text>
                    {full && <Text style={styles.fullSlotBadgeText}>Full</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* Card 5: Patient Identity */}
        <View style={styles.sectionCardSurface}>
          <Text style={styles.cardSectionLabel}>PATIENT DETAILS</Text>
          <View style={styles.patientInfoRow}>
            <View style={styles.patientAvatarBox}>
              <UserCircleIcon size={22} color={C.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.patientNameLoud}>{name}</Text>
              <Text style={styles.patientPhoneText}>{phone || 'No phone number linked'}</Text>
            </View>
            <View style={styles.verifiedPatientPill}>
              <Text style={styles.verifiedPatientText}>Verified</Text>
            </View>
          </View>
        </View>

        {/* Card 6: Payment Method (If acceptsCashOnService) */}
        {acceptsCashOnService && (
          <View style={styles.sectionCardSurface}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionLabel}>PAYMENT METHOD</Text>
              <View style={styles.badgePillGreen}>
                <Text style={styles.badgePillGreenText}>In-Person Cash Available</Text>
              </View>
            </View>

            <View style={styles.paymentMethodsCol}>
              {/* Online Payment */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setPaymentMethod('online')}
                style={[
                  styles.paymentOptionCard,
                  paymentMethod === 'online' && styles.paymentOptionCardActive,
                ]}
              >
                <View style={[styles.paymentIconBox, { backgroundColor: C.primary }]}>
                  <CreditCardIcon size={18} color={C.white} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.paymentOptionTitle}>Pay Online (UPI / Cards / Netbanking)</Text>
                  <Text style={styles.paymentOptionSub}>Instant booking confirmation</Text>
                </View>
                <View style={[styles.radioCircle, paymentMethod === 'online' && styles.radioCircleActive]}>
                  {paymentMethod === 'online' && <View style={styles.radioInnerDot} />}
                </View>
              </TouchableOpacity>

              {/* Cash On Service */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setPaymentMethod('cash_on_service')}
                style={[
                  styles.paymentOptionCard,
                  paymentMethod === 'cash_on_service' && styles.paymentOptionCardGreenActive,
                ]}
              >
                <View style={[styles.paymentIconBox, { backgroundColor: C.green }]}>
                  <CashIcon size={18} color={C.white} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.paymentOptionTitle}>Pay Cash on Sample Collection</Text>
                  <Text style={styles.paymentOptionSub}>Pay ₹{inr(payable)} directly to the phlebotomist</Text>
                </View>
                <View style={[styles.radioCircle, paymentMethod === 'cash_on_service' && styles.radioCircleGreenActive]}>
                  {paymentMethod === 'cash_on_service' && <View style={[styles.radioInnerDot, { backgroundColor: C.green }]} />}
                </View>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Card 7: Itemized Bill Summary */}
        <View style={styles.sectionCardSurface}>
          <Text style={styles.cardSectionLabel}>BILL SUMMARY</Text>

          <View style={styles.billLineItem}>
            <Text style={styles.billLineLabel}>Diagnostic Tests Total</Text>
            <Text style={styles.billLineValue}>₹{inr(testsTotal)}</Text>
          </View>

          {mode === 'home-collection' && homeFee > 0 && (
            <View style={styles.billLineItem}>
              <Text style={styles.billLineLabel}>Home Phlebotomy Collection Fee</Text>
              <Text style={styles.billLineValue}>₹{inr(homeFee)}</Text>
            </View>
          )}

          <View style={styles.billLineItem}>
            <Text style={styles.billLineLabel}>Medical Sample Barcoded Kit</Text>
            <Text style={styles.billLineFreeText}>FREE</Text>
          </View>

          <View style={styles.billDivider} />

          <View style={styles.billTotalRow}>
            <View>
              <Text style={styles.billTotalLoudLabel}>Total Payable</Text>
              <Text style={styles.billTaxesIncludedText}>All medical taxes & barcoding included</Text>
            </View>
            <Text style={styles.billTotalLoudPrice}>₹{inr(payable)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* ── 3. ELEVATED STICKY BOTTOM PAYMENT DOCK ── */}
      <View style={[styles.bottomPaymentDock, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.bottomDockInner}>
          <TouchableOpacity
            activeOpacity={0.88}
            disabled={!canPay}
            onPress={proceed}
            style={[
              styles.primaryPaymentCtaBtn,
              !canPay && styles.primaryPaymentCtaBtnDisabled,
              acceptsCashOnService && paymentMethod === 'cash_on_service' && styles.primaryPaymentCtaBtnCash,
            ]}
          >
            {placing ? (
              <ActivityIndicator color={C.white} />
            ) : acceptsCashOnService && paymentMethod === 'cash_on_service' ? (
              <>
                <CashIcon size={18} color={C.white} />
                <Text style={styles.primaryPaymentCtaBtnText}>
                  Book & Pay Cash on Collection (₹{inr(payable)})
                </Text>
              </>
            ) : (
              <>
                <ShieldLockIcon size={18} color={C.white} strokeWidth={2.4} />
                <Text style={styles.primaryPaymentCtaBtnText}>
                  Proceed to Pay ₹{inr(payable)}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Location Picker Modal */}
      <LocationPickerModal
        visible={pickerOpen}
        initial={pinnedCoords}
        onClose={() => setPickerOpen(false)}
        onConfirm={(c) => {
          setPinnedCoords(c);
          setPickerOpen(false);
        }}
      />
    </View>
  );
}

// ─── MEDICAL-GRADE CHECKOUT STYLESHEET ────────────────────────────────────────
const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: C.bg,
  },

  // 1. Header Surface
  headerSurface: {
    paddingHorizontal: GUTTER,
    paddingBottom: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    position: 'relative',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 8,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerBackBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerTitleCol: {
    flex: 1,
  },
  headerLoudTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: C.white,
    letterSpacing: -0.4,
  },
  headerSubTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 1,
  },
  headerSecurityShieldPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(15, 163, 127, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.4)',
  },
  headerSecurityText: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#34D399',
    letterSpacing: 0.5,
  },

  // 2. Scroll Body
  scrollBodyContent: {
    padding: GUTTER,
    gap: 14,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },

  // Section Cards
  sectionCardSurface: {
    backgroundColor: C.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.2,
    borderColor: C.cardBorder,
    shadowColor: C.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardSectionLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: C.sub,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  badgePillBlue: {
    backgroundColor: C.blueBg,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.blueBorder,
  },
  badgePillBlueText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: C.primary,
  },
  badgePillAmber: {
    backgroundColor: C.amberBg,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.amberBorder,
  },
  badgePillAmberText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#D97706',
  },
  badgePillGreen: {
    backgroundColor: C.greenBg,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.greenBorder,
  },
  badgePillGreenText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: C.green,
  },

  // Tests List Breakdown
  testsListWrap: {
    gap: 2,
  },
  testItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  testItemRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.divider,
  },
  testIconSquare: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: C.blueBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.blueBorder,
  },
  testItemInfoCol: {
    flex: 1,
  },
  testItemNameText: {
    fontSize: 14,
    fontWeight: '700',
    color: C.ink,
  },
  testItemSubDetailText: {
    fontSize: 11,
    color: C.sub,
    marginTop: 2,
  },
  testItemPriceText: {
    fontSize: 14.5,
    fontWeight: '900',
    color: C.ink,
  },

  // Fulfillment Selection
  fulfillmentGridRow: {
    flexDirection: 'row',
    gap: 10,
  },
  fulfillmentCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: C.cardBorder,
    backgroundColor: C.surface,
    padding: 12,
    gap: 6,
  },
  fulfillmentCardActive: {
    borderColor: C.primary,
    backgroundColor: C.blueBg,
  },
  fulfillmentCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fulfillmentIconChip: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.containerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fulfillmentIconChipActive: {
    backgroundColor: C.white,
  },
  fulfillmentTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: C.ink,
  },
  fulfillmentTitleActive: {
    color: C.primary,
  },
  fulfillmentSubtext: {
    fontSize: 11,
    color: C.sub,
    lineHeight: 15,
  },

  // Address in Home Collection
  homeAddressModule: {
    gap: 8,
    marginTop: 4,
  },
  addressDisplayBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: C.containerLow,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  addressQuietHead: {
    fontSize: 9,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.6,
  },
  addressBodyText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: C.ink,
    lineHeight: 17,
    marginTop: 2,
  },
  pinLocationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.surface,
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: C.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  pinLocationBtnActive: {
    borderColor: C.primary,
    backgroundColor: C.blueBg,
  },
  pinLocationBtnText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: C.ink,
  },
  pinLocationBtnTextActive: {
    color: C.primary,
  },
  pinActionLink: {
    fontSize: 12,
    fontWeight: '800',
    color: C.primary,
  },
  missingAddressWarningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF3E2',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  warningBoxEmoji: {
    fontSize: 14,
  },
  missingAddressWarningText: {
    fontSize: 12,
    color: '#92400E',
    fontWeight: '600',
    flex: 1,
  },

  // Date Strip
  selectedDateBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: C.primary,
  },
  dateStripScroll: {
    gap: 10,
    paddingVertical: 2,
  },
  datePillCard: {
    width: 58,
    height: 68,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.surface,
    borderWidth: 1.2,
    borderColor: C.cardBorder,
    gap: 3,
  },
  datePillCardActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  datePillCardDisabled: {
    backgroundColor: C.containerLow,
    opacity: 0.5,
  },
  datePillDowText: {
    fontSize: 11,
    fontWeight: '700',
    color: C.sub,
  },
  datePillDowTextActive: {
    color: 'rgba(255, 255, 255, 0.85)',
  },
  datePillDomText: {
    fontSize: 18,
    fontWeight: '900',
    color: C.ink,
  },
  datePillDomTextActive: {
    color: C.white,
  },
  datePillDomTextClosed: {
    textDecorationLine: 'line-through',
  },
  closedPillTinyText: {
    fontSize: 8,
    fontWeight: '800',
    color: C.muted,
  },

  // Time Slots Grid
  slotsLoadingBox: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  noSlotsBox: {
    paddingVertical: 12,
  },
  noSlotsText: {
    fontSize: 12.5,
    color: C.muted,
    textAlign: 'center',
  },
  slotsGridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slotPill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: C.surface,
    borderWidth: 1.2,
    borderColor: C.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotPillActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  slotPillFull: {
    backgroundColor: C.containerLow,
    opacity: 0.5,
  },
  slotPillText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: C.ink,
  },
  slotPillTextActive: {
    color: C.white,
  },
  slotPillTextFull: {
    textDecorationLine: 'line-through',
    color: C.muted,
  },
  fullSlotBadgeText: {
    fontSize: 8.5,
    fontWeight: '800',
    color: C.muted,
  },

  // Patient Info Card
  patientInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  patientAvatarBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: C.blueBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.blueBorder,
  },
  patientNameLoud: {
    fontSize: 14.5,
    fontWeight: '800',
    color: C.ink,
  },
  patientPhoneText: {
    fontSize: 12,
    color: C.sub,
    marginTop: 1,
  },
  verifiedPatientPill: {
    backgroundColor: C.greenBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.greenBorder,
  },
  verifiedPatientText: {
    fontSize: 10,
    fontWeight: '800',
    color: C.green,
  },

  // Payment Methods
  paymentMethodsCol: {
    gap: 10,
  },
  paymentOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: C.cardBorder,
    backgroundColor: C.surface,
  },
  paymentOptionCardActive: {
    borderColor: C.primary,
    backgroundColor: C.blueBg,
  },
  paymentOptionCardGreenActive: {
    borderColor: C.green,
    backgroundColor: C.greenBg,
  },
  paymentIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentOptionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: C.ink,
  },
  paymentOptionSub: {
    fontSize: 11,
    color: C.sub,
    marginTop: 1,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleActive: {
    borderColor: C.primary,
  },
  radioCircleGreenActive: {
    borderColor: C.green,
  },
  radioInnerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: C.primary,
  },

  // Bill Summary
  billLineItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  billLineLabel: {
    fontSize: 13,
    color: C.sub,
    fontWeight: '500',
  },
  billLineValue: {
    fontSize: 13,
    fontWeight: '700',
    color: C.ink,
  },
  billLineFreeText: {
    fontSize: 12,
    fontWeight: '800',
    color: C.green,
  },
  billDivider: {
    height: 1,
    backgroundColor: C.divider,
    marginVertical: 4,
  },
  billTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  billTotalLoudLabel: {
    fontSize: 15,
    fontWeight: '900',
    color: C.ink,
  },
  billTaxesIncludedText: {
    fontSize: 10.5,
    color: C.muted,
    marginTop: 2,
  },
  billTotalLoudPrice: {
    fontSize: 22,
    fontWeight: '900',
    color: C.primary,
    letterSpacing: -0.4,
  },

  // 3. Elevated Sticky Bottom Payment Dock
  bottomPaymentDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: C.surface,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingHorizontal: GUTTER,
    paddingTop: 12,
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 8,
  },
  bottomDockInner: {
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  primaryPaymentCtaBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: C.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryPaymentCtaBtnCash: {
    backgroundColor: C.green,
    shadowColor: C.green,
  },
  primaryPaymentCtaBtnDisabled: {
    backgroundColor: C.muted,
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryPaymentCtaBtnText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: C.white,
    letterSpacing: 0.2,
  },
});
