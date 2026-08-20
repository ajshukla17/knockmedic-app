import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { C } from '../../../theme';

/**
 * PaymentMethodSelector
 * 
 * Visual & UX Rationale:
 * - Clear selectable payment options (Online Payment via UPI/Cards vs. In-Person Cash if enabled).
 * - "INSTANT" and "PAY IN PERSON" badges highlight fulfillment behavior.
 * - Recognized payment channel icons and Razorpay PCI-DSS security badge reinforce transaction safety.
 */

function SingleMethodOption({
  methodKey,
  title,
  subtitle,
  badgeText,
  badgeBg,
  badgeColor,
  icon,
  iconType,
  isSelected,
  onSelect,
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, { damping: 14, stiffness: 280 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 14, stiffness: 280 });
  };

  const handlePress = () => {
    try {
      Haptics.selectionAsync();
    } catch (_) {}
    onSelect(methodKey);
  };

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={[
          styles.optionCard,
          isSelected ? styles.optionCardSelected : styles.optionCardUnselected,
        ]}
        accessibilityRole="radio"
        accessibilityState={{ selected: isSelected }}
        accessibilityLabel={`${title}. ${subtitle}`}
      >
        <View style={styles.optionRow}>
          {/* Method Icon */}
          <View
            style={[
              styles.methodIconWrap,
              isSelected ? styles.methodIconWrapSelected : styles.methodIconWrapUnselected,
            ]}
          >
            {iconType === 'fa5' ? (
              <FontAwesome5 name={icon} size={18} color={isSelected ? '#0B5FE0' : '#64748B'} />
            ) : iconType === 'mci' ? (
              <MaterialCommunityIcons name={icon} size={22} color={isSelected ? '#0B5FE0' : '#64748B'} />
            ) : (
              <Ionicons name={icon} size={20} color={isSelected ? '#0B5FE0' : '#64748B'} />
            )}
          </View>

          {/* Titles */}
          <View style={styles.optionDetails}>
            <View style={styles.optionTitleRow}>
              <Text style={[styles.optionTitle, isSelected && styles.optionTitleSelected]}>
                {title}
              </Text>
              {Boolean(badgeText) && (
                <View style={[styles.optionBadge, { backgroundColor: badgeBg }]}>
                  <Text style={[styles.optionBadgeText, { color: badgeColor }]}>{badgeText}</Text>
                </View>
              )}
            </View>
            <Text style={styles.optionSubtitle}>{subtitle}</Text>
          </View>

          {/* Radio checkmark */}
          <View
            style={[
              styles.radioOuter,
              isSelected ? styles.radioOuterSelected : styles.radioOuterUnselected,
            ]}
          >
            {isSelected && <View style={styles.radioInner} />}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function PaymentMethodSelector({
  selectedMethod = 'online', // 'online' | 'cash'
  onSelectMethod,
  allowCash = false,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerIconWrap}>
            <MaterialCommunityIcons name="wallet-outline" size={16} color="#0B5FE0" />
          </View>
          <Text style={styles.headerTitle}>PAYMENT METHOD</Text>
        </View>

        <View style={styles.optionsList}>
          {/* Option 1: Online Payment */}
          <SingleMethodOption
            methodKey="online"
            title="Online Payment"
            subtitle="UPI (GPay, PhonePe, Paytm), Cards & Net Banking"
            badgeText="INSTANT"
            badgeBg="#EFF6FF"
            badgeColor="#1D4ED8"
            icon="cellphone-check"
            iconType="mci"
            isSelected={selectedMethod === 'online'}
            onSelect={onSelectMethod}
          />

          {/* Option 2: Cash on Visit (If supported) */}
          {allowCash && (
            <SingleMethodOption
              methodKey="cash"
              title="Pay in Cash"
              subtitle="Pay at the clinic front desk during your visit"
              badgeText="IN-PERSON"
              badgeBg="#ECFDF5"
              badgeColor="#047857"
              icon="money-bill-wave"
              iconType="fa5"
              isSelected={selectedMethod === 'cash'}
              onSelect={onSelectMethod}
            />
          )}
        </View>

        {/* Razorpay Trust Strip */}
        <View style={styles.razorpayStrip}>
          <Ionicons name="shield-checkmark" size={14} color="#0FA37F" />
          <Text style={styles.razorpayText}>
            Secured by Razorpay · 256-bit SSL encryption
          </Text>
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
    marginBottom: 12,
    gap: 8,
  },
  headerIconWrap: {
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
  optionsList: {
    gap: 10,
  },
  optionCard: {
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
  },
  optionCardSelected: {
    backgroundColor: '#F8FAFF',
    borderColor: '#3B82F6',
  },
  optionCardUnselected: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  methodIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodIconWrapSelected: {
    backgroundColor: '#EFF6FF',
  },
  methodIconWrapUnselected: {
    backgroundColor: '#F1F5F9',
  },
  optionDetails: {
    flex: 1,
  },
  optionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#334155',
  },
  optionTitleSelected: {
    color: '#0A1B3D',
  },
  optionBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  optionBadgeText: {
    fontSize: 8.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  optionSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 15,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: '#0B5FE0',
  },
  radioOuterUnselected: {
    borderColor: '#CBD5E1',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0B5FE0',
  },
  razorpayStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  razorpayText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
});
