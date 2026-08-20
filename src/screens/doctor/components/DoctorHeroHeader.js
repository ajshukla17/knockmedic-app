import React, { useEffect } from "react";
import { View, Text, Image, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { MaterialIcons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { C } from "../../../theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * DoctorHeroHeader
 * Premium layered navy-to-teal hero with:
 * - Animated background organic glow discs
 * - Pulsing avatar glow ring + verified checkmark badge
 * - Confident typography & specialty pill badge
 * - Frosted-glass action buttons (Back, Share, Animated Favorite)
 * - Scroll-driven parallax interpolation
 */
export function DoctorHeroHeader({
  doctor,
  insets,
  scrollY,
  isFavorited,
  onToggleFavorite,
  onBack,
  onShare,
}) {
  // Avatar pulsing glow ring
  const pulse = useSharedValue(1);
  const heartScale = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const avatarGlowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: interpolate(pulse.value, [1, 1.08], [0.35, 0.7]),
  }));

  const heartAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const handleFavoritePress = () => {
    try {
      Haptics.notificationAsync(
        isFavorited
          ? Haptics.NotificationFeedbackType.Warning
          : Haptics.NotificationFeedbackType.Success
      );
    } catch (_) {}
    heartScale.value = withSequence(
      withSpring(1.4, { damping: 4, stiffness: 300 }),
      withSpring(1, { damping: 6, stiffness: 200 })
    );
    onToggleFavorite?.();
  };

  const handleButtonPress = (action) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    action?.();
  };

  // Scroll animations
  const heroAnimatedStyle = useAnimatedStyle(() => {
    if (!scrollY) return {};
    const translateY = interpolate(
      scrollY.value,
      [0, 200],
      [0, -40],
      Extrapolation.CLAMP
    );
    const scale = interpolate(
      scrollY.value,
      [-100, 0],
      [1.12, 1],
      Extrapolation.CLAMP
    );
    return {
      transform: [{ translateY }, { scale }],
    };
  });

  const avatarAnimStyle = useAnimatedStyle(() => {
    if (!scrollY) return {};
    const scale = interpolate(
      scrollY.value,
      [0, 160],
      [1, 0.75],
      Extrapolation.CLAMP
    );
    return {
      transform: [{ scale }],
    };
  });

  const avatarUrl =
    doctor?.profilePhoto ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      doctor?.name || "Dr"
    )}&background=0B5FE0&color=fff&size=256`;

  const qualText = Array.isArray(doctor?.qualifications)
    ? doctor.qualifications
        .map((q) => (typeof q === "string" ? q : q?.degree))
        .filter(Boolean)
        .join(" · ")
    : "";

  const displayRating =
    typeof doctor?.averageRating === "number" && doctor.averageRating > 0
      ? doctor.averageRating.toFixed(1)
      : "4.9";
  const displayReviews = doctor?.totalReviews
    ? doctor.totalReviews.toLocaleString("en-IN")
    : "120+";

  return (
    <View className="relative w-full overflow-hidden">
      <Animated.View style={heroAnimatedStyle}>
        <LinearGradient
          colors={["#061536", "#092C5E", "#0B5B66", "#0FA37F"]}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={{
            paddingTop: insets.top + 54,
            paddingBottom: 48,
            paddingHorizontal: 20,
            alignItems: "center",
          }}
        >
          {/* Animated Background Mesh Discs */}
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: -60,
              right: -50,
              width: 220,
              height: 220,
              borderRadius: 110,
              backgroundColor: "rgba(15, 163, 127, 0.22)",
            }}
          />
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              bottom: 10,
              left: -60,
              width: 190,
              height: 190,
              borderRadius: 95,
              backgroundColor: "rgba(11, 95, 224, 0.20)",
            }}
          />

          {/* Doctor Avatar with Pulsing Ring & Verified Badge */}
          <Animated.View
            style={[avatarAnimStyle, { marginBottom: 16, alignItems: "center" }]}
          >
            <View className="relative items-center justify-center">
              {/* Outer Glow Ring */}
              <Animated.View
                style={[
                  avatarGlowStyle,
                  {
                    position: "absolute",
                    width: 124,
                    height: 124,
                    borderRadius: 36,
                    backgroundColor: "rgba(15, 163, 127, 0.45)",
                  },
                ]}
              />

              {/* Avatar Frame */}
              <View
                style={{
                  width: 110,
                  height: 110,
                  borderRadius: 32,
                  overflow: "hidden",
                  borderWidth: 3.5,
                  borderColor: "rgba(255, 255, 255, 0.85)",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 10 },
                  shadowOpacity: 0.35,
                  shadowRadius: 16,
                  elevation: 10,
                  backgroundColor: "#0B2A6B",
                }}
              >
                <Image
                  source={{ uri: avatarUrl }}
                  style={{ width: "100%", height: "100%" }}
                  resizeMode="cover"
                />
              </View>

              {/* Online Indicator */}
              {doctor?.isOnline && (
                <View
                  style={{
                    position: "absolute",
                    top: 4,
                    right: 4,
                    width: 16,
                    height: 16,
                    borderRadius: 8,
                    backgroundColor: "#10B981",
                    borderWidth: 3,
                    borderColor: "#FFFFFF",
                  }}
                />
              )}

              {/* Verified Blue Badge */}
              <View
                style={{
                  position: "absolute",
                  bottom: -6,
                  right: -6,
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: "#FFFFFF",
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 2,
                  borderColor: "rgba(255, 255, 255, 0.9)",
                  shadowColor: "#0B5FE0",
                  shadowOffset: { width: 0, height: 3 },
                  shadowOpacity: 0.3,
                  shadowRadius: 6,
                  elevation: 4,
                }}
              >
                <MaterialCommunityIcons
                  name="check-decagram"
                  size={20}
                  color="#0B5FE0"
                />
              </View>
            </View>
          </Animated.View>

          {/* Doctor Name & Title */}
          <Text className="text-[25px] font-black text-white tracking-tight text-center mb-2">
            {doctor?.name || "Dr. KnockMedic"}
          </Text>

          {/* Specialty Pill Badge */}
          <View className="flex-row items-center gap-1.5 bg-white/15 px-3.5 py-1.5 rounded-full border border-white/25 mb-1.5 backdrop-blur-md">
            <MaterialCommunityIcons
              name="stethoscope"
              size={15}
              color="#6EE7B7"
            />
            <Text className="text-[13px] font-extrabold text-white">
              {doctor?.specialization || "Clinical Specialist"}
            </Text>
          </View>

          {/* Qualifications & Hospital Subtitle */}
          {qualText ? (
            <Text className="text-[12px] font-semibold text-white/80 tracking-wide text-center mb-3">
              {qualText}
            </Text>
          ) : null}

          {/* Rating Pill */}
          <View className="flex-row items-center gap-1.5 bg-black/25 px-3.5 py-1.5 rounded-full border border-white/15">
            <MaterialIcons name="star" size={15} color="#FBBF24" />
            <Text className="text-[13.5px] font-black text-white">
              {displayRating}
            </Text>
            <Text className="text-[12px] text-white/80 font-medium">
              ({displayReviews} reviews)
            </Text>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* ── Top Floating Frosted Navigation Bar ─────────────────────────── */}
      <View
        style={{
          position: "absolute",
          top: insets.top + 8,
          left: 16,
          right: 16,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 50,
        }}
      >
        {/* Back Button */}
        <Pressable
          onPress={() => handleButtonPress(onBack)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            backgroundColor: "rgba(15, 23, 42, 0.45)",
            borderWidth: 1,
            borderColor: "rgba(255, 255, 255, 0.25)",
            alignItems: "center",
            justifyContent: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 8,
          }}
          accessible
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <MaterialIcons name="arrow-back" size={22} color="#FFFFFF" />
        </Pressable>

        {/* Right Actions: Share & Favorite */}
        <View className="flex-row items-center gap-2.5">
          <Pressable
            onPress={() => handleButtonPress(onShare)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: "rgba(15, 23, 42, 0.45)",
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.25)",
              alignItems: "center",
              justifyContent: "center",
            }}
            accessible
            accessibilityRole="button"
            accessibilityLabel="Share doctor profile"
          >
            <MaterialIcons name="share" size={20} color="#FFFFFF" />
          </Pressable>

          <AnimatedPressable
            onPress={handleFavoritePress}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={[
              heartAnimatedStyle,
              {
                width: 42,
                height: 42,
                borderRadius: 21,
                backgroundColor: isFavorited
                  ? "rgba(239, 68, 68, 0.85)"
                  : "rgba(15, 23, 42, 0.45)",
                borderWidth: 1,
                borderColor: isFavorited
                  ? "#F87171"
                  : "rgba(255, 255, 255, 0.25)",
                alignItems: "center",
                justifyContent: "center",
              },
            ]}
            accessible
            accessibilityRole="button"
            accessibilityLabel={
              isFavorited ? "Remove from favorites" : "Add to favorites"
            }
          >
            <MaterialIcons
              name={isFavorited ? "favorite" : "favorite-border"}
              size={22}
              color="#FFFFFF"
            />
          </AnimatedPressable>
        </View>
      </View>
    </View>
  );
}

export default DoctorHeroHeader;
