/**
 * HospitalSearchScreen.jsx / Nearby_hos.js
 * KnockMedic — Find Hospitals Screen (Expert-Level UI/UX Pass)
 * React Native / Expo / Reanimated / JavaScript
 */

import React, { useState, useRef, useCallback, useEffect, useMemo } from "react";
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Modal,
  Dimensions,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  Linking,
  Platform,
  StyleSheet,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import {
  MaterialIcons,
  Ionicons,
  MaterialCommunityIcons,
  Feather,
} from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
  interpolate,
} from "react-native-reanimated";
import * as Location from "expo-location";
import * as Haptics from "expo-haptics";
import { useAuth } from "../../context/AuthContext";
import BottomNav from "../../components/BottomNav";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const DEFAULT_COORDS = { longitude: 77.5946, latitude: 12.9716 };

const formatAddress = (addr, fallback = "Bangalore") => {
  if (!addr) return fallback;
  if (typeof addr === "string") return addr;
  if (typeof addr === "object") {
    const parts = [addr.line1, addr.line2, addr.city, addr.state, addr.pincode].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : fallback;
  }
  return fallback;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const SPECIALTY_CHIPS = [
  "All",
  "Emergency",
  "Multi-Speciality",
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
];

const RADIUS_OPTIONS = [10, 25, 50];

// ─── Sub-component: Live Pulsing Status Dot ─────────────────────────────────
function LivePulseDot({ color = "#0FA37F" }) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.35, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: interpolate(pulse.value, [1, 1.35], [0.65, 1]),
  }));

  return (
    <Animated.View
      style={[
        animatedStyle,
        {
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: color,
        },
      ]}
    />
  );
}

