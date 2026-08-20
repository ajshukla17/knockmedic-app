import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Share,
  Platform,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { C } from "../../theme";

// Sub-components
import DoctorHeroHeader from "./components/DoctorHeroHeader";
import DoctorStatsRow from "./components/DoctorStatsRow";
import DoctorQuickActionBar from "./components/DoctorQuickActionBar";
import DoctorAvailabilityBanner from "./components/DoctorAvailabilityBanner";
import DoctorProfileTabs from "./components/DoctorProfileTabs";
import DoctorAboutTab from "./components/DoctorAboutTab";
import DoctorEducationTab from "./components/DoctorEducationTab";
import DoctorClinicTab from "./components/DoctorClinicTab";
import DoctorReviewsTab from "./components/DoctorReviewsTab";
import DoctorStickyBookingBar from "./components/DoctorStickyBookingBar";

/**
 * Loading Skeleton View
 */
function DoctorProfileSkeleton({ insets }) {
  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-950">
      <View
        style={{
          paddingTop: insets.top + 40,
          paddingBottom: 40,
          backgroundColor: "#061536",
          alignItems: "center",
        }}
      >
        <View className="w-28 h-28 rounded-3xl bg-white/10 mb-4" />
        <View className="w-48 h-6 rounded-full bg-white/20 mb-2" />
        <View className="w-32 h-4 rounded-full bg-white/15 mb-3" />
        <View className="w-24 h-6 rounded-full bg-white/10" />
      </View>
      <View className="p-4 gap-4">
        <View className="h-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200" />
        <View className="h-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200" />
        <View className="h-44 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200" />
      </View>
    </View>
  );
}

/**
 * DoctorProfile Screen
 * World-class doctor profile and clinical booking destination.
 */
