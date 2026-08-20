import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography } from '../constants/Colors';

const VitalRing = ({ icon, value, unit, color, progress = 0.75, delay = 0 }) => {
  const spinAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animation
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(progressAnim, {
          toValue: progress,
          duration: 1200,
          delay: 200,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
    ]).start();

    // Continuous rotation animation
    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Pulse animation for center
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [delay, progress]);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const progressRotation = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // Calculate gradient colors
  const getGradientColors = (baseColor) => {
    return [baseColor, baseColor + 'AA', baseColor + '66'];
  };

  return (
    <Animated.View
      style={{
        alignItems: 'center',
        transform: [{ scale: scaleAnim }],
        opacity: opacityAnim,
      }}
    >
      <View style={{ width: 76, height: 76, alignItems: 'center', justifyContent: 'center' }}>
        {/* Outer glow */}
        <View
          style={{
            position: 'absolute',
            width: 76,
            height: 76,
            borderRadius: 38,
            backgroundColor: color + '15',
            shadowColor: color,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
          }}
        />

        {/* Background ring */}
        <View
          style={{
            position: 'absolute',
            width: 68,
            height: 68,
            borderRadius: 34,
            borderWidth: 4,
            borderColor: color + '20',
          }}
        />

        {/* Animated progress ring */}
        <Animated.View
          style={{
            position: 'absolute',
            width: 68,
            height: 68,
            borderRadius: 34,
            borderWidth: 4,
            borderColor: color,
            borderTopColor: 'transparent',
            borderLeftColor: progress < 0.25 ? 'transparent' : color,
            borderBottomColor: progress < 0.5 ? 'transparent' : color,
            borderRightColor: progress < 0.75 ? 'transparent' : color,
            transform: [{ rotate: progressRotation }],
            shadowColor: color,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.5,
            shadowRadius: 8,
          }}
        />

        {/* Spinning gradient overlay ring */}
        <Animated.View
          style={{
            position: 'absolute',
            width: 68,
            height: 68,
            borderRadius: 34,
            borderWidth: 2,
            borderColor: 'transparent',
            borderTopColor: color + 'AA',
            borderRightColor: color + '44',
            transform: [{ rotate: spin }],
          }}
        />

        {/* Center circle with gradient */}
        <Animated.View
          style={{
            width: 50,
            height: 50,
            borderRadius: 25,
            overflow: 'hidden',
            transform: [{ scale: pulseAnim }],
            shadowColor: color,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 6,
          }}
        >
          <View
            style={{
              width: 50,
              height: 50,
              backgroundColor: color + '20',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 22 }}>{icon}</Text>
          </View>
        </Animated.View>

        {/* Sparkle dots */}
        <Animated.View
          style={{
            position: 'absolute',
            top: 2,
            right: 8,
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: color,
            opacity: opacityAnim,
            shadowColor: color,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.8,
            shadowRadius: 4,
          }}
        />
        <Animated.View
          style={{
            position: 'absolute',
            bottom: 8,
            left: 6,
            width: 4,
            height: 4,
            borderRadius: 2,
            backgroundColor: color,
            opacity: opacityAnim,
            shadowColor: color,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.8,
            shadowRadius: 4,
          }}
        />
      </View>

      {/* Value and unit */}
      <Text
        style={{
          ...typography.headlineSm,
          color: colors.onSurface,
          marginTop: 10,
          fontWeight: '800',
          fontSize: 18,
          textShadowColor: color + '40',
          textShadowOffset: { width: 0, height: 1 },
          textShadowRadius: 4,
        }}
      >
        {value}
      </Text>
      <Text 
        style={{ 
          ...typography.labelSm, 
          color: colors.onSurfaceVariant, 
          marginTop: 2,
          fontSize: 11,
          fontWeight: '600',
        }}
      >
        {unit}
      </Text>
    </Animated.View>
  );
};

export default VitalRing;