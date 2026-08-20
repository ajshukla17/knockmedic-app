import React from "react";
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import FloatingInput from "./FloatingInput";
import PrimaryButton from "./PrimaryButton";
import { C } from "../../../theme";

/**
 * EmailForm
 * Modular Email + Password login form with floating labels,
 * validation indicators, password toggle, and primary CTA.
 */
export function EmailForm({
  email,
  setEmail,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  onSubmit,
  onForgotPassword,
  loading = false,
}) {
  const isEmailValid = email.trim().length > 0 && email.includes("@") && email.includes(".");
  const isFormValid = isEmailValid && password.trim().length >= 6;

  const handleForgotPassword = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    onForgotPassword?.();
  };

  return (
    <View className="w-full">
      {/* Email Input */}
      <FloatingInput
        label="Email Address"
        value={email}
        onChangeText={setEmail}
        iconName="mail-outline"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        rightElement={
          isEmailValid ? (
            <View className="mr-1">
              <Ionicons name="checkmark-circle" size={19} color={C.green} />
            </View>
          ) : null
        }
      />

      {/* Password Input */}
      <FloatingInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        iconName="lock-closed-outline"
        isPassword
        showPassword={showPassword}
        onTogglePassword={() => setShowPassword(!showPassword)}
      />

      {/* Forgot Password Link */}
      <View className="flex-row justify-end -mt-2 mb-5">
        <Pressable
          onPress={handleForgotPassword}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessible
          accessibilityRole="button"
          accessibilityLabel="Forgot Password"
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: "700",
              color: C.green,
              letterSpacing: 0.1,
            }}
          >
            Forgot Password?
          </Text>
        </Pressable>
      </View>

      {/* Sign In Primary CTA */}
      <PrimaryButton
        label="Sign In"
        onPress={onSubmit}
        disabled={!isFormValid || loading}
        loading={loading}
      />
    </View>
  );
}

export default EmailForm;
