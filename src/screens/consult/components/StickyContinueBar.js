import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

/**
 * StickyContinueBar
 * 
 * Visual & UX Rationale:
 * - Anchored at the bottom of the screen with frosted top border.
 * - Displays active fee, consultation mode label, and primary CTA.
 * - Provides disabled state when date or slot is missing for scheduled modes.
 * - Reassurance microtext addresses user hesitation regarding transaction security and cancellation policies.
 */
export default function StickyContinueBar({
  insets,
  type = 'chat',
  fee = 350,
  isEnabled = true,
  disabledReason = 'Select a Slot to Continue',
  onProceed,
}) {
  const btnScale = useSharedValue(1);

  const animatedBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value }],
  }));

  const handlePressIn = () => {
    if (!isEnabled) return;
    btnScale.value = withSpring(0.96, { damping: 14, stiffness: 280 });
  };

  const handlePressOut = () => {
    if (!isEnabled) return;
    btnScale.value = withSpring(1, { damping: 14, stiffness: 280 });
  };

  const handlePress = () => {
    if (!isEnabled) return;
    try {
      if (type === 'emergency') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    } catch (_) {}
    onProceed?.();
  };

  const isEmergency = type === 'emergency';
  const buttonGradient = isEmergency
    ? ['#F43F5E', '#BE123C']
    : ['#0B5FE0', '#063A9E'];

  return (
    <View style={[styles.container, { paddingBottom: (insets?.bottom || 12) + 12 }]}>
      <View style={styles.topDivider} />

      <View style={styles.innerWrap}>
        {/* Security Reassurance Tag */}
        <View style={styles.reassuranceRow}>
          <Ionicons name="shield-checkmark" size={13} color="#0FA37F" />
          <Text style={styles.reassuranceText}>
            Secure 256-bit encrypted booking · Instant connection
          </Text>
        </View>

        {/* Primary CTA Button */}
        <Animated.View style={animatedBtnStyle}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={handlePress}
            disabled={!isEnabled}
            style={[styles.buttonBase, !isEnabled && styles.disabledButton]}
            accessibilityRole="button"
            accessibilityLabel={isEnabled ? `Continue to checkout, ₹${fee}` : disabledReason}
          >
            {isEnabled ? (
              <LinearGradient
                colors={buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradientFill}
              >
                <View style={styles.btnContentRow}>
                  <Text style={styles.btnTitle}>
                    {isEmergency ? 'Instant Emergency Connect' : 'Continue'}
                  </Text>
                  <View style={styles.feeBubble}>
                    <Text style={styles.feeBubbleText}>₹{fee}</Text>
                  </View>
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" style={styles.arrowIcon} />
                </View>
              </LinearGradient>
            ) : (
              <View style={styles.disabledFill}>
                <Text style={styles.disabledTitle}>{disabledReason}</Text>
              </View>
            )}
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
    gap: 6,
    marginBottom: 2,
  },
  reassuranceText: {
    fontSize: 11.5,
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
  disabledFill: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledTitle: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '700',
  },
});
