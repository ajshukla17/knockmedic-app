import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StatusBar,
  Alert,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { C } from '../../theme';

// Modular Sub-Components
import CheckoutHeader from './components/CheckoutHeader';
import CheckoutSummaryCard from './components/CheckoutSummaryCard';
import InsuranceToggleCard from './components/InsuranceToggleCard';
import FeeSummaryCard from './components/FeeSummaryCard';
import PaymentMethodSelector from './components/PaymentMethodSelector';
import StickyPayBar from './components/StickyPayBar';

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * CONSULT CHECKOUT SCREEN — Final Payment & Booking Confirmation
 * ══════════════════════════════════════════════════════════════════════════════
 * 
 * Visual & UX Rationale:
 * 1. Breadcrumb Step Header:
 *    - Reassures the user they are at the final confirmation step.
 * 2. Summary Card:
 *    - Displays doctor profile, verified badge, mode, and date/slot with 1-tap "Change" link.
 * 3. Insurance Co-Pay Card:
 *    - Dynamic discount calculation (-₹100) with verified insurance banner.
 * 4. Transparent Fee Summary:
 *    - Line items with collapsible platform fee breakdown for complete billing honesty.
 * 5. Payment Method Selection:
 *    - Razorpay online flow (UPI, Cards, Netbanking) with cash on clinic support.
 * 6. Sticky Pay Bar:
 *    - Prominent CTA with safe-area spacing and loading state preventing double taps.
 * ══════════════════════════════════════════════════════════════════════════════
 */

const inr = (n) => Number(n || 0).toLocaleString('en-IN');

const TYPE_META = {
  chat: {
    label: 'Chat Consultation',
    icon: 'chatbubble-ellipses',
    accent: C.green,
  },
  audio: {
    label: 'Scheduled Audio Call',
    icon: 'call',
    accent: C.primary,
  },
  emergency: {
    label: 'Emergency Audio Call',
    icon: 'phone-alert',
    accent: C.red,
    mci: true,
  },
};

export default function ConsultCheckoutScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { api, dbUser } = useAuth();

  const {
    doctor = {},
    type = 'chat',
    fee = 399,
    date,
    dateLabel,
    slot,
  } = route?.params || {};

  const meta = TYPE_META[type] || TYPE_META.chat;

  // Checkout State
  const [insurance, setInsurance] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('online'); // 'online' | 'cash'
  const [placing, setPlacing] = useState(false);

  const insuranceDiscount = 100;
  const finalFee = Math.max(0, fee - (insurance ? insuranceDiscount : 0));

  const allowCash = Boolean(
    doctor?.consultationModes?.clinic && type !== 'emergency'
  );

  const proceed = async () => {
    try {
      setPlacing(true);
      const body = {
        doctorId: doctor._id,
        type,
        patient: { name: dbUser?.name, phone: dbUser?.phone },
        insuranceApplied: insurance,
        paymentMethod,
      };

      if (type !== 'emergency') {
        body.scheduledDate = date;
        body.scheduledSlot = slot;
      }

      const res = await api.post('/consultations', body);
      const c = res.data?.data?.consultation;
      if (!c?._id) throw new Error('Could not create the consultation');

      const successScreen = type === 'chat' ? 'ConsultWaiting' : 'AudioCallConsult';
      const successParams =
        type === 'chat'
          ? { consultationId: c._id, doctor, scheduledDate: date, slot, dateLabel }
          : {
              consultationId: c._id,
              doctor,
              mode: type === 'emergency' ? 'emergency' : 'scheduled',
              dateLabel,
              slot,
            };

      if (paymentMethod === 'cash') {
        navigation?.navigate?.(successScreen, successParams);
      } else {
        navigation?.navigate?.('PaymentScreen', {
          purpose: 'consultation',
          referenceId: c._id,
          amount: c.fee ?? finalFee,
          title: `${meta.label} · ${doctor.name || 'Doctor'}`,
          successScreen,
          successParams,
        });
      }
    } catch (e) {
      Alert.alert(
        'Could not proceed',
        e.response?.data?.message || e.message || 'Please try again.'
      );
    } finally {
      setPlacing(false);
    }
  };

  return (
    <View style={styles.screenContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* 1. Header with Breadcrumb */}
      <CheckoutHeader insets={insets} onBack={() => navigation?.goBack?.()} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: (insets?.bottom || 24) + 140 },
        ]}
      >
        {/* 2. Doctor & Consultation Summary Card */}
        <CheckoutSummaryCard
          doctor={doctor}
          type={type}
          meta={meta}
          dateLabel={dateLabel}
          slot={slot}
          onChangePress={() => navigation?.goBack?.()}
        />

        {/* 3. Use Health Insurance Card */}
        <InsuranceToggleCard
          insurance={insurance}
          onToggleInsurance={setInsurance}
          coverageDiscount={insuranceDiscount}
        />

        {/* 4. Fee Summary Breakdown */}
        <FeeSummaryCard
          baseFee={fee}
          insuranceActive={insurance}
          insuranceDiscount={insuranceDiscount}
        />

        {/* 5. Payment Method Selector */}
        <PaymentMethodSelector
          selectedMethod={paymentMethod}
          onSelectMethod={setPaymentMethod}
          allowCash={allowCash}
        />
      </ScrollView>

      {/* 6. Sticky Bottom CTA Bar */}
      <StickyPayBar
        insets={insets}
        fee={finalFee}
        isPlacing={placing}
        paymentMethod={paymentMethod}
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
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
    paddingTop: 2,
  },
});