// ─── Sub-component: Hospital Card (Clinical Pass Architecture) ───────────────
const HospitalCard = React.memo(({ hospital, onPress }) => {
  const [expandedSpecialties, setExpandedSpecialties] = useState(false);
  const cardScale = useSharedValue(1);
  const primaryBtnScale = useSharedValue(1);

  const imageUrl =
    hospital.imageUrl ||
    "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=800&auto=format&fit=crop&q=80";
  const availableBeds =
    hospital.totalAvailableBeds != null
      ? hospital.totalAvailableBeds
      : hospital.bedCount || 0;
  const ambulances = hospital.ambulanceCount || 0;

  const rawSpecialties = useMemo(() => {
    if (Array.isArray(hospital.specialties) && hospital.specialties.length > 0) {
      return hospital.specialties;
    }
    if (typeof hospital.specialty === "string") {
      return hospital.specialty.split(/[,•/]+/).map((s) => s.trim()).filter(Boolean);
    }
    return ["Emergency Medicine", "General Surgery", "Cardiology", "Orthopedics"];
  }, [hospital.specialties, hospital.specialty]);

  const displayedSpecialties = expandedSpecialties
    ? rawSpecialties
    : rawSpecialties.slice(0, 3);
  const hiddenCount = rawSpecialties.length - 3;

  const handleCardPressIn = () => {
    cardScale.value = withSpring(0.985, { damping: 10, stiffness: 350 });
  };
  const handleCardPressOut = () => {
    cardScale.value = withSpring(1, { damping: 10, stiffness: 350 });
  };

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  const primaryBtnAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: primaryBtnScale.value }],
  }));

  return (
    <Animated.View style={[cardAnimatedStyle, { marginBottom: 18 }]}>
      <AnimatedPressable
        onPressIn={handleCardPressIn}
        onPressOut={handleCardPressOut}
        onPress={() => {
          try {
            Haptics.selectionAsync();
          } catch (_) {}
          if (onPress) onPress(hospital);
        }}
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 24,
          overflow: "hidden",
          borderWidth: 1.5,
          borderColor: "rgba(226, 232, 240, 0.9)",
          shadowColor: "#0A1E4A",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.08,
          shadowRadius: 16,
          elevation: 4,
        }}
      >
        {/* ── 1. Photography Banner with Guaranteed Legibility Scrim ── */}
        <View style={{ width: "100%", height: 160, backgroundColor: "#061536", position: "relative" }}>
          <Image
            source={{ uri: imageUrl }}
            style={{ width: "100%", height: "100%" }}
            resizeMode="cover"
          />

          {/* Layered Gradient Scrim Overlay */}
          <LinearGradient
            colors={["rgba(6, 21, 54, 0.55)", "transparent", "rgba(6, 21, 54, 0.8)"]}
            style={StyleSheet.absoluteFillObject}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          />

          {/* Top-Left: Emergency / Open Now Frosted Badge */}
          <View
            style={{
              position: "absolute",
              top: 12,
              left: 12,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 99,
              backgroundColor: "rgba(6, 21, 54, 0.65)",
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.25)",
            }}
          >
            <LivePulseDot color={hospital.emergency ? "#34D399" : "#38BDF8"} />
            <Text style={{ fontSize: 11, fontWeight: "800", color: "#FFFFFF", letterSpacing: 0.2 }}>
              {hospital.emergency ? "24/7 Emergency" : "Open Now"}
            </Text>
          </View>

          {/* Top-Right: Frosted Rating Badge */}
          <View
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: 9,
              paddingVertical: 4.5,
              borderRadius: 99,
              backgroundColor: "rgba(6, 21, 54, 0.65)",
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.25)",
            }}
          >
            <Ionicons name="star" size={13} color="#F59E0B" />
            <Text style={{ fontSize: 11.5, fontWeight: "900", color: "#FFFFFF", fontVariant: ["tabular-nums"] }}>
              {hospital.rating || "4.8"}
            </Text>
          </View>

          {/* Bottom Overlay Info inside Hero */}
          <View style={{ position: "absolute", bottom: 10, left: 14, right: 14 }}>
            <Text style={{ fontSize: 17, fontWeight: "900", color: "#FFFFFF", letterSpacing: -0.2 }} numberOfLines={1}>
              {hospital.name}
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 }}>
              <Ionicons name="location-outline" size={12} color="rgba(255,255,255,0.85)" />
              <Text style={{ fontSize: 11.5, color: "rgba(255,255,255,0.85)", fontWeight: "600", flex: 1 }} numberOfLines={1}>
                {formatAddress(hospital.address, hospital.city || "Bangalore")} • {hospital.distance || "2.4 km away"}
              </Text>
            </View>
          </View>
        </View>

        {/* ── 2. Card Body Content ── */}
        <View style={{ padding: 14, paddingTop: 12 }}>
          {/* Expandable Specialty Chips */}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
            {displayedSpecialties.map((spec, i) => (
              <View
                key={`${spec}-${i}`}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 8,
                  paddingVertical: 3.5,
                  borderRadius: 8,
                  backgroundColor: "#F1F5F9",
                  borderWidth: 1,
                  borderColor: "#E2E8F0",
                }}
              >
                <Text style={{ fontSize: 10.5, fontWeight: "700", color: "#334155" }}>
                  {spec}
                </Text>
              </View>
            ))}

            {hiddenCount > 0 && !expandedSpecialties && (
              <TouchableOpacity
                onPress={() => {
                  try {
                    Haptics.selectionAsync();
                  } catch (_) {}
                  setExpandedSpecialties(true);
                }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 8,
                  paddingVertical: 3.5,
                  borderRadius: 8,
                  backgroundColor: "#EFF6FF",
                  borderWidth: 1,
                  borderColor: "#BFDBFE",
                }}
              >
                <Text style={{ fontSize: 10.5, fontWeight: "800", color: "#0B5FE0" }}>
                  +{hiddenCount} more
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Semantic Availability Telemetry Badges (Beds & Ambulance) */}
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
            {/* Beds Available */}
            <View
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
                paddingVertical: 6,
                paddingHorizontal: 9,
                borderRadius: 10,
                backgroundColor: availableBeds > 0 ? "#ECFDF5" : "#F8FAFC",
                borderWidth: 1,
                borderColor: availableBeds > 0 ? "#A7F3D0" : "#E2E8F0",
              }}
            >
              <MaterialCommunityIcons
                name="bed-outline"
                size={14}
                color={availableBeds > 0 ? "#0FA37F" : "#64748B"}
              />
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "800",
                  color: availableBeds > 0 ? "#0FA37F" : "#64748B",
                  flex: 1,
                }}
                numberOfLines={1}
              >
                {availableBeds > 0 ? `${availableBeds} Beds Avail.` : "Beds on Request"}
              </Text>
            </View>

            {/* Ambulance Readiness */}
            <View
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
                paddingVertical: 6,
                paddingHorizontal: 9,
                borderRadius: 10,
                backgroundColor: ambulances > 0 || hospital.ambulanceAvailable ? "#FFFBEB" : "#F8FAFC",
                borderWidth: 1,
                borderColor: ambulances > 0 || hospital.ambulanceAvailable ? "#FDE68A" : "#E2E8F0",
              }}
            >
              <MaterialCommunityIcons
                name="ambulance"
                size={14}
                color={ambulances > 0 || hospital.ambulanceAvailable ? "#D97706" : "#64748B"}
              />
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "800",
                  color: ambulances > 0 || hospital.ambulanceAvailable ? "#B45309" : "#64748B",
                  flex: 1,
                }}
                numberOfLines={1}
              >
                {ambulances > 0
                  ? `${ambulances} Ambulance${ambulances > 1 ? "s" : ""} Ready`
                  : hospital.ambulanceAvailable
                  ? "Ambulance 24/7"
                  : "No Ambulance"}
              </Text>
            </View>
          </View>

          {/* ── 3. Footer: ETA & Price ── */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: 10,
              borderTopWidth: 1,
              borderTopColor: "#F1F5F9",
              marginBottom: 10,
            }}
          >
            {/* ETA */}
            <View>
              <Text style={{ fontSize: 9.5, fontWeight: "800", color: "#64748B", textTransform: "uppercase", letterSpacing: 0.4 }}>
                Estimated Arrival
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 3.5, marginTop: 1 }}>
                <Ionicons name="navigate-circle" size={15} color="#0B5FE0" />
                <Text style={{ fontSize: 13.5, fontWeight: "900", color: "#0A1B3D", fontVariant: ["tabular-nums"] }}>
                  {hospital.eta || "~8 mins"}
                </Text>
              </View>
            </View>

            {/* Pricing / Tariff */}
            <View style={{ alignItems: "flex-end" }}>
              <Text style={{ fontSize: 9.5, fontWeight: "800", color: "#64748B", textTransform: "uppercase", letterSpacing: 0.4 }}>
                {hospital.minBedPrice ? "Bed Tariff" : "Consultation"}
              </Text>
              {hospital.minBedPrice ? (
                <Text style={{ fontSize: 14.5, fontWeight: "900", color: "#0B5FE0", fontVariant: ["tabular-nums"], marginTop: 1 }}>
                  From ₹{hospital.minBedPrice.toLocaleString("en-IN")}
                  <Text style={{ fontSize: 10.5, fontWeight: "600", color: "#64748B" }}>/day</Text>
                </Text>
              ) : (
                <Text style={{ fontSize: 14.5, fontWeight: "900", color: "#0FA37F", fontVariant: ["tabular-nums"], marginTop: 1 }}>
                  {hospital.consultationFee || "₹500"}
                </Text>
              )}
            </View>
          </View>

          {/* Primary View Hospital Action CTA */}
          <AnimatedPressable
            onPressIn={() => {
              primaryBtnScale.value = withSpring(0.96, { damping: 10, stiffness: 350 });
            }}
            onPressOut={() => {
              primaryBtnScale.value = withSpring(1, { damping: 10, stiffness: 350 });
            }}
            onPress={() => {
              try {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              } catch (_) {}
              if (onPress) onPress(hospital);
            }}
            style={[
              primaryBtnAnimatedStyle,
              {
                borderRadius: 14,
                overflow: "hidden",
                shadowColor: "#0B5FE0",
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.25,
                shadowRadius: 8,
                elevation: 3,
              },
            ]}
            accessible
            accessibilityRole="button"
            accessibilityLabel={`View ${hospital.name} details and beds`}
          >
            <LinearGradient
              colors={["#0B5FE0", "#0944A0"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                paddingVertical: 11,
                paddingHorizontal: 14,
              }}
            >
              <Text style={{ color: "#FFFFFF", fontSize: 13, fontWeight: "900", letterSpacing: 0.2 }}>
                View Hospital, Beds & Doctors
              </Text>
              <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
            </LinearGradient>
          </AnimatedPressable>
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
});

