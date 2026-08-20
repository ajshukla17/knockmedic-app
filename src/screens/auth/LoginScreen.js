/**
 * LoginScreen.js — KnockMedic Patient App
 * 
 * Premium, modern, and trustworthy authentication screen engineered with:
 * - Soft teal-to-mint organic mesh gradient with optical blur diffusion
 * - Reanimated 4 entrance sequences for logo, header, card, and security badge
 * - Segmented sliding pill control for Email vs Phone OTP switching
 * - High-craft floating label inputs with teal glow focus transitions
 * - Tactile press-scale CTAs with haptic feedback (expo-haptics)
 * - Pulsing end-to-end encryption trust badge
 * - Complete modularity with NativeWind v4 styling & dark-mode compatibility
 */

import React, { useState, useEffect, useRef } from "react";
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
import LoginTabs from "./components/LoginTabs";
import EmailForm from "./components/EmailForm";
import PhoneOTPForm from "./components/PhoneOTPForm";
import SocialAuthButtons from "./components/SocialAuthButtons";
import TrustBadge from "./components/TrustBadge";

export default function LoginScreen({ navigation }) {
  const {
    loginWithEmail,
    loginWithGoogle,
    loginWithApple,
    sendOtp,
    verifyOtp,
  } = useAuth();

  const { height: winHeight } = useWindowDimensions();
  // Responsive vertical spacing scale based on 8pt grid
  const vPadding = Math.max(16, Math.min(32, winHeight * 0.025));

  // ── State Management ────────────────────────────────────────────────────────
  const [loginMode, setLoginMode] = useState("email"); // 'email' | 'otp'
  const [otpStep, setOtpStep]     = useState("phone"); // 'phone' | 'verify'

  // Email form state
  const [email, setEmail]               = useState("");
  const [password, setPassword]         = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Phone OTP state
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpCode, setOtpCode]         = useState(["", "", "", "", "", ""]);
  const otpRefs = useRef([...Array(6)].map(() => React.createRef()));
  const [resendTimer, setResendTimer] = useState(0);

  // Async action status
  const [loadingAction, setLoadingAction] = useState(null); // 'email' | 'google' | 'apple' | 'otp' | 'verify'
  const isLoading = loadingAction !== null;

  // ── Reanimated Entrance Animations ──────────────────────────────────────────
  // 1. Logo entrance: Fade + confident spring scale
  const logoOpacity = useSharedValue(0);
  const logoScale   = useSharedValue(0.85);

  // 2. Header text entrance: Fade + gentle upward slide
  const headerOpacity = useSharedValue(0);
  const headerSlideY  = useSharedValue(20);

  // 3. Card entrance: Fade + upward slide with cubic ease
  const cardOpacity = useSharedValue(0);
  const cardSlideY  = useSharedValue(30);

  // 4. Trust badge entrance
  const footerOpacity = useSharedValue(0);

  useEffect(() => {
    // Logo entrance
    logoOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.quad) });
    logoScale.value   = withSpring(1, { damping: 14, stiffness: 180 });

    // Header staggered entrance (100ms offset)
    setTimeout(() => {
      headerOpacity.value = withTiming(1, { duration: 450, easing: Easing.out(Easing.quad) });
      headerSlideY.value  = withTiming(0, { duration: 450, easing: Easing.out(Easing.quad) });
    }, 100);

    // Form Card staggered entrance (200ms offset)
    setTimeout(() => {
      cardOpacity.value = withTiming(1, { duration: 550, easing: Easing.out(Easing.cubic) });
      cardSlideY.value  = withTiming(0, { duration: 550, easing: Easing.out(Easing.cubic) });
    }, 200);

    // Footer badge entrance (350ms offset)
    setTimeout(() => {
      footerOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.quad) });
    }, 350);
  }, []);

  // Animated styles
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

  // ── OTP Resend Countdown Timer ──────────────────────────────────────────────
  useEffect(() => {
    if (resendTimer > 0) {
      const interval = setTimeout(() => setResendTimer((t) => t - 1), 1000);
      return () => clearTimeout(interval);
    }
  }, [resendTimer]);

  // ── Tab Switching Logic ─────────────────────────────────────────────────────
  const handleTabSwitch = (mode) => {
    if (mode === loginMode) return;
    setLoginMode(mode);
    setOtpStep("phone");
    setOtpCode(["", "", "", "", "", ""]);
    setPhoneNumber("");
  };

  // ── Auth Handlers ───────────────────────────────────────────────────────────
  const handleEmailLogin = async () => {
    if (!email.trim() || !password.trim()) return;
    try {
      setLoadingAction("email");
      await loginWithEmail(email.trim(), password);
      // Upon success, RootNavigator transitions to MainNavigator automatically.
    } catch (error) {
      Alert.alert("Sign In Failed", error.message || "Invalid email or password.");
    } finally {
      setLoadingAction(null);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoadingAction("google");
      await loginWithGoogle();
    } catch (error) {
      if (!error.message?.includes("cancelled")) {
        Alert.alert("Google Sign-In Failed", error.message || "Could not complete Google Sign-In.");
      }
    } finally {
      setLoadingAction(null);
    }
  };

  const handleAppleLogin = async () => {
    try {
      setLoadingAction("apple");
      await loginWithApple();
    } catch (error) {
      if (!error.message?.includes("cancelled")) {
        Alert.alert("Apple Sign-In Failed", error.message || "Could not complete Apple Sign-In.");
      }
    } finally {
      setLoadingAction(null);
    }
  };

  const handleSendOtp = async () => {
    const cleanPhone = phoneNumber.replace(/\D/g, "");
    if (cleanPhone.length !== 10) return;
    const formatted = `+91${cleanPhone}`;
    try {
      setLoadingAction("otp");
      await sendOtp(formatted);
      setOtpStep("verify");
      setResendTimer(30);
    } catch (error) {
      Alert.alert("OTP Request Failed", error.message || "Unable to send verification SMS.");
    } finally {
      setLoadingAction(null);
    }
  };

  const handleVerifyOtp = async () => {
    const code = otpCode.join("");
    if (code.length < 6) return;
    try {
      setLoadingAction("verify");
      await verifyOtp(code);
    } catch (error) {
      Alert.alert("Invalid Verification Code", error.message || "Please check the 6-digit code.");
      setOtpCode(["", "", "", "", "", ""]);
      otpRefs.current[0]?.current?.focus();
    } finally {
      setLoadingAction(null);
    }
  };

  const handleOtpChange = (text, index) => {
    const digit = text.replace(/\D/g, "").slice(-1);
    const nextCode = [...otpCode];
    nextCode[index] = digit;
    setOtpCode(nextCode);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.current?.focus();
    }
  };

  const handleOtpKeyPress = (e, index) => {
    if (e.nativeEvent.key === "Backspace" && !otpCode[index] && index > 0) {
      otpRefs.current[index - 1]?.current?.focus();
    }
  };

  const handleForgotPasswordPress = () => {
    Alert.alert(
      "Reset Password",
      "Please contact support or sign in via Phone OTP to securely access your account."
    );
  };

  const handleCreateAccountPress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    navigation.navigate("CreateAccount");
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
          {/* ── 1. HEADER & BRANDING ───────────────────────────────────────── */}
          <View className="items-center mb-6">
            {/* Animated Logo */}
            <Animated.View style={logoAnimatedStyle} className="items-center mb-2.5">
              <KnockMedicLogo markSize={50} fontSize={28} showTagline />
            </Animated.View>

            {/* Tightened Header Typography */}
            <Animated.View style={headerAnimatedStyle} className="items-center mt-1 px-2">
              <Text className="text-[28px] font-black tracking-tight text-slate-900 dark:text-white text-center leading-8 mb-1.5">
                Welcome back
              </Text>
              <Text className="text-[14px] text-slate-500 dark:text-slate-400 font-medium text-center leading-5 max-w-[320px]">
                Sign in to continue your healthcare journey with the care you trust.
              </Text>
            </Animated.View>
          </View>

          {/* ── 2. ELEVATED FORM CARD (Glassmorphism + Multi-tier Elevation) ─── */}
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
            {/* Tab Switcher */}
            <LoginTabs
              activeMode={loginMode}
              onTabChange={handleTabSwitch}
            />

            {/* Email / Password Mode */}
            {loginMode === "email" && (
              <EmailForm
                email={email}
                setEmail={setEmail}
                password={password}
                setPassword={setPassword}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                onSubmit={handleEmailLogin}
                onForgotPassword={handleForgotPasswordPress}
                loading={loadingAction === "email"}
              />
            )}

            {/* Phone OTP Mode */}
            {loginMode === "otp" && (
              <PhoneOTPForm
                step={otpStep}
                phoneNumber={phoneNumber}
                setPhoneNumber={setPhoneNumber}
                otpCode={otpCode}
                handleOtpChange={handleOtpChange}
                handleOtpKeyPress={handleOtpKeyPress}
                otpRefs={otpRefs}
                resendTimer={resendTimer}
                onSendOtp={handleSendOtp}
                onVerifyOtp={handleVerifyOtp}
                onResendOtp={handleSendOtp}
                onChangeNumber={() => {
                  setOtpStep("phone");
                  setOtpCode(["", "", "", "", "", ""]);
                }}
                loadingAction={loadingAction}
              />
            )}

            {/* Social Authentication */}
            <SocialAuthButtons
              onGooglePress={handleGoogleLogin}
              onApplePress={handleAppleLogin}
              loadingAction={loadingAction}
              disabled={isLoading}
            />
          </Animated.View>

          {/* ── 3. TRUST BADGE ─────────────────────────────────────────────── */}
          <Animated.View style={footerAnimatedStyle} className="items-center">
            <TrustBadge />
          </Animated.View>

          {/* ── 4. FOOTER: CREATE ACCOUNT LINK ─────────────────────────────── */}
          <Animated.View
            style={footerAnimatedStyle}
            className="mt-6 pt-4 border-t border-slate-200/80 dark:border-slate-800"
          >
            <View className="flex-row items-center justify-center">
              <Text className="text-[14px] text-slate-500 dark:text-slate-400 font-medium">
                Don't have an account?{" "}
              </Text>
              <Pressable
                onPress={handleCreateAccountPress}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessible
                accessibilityRole="button"
                accessibilityLabel="Create a new account"
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "800",
                    color: C.green,
                    letterSpacing: 0.1,
                  }}
                >
                  Create Account
                </Text>
              </Pressable>
            </View>
          </Animated.View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
