import React, { useState } from "react";
import { View, Text, TextInput, Pressable, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import PrimaryButton from "./PrimaryButton";
import { C } from "../../../theme";

/**
 * PhoneOTPForm
 * Modular Phone OTP Authentication Form handling both:
 * 1. Step 'phone': Enter 10-digit mobile number with +91 country selector and "Send OTP".
 * 2. Step 'verify': 6-box OTP entry with automatic focus jumping, backspace navigation,
 *    resend countdown timer, and "Verify & Sign In".
 */
export function PhoneOTPForm({
  step = "phone",
  phoneNumber,
  setPhoneNumber,
  otpCode,
  handleOtpChange,
  handleOtpKeyPress,
  otpRefs,
  resendTimer,
  onSendOtp,
  onVerifyOtp,
  onResendOtp,
  onChangeNumber,
  loadingAction,
}) {
  const [phoneFocused, setPhoneFocused] = useState(false);
  const [focusedOtpIndex, setFocusedOtpIndex] = useState(null);

  const isPhoneValid = phoneNumber.replace(/\D/g, "").length === 10;
  const isOtpComplete = otpCode.every((d) => d && d.length > 0);

  const handleChangeNumber = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    onChangeNumber?.();
  };

  const handleResend = () => {
    if (resendTimer > 0) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    onResendOtp?.();
  };

  return (
    <View className="w-full">
      {/* ── STEP 1: Enter Phone Number ───────────────────────────────────────── */}
      {step === "phone" && (
        <View className="w-full">
          {/* Phone Number Field with Country Code */}
          <View
            style={{
              height: 60,
              borderRadius: 16,
              borderWidth: 1.5,
              borderColor: phoneFocused ? C.green : "#E2E8F0",
              backgroundColor: phoneFocused ? "#FFFFFF" : "#F8FAFC",
              shadowColor: C.green,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: phoneFocused ? 0.16 : 0,
              shadowRadius: 10,
              elevation: phoneFocused ? 3 : 0,
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 14,
              marginBottom: 10,
            }}
          >
            {/* Country Badge */}
            <View className="flex-row items-center pr-3 mr-3 border-r border-slate-200">
              <Text className="text-[17px] mr-1.5">🇮🇳</Text>
              <Text style={{ fontSize: 15.5, fontWeight: "800", color: C.ink }}>
                +91
              </Text>
            </View>

            {/* Phone Input */}
            <TextInput
              value={phoneNumber}
              onChangeText={(text) => setPhoneNumber(text.replace(/\D/g, "").slice(0, 10))}
              placeholder="98765 43210"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              maxLength={10}
              onFocus={() => setPhoneFocused(true)}
              onBlur={() => setPhoneFocused(false)}
              accessibilityLabel="10-digit Mobile Number"
              style={{
                flex: 1,
                fontSize: 16.5,
                fontWeight: "700",
                color: C.ink,
                letterSpacing: 1.2,
                height: "100%",
              }}
            />

            {/* Clear Button */}
            {phoneNumber.length > 0 && (
              <Pressable
                onPress={() => setPhoneNumber("")}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                className="p-1"
                accessibilityRole="button"
                accessibilityLabel="Clear mobile number"
              >
                <Ionicons name="close-circle" size={19} color="#94A3B8" />
              </Pressable>
            )}
          </View>

          {/* Helper / Privacy Micro-copy */}
          <View className="flex-row items-center mt-1 mb-5 px-1">
            <Ionicons name="shield-outline" size={14} color="#64748B" style={{ marginRight: 6 }} />
            <Text className="text-[12.5px] text-slate-500 font-medium leading-4 flex-1">
              We'll send a 6-digit verification code to this number.
            </Text>
          </View>

          {/* Send OTP CTA */}
          <PrimaryButton
            label="Send Verification Code"
            onPress={onSendOtp}
            disabled={!isPhoneValid || loadingAction === "otp"}
            loading={loadingAction === "otp"}
            iconName="arrow-forward"
          />
        </View>
      )}

      {/* ── STEP 2: Verify 6-digit OTP Code ─────────────────────────────────── */}
      {step === "verify" && (
        <View className="w-full">
          {/* Header Row: Change Number */}
          <View className="flex-row items-center justify-between mb-2">
            <Pressable
              onPress={handleChangeNumber}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              className="flex-row items-center active:opacity-70"
              accessibilityRole="button"
              accessibilityLabel="Change phone number"
            >
              <Ionicons name="chevron-back" size={16} color={C.green} />
              <Text style={{ color: C.green, fontSize: 13.5, fontWeight: "800", marginLeft: 2 }}>
                Change Number
              </Text>
            </Pressable>

            <View className="flex-row items-center">
              <Ionicons name="chatbox-ellipses-outline" size={14} color="#64748B" />
              <Text className="text-[12px] font-bold text-slate-500 ml-1">SMS Verification</Text>
            </View>
          </View>

          {/* Subtitle with user phone */}
          <Text className="text-[13.5px] text-slate-600 font-normal leading-5 mb-4">
            Enter the 6-digit code sent to{" "}
            <Text style={{ fontWeight: "800", color: C.ink }}>+91 {phoneNumber}</Text>
          </Text>

          {/* 6-box OTP Input Grid */}
          <View className="flex-row justify-between mb-4">
            {otpCode.map((digit, i) => {
              const isFocused = focusedOtpIndex === i;
              const hasValue = Boolean(digit);

              return (
                <TextInput
                  key={i}
                  ref={otpRefs.current[i]}
                  value={digit}
                  onChangeText={(text) => handleOtpChange(text, i)}
                  onKeyPress={(e) => handleOtpKeyPress(e, i)}
                  onFocus={() => setFocusedOtpIndex(i)}
                  onBlur={() => setFocusedOtpIndex(null)}
                  keyboardType="number-pad"
                  maxLength={1}
                  selectTextOnFocus
                  accessibilityLabel={`OTP digit ${i + 1}`}
                  style={{
                    width: 46,
                    height: 56,
                    borderRadius: 14,
                    borderWidth: 1.8,
                    borderColor: isFocused ? C.green : hasValue ? "#6EE7B7" : "#E2E8F0",
                    backgroundColor: isFocused || hasValue ? "#FFFFFF" : "#F8FAFC",
                    textAlign: "center",
                    fontSize: 22,
                    fontWeight: "800",
                    color: C.ink,
                    shadowColor: isFocused ? C.green : "transparent",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: isFocused ? 0.18 : 0,
                    shadowRadius: 8,
                    elevation: isFocused ? 3 : 0,
                  }}
                />
              );
            })}
          </View>

          {/* Resend Timer / Action */}
          <View className="flex-row justify-center items-center mb-5">
            <Text className="text-[13px] text-slate-500 font-medium">
              Didn't receive the code?{" "}
            </Text>
            <Pressable
              onPress={handleResend}
              disabled={resendTimer > 0}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Resend OTP code"
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "800",
                  color: resendTimer > 0 ? "#94A3B8" : C.green,
                }}
              >
                {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
              </Text>
            </Pressable>
          </View>

          {/* Verify & Sign In CTA */}
          <PrimaryButton
            label="Verify & Sign In"
            onPress={onVerifyOtp}
            disabled={!isOtpComplete || loadingAction === "verify"}
            loading={loadingAction === "verify"}
            iconName="checkmark-circle"
          />
        </View>
      )}
    </View>
  );
}

export default PhoneOTPForm;