// ─── Sub-component: Hospital Detail Modal (Bottom Sheet) ──────────────────────
function HospitalModal({ hospital, visible, onClose, navigation }) {
  const insets = useSafeAreaInsets();

  if (!visible && !hospital) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: "rgba(6, 21, 54, 0.6)", justifyContent: "flex-end" }}>
        {/* Backdrop */}
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={onClose}
        />

        {/* Bottom Sheet Modal */}
        {hospital && (
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderTopLeftRadius: 30,
              borderTopRightRadius: 30,
              maxHeight: "88%",
              paddingBottom: insets.bottom + 16,
            }}
          >
            {/* Sheet Handle */}
            <View
              style={{
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: "#E2E8F0",
                alignSelf: "center",
                marginTop: 10,
              }}
            />

            {/* Modal Hero Header */}
            <LinearGradient
              colors={["#061536", "#092C5E", "#0B5B66"]}
              style={{ padding: 18, borderTopLeftRadius: 30, borderTopRightRadius: 30, marginTop: 6 }}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={{ fontSize: 10, fontWeight: "900", color: "#34D399", textTransform: "uppercase", letterSpacing: 1 }}>
                    ACCREDITED CLINICAL FACILITY
                  </Text>
                  <Text style={{ fontSize: 19, fontWeight: "900", color: "#FFFFFF", marginTop: 2 }}>
                    {hospital.name}
                  </Text>
                  <Text style={{ fontSize: 12, color: "rgba(255,255,255,0.8)", marginTop: 2 }}>
                    {formatAddress(hospital.address, hospital.city || "Bangalore")}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={onClose}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 17,
                    backgroundColor: "rgba(255,255,255,0.18)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="close" size={18} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </LinearGradient>

            <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
              {/* Quick Telemetry Bar */}
              <View style={{ flexDirection: "row", gap: 10, marginBottom: 16 }}>
                <View style={{ flex: 1, backgroundColor: "#F8FAFC", padding: 12, borderRadius: 14, borderWidth: 1, borderColor: "#E2E8F0", alignItems: "center" }}>
                  <Text style={{ fontSize: 15, fontWeight: "900", color: "#0B5FE0" }}>
                    {hospital.totalAvailableBeds != null ? hospital.totalAvailableBeds : "Available"}
                  </Text>
                  <Text style={{ fontSize: 10, fontWeight: "800", color: "#64748B", textTransform: "uppercase", marginTop: 2 }}>
                    Available Beds
                  </Text>
                </View>

                <View style={{ flex: 1, backgroundColor: "#F8FAFC", padding: 12, borderRadius: 14, borderWidth: 1, borderColor: "#E2E8F0", alignItems: "center" }}>
                  <Text style={{ fontSize: 15, fontWeight: "900", color: "#0FA37F" }}>
                    {hospital.rating || "4.8"} ★
                  </Text>
                  <Text style={{ fontSize: 10, fontWeight: "800", color: "#64748B", textTransform: "uppercase", marginTop: 2 }}>
                    Patient Rating
                  </Text>
                </View>

                <View style={{ flex: 1, backgroundColor: "#F8FAFC", padding: 12, borderRadius: 14, borderWidth: 1, borderColor: "#E2E8F0", alignItems: "center" }}>
                  <Text style={{ fontSize: 15, fontWeight: "900", color: "#D97706" }}>
                    {hospital.eta || "~8 mins"}
                  </Text>
                  <Text style={{ fontSize: 10, fontWeight: "800", color: "#64748B", textTransform: "uppercase", marginTop: 2 }}>
                    Drive ETA
                  </Text>
                </View>
              </View>

              {/* Action Buttons: Directions, Call, Book */}
              <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
                {hospital.phone && (
                  <TouchableOpacity
                    onPress={() => Linking.openURL(`tel:${hospital.phone}`)}
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 14,
                      backgroundColor: "#EFF6FF",
                      borderWidth: 1,
                      borderColor: "#BFDBFE",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons name="call" size={20} color="#0B5FE0" />
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  onPress={() => {
                    const query = encodeURIComponent(`${hospital.name} ${formatAddress(hospital.address, "")}`);
                    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
                  }}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    backgroundColor: "#EFF6FF",
                    borderWidth: 1,
                    borderColor: "#BFDBFE",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="navigate" size={20} color="#0B5FE0" />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    onClose();
                    if (navigation && navigation.navigate) {
                      navigation.navigate("DoctorsScreen", { hospitalId: hospital._id || hospital.id });
                    }
                  }}
                  style={{
                    flex: 1,
                    borderRadius: 14,
                    overflow: "hidden",
                  }}
                >
                  <LinearGradient
                    colors={["#0FA37F", "#0B8265"]}
                    style={{
                      height: 48,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                    }}
                  >
                    <Ionicons name="calendar-outline" size={17} color="#FFFFFF" />
                    <Text style={{ color: "#FFFFFF", fontSize: 13.5, fontWeight: "900" }}>
                      Book Consultation
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        )}
      </View>
    </Modal>
  );
}

