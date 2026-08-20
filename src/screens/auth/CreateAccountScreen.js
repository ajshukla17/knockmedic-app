/**
 * CreateAccountScreen.js — KnockMedic Patient App
 * 
 * World-class, premium patient account registration screen engineered with:
 * - Soft teal-to-mint organic mesh gradient with optical blur diffusion (matching Login screen)
 * - Reanimated 4 staggered entrance sequences for branding, heading, card, and footer
 * - Floating label input fields with icon prefixes, country code selector, and focus glow transitions
 * - Real-time inline field validation feedback (checkmarks, error indicators, dynamic helper text)
 * - Tactile brand-teal gradient CTA with press-scale (scale to 0.97) and haptic feedback
 * - Fully responsive layout capped for tablets (max-w-[460px]) and optimized for small devices
 * - 100% preservation of auth registration logic with Firebase & backend sync
 */

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StatusBar,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useAuth } from "../../context/AuthContext";
import { KnockMedicLogo } from "../../components/KnockMedicLogo";
import { C } from "../../theme";

// Modular Sub-components
import AuthBackground from "./components/AuthBackground";
import FormInput from "./components/FormInput";
import PrimaryButton from "./components/PrimaryButton";
import TermsFooter from "./components/TermsFooter";
import TrustBadge from "./components/TrustBadge";

