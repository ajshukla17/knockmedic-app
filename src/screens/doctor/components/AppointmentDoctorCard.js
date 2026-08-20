import React, { useEffect } from "react";
import { View, Text, Image, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  withRepeat,
  withSequence,
} from "react-native-reanimated";
import { MaterialIcons, MaterialCommunityIcons } from "@expo/vector-icons";

const avatarFor = (doc) =>
  doc?.profilePhoto ||
  `https://ui-avatars.com/api/?name=${encodeURIComponent(
    doc?.name || "Dr"
  )}&background=0FA37F&color=fff&size=200`;

/**
 * AppointmentDoctorCard
 * Layered deep navy-to-teal hero card with verified badge,
 * frosted stat pills, and qualification credentials.
 */
export function AppointmentDoctorCard({ doctor }) {
  // Glow ring pulse animation
  const glowPulse = useSharedValue(1);
  const cardOpacity = useSharedValue(0);
  const cardTranslateY = useSharedValue(16);

  useEffect(() => {
    cardOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.quad) });
    cardTranslateY.value = withTiming(0, { duration: 500, easing: Easing.out(Easing.quad) });

    glowPulse.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 1600, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const cardAnimatedStyle = useAnimatedStyle(() => {
    "worklet";
    return {
      opacity: cardOpacity.value,
      transform: [{ translateY: cardTranslateY.value }],
    };
  });

  const ratingVal =
    typeof doctor?.averageRating === "number" && doctor.averageRating > 0
      ? doctor.averageRating.toFixed(1)
      : "4.9";
  const expVal = doctor?.experience ? `${doctor.experience}+` : "10+";
  const patientsVal = doctor?.totalAppointments
    ? doctor.totalAppointments >= 1000
      ? `${(doctor.totalAppointments / 1000).toFixed(0)}k+`
      : `${doctor.totalAppointments}+`
    : "3k+";

  const qualText = Array.isArray(doctor?.qualifications)
    ? doctor.qualifications
        .map((q) => (typeof q === "string" ? q : q?.degree))
        .filter(Boolean)
        .join(" · ")
    : "MBBS, MD";

  return (
    <Animated.View style={cardAnimatedStyle} className="w-full px-4 mb-4">
      <View
        style={{
          borderRadius: 26,
          overflow: "hidden",
          borderWidth: 1.5,
          borderColor: "rgba(255, 255, 255, 0.12)",
          shadowColor: "#051630",
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.22,
          shadowRadius: 20,
          elevation: 8,
        }}
      >
        {/* Layered Multi-stop Gradient */}
        <LinearGradient
          colors={["#071938", "#0B2D3D", "#072422"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ padding: 20 }}
        >
          {/* Ambient Organic Glow Circles */}
          <View
            style={{
              position: "absolute",
              top: -30,
              right: -30,
              width: 140,
              height: 140,
              borderRadius: 70,
              backgroundColor: "rgba(15, 163, 127, 0.14)",
            }}
          />
          <View
            style={{
              position: "absolute",
              bottom: -40,
              left: 40,
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: "rgba(11, 95, 224, 0.12)",
            }}
          />

          {/* Top Doctor Profile Row */}
          <View className="flex-row items-center gap-4 mb-4">
            {/* Avatar with Verified Glow Ring */}
            <View className="relative">
              <View
                style={{
                  width: 82,
                  height: 82,
                  borderRadius: 24,
                  overflow: "hidden",
                  borderWidth: 2,
                  borderColor: "rgba(255, 255, 255, 0.35)",
                  backgroundColor: "#0D254C",
                  shadowColor: "#0FA37F",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 10,
                  elevation: 4,
                }}
              >
                <Image
                  source={{ uri: avatarFor(doctor) }}
                  style={{ width: "100%", height: "100%" }}
                  resizeMode="cover"
                />
              </View>

              {/* Verified Checkmark Badge */}
              <View
                style={{
                  position: "absolute",
                  bottom: -3,
                  right: -3,
                  width: 24,
                  height: 24,
                  borderRadius: 12,
                  backgroundColor: "#0FA37F",
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 2,
                  borderColor: "#071938",
                  shadowColor: "#0FA37F",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.5,
                  shadowRadius: 4,
                  elevation: 3,
                }}
              >
                <MaterialIcons name="check" size={13} color="#FFFFFF" />
              </View>
            </View>

            {/* Doctor Info & Specialty */}
            <View className="flex-1">
              <View className="flex-row items-center gap-2 mb-1">
                <View
                  style={{
                    backgroundColor: "rgba(15, 163, 127, 0.22)",
                    paddingHorizontal: 8,
                    paddingVertical: 2.5,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: "rgba(15, 163, 127, 0.4)",
                  }}
                >
                  <Text className="text-[10px] font-black text-[#34D399] uppercase tracking-wider">
                    ★ Top Specialist
                  </Text>
                </View>
              </View>

              <Text
                numberOfLines={1}
                className="text-[19px] font-black text-white tracking-tight mb-0.5"
              >
                {doctor?.name || "Doctor Consultation"}
              </Text>

              <Text
                numberOfLines={1}
                className="text-[13px] font-semibold text-slate-300 mb-1"
              >
                {doctor?.specialization || "General Physician"}
              </Text>

              <View className="flex-row items-center gap-1.5">
                <MaterialCommunityIcons
                  name="hospital-building"
                  size={13}
                  color="#94A3B8"
                />
                <Text
                  numberOfLines={1}
                  className="text-[11.5px] font-medium text-slate-400 flex-1"
                >
                  {doctor?.clinicName || "KnockMedic Care Center"}
                </Text>
              </View>
            </View>
          </View>

          {/* Frosted Credibility Stats Bar */}
          <View
            style={{
              flexDirection: "row",
              gap: 8,
              backgroundColor: "rgba(255, 255, 255, 0.08)",
              borderRadius: 16,
              padding: 10,
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.1)",
              marginBottom: 12,
            }}
          >
            {[
              { label: "Rating", val: `${ratingVal} ★`, icon: "star", color: "#F59E0B" },
              { label: "Experience", val: `${expVal} Yrs`, icon: "workspace-premium", color: "#34D399" },
              { label: "Patients", val: `${patientsVal}`, icon: "people", color: "#60A5FA" },
            ].map((stat, i) => (
              <View
                key={stat.label}
                style={{
                  flex: 1,
                  alignItems: "center",
                  borderRightWidth: i < 2 ? 1 : 0,
                  borderRightColor: "rgba(255, 255, 255, 0.08)",
                }}
              >
                <View className="flex-row items-center gap-1 mb-0.5">
                  <MaterialIcons name={stat.icon} size={12} color={stat.color} />
                  <Text className="text-[14px] font-black text-white">
                    {stat.val}
                  </Text>
                </View>
                <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {stat.label}
                </Text>
              </View>
            ))}
          </View>

          {/* Bottom Row: Reviews & Qualifications */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: 10,
              borderTopWidth: 1,
              borderTopColor: "rgba(255, 255, 255, 0.08)",
            }}
          >
            <View className="flex-row items-center gap-1.5">
              <MaterialIcons name="verified" size={13} color="#34D399" />
              <Text className="text-[11px] font-bold text-slate-300">
                {doctor?.totalReviews
                  ? `${doctor.totalReviews} verified patient reviews`
                  : "Verified Clinical Practice"}
              </Text>
            </View>

            <Text
              numberOfLines={1}
              style={{ maxWidth: "45%" }}
              className="text-[11px] font-semibold text-slate-400 text-right"
            >
              {qualText}
            </Text>
          </View>
        </LinearGradient>
      </View>
    </Animated.View>
  );
}

export default AppointmentDoctorCard;