// ─── MAIN FIND HOSPITALS SCREEN ──────────────────────────────────────────────
export default function HospitalSearchScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { api } = useAuth();

  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [coords, setCoords] = useState(DEFAULT_COORDS);
  const [locationAddress, setLocationAddress] = useState("Detecting location…");
  const [radiusKm, setRadiusKm] = useState(10);
  const [searchText, setSearchText] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const [selectedHospital, setSelectedHospital] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Debounced Search state
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchText);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchText]);

  // ── 1. Fetch Location & Nearby Hospitals ─────────────────────────────────
  const fetchHospitals = useCallback(
    async (customRadius = radiusKm, isPullRefresh = false) => {
      try {
        if (isPullRefresh) setRefreshing(true);
        else setLoading(true);
        setError(null);

        let currentCoords = coords;
        if (!isPullRefresh && coords === DEFAULT_COORDS) {
          try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status === "granted") {
              const pos = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
              });
              currentCoords = {
                longitude: pos.coords.longitude,
                latitude: pos.coords.latitude,
              };
              setCoords(currentCoords);

              try {
                const [place] = await Location.reverseGeocodeAsync(currentCoords);
                if (place) {
                  const desc = [place.name || place.street, place.city || place.subregion]
                    .filter(Boolean)
                    .join(", ");
                  setLocationAddress(desc || "Bangalore Area");
                }
              } catch (_) {
                setLocationAddress("Current GPS Location");
              }
            } else {
              setLocationAddress("Bangalore (Demo Area)");
            }
          } catch (_) {
            setLocationAddress("Bangalore Area");
          }
        }

        const params = {
          longitude: currentCoords.longitude,
          latitude: currentCoords.latitude,
          radius: customRadius,
          limit: 50,
        };

        if (debouncedSearch.trim()) {
          params.search = debouncedSearch.trim();
        }

        if (activeFilter && activeFilter !== "All") {
          if (activeFilter === "Emergency") {
            params.emergency = true;
          } else {
            params.specialty = activeFilter;
          }
        }

        const res = await api.get("/hospitals/nearby", { params });

        if (res.data && res.data.data && res.data.data.hospitals) {
          setHospitals(res.data.data.hospitals);
        } else if (Array.isArray(res.data && res.data.data)) {
          setHospitals(res.data.data);
        } else {
          setHospitals([]);
        }
      } catch (err) {
        const msg = (err.response && err.response.data && err.response.data.message) || err.message;
        setError(msg || "Failed to fetch nearby hospitals");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [api, coords, radiusKm, debouncedSearch, activeFilter]
  );

  useEffect(() => {
    fetchHospitals(radiusKm);
  }, [radiusKm, debouncedSearch, activeFilter]);

  const openModal = useCallback(
    async (hospital) => {
      setSelectedHospital(hospital);
      setModalVisible(true);

      try {
        const hid = hospital._id || hospital.id;
        if (hid) {
          const res = await api.get(`/hospitals/${hid}`);
          if (res.data && res.data.data && res.data.data.hospital) {
            setSelectedHospital((prev) => ({
              ...prev,
              ...res.data.data.hospital,
            }));
          }
        }
      } catch (_) {}
    },
    [api]
  );

  const closeModal = useCallback(() => {
    setModalVisible(false);
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <StatusBar barStyle="light-content" backgroundColor="#061536" translucent={false} />

      {/* ── 1. Hero Navy-to-Teal Gradient Header ── */}
      <View style={{ position: "relative", width: "100%", overflow: "hidden" }}>
        <LinearGradient
          colors={["#061536", "#092C5E", "#0B5B66", "#0FA37F"]}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={{
            paddingTop: insets.top + 10,
            paddingBottom: 18,
            paddingHorizontal: 18,
            borderBottomLeftRadius: 30,
            borderBottomRightRadius: 30,
          }}
        >
          {/* Animated Background Glow Discs */}
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: -60,
              right: -50,
              width: 220,
              height: 220,
              borderRadius: 110,
              backgroundColor: "rgba(15, 163, 127, 0.25)",
            }}
          />
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              bottom: 10,
              left: -50,
              width: 180,
              height: 180,
              borderRadius: 90,
              backgroundColor: "rgba(11, 95, 224, 0.20)",
            }}
          />

          {/* Navigation Bar */}
          <View className="flex-row items-center justify-between mb-2">
            {/* Frosted Back Button */}
            <TouchableOpacity
              onPress={() => {
                if (navigation && navigation.goBack) navigation.goBack();
              }}
              activeOpacity={0.8}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "rgba(6, 21, 54, 0.55)",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1.2,
                borderColor: "rgba(255, 255, 255, 0.28)",
              }}
              accessible
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="arrow-back" size={19} color="#FFFFFF" />
            </TouchableOpacity>

            {/* Title Block */}
            <View className="flex-1 mx-3">
              <Text className="text-[10px] font-extrabold text-teal-300 uppercase tracking-[1.6px]">
                EMERGENCY & INPATIENT
              </Text>
              <Text className="text-[22px] font-black text-white tracking-tight">
                Find Hospitals
              </Text>
            </View>

            {/* Frosted Refresh Button */}
            <TouchableOpacity
              onPress={() => {
                try {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                } catch (_) {}
                fetchHospitals(radiusKm, true);
              }}
              activeOpacity={0.8}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "rgba(6, 21, 54, 0.55)",
                borderWidth: 1.2,
                borderColor: "rgba(255, 255, 255, 0.28)",
                alignItems: "center",
                justifyContent: "center",
              }}
              accessible
              accessibilityRole="button"
              accessibilityLabel="Refresh nearby hospitals"
            >
              <Ionicons name="refresh" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Live GPS Location Capsule */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 5,
              marginBottom: 12,
              paddingLeft: 2,
            }}
          >
            <Ionicons name="location" size={13} color="#34D399" />
            <Text
              style={{
                fontSize: 12,
                fontWeight: "700",
                color: "rgba(255, 255, 255, 0.9)",
                flex: 1,
              }}
              numberOfLines={1}
            >
              {locationAddress}
            </Text>
          </View>

          {/* Sleek Compact Search Bar */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              height: 38,
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              paddingHorizontal: 12,
              borderWidth: 1,
              borderColor: "rgba(226, 232, 240, 0.8)",
              shadowColor: "#061536",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.08,
              shadowRadius: 5,
              elevation: 2,
            }}
          >
            <Ionicons name="search" size={15} color="#64748B" />
            <TextInput
              style={{
                flex: 1,
                fontSize: 12.5,
                color: "#0A1B3D",
                fontWeight: "600",
                paddingVertical: 0,
              }}
              placeholder="Search hospital name, specialty, or area…"
              placeholderTextColor="#94A3B8"
              value={searchText}
              onChangeText={setSearchText}
              returnKeyType="search"
            />
            {searchText.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchText("")}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close-circle" size={15} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>
        </LinearGradient>
      </View>

      {/* ── 2. Scrollable Body ── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 12,
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 110,
          maxWidth: 720,
          width: "100%",
          alignSelf: "center",
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchHospitals(radiusKm, true)}
            colors={["#0FA37F"]}
            tintColor="#0FA37F"
          />
        }
      >
        {/* Specialty Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingBottom: 10 }}
        >
          {SPECIALTY_CHIPS.map((chip) => {
            const isSelected = activeFilter === chip;
            return (
              <TouchableOpacity
                key={chip}
                onPress={() => {
                  try {
                    Haptics.selectionAsync();
                  } catch (_) {}
                  setActiveFilter(chip);
                }}
                style={{
                  paddingHorizontal: 13,
                  paddingVertical: 6.5,
                  borderRadius: 99,
                  backgroundColor: isSelected ? "#061536" : "#FFFFFF",
                  borderWidth: 1,
                  borderColor: isSelected ? "#061536" : "rgba(226, 232, 240, 0.9)",
                  shadowColor: "#0A1E4A",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: isSelected ? 0.15 : 0.03,
                  shadowRadius: 5,
                  elevation: isSelected ? 3 : 1,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "800",
                    color: isSelected ? "#FFFFFF" : "#475569",
                  }}
                >
                  {chip}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Radius Filter & Results Eyebrow */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 4,
            marginBottom: 14,
            paddingHorizontal: 2,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <Ionicons name="location-sharp" size={14} color="#0FA37F" />
            <Text
              style={{
                fontSize: 11.5,
                fontWeight: "900",
                color: "#0A1B3D",
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              {loading
                ? "Finding Nearby Hospitals…"
                : `${hospitals.length} Hospitals Near You`}
            </Text>
          </View>

          {/* Interactive Radius Pill Selector */}
          <View style={{ flexDirection: "row", gap: 4, backgroundColor: "#F1F5F9", padding: 2.5, borderRadius: 8 }}>
            {RADIUS_OPTIONS.map((r) => {
              const sel = radiusKm === r;
              return (
                <TouchableOpacity
                  key={r}
                  onPress={() => {
                    try {
                      Haptics.selectionAsync();
                    } catch (_) {}
                    setRadiusKm(r);
                  }}
                  style={{
                    paddingHorizontal: 7,
                    paddingVertical: 2,
                    borderRadius: 6,
                    backgroundColor: sel ? "#0B5FE0" : "transparent",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: "800",
                      color: sel ? "#FFFFFF" : "#64748B",
                    }}
                  >
                    {r}km
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ── 3. Hospitals Content State ── */}
        {loading && !refreshing ? (
          <View style={{ alignItems: "center", paddingVertical: 50 }}>
            <ActivityIndicator size="large" color="#0B5FE0" />
            <Text style={{ marginTop: 14, fontSize: 13, fontWeight: "600", color: "#64748B" }}>
              Scanning accredited hospitals within {radiusKm}km…
            </Text>
          </View>
        ) : error && hospitals.length === 0 ? (
          <View style={{ alignItems: "center", paddingVertical: 40, paddingHorizontal: 20 }}>
            <Ionicons name="alert-circle-outline" size={48} color="#E11D48" />
            <Text style={{ marginTop: 10, fontSize: 14, fontWeight: "700", color: "#0A1B3D", textAlign: "center" }}>
              {error}
            </Text>
            <TouchableOpacity
              onPress={() => fetchHospitals(radiusKm)}
              style={{
                marginTop: 14,
                backgroundColor: "#0B5FE0",
                paddingHorizontal: 20,
                paddingVertical: 10,
                borderRadius: 12,
              }}
            >
              <Text style={{ color: "#FFFFFF", fontWeight: "800", fontSize: 12.5 }}>
                Retry Search
              </Text>
            </TouchableOpacity>
          </View>
        ) : hospitals.length === 0 ? (
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 24,
              padding: 24,
              alignItems: "center",
              marginTop: 10,
              borderWidth: 1.5,
              borderColor: "rgba(226, 232, 240, 0.9)",
            }}
          >
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 22,
                backgroundColor: "#EFF6FF",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 12,
              }}
            >
              <MaterialIcons name="local-hospital" size={36} color="#0B5FE0" />
            </View>
            <Text style={{ fontSize: 16, fontWeight: "900", color: "#0A1B3D", textAlign: "center" }}>
              No Hospitals Found Within {radiusKm}km
            </Text>
            <Text style={{ fontSize: 12.5, color: "#64748B", textAlign: "center", marginTop: 4, lineHeight: 18 }}>
              {searchText || activeFilter !== "All"
                ? "No hospitals matched your search criteria. Try clearing keywords or selecting 'All'."
                : "No accredited facilities detected in your immediate perimeter. Expand search distance:"}
            </Text>

            <View style={{ flexDirection: "row", gap: 10, marginTop: 16, width: "100%" }}>
              <TouchableOpacity
                onPress={() => setRadiusKm(25)}
                style={{
                  flex: 1,
                  backgroundColor: "#0B5FE0",
                  paddingVertical: 11,
                  borderRadius: 12,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "800" }}>
                  Search 25 km
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setRadiusKm(50)}
                style={{
                  flex: 1,
                  backgroundColor: "#F1F5F9",
                  borderWidth: 1,
                  borderColor: "#CBD5E1",
                  paddingVertical: 11,
                  borderRadius: 12,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#334155", fontSize: 12, fontWeight: "800" }}>
                  Search 50 km
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          hospitals.map((hospital) => (
            <HospitalCard
              key={hospital._id || hospital.id}
              hospital={hospital}
              onPress={openModal}
            />
          ))
        )}
      </ScrollView>

      {/* ── 4. Bottom Nav Bar (Restored & Elevated) ── */}
      <BottomNav activeTab="home" navigation={navigation} />

      {/* ── 5. Hospital Details Modal ── */}
      <HospitalModal
        hospital={selectedHospital}
        visible={modalVisible}
        onClose={closeModal}
        navigation={navigation}
      />
    </View>
  );
}