export default function DoctorProfile({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { api } = useAuth();
  const scrollY = useSharedValue(0);

  const routeDoctor = route?.params?.doctor ?? null;
  const doctorId = route?.params?.doctorId ?? routeDoctor?._id;
  const triageSessionId = route?.params?.triageSessionId ?? null;

  const [doctor, setDoctor] = useState(routeDoctor);
  const [loading, setLoading] = useState(!routeDoctor);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [isFavorited, setIsFavorited] = useState(false);
  const [activeTab, setActiveTab] = useState("about");

  // Reviews state
  const [reviewText, setReviewText] = useState("");
  const [selectedRating, setSelectedRating] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const fetchDoctorProfile = useCallback(
    async (isRefresh = false) => {
      if (!doctorId) return;
      if (isRefresh) setRefreshing(true);
      else if (!doctor) setLoading(true);

      try {
        const res = await api.get(`/doctors/${doctorId}`);
        const full = res.data?.data?.doctor;
        if (full) setDoctor(full);
      } catch (e) {
        if (!doctor) {
          setError(e.response?.data?.message || "Failed to load doctor profile");
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [api, doctor, doctorId]
  );

  useEffect(() => {
    fetchDoctorProfile();
  }, [fetchDoctorProfile]);

  const handleShare = async () => {
    try {
      await Share.share({
        title: `${doctor?.name || "Doctor"} on KnockMedic`,
        message: `Consult with ${doctor?.name || "Dr. KnockMedic"} (${
          doctor?.specialization || "Specialist"
        }) on KnockMedic. Book instant appointments here!`,
      });
    } catch (_) {}
  };

  const handleBookAppointment = () => {
    navigation?.navigate("ConfirmAppointment", {
      doctorId: doctor?._id,
      doctor,
      triageSessionId,
    });
  };

  const handleVideoCall = () => {
    handleBookAppointment();
  };

  const handleChat = () => {
    handleBookAppointment();
  };

  const handleEmergency = () => {
    navigation?.navigate("AmbulanceScreen");
  };

  const submitReview = useCallback(async () => {
    if (submittingReview) return;
    if (!selectedRating) {
      Alert.alert("Rating Required", "Please select a star rating first.");
      return;
    }
    const targetId = doctor?._id || doctorId;
    if (!targetId) return;

    try {
      setSubmittingReview(true);
      const res = await api.post(`/doctors/${targetId}/reviews`, {
        rating: selectedRating,
        comment: reviewText.trim(),
      });
      const d = res.data?.data || {};

      setDoctor((prev) => {
        if (!prev) return prev;
        const others = (prev.reviews || []).filter(
          (r) => r._id !== d.review?._id
        );
        return {
          ...prev,
          averageRating: d.averageRating ?? prev.averageRating,
          totalReviews: d.totalReviews ?? prev.totalReviews,
          reviews: d.review ? [d.review, ...others] : prev.reviews || [],
        };
      });

      setReviewText("");
      setSelectedRating(0);
      Alert.alert("Thank You!", "Your verified review has been submitted.");
    } catch (e) {
      Alert.alert(
        "Review Submission Failed",
        e.response?.data?.message || "Please try again later."
      );
    } finally {
      setSubmittingReview(false);
    }
  }, [api, doctor, doctorId, selectedRating, reviewText, submittingReview]);

  if (loading && !doctor) {
    return <DoctorProfileSkeleton insets={insets} />;
  }

  if (error && !doctor) {
    return (
      <View className="flex-1 items-center justify-center p-8 bg-slate-50 dark:bg-slate-950">
        <View className="w-16 h-16 rounded-full bg-red-100 items-center justify-center mb-4">
          <MaterialIcons name="error-outline" size={32} color="#EF4444" />
        </View>
        <Text className="text-[17px] font-black text-slate-900 dark:text-white text-center mb-2">
          {error}
        </Text>
        <Text className="text-[14px] text-slate-500 text-center mb-6">
          Unable to retrieve doctor profile details at this moment.
        </Text>
        <Pressable
          onPress={() => navigation?.goBack()}
          className="bg-emerald-600 px-6 py-3.5 rounded-2xl shadow-sm"
        >
          <Text className="text-white font-black text-[14px]">Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const reviewsList = Array.isArray(doctor?.reviews) ? doctor.reviews : [];

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-950">
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchDoctorProfile(true)}
            tintColor="#0FA37F"
            colors={["#0FA37F"]}
          />
        }
      >
        {/* ── 1. Layered Hero Header ──────────────────────────────────── */}
        <DoctorHeroHeader
          doctor={doctor}
          insets={insets}
          scrollY={scrollY}
          isFavorited={isFavorited}
          onToggleFavorite={() => setIsFavorited((prev) => !prev)}
          onBack={() => navigation?.goBack()}
          onShare={handleShare}
        />

        {/* ── 2. Floating Elevated Stats Row ──────────────────────────── */}
        <DoctorStatsRow doctor={doctor} />

        {/* ── 3. Quick Action Buttons Bar ─────────────────────────────── */}
        <DoctorQuickActionBar
          doctor={doctor}
          onVideoCall={handleVideoCall}
          onChat={handleChat}
          onEmergency={handleEmergency}
          onShare={handleShare}
        />

        {/* ── 4. Live Availability Banner ─────────────────────────────── */}
        <DoctorAvailabilityBanner
          doctor={doctor}
          onBookPress={handleBookAppointment}
        />

        {/* ── 5. Segmented Navigation Tabs ────────────────────────────── */}
        <DoctorProfileTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          reviewCount={reviewsList.length}
        />

        {/* ── 6. Tab Content Switcher ─────────────────────────────────── */}
        <View className="px-4 mt-2">
          {activeTab === "about" && <DoctorAboutTab doctor={doctor} />}
          {activeTab === "education" && <DoctorEducationTab doctor={doctor} />}
          {activeTab === "clinic" && <DoctorClinicTab doctor={doctor} />}
          {activeTab === "reviews" && (
            <DoctorReviewsTab
              doctor={doctor}
              reviews={reviewsList}
              reviewText={reviewText}
              setReviewText={setReviewText}
              selectedRating={selectedRating}
              setSelectedRating={setSelectedRating}
              submittingReview={submittingReview}
              onSubmitReview={submitReview}
            />
          )}
        </View>
      </Animated.ScrollView>

      {/* ── 7. Anchored Glassmorphic Booking Footer ─────────────────── */}
      <DoctorStickyBookingBar
        doctor={doctor}
        insets={insets}
        onBookAppointment={handleBookAppointment}
      />
    </View>
  );
}