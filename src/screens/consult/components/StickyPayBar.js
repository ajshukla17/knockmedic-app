import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { C } from '../../../theme';

const inr = (n) => Number(n || 0).toLocaleString('en-IN');

/**
 * StickyPayBar
 * 
 * Visual & UX Rationale:
 * - Anchored at the screen bottom with frosted top border.
 * - Displays active payable fee and clear "Proceed to Pay" CTA.
 * - Loading spinner during checkout initialization prevents double-charging.
 * - Security reassurance strip reduces pre-payment anxiety.
 */
export default function StickyPayBar({
  insets,
  fee = 350,
  isPlacing = false,
  paymentMethod = 'online',
  onProceed,
}) {
  const btnScale = useSharedValue(1);

  const animatedBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value }],
  }));

  const handlePressIn = () => {
    if (isPlacing) return;
    btnScale.value = withSpring(0.96, { damping: 14, stiffness: 280 });
  };

  const handlePressOut = () => {
    if (isPlacing) return;
    btnScale.value = withSpring(1, { damping: 14, stiffness: 280 });
  };

  const handlePress = () => {
    if (isPlacing) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (_) {}
    onProceed?.();
  };

  const isCash = paymentMethod === 'cash';

  return (
    <View style={[styles.container, { paddingBottom: (insets?.bottom || 12) + 12 }]}>
      <View style={styles.topDivider} />

      <View style={styles.innerWrap}>
        {/* Reassurance Strip */}
        <View style={styles.reassuranceRow}>
          <Ionicons name="lock-closed" size={12} color="#0FA37F" />
          <Text style={styles.reassuranceText}>
            256-bit Encrypted · PCI DSS Compliant · Instant Confirmation
          </Text>
        </View>

        {/* Primary Payment Button */}
        <Animated.View style={animatedBtnStyle}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={handlePress}
            disabled={isPlacing}
            style={[styles.buttonBase, isPlacing && styles.disabledButton]}
            accessibilityRole="button"
            accessibilityLabel={isCash ? `Confirm appointment booking, pay in cash` : `Proceed to pay ₹${inr(fee)}`}
          >
            <LinearGradient
              colors={isCash ? ['#0FA37F', '#047857'] : ['#0B5FE0', '#063A9E']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientFill}
            >
              {isPlacing ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text style={styles.btnTitle}>Securing Consultation…</Text>
                </View>
              ) : (
                <View style={styles.btnContentRow}>
                  <MaterialCommunityIcons name="lock-check" size={19} color="#FFFFFF" />
                  <Text style={styles.btnTitle}>
                    {isCash ? 'Confirm Booking (Pay on Visit)' : 'Proceed to Pay'}
                  </Text>
                  {!isCash && (
                    <View style={styles.feeBubble}>
                      <Text style={styles.feeBubbleText}>₹{inr(fee)}</Text>
                    </View>
                  )}
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" style={styles.arrowIcon} />
                </View>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E6ECF8',
    paddingTop: 12,
    paddingHorizontal: 20,
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 12,
  },
  topDivider: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  innerWrap: {
    gap: 8,
  },
  reassuranceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginBottom: 2,
  },
  reassuranceText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  buttonBase: {
    height: 54,
    borderRadius: 16,
    overflow: 'hidden',
  },
  gradientFill: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  btnContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnTitle: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  feeBubble: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 8,
  },
  feeBubbleText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '900',
  },
  arrowIcon: {
    marginLeft: 2,
  },
  disabledButton: {
    opacity: 0.75,
  },
});
