import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Pressable, Platform } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  interpolateColor,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { C } from "../../../theme";

/**
 * FloatingInput
 * High-craft input field featuring:
 * 1. Smooth floating label animation (translates & scales up on focus/value).
 * 2. Animated border color & ambient glow transition to brand teal.
 * 3. Icon color shift (slate -> brand teal).
 * 4. Animated password visibility toggle crossfade.
 */
export function FloatingInput({
  label,
  value = "",
  onChangeText,
  iconName,
  isPassword = false,
  showPassword = false,
  onTogglePassword,
  keyboardType = "default",
  autoCapitalize = "none",
  autoCorrect = false,
  maxLength,
  rightElement,
  disabled = false,
  testID,
  className = "",
  containerStyle,
}) {
  const [isFocused, setIsFocused] = useState(false);

  // Shared values for smooth 60fps animations
  const focusProgress = useSharedValue(value ? 1 : 0);
  const eyeProgress = useSharedValue(showPassword ? 1 : 0);

  useEffect(() => {
    // Label floats up if field has text or is actively focused
    const shouldFloat = isFocused || (value !== undefined && value !== null && value.length > 0);
    focusProgress.value = withTiming(shouldFloat ? 1 : 0, { duration: 200 });
  }, [isFocused, value]);

  useEffect(() => {
    eyeProgress.value = withTiming(showPassword ? 1 : 0, { duration: 180 });
  }, [showPassword]);

  // Animated floating label style
  const labelAnimatedStyle = useAnimatedStyle(() => {
    const translateY = interpolate(focusProgress.value, [0, 1], [0, -22]);
    const scale = interpolate(focusProgress.value, [0, 1], [1, 0.82]);
    const color = interpolateColor(
      focusProgress.value,
      [0, 1],
      ["#94A3B8", isFocused ? C.green : "#64748B"]
    );

    return {
      transform: [{ translateY }, { scale }],
      color,
    };
  });

  // Animated container border & glow style
  const containerAnimatedStyle = useAnimatedStyle(() => {
    const borderColor = interpolateColor(
      focusProgress.value,
      [0, 1],
      ["#E2E8F0", isFocused ? C.green : "#CBD5E1"]
    );
    const shadowOpacity = interpolate(focusProgress.value, [0, 1], [0, isFocused ? 0.16 : 0.05]);

    return {
      borderColor,
      shadowColor: C.green,
      shadowOpacity,
      backgroundColor: isFocused ? "#FFFFFF" : "#F8FAFC",
    };
  });

  // Left icon color animation
  const iconAnimatedColor = isFocused ? C.green : "#94A3B8";

  return (
    <View className={`w-full mb-4 ${className}`} style={containerStyle}>
      <Animated.View
        style={[
          containerAnimatedStyle,
          {
            height: 60,
            borderRadius: 16,
            borderWidth: 1.5,
            paddingHorizontal: 14,
            flexDirection: "row",
            alignItems: "center",
            shadowOffset: { width: 0, height: 4 },
            shadowRadius: 10,
            elevation: isFocused ? 3 : 0,
          },
        ]}
      >
        {/* Leading Icon */}
        {iconName && (
          <View className="mr-3 items-center justify-center w-6">
            <Ionicons name={iconName} size={20} color={iconAnimatedColor} />
          </View>
        )}

        {/* Input & Floating Label Area */}
        <View className="flex-1 justify-center relative h-full">
          {/* Floating Label */}
          <Animated.Text
            pointerEvents="none"
            style={[
              labelAnimatedStyle,
              {
                position: "absolute",
                left: 0,
                fontWeight: "600",
                fontSize: 14.5,
                transformOrigin: "left center",
              },
            ]}
          >
            {label}
          </Animated.Text>

          {/* Actual TextInput */}
          <TextInput
            testID={testID}
            value={value}
            onChangeText={onChangeText}
            secureTextEntry={isPassword && !showPassword}
            keyboardType={keyboardType}
            autoCapitalize={autoCapitalize}
            autoCorrect={autoCorrect}
            maxLength={maxLength}
            editable={!disabled}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            accessibilityLabel={label}
            style={{
              fontSize: 15.5,
              fontWeight: "600",
              color: C.ink,
              paddingTop: value || isFocused ? 14 : 0,
              paddingBottom: 0,
              height: "100%",
            }}
          />
        </View>

        {/* Trailing Action (Password Toggle / Right Element) */}
        {isPassword && onTogglePassword && (
          <Pressable
            onPress={onTogglePassword}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            className="p-2 -mr-1 rounded-full active:bg-slate-100 dark:active:bg-slate-800"
            accessibilityRole="button"
            accessibilityLabel={showPassword ? "Hide password" : "Show password"}
          >
            <Ionicons
              name={showPassword ? "eye-outline" : "eye-off-outline"}
              size={20}
              color={isFocused ? C.green : "#94A3B8"}
            />
          </Pressable>
        )}

        {!isPassword && rightElement}
      </Animated.View>
    </View>
  );
}

export default FloatingInput;
