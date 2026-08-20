import React, { useEffect, useState } from "react";
import { View, Text, Pressable, Platform } from "react-native";
import { BlurView } from "expo-blur";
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
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * AnimatedTabularStat
 * Smooth count-up animation for numbers on frosted glass
 */
function AnimatedTabularStat({ targetValue = 0, color = "#FFFFFF" }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 800;
    const steps = 20;
    const stepDuration = duration / steps;
    const increment = (targetValue - start) / steps;

    const timer = setInterval(() => {
      start += increment;
      if (
        (increment >= 0 && start >= targetValue) ||
        (increment < 0 && start <= targetValue)
      ) {
        setDisplayValue(targetValue);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.round(start));
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [targetValue]);

  return (
    <Text
      style={{
        fontSize: 18,
        fontWeight: "900",
        color,
        fontVariant: ["tabular-nums"],
        letterSpacing: -0.3,
      }}
    >
      {String(displayValue).padStart(2, "0")}
    </Text>
  );
}

/**
 * AppointmentsHeroHeader
 * Direction A: Stats live directly inside the deep navy-to-teal hero header as a frosted-glass deck.
 * - Eliminates structural seams and overlapping cards
 * - Prioritizes immediate clinical clarity ("01 Upcoming") alongside historical bookkeeping
 * - Cohesive frosted-glass language matching Back and Notification buttons
 */
export function AppointmentsHeroHeader({
  insets,
  scrollY,
  stats = { total: 0, completed: 0, upcoming: 0, cancelled: 0 },
  unreadCount = 1,
  onBack,
  onNotificationPress,
}) {
  const pulse = useSharedValue(1);
  const backScale = useSharedValue(1);
  const notifScale = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.25, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const badgePulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const backAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: backScale.value }],
  }));

  const notifAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: notifScale.value }],
  }));

  const handlePressIn = (val) => {
    val.value = withSpring(0.92, { damping: 10, stiffness: 350 });
  };
  const handlePressOut = (val) => {
    val.value = withSpring(1, { damping: 10, stiffness: 350 });
  };

  const handleBack = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    if (onBack) onBack();
  };

  const handleNotifications = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    if (onNotificationPress) onNotificationPress();
  };

  // Scroll parallax effect
  const heroAnimatedStyle = useAnimatedStyle(() => {
    if (!scrollY) return {};
    const translateY = interpolate(
      scrollY.value,
      [0, 200],
      [0, -25],
      Extrapolation.CLAMP
    );
    return {
      transform: [{ translateY }],
    };
  });

  const STATS_DATA = [
    {
      id: "upcoming",
      label: "Upcoming",
      value: stats.upcoming || 0,
      color: "#FDE68A",
      dotColor: "#F59E0B",
      isPrimary: true,
    },
    {
      id: "completed",
      label: "Completed",
      value: stats.completed || 0,
      color: "#A7F3D0",
      dotColor: "#0FA37F",
      isPrimary: false,
    },
    {
      id: "total",
      label: "Total",
      value: stats.total || 0,
      color: "#FFFFFF",
      dotColor: "#93C5FD",
      isPrimary: false,
    },
    {
      id: "cancelled",
      label: "Cancelled",
      value: stats.cancelled || 0,
      color: "rgba(255, 255, 255, 0.65)",
      dotColor: "#FDA4AF",
      isPrimary: false,
    },
  ];

  return (
    <View className="relative w-full overflow-hidden">
      <Animated.View style={heroAnimatedStyle}>
        <LinearGradient
          colors={["#061536", "#092C5E", "#0B5B66", "#0FA37F"]}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={{
            paddingTop: insets.top + 12,
            paddingBottom: 22,
            paddingHorizontal: 18,
            borderBottomLeftRadius: 32,
            borderBottomRightRadius: 32,
          }}
        >
          {/* Animated Background Mesh Glow Discs */}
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

          {/* Navigation & Title Bar */}
          <View className="flex-row items-center justify-between mb-4">
            {/* Frosted Back Button */}
            <AnimatedPressable
              onPressIn={() => handlePressIn(backScale)}
              onPressOut={() => handlePressOut(backScale)}
              onPress={handleBack}
              style={backAnimatedStyle}
              accessible
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              {Platform.OS === "ios" ? (
                <BlurView
                  intensity={40}
                  tint="dark"
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 21,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1,
                    borderColor: "rgba(255, 255, 255, 0.25)",
                    overflow: "hidden",
                  }}
                >
                  <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
                </BlurView>
              ) : (
                <View
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 21,
                    backgroundColor: "rgba(6, 21, 54, 0.55)",
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1,
                    borderColor: "rgba(255, 255, 255, 0.25)",
                  }}
                >
                  <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
                </View>
              )}
            </AnimatedPressable>

            {/* Title Block */}
            <View className="flex-1 mx-3.5">
              <Text className="text-[10px] font-extrabold text-teal-300 uppercase tracking-[1.6px]">
                MY HEALTH
              </Text>
              <Text className="text-[24px] font-black text-white tracking-tight">
                Appointments
              </Text>
            </View>

            {/* Frosted Notification Bell */}
            <AnimatedPressable
              onPressIn={() => handlePressIn(notifScale)}
              onPressOut={() => handlePressOut(notifScale)}
              onPress={handleNotifications}
              style={notifAnimatedStyle}
              accessible
              accessibilityRole="button"
              accessibilityLabel="View notifications"
            >
              {Platform.OS === "ios" ? (
                <BlurView
                  intensity={40}
                  tint="dark"
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 21,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1,
                    borderColor: "rgba(255, 255, 255, 0.25)",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <Feather name="bell" size={18} color="#FFFFFF" />
                  {unreadCount > 0 && (
                    <Animated.View
                      style={[
                        badgePulseStyle,
                        {
                          position: "absolute",
                          top: 8,
                          right: 8,
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: "#F59E0B",
                          borderWidth: 1.5,
                          borderColor: "#061536",
                        },
                      ]}
                    />
                  )}
                </BlurView>
              ) : (
                <View
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 21,
                    backgroundColor: "rgba(6, 21, 54, 0.55)",
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1,
                    borderColor: "rgba(255, 255, 255, 0.25)",
                    position: "relative",
                  }}
                >
                  <Feather name="bell" size={18} color="#FFFFFF" />
                  {unreadCount > 0 && (
                    <Animated.View
                      style={[
                        badgePulseStyle,
                        {
                          position: "absolute",
                          top: 8,
                          right: 8,
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: "#F59E0B",
                          borderWidth: 1.5,
                          borderColor: "#061536",
                        },
                      ]}
                    />
                  )}
                </View>
              )}
            </AnimatedPressable>
          </View>

          {/* Integrated Frosted-Glass Metrics Deck */}
          <View
            style={{
              borderRadius: 20,
              overflow: "hidden",
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.2)",
              backgroundColor: "rgba(255, 255, 255, 0.12)",
            }}
          >
            {Platform.OS === "ios" ? (
              <BlurView
                intensity={35}
                tint="dark"
                style={{
                  flexDirection: "row",
                  paddingVertical: 12,
                  paddingHorizontal: 6,
                }}
              >
                {STATS_DATA.map((item, i) => (
                  <View
                    key={item.id}
                    className="flex-1 items-center px-1"
                    style={{
                      borderRightWidth: i < STATS_DATA.length - 1 ? 1 : 0,
                      borderRightColor: "rgba(255, 255, 255, 0.14)",
                    }}
                  >
                    <View className="flex-row items-center gap-1 mb-0.5">
                      <View
                        style={{
                          width: 5,
                          height: 5,
                          borderRadius: 2.5,
                          backgroundColor: item.dotColor,
                        }}
                      />
                      <Text
                        style={{
                          fontSize: 9.5,
                          fontWeight: "800",
                          color: "rgba(255, 255, 255, 0.75)",
                          textTransform: "uppercase",
                          letterSpacing: 0.5,
                        }}
                      >
                        {item.label}
                      </Text>
                    </View>

                    <AnimatedTabularStat targetValue={item.value} color={item.color} />
                  </View>
                ))}
              </BlurView>
            ) : (
              <View
                style={{
                  flexDirection: "row",
                  paddingVertical: 12,
                  paddingHorizontal: 6,
                  backgroundColor: "rgba(6, 21, 54, 0.35)",
                }}
              >
                {STATS_DATA.map((item, i) => (
                  <View
                    key={item.id}
                    className="flex-1 items-center px-1"
                    style={{
                      borderRightWidth: i < STATS_DATA.length - 1 ? 1 : 0,
                      borderRightColor: "rgba(255, 255, 255, 0.14)",
                    }}
                  >
                    <View className="flex-row items-center gap-1 mb-0.5">
                      <View
                        style={{
                          width: 5,
                          height: 5,
                          borderRadius: 2.5,
                          backgroundColor: item.dotColor,
                        }}
                      />
                      <Text
                        style={{
                          fontSize: 9.5,
                          fontWeight: "800",
                          color: "rgba(255, 255, 255, 0.75)",
                          textTransform: "uppercase",
                          letterSpacing: 0.5,
                        }}
                      >
                        {item.label}
                      </Text>
                    </View>

                    <AnimatedTabularStat targetValue={item.value} color={item.color} />
                  </View>
                ))}
              </View>
            )}
          </View>
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

export default AppointmentsHeroHeader;
