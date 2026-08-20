import React from 'react';
import { View, Text, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { C } from '../../../theme';

/**
 * CheckoutHeader
 * 
 * Visual & UX Rationale:
 * - Frosted-glass back button with spring-scale tactile feedback.
 * - Breadcrumb / step indicator ("FINAL STEP · 3 of 3") gives clear completion confidence.
 * - Security lock icon in top bar establishes safety before payment commitment.
 */
export default function CheckoutHeader({ insets, onBack }) {
  const backScale = useSharedValue(1);

  const animatedBackStyle = useAnimatedStyle(() => ({
    transform: [{ scale: backScale.value }],
  }));

  const handleBack = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    onBack?.();
  };

  return (
    <View style={[styles.container, { paddingTop: (insets?.top || 20) + 8 }]}>
      <View style={styles.topRow}>
        {/* Frosted Back Button */}
        <Animated.View style={animatedBackStyle}>
          <TouchableOpacity
            onPressIn={() => { backScale.value = withSpring(0.92); }}
            onPressOut={() => { backScale.value = withSpring(1); }}
            onPress={handleBack}
            activeOpacity={0.9}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.backButtonWrap}
          >
            {Platform.OS === 'ios' ? (
              <BlurView intensity={20} tint="dark" style={styles.frostedBack}>
                <Ionicons name="chevron-back" size={22} color={C.ink} />
              </BlurView>
            ) : (
              <View style={styles.androidGlassBack}>
                <Ionicons name="chevron-back" size={22} color={C.ink} />
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>

        {/* Title & Progress Step */}
        <View style={styles.titleCol}>
          <View style={styles.titleRow}>
            <Text style={styles.titleText}>Checkout</Text>
            <View style={styles.stepPill}>
              <Text style={styles.stepPillText}>FINAL STEP</Text>
            </View>
          </View>
          <Text style={styles.subtitleText}>Review details & confirm payment</Text>
        </View>

        {/* Security Shield Lock */}
        <View style={styles.securityBadge}>
          <MaterialCommunityIcons name="shield-check" size={18} color="#0FA37F" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E6ECF8',
    paddingBottom: 14,
    paddingHorizontal: 20,
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButtonWrap: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  frostedBack: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  androidGlassBack: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  titleCol: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleText: {
    fontSize: 19,
    fontWeight: '900',
    color: '#0A1B3D',
    letterSpacing: -0.4,
  },
  stepPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  stepPillText: {
    fontSize: 9.5,
    fontWeight: '900',
    color: '#1D4ED8',
    letterSpacing: 0.4,
  },
  subtitleText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
    fontWeight: '500',
  },
  securityBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
});
