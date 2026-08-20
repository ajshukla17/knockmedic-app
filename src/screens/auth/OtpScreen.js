import React, { useState, useEffect, useRef } from "react";
import { View, Text, TextInput, TouchableOpacity, StatusBar, Keyboard, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Animated, { useSharedValue, useAnimatedStyle, withSequence, withTiming } from "react-native-reanimated";
import { useAuth } from "../../context/AuthContext";

export default function OTPScreen({ navigation, route }) {
  const { sendOtp, verifyOtp } = useAuth();

  const phoneNumber = route?.params?.phone || "";

  const [otp, setOtp]         = useState("");
  const [timer, setTimer]     = useState(30);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef(null);
  const shake    = useSharedValue(0);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer((p) => p - 1), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }],
  }));

  const triggerShake = () => {
    shake.value = withSequence(
      withTiming(-12, { duration: 50 }), withTiming(12, { duration: 50 }),
      withTiming(-12, { duration: 50 }), withTiming(12, { duration: 50 }),
      withTiming(0,   { duration: 50 })
    );
  };

  const handleVerify = async () => {
    Keyboard.dismiss();
    if (otp.length !== 6) {
      triggerShake();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    try {
      setLoading(true);
      await verifyOtp(otp);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.navigate("UpdateProfile");
    } catch (error) {
      triggerShake();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Wrong OTP", error.message);
      setOtp("");
    } finally {
      setLoading(false);
    }
  };

  const resendOTP = async () => {
    if (timer > 0) return;
    try {
      await sendOtp(phoneNumber);
      setTimer(30);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      Alert.alert("Resend Failed", error.message);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <StatusBar barStyle="dark-content" />

      <View style={{ flex: 1, paddingHorizontal: 24, justifyContent: "center" }}>
        {/* Logo */}
        <View style={{ alignItems: "center", marginBottom: 40 }}>
          <LinearGradient
            colors={["#2563EB", "#06B6D4"]}
            style={{ width: 112, height: 112, borderRadius: 56, alignItems: "center", justifyContent: "center" }}
          >
            <Text style={{ fontSize: 48, color: "#fff" }}>🏥</Text>
          </LinearGradient>
        </View>

        <Text style={{ fontSize: 28, fontWeight: "bold", color: "#0F172A", textAlign: "center" }}>Verify OTP</Text>
        <Text style={{ textAlign: "center", color: "#64748B", marginTop: 12, fontSize: 15 }}>
          Enter the 6-digit code sent to
        </Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ textAlign: "center", color: "#2563EB", fontWeight: "600", marginTop: 4 }}>
            {phoneNumber || "+91 XXXXXXXXXX"}
          </Text>
        </TouchableOpacity>

        {/* Hidden input */}
        <TextInput
          ref={inputRef}
          value={otp}
          onChangeText={(text) => setOtp(text.replace(/[^0-9]/g, ""))}
          keyboardType="number-pad"
          maxLength={6}
          style={{ position: "absolute", opacity: 0, width: 1, height: 1 }}
        />

        {/* OTP Boxes */}
        <TouchableOpacity activeOpacity={1} onPress={() => inputRef.current?.focus()}>
          <Animated.View style={[shakeStyle, { flexDirection: "row", justifyContent: "space-between", marginTop: 40 }]}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <View
                key={i}
                style={{
                  width: 52, height: 64, borderRadius: 16, borderWidth: 2,
                  alignItems: "center", justifyContent: "center",
                  borderColor: otp[i] ? "#2563EB" : "#E2E8F0",
                  backgroundColor: otp[i] ? "#EFF6FF" : "#fff",
                }}
              >
                <Text style={{ fontSize: 22, fontWeight: "bold", color: "#0F172A" }}>
                  {otp[i] || ""}
                </Text>
              </View>
            ))}
          </Animated.View>
        </TouchableOpacity>

        <Text style={{ textAlign: "center", color: "#64748B", marginTop: 32 }}>Resend code in</Text>
        <Text style={{ textAlign: "center", color: "#2563EB", fontWeight: "bold", fontSize: 18, marginTop: 4 }}>
          00:{timer.toString().padStart(2, "0")}
        </Text>

        <TouchableOpacity disabled={timer > 0} onPress={resendOTP}>
          <Text style={{ textAlign: "center", marginTop: 16, fontWeight: "600", color: timer > 0 ? "#94A3B8" : "#2563EB" }}>
            Resend OTP
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ textAlign: "center", color: "#64748B", marginTop: 8 }}>Change Phone Number</Text>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.9} onPress={handleVerify} disabled={loading} style={{ marginTop: 40 }}>
          <LinearGradient
            colors={["#2563EB", "#06B6D4"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={{ height: 64, borderRadius: 16, justifyContent: "center", alignItems: "center" }}
          >
            <Text style={{ color: "#fff", fontSize: 17, fontWeight: "bold" }}>
              {loading ? "Verifying…" : "Verify & Continue"}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        <Text style={{ textAlign: "center", color: "#94A3B8", marginTop: 40, fontSize: 13 }}>
          By continuing you agree to our
        </Text>
        <Text style={{ textAlign: "center", color: "#2563EB", fontSize: 13, marginTop: 4 }}>
          Terms & Privacy Policy
        </Text>
      </View>
    </View>
  );
}