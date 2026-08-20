import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, radii, shadows, spacing } from '../constants/Colors';

const SOSBanner = ({ onPress }) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.6)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entry animation
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 60,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulse loop
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(pulseAnim, {
            toValue: 1.5,
            duration: 700,
            useNativeDriver: true,
          }),
          Animated.timing(pulseOpacity, {
            toValue: 0,
            duration: 700,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.timing(pulseOpacity, {
            toValue: 0.6,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={{
        transform: [{ translateY: slideAnim }],
        opacity: fadeAnim,
      }}
    >
      <LinearGradient
        colors={['#C8182A', '#8B0C1A']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          borderRadius: radii.xxl,
          padding: spacing.lg,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          overflow: 'hidden',
          ...shadows.sos,
        }}
      >
        {/* Decorative orbs */}
        <View
          style={{
            position: 'absolute',
            top: -30,
            right: -20,
            width: 100,
            height: 100,
            borderRadius: 50,
            backgroundColor: 'rgba(255,255,255,0.08)',
          }}
        />
        <View
          style={{
            position: 'absolute',
            bottom: -20,
            left: 60,
            width: 70,
            height: 70,
            borderRadius: 35,
            backgroundColor: 'rgba(255,255,255,0.06)',
          }}
        />

        {/* Icon box */}
        <View
          style={{
            width: 60,
            height: 60,
            borderRadius: radii.xl,
            backgroundColor: 'rgba(255,255,255,0.18)',
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.25)',
            flexShrink: 0,
          }}
        >
          <Text style={{ fontSize: 28 }}>🚑</Text>
        </View>

        {/* Text */}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <View style={{ position: 'relative', width: 8, height: 8 }}>
              {/* Pulse rings */}
              <Animated.View
                style={{
                  position: 'absolute',
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: colors.tertiaryFixed,
                  transform: [{ scale: pulseAnim }],
                  opacity: pulseOpacity,
                }}
              />
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: colors.tertiaryFixed,
                }}
              />
            </View>
            <Text
              style={{
                ...typography.micro,
                color: 'rgba(255,255,255,0.9)',
                textTransform: 'uppercase',
              }}
            >
              24/7 Available
            </Text>
          </View>

          <Text style={{ ...typography.displayLg, color: colors.white, lineHeight: 30 }}>
            Emergency SOS
          </Text>
          <Text
            style={{
              ...typography.bodySm,
              color: 'rgba(255,255,255,0.75)',
              marginTop: 4,
            }}
          >
            Immediate ambulance dispatch
          </Text>
        </View>

        {/* Call Button */}
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.85}
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: colors.white,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 3,
            borderColor: 'rgba(255,255,255,0.3)',
            ...shadows.lg,
            flexShrink: 0,
          }}
        >
          <Text style={{ fontSize: 24 }}>📞</Text>
        </TouchableOpacity>
      </LinearGradient>
    </Animated.View>
  );
};

export default SOSBanner;