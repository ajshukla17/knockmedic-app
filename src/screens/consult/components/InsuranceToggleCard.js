import React from 'react';
import { View, Text, Switch, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { C } from '../../../theme';

/**
 * InsuranceToggleCard
 * 
 * Visual & UX Rationale:
 * - Distinct card with shield badge explaining out-of-pocket savings.
 * - Branded switch (teal when ON) with haptic feedback on toggle.
 * - Inline expansion when toggled ON shows verified co-pay discount and coverage assurance.
 */
export default function InsuranceToggleCard({
  insurance = false,
  onToggleInsurance,
  coverageDiscount = 100,
}) {
  const handleToggle = (value) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    onToggleInsurance(value);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.card, insurance && styles.cardActive]}>
        {/* Main Row */}
        <View style={styles.topRow}>
          <View style={[styles.iconWrap, insurance && styles.iconWrapActive]}>
            <MaterialCommunityIcons
              name="shield-plus-outline"
              size={22}
              color={insurance ? '#0FA37F' : '#64748B'}
            />
          </View>

          <View style={styles.textCol}>
            <View style={styles.titleRow}>
              <Text style={styles.titleText}>Use Health Insurance</Text>
              {insurance && (
                <View style={styles.activeTag}>
                  <Text style={styles.activeTagText}>COVERAGE ACTIVE</Text>
                </View>
              )}
            </View>
            <Text style={styles.subtitleText}>
              Apply verified insurance to lower out-of-pocket consultation co-pay.
            </Text>
          </View>

          {/* Branded Toggle */}
          <Switch
            value={insurance}
            onValueChange={handleToggle}
            trackColor={{ false: '#CBD5E1', true: '#0FA37F' }}
            thumbColor="#FFFFFF"
            accessibilityRole="switch"
            accessibilityState={{ checked: insurance }}
            accessibilityLabel="Toggle health insurance coverage"
          />
        </View>

        {/* Inline Expansion when Insurance is Active */}
        {insurance && (
          <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)}>
            <View style={styles.expansionDivider} />
            <View style={styles.expansionBox}>
              <View style={styles.expansionLeft}>
                <Ionicons name="checkmark-circle" size={16} color="#0FA37F" />
                <View>
                  <Text style={styles.providerName}>KnockMedic Health Assure</Text>
                  <Text style={styles.policyNumber}>Policy #KM-78942 · Cashless OPD</Text>
                </View>
              </View>

              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>-₹{coverageDiscount} applied</Text>
              </View>
            </View>
          </Animated.View>
        )}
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
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6ECF8',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  cardActive: {
    borderColor: '#A7F3D0',
    backgroundColor: '#F7FEFA',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: '#ECFDF5',
  },
  textCol: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  titleText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0A1B3D',
  },
  activeTag: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  activeTagText: {
    fontSize: 8.5,
    fontWeight: '900',
    color: '#047857',
    letterSpacing: 0.3,
  },
  subtitleText: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
  expansionDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 12,
  },
  expansionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  expansionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  providerName: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0A1B3D',
  },
  policyNumber: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 1,
  },
  discountBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 8,
  },
  discountText: {
    fontSize: 11.5,
    fontWeight: '900',
    color: '#047857',
  },
});
