import React from "react";
import { View, Text, Pressable, ActivityIndicator, Platform } from "react-native";
import Svg, { Path } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { C } from "../../../theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Precise multi-color Google SVG
const GoogleIcon = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path fill="#4285F4" d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z" />
    <Path fill="#34A853" d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z" />
    <Path fill="#FBBC05" d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24s.85 6.91 2.34 9.88l7.35-5.7z" />
    <Path fill="#EA4335" d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z" />
  </Svg>
);

// Precise Apple SVG
const AppleIcon = ({ size = 20, color = "#FFFFFF" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      fill={color}
      d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.4 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.44zm4.565 15.71c-.03.09-.46 1.6-1.53 3.16-.923 1.35-1.88 2.69-3.39 2.72-1.483.03-1.96-.88-3.654-.88-1.693 0-2.223.85-3.627.91-1.458.06-2.567-1.46-3.498-2.81-1.904-2.75-3.36-7.79-1.406-11.19.97-1.68 2.706-2.75 4.593-2.78 1.43-.03 2.78.96 3.654.96.874 0 2.515-1.19 4.24-1.01.72.03 2.75.29 4.05 2.19-.104.07-2.42 1.42-2.39 4.24.03 3.37 2.96 4.49 2.99 4.5z"
    />
  </Svg>
);

function SocialButton({
  label,
  icon,
  onPress,
  loading = false,
  disabled = false,
  variant = "google",
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (disabled || loading) return;
    scale.value = withSpring(0.97, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const handlePress = () => {
    if (disabled || loading) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    onPress?.();
  };

  const isDark = variant === "apple";

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      disabled={disabled || loading}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`Sign in with ${label}`}
      style={[
        animatedStyle,
        {
          flex: 1,
          height: 52,
          borderRadius: 16,
          borderWidth: isDark ? 0 : 1.5,
          borderColor: "#E2E8F0",
          backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          shadowColor: isDark ? "#0F172A" : "#64748B",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: isDark ? 0.2 : 0.06,
          shadowRadius: 8,
          elevation: isDark ? 3 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isDark ? "#FFFFFF" : C.green} size="small" />
      ) : (
        <View className="flex-row items-center justify-center">
          {icon}
          <Text
            style={{
              marginLeft: 9,
              fontSize: 14.5,
              fontWeight: "700",
              color: isDark ? "#FFFFFF" : C.ink,
              letterSpacing: 0.1,
            }}
          >
            {label}
          </Text>
        </View>
      )}
    </AnimatedPressable>
  );
}

/**
 * SocialAuthButtons
 * Elegant gradient fading divider + tactile Google & Apple sign-in buttons.
 */
export function SocialAuthButtons({
  onGooglePress,
  onApplePress,
  loadingAction,
  disabled = false,
}) {
  return (
    <View className="w-full mt-5">
      {/* Elegant Fading Gradient Divider */}
      <View className="flex-row items-center justify-center my-4">
        <LinearGradient
          colors={["rgba(226,232,240,0)", "rgba(203,213,225,0.8)", "rgba(148,163,184,0.4)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          className="flex-1 h-[1px]"
        />
        <Text
          style={{
            marginHorizontal: 12,
            fontSize: 11,
            fontWeight: "800",
            color: "#94A3B8",
            letterSpacing: 1,
          }}
        >
          OR CONTINUE WITH
        </Text>
        <LinearGradient
          colors={["rgba(148,163,184,0.4)", "rgba(203,213,225,0.8)", "rgba(226,232,240,0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          className="flex-1 h-[1px]"
        />
      </View>

      {/* Social Button Grid */}
      <View className="flex-row gap-3">
        <SocialButton
          label="Google"
          icon={<GoogleIcon size={20} />}
          variant="google"
          onPress={onGooglePress}
          loading={loadingAction === "google"}
          disabled={disabled}
        />
        <SocialButton
          label="Apple"
          icon={<AppleIcon size={20} color="#FFFFFF" />}
          variant="apple"
          onPress={onApplePress}
          loading={loadingAction === "apple"}
          disabled={disabled}
        />
      </View>
    </View>
  );
}

export default SocialAuthButtons;