export default function CreateAccountScreen({ navigation }) {
  const { registerWithEmail } = useAuth();
  const { height: winHeight } = useWindowDimensions();

  // Responsive vertical spacing scale based on 8pt grid
  const vPadding = Math.max(16, Math.min(32, winHeight * 0.025));

  // ── Form State ───────────────────────────────────────────────────────────────
  const [fullName, setFullName]         = useState("");
  const [email, setEmail]               = useState("");
  const [mobile, setMobile]             = useState("");
  const [password, setPassword]         = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading]       = useState(false);

  // Validation Flags
  const isNameValid     = fullName.trim().length >= 2;
  const isEmailValid    = email.trim().length > 0 && email.includes("@") && email.includes(".");
  const isMobileValid   = mobile.replace(/\D/g, "").length === 10;
  const isPasswordValid = password.trim().length >= 8;

  const isFormValid = isNameValid && isEmailValid && isMobileValid && isPasswordValid;

  // ── Reanimated Entrance Animations ──────────────────────────────────────────
  const logoOpacity   = useSharedValue(0);
  const logoScale     = useSharedValue(0.85);
  const headerOpacity = useSharedValue(0);
  const headerSlideY  = useSharedValue(20);
  const cardOpacity   = useSharedValue(0);
  const cardSlideY    = useSharedValue(30);
  const footerOpacity = useSharedValue(0);

  useEffect(() => {
    // 1. Logo entrance: Fade + spring scale
    logoOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.quad) });
    logoScale.value   = withSpring(1, { damping: 14, stiffness: 180 });

    // 2. Header text staggered entrance (100ms offset)
    setTimeout(() => {
      headerOpacity.value = withTiming(1, { duration: 450, easing: Easing.out(Easing.quad) });
      headerSlideY.value  = withTiming(0, { duration: 450, easing: Easing.out(Easing.quad) });
    }, 100);

    // 3. Form Card staggered entrance (200ms offset)
    setTimeout(() => {
      cardOpacity.value = withTiming(1, { duration: 550, easing: Easing.out(Easing.cubic) });
      cardSlideY.value  = withTiming(0, { duration: 550, easing: Easing.out(Easing.cubic) });
    }, 200);

    // 4. Footer links entrance (350ms offset)
    setTimeout(() => {
      footerOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.quad) });
    }, 350);
  }, []);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerSlideY.value }],
  }));

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardSlideY.value }],
  }));

  const footerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: footerOpacity.value,
  }));

  // ── Account Creation Handler ────────────────────────────────────────────────
  const handleCreateAccount = async () => {
    if (!isFormValid || isLoading) return;

    try {
      setIsLoading(true);
      await registerWithEmail({
        name: fullName.trim(),
        email: email.trim(),
        password,
        phone: mobile.replace(/\D/g, ""),
      });
      // RootNavigator swaps to MainNavigator automatically once `user` is set.
    } catch (error) {
      Alert.alert(
        "Signup Failed",
        error.message || "Unable to create your account right now. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginPress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    navigation.navigate("Login");
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F8FAF9] dark:bg-[#0B1320]" edges={["top", "bottom"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAF9" />

      {/* Soft Optical Mesh Gradient Background */}
      <AuthBackground />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            paddingHorizontal: 20,
            paddingTop: vPadding,
            paddingBottom: vPadding,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="w-full max-w-[460px] self-center">
            {/* ── 1. HEADER & BRANDING ─────────────────────────────────────── */}
            <View className="items-center mb-6">
              {/* Animated Logo */}
              <Animated.View style={logoAnimatedStyle} className="items-center mb-2.5">
                <KnockMedicLogo markSize={50} fontSize={28} showTagline />
              </Animated.View>

              {/* Tightened Header Typography */}
              <Animated.View style={headerAnimatedStyle} className="items-center mt-1 px-2">
                <Text className="text-[28px] font-black tracking-tight text-slate-900 dark:text-white text-center leading-8 mb-1.5">
                  Create Account
                </Text>
                <Text className="text-[14px] text-slate-500 dark:text-slate-400 font-medium text-center leading-5 max-w-[320px]">
                  Join KnockMedic and access verified doctors, ambulances, and medicine anytime.
                </Text>
              </Animated.View>
            </View>

            {/* ── 2. ELEVATED FORM CARD ────────────────────────────────────── */}
            <Animated.View
              style={[
                cardAnimatedStyle,
                {
                  backgroundColor: "rgba(255, 255, 255, 0.90)",
                  borderRadius: 24,
                  padding: 22,
                  borderWidth: 1,
                  borderColor: "rgba(255, 255, 255, 0.95)",
                  shadowColor: "#0F172A",
                  shadowOffset: { width: 0, height: 16 },
                  shadowOpacity: 0.10,
                  shadowRadius: 32,
                  elevation: 8,
                },
              ]}
              className="w-full mb-2 dark:bg-slate-900/90 dark:border-slate-800"
            >
              {/* Full Name Input */}
              <FormInput
                label="Full Name"
                value={fullName}
                onChangeText={setFullName}
                iconName="person-outline"
                autoCapitalize="words"
                isValid={isNameValid}
                showValidation={fullName.length > 0}
                errorMessage="Please enter your full name"
              />

              {/* Email Address Input */}
              <FormInput
                label="Email Address"
                value={email}
                onChangeText={setEmail}
                iconName="mail-outline"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                isValid={isEmailValid}
                showValidation={email.length > 0}
                errorMessage="Please enter a valid email address"
              />

              {/* Mobile Number Input with +91 Country Badge */}
              <FormInput
                label="Mobile Number"
                value={mobile}
                onChangeText={(text) => setMobile(text.replace(/\D/g, "").slice(0, 10))}
                isPhone
                keyboardType="phone-pad"
                maxLength={10}
                isValid={isMobileValid}
                showValidation={mobile.length > 0}
                helperText="10-digit Indian mobile number"
                errorMessage="Enter a valid 10-digit mobile number"
              />

              {/* Password Input with Dynamic Strength Helper */}
              <FormInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                iconName="lock-closed-outline"
                isPassword
                showPassword={showPassword}
                onTogglePassword={() => setShowPassword(!showPassword)}
                isValid={isPasswordValid}
                showValidation={password.length > 0}
                helperText="Must be at least 8 characters"
                errorMessage="Password must be at least 8 characters"
              />

              {/* Primary CTA Button */}
              <View className="mt-2">
                <PrimaryButton
                  label="Create Account"
                  onPress={handleCreateAccount}
                  disabled={!isFormValid || isLoading}
                  loading={isLoading}
                  iconName="arrow-forward"
                />
              </View>

              {/* Terms and Privacy Footer */}
              <TermsFooter />
            </Animated.View>

            {/* ── 3. TRUST BADGE ───────────────────────────────────────────── */}
            <Animated.View style={footerAnimatedStyle} className="items-center mt-1">
              <TrustBadge />
            </Animated.View>

            {/* ── 4. FOOTER: LOGIN LINK ────────────────────────────────────── */}
            <Animated.View
              style={footerAnimatedStyle}
              className="mt-6 pt-4 border-t border-slate-200/80 dark:border-slate-800"
            >
              <View className="flex-row items-center justify-center">
                <Text className="text-[14px] text-slate-500 dark:text-slate-400 font-medium">
                  Already have an account?{" "}
                </Text>
                <Pressable
                  onPress={handleLoginPress}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel="Sign in to existing account"
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "800",
                      color: C.green,
                      letterSpacing: 0.1,
                    }}
                  >
                    Sign In
                  </Text>
                </Pressable>
              </View>
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}