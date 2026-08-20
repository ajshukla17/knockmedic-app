import React, { useRef } from 'react';
import { View, Text, Image, TouchableOpacity, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, radii, shadows, spacing, gradients } from '../constants/Colors';

const DoctorCard = ({ name, specialty, rating, reviews, distance, availableTime, imageUrl }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      tension: 100,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 100,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }],
        width: 272,
        marginRight: spacing.md,
      }}
    >
      <LinearGradient
        colors={gradients.cardBlue}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{
          borderRadius: radii.xxl,
          padding: spacing.md,
          ...shadows.glass,
          borderWidth: 1,
          borderColor: colors.glassBorder,
        }}
      >
        {/* Top: Avatar + Info */}
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
          <View style={{ position: 'relative' }}>
            <Image
              source={{ uri: imageUrl }}
              style={{
                width: 64,
                height: 64,
                borderRadius: radii.lg,
                backgroundColor: colors.surfaceContainer,
              }}
            />
            {/* Online dot */}
            <View
              style={{
                position: 'absolute',
                bottom: 2,
                right: 2,
                width: 14,
                height: 14,
                borderRadius: 7,
                backgroundColor: colors.tertiary,
                borderWidth: 2.5,
                borderColor: colors.white,
              }}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text
              style={{ ...typography.headlineSm, color: colors.onSurface }}
              numberOfLines={1}
            >
              {name}
            </Text>
            <Text style={{ ...typography.bodySm, color: colors.onSurfaceVariant, marginTop: 2 }}>
              {specialty}
            </Text>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
              <Text style={{ fontSize: 13 }}>⭐</Text>
              <Text style={{ ...typography.labelBold, color: colors.amber }}>
                {rating}
              </Text>
              <Text style={{ ...typography.labelSm, color: colors.outline }}>({reviews})</Text>
              {distance && (
                <>
                  <View
                    style={{
                      width: 3,
                      height: 3,
                      borderRadius: 1.5,
                      backgroundColor: colors.outline,
                    }}
                  />
                  <Text style={{ ...typography.labelSm, color: colors.outline }}>
                    📍 {distance}
                  </Text>
                </>
              )}
            </View>
          </View>
        </View>

        {/* Divider */}
        <View
          style={{
            height: 1,
            backgroundColor: colors.outlineVariant + '30',
            marginTop: spacing.md,
            marginBottom: spacing.md,
          }}
        />

        {/* Footer: Time + Book */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text
              style={{ ...typography.micro, color: colors.outline, textTransform: 'uppercase' }}
            >
              Next available
            </Text>
            <Text
              style={{ ...typography.labelBold, color: colors.tertiary, fontSize: 14, marginTop: 2 }}
            >
              🕙 {availableTime}
            </Text>
          </View>

          <TouchableOpacity
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            activeOpacity={1}
            style={{ borderRadius: radii.lg, ...shadows.sm }}
          >
            <LinearGradient
              colors={gradients.success}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                paddingHorizontal: 24,
                paddingVertical: 10,
                borderRadius: radii.lg,
              }}
            >
              <Text style={{ ...typography.labelBold, color: colors.white }}>Book</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

export default DoctorCard;