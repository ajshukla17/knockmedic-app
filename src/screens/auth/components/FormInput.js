import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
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
 * FormInput
 * Modular floating label input with:
 * - Animated floating label on focus or value
 * - Left icon with focus tint shift (slate -> brand teal)
 * - Country code selector badge for phone numbers
 * - Real-time validation indicator (checkmark / error icon)
 * - Animated password visibility toggle
 * - Animated helper text / error message display
 */
export function FormInput({
  label,
  value = "",
  onChangeText,
  iconName,
  isPassword = false,
  showPassword = false,
  onTogglePassword,
  isPhone = false,
  keyboardType = "default",
  autoCapitalize = "none",
  autoCorrect = false,
  maxLength,
  isValid = false,
  showValidation = false,
  errorMessage = "",
  helperText = "",
  disabled = false,
  testID,
  className = "",
  containerStyle,
}) {
  const [isFocused, setIsFocused] = useState(false);

  // Shared values for smooth animations
  const focusProgress = useSharedValue(value ? 1 : 0);
  const eyeProgress = useSharedValue(showPassword ? 1 : 0);
  const helperProgress = useSharedValue(0);

  const hasError = showValidation && !isValid && value.length > 0;
  const isSuccess = showValidation && isValid && value.length > 0;

  useEffect(() => {
    const shouldFloat = isFocused || (value !== undefined && value !== null && value.length > 0);
    focusProgress.value = withTiming(shouldFloat ? 1 : 0, { duration: 180 });
  }, [isFocused, value]);

  useEffect(() => {
    eyeProgress.value = withTiming(showPassword ? 1 : 0, { duration: 180 });
  }, [showPassword]);

  useEffect(() => {
    const shouldShowHelper = isFocused || hasError;
    helperProgress.value = withTiming(shouldShowHelper ? 1 : 0, { duration: 200 });
  }, [isFocused, hasError]);

  // Animated floating label
  const labelAnimatedStyle = useAnimatedStyle(() => {
    const translateY = interpolate(focusProgress.value, [0, 1], [0, -22]);
    const scale = interpolate(focusProgress.value, [0, 1], [1, 0.82]);
    const color = hasError
      ? "#EF4444"
      : interpolateColor(
          focusProgress.value,
          [0, 1],
          ["#94A3B8", isFocused ? C.green : "#64748B"]
        );

    return {
      transform: [{ translateY }, { scale }],
      color,
    };
  });

  // Animated input box container
  const containerAnimatedStyle = useAnimatedStyle(() => {
    let targetBorder = "#E2E8F0";
    if (hasError) {
      targetBorder = "#FCA5A5"; // red-300
    } else if (isFocused) {
      targetBorder = C.green;
    } else if (isSuccess) {
      targetBorder = "#A7F3D0"; // emerald-200
    }

    const shadowOpacity = interpolate(
      focusProgress.value,
      [0, 1],
      [0, hasError ? 0.12 : isFocused ? 0.16 : 0.04]
    );

    return {
      borderColor: targetBorder,
      shadowColor: hasError ? "#EF4444" : C.green,
      shadowOpacity,
      backgroundColor: isFocused ? "#FFFFFF" : "#F8FAFC",
    };
  });

  // Helper text animated style
  const helperAnimatedStyle = useAnimatedStyle(() => ({
    opacity: helperProgress.value,
    transform: [{ translateY: interpolate(helperProgress.value, [0, 1], [-4, 0]) }],
  }));

  const iconColor = hasError ? "#EF4444" : isFocused ? C.green : "#94A3B8";

  return (
    <View className={`w-full mb-3.5 ${className}`} style={containerStyle}>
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
        {/* Country Code for Phone */}
        {isPhone ? (
          <View className="flex-row items-center pr-3 mr-3 border-r border-slate-200">
            <Text className="text-[17px] mr-1.5">🇮🇳</Text>
            <Text style={{ fontSize: 15, fontWeight: "800", color: C.ink }}>
              +91
            </Text>
          </View>
        ) : (
          iconName && (
            <View className="mr-3 items-center justify-center w-6">
              <Ionicons name={iconName} size={20} color={iconColor} />
            </View>
          )
        )}

        {/* Input Text & Floating Label Container */}
        <View className="flex-1 justify-center relative h-full">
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

        {/* Validation Checkmark Status */}
        {isSuccess && !isPassword && (
          <View className="mr-1">
            <Ionicons name="checkmark-circle" size={19} color={C.green} />
          </View>
        )}

        {/* Error Alert Icon */}
        {hasError && !isPassword && (
          <View className="mr-1">
            <Ionicons name="alert-circle" size={19} color="#EF4444" />
          </View>
        )}

        {/* Password Visibility Toggle */}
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
              color={iconColor}
            />
          </Pressable>
        )}
      </Animated.View>

      {/* Dynamic Animated Helper / Error Text */}
      {(hasError || (isFocused && helperText)) && (
        <Animated.View style={[helperAnimatedStyle, { marginTop: 4, paddingHorizontal: 4 }]}>
          <Text
            style={{
              fontSize: 12,
              fontWeight: "600",
              color: hasError ? "#DC2626" : "#64748B",
            }}
          >
            {hasError ? errorMessage || helperText : helperText}
          </Text>
        </Animated.View>
      )}
    </View>
  );
}

export default FormInput;
