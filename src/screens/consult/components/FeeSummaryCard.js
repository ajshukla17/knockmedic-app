import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { C } from '../../../theme';

const inr = (n) => Number(n || 0).toLocaleString('en-IN');

/**
 * FeeSummaryCard
 * 
 * Visual & UX Rationale:
 * - Clear section title and itemized rows.
 * - Shows dynamic insurance discount when insurance is toggled ON.
 * - Dominant, bold "Total Payable" row in elevated container.
 * - Interactive platform fee breakdown builds transparency vs. a vague "Included" label.
 */
export default function FeeSummaryCard({
  baseFee = 350,
  insuranceActive = false,
  insuranceDiscount = 100,
}) {
  const [showTaxDetails, setShowTaxDetails] = useState(false);

  const discount = insuranceActive ? Math.min(insuranceDiscount, baseFee) : 0;
  const finalTotal = Math.max(0, baseFee - discount);

  const handleToggleTaxDetails = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    setShowTaxDetails(!showTaxDetails);
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Section Title */}
        <View style={styles.headerRow}>
          <View style={styles.titleIconBadge}>
            <Ionicons name="receipt-outline" size={14} color="#0B5FE0" />
          </View>
          <Text style={styles.headerTitle}>FEE SUMMARY</Text>
          <View style={styles.transparentBadge}>
            <Ionicons name="shield-checkmark-outline" size={12} color="#0FA37F" />
            <Text style={styles.transparentBadgeText}>100% Transparent</Text>
          </View>
        </View>

        {/* Line Items */}
        <View style={styles.lineItem}>
          <Text style={styles.itemLabel}>Consultation fee</Text>
          <Text style={styles.itemValue}>₹{inr(baseFee)}</Text>
        </View>

        {/* Taxes & Platform Fee Row with Toggle */}
        <TouchableOpacity
          onPress={handleToggleTaxDetails}
          activeOpacity={0.75}
          style={styles.taxRow}
          accessibilityRole="button"
          accessibilityLabel="View taxes and platform fee breakdown"
        >
          <View style={styles.taxLabelLeft}>
            <Text style={styles.itemLabel}>Taxes & platform fee</Text>
            <Ionicons
              name={showTaxDetails ? 'chevron-up' : 'information-circle-outline'}
              size={14}
              color="#64748B"
            />
          </View>
          <Text style={styles.includedValue}>Included (₹0)</Text>
        </TouchableOpacity>

        {/* Expandable Tax Details */}
        {showTaxDetails && (
          <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(100)} style={styles.taxDetailsBox}>
            <Text style={styles.taxDetailsText}>
              • Healthcare telemedicine consultation: 0% GST (exempted){'\n'}
              • KnockMedic platform fee: ₹0 (waived for digital consults)
            </Text>
          </Animated.View>
        )}

        {/* Insurance Discount Row */}
        {insuranceActive && (
          <Animated.View entering={FadeIn.duration(200)} style={styles.discountRow}>
            <View style={styles.discountLabelRow}>
              <MaterialCommunityIcons name="shield-check" size={15} color="#0FA37F" />
              <Text style={styles.discountLabelText}>Health insurance co-pay discount</Text>
            </View>
            <Text style={styles.discountValueText}>-₹{inr(discount)}</Text>
          </Animated.View>
        )}

        {/* Divider */}
        <View style={styles.divider} />

        {/* Dominant Total Payable Box */}
        <View style={styles.totalBox}>
          <View>
            <Text style={styles.totalLabel}>Total payable</Text>
            <Text style={styles.totalSub}>Inclusive of all taxes</Text>
          </View>

          <View style={styles.totalPriceCol}>
            {insuranceActive && (
              <Text style={styles.strikethroughPrice}>₹{inr(baseFee)}</Text>
            )}
            <Text style={styles.totalPrice}>₹{inr(finalTotal)}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginTop: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E6ECF8',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 8,
  },
  titleIconBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: '#64748B',
    letterSpacing: 0.8,
  },
  transparentBadge: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  transparentBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#047857',
  },
  lineItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  itemLabel: {
    fontSize: 13.5,
    color: '#475569',
    fontWeight: '500',
  },
  itemValue: {
    fontSize: 14,
    color: '#0A1B3D',
    fontWeight: '700',
  },
  taxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  taxLabelLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  includedValue: {
    fontSize: 13.5,
    color: '#0FA37F',
    fontWeight: '700',
  },
  taxDetailsBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    marginTop: 4,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  taxDetailsText: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
  },
  discountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    marginVertical: 4,
  },
  discountLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  discountLabelText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#047857',
  },
  discountValueText: {
    fontSize: 13.5,
    fontWeight: '900',
    color: '#047857',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  totalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  totalLabel: {
    fontSize: 14.5,
    fontWeight: '900',
    color: '#0A1B3D',
  },
  totalSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  totalPriceCol: {
    alignItems: 'flex-end',
  },
  strikethroughPrice: {
    fontSize: 12,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
    fontWeight: '600',
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: '900',
    color: C.primary,
  },
});
