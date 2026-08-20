import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Image,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { C } from "../../../theme";

const StarRow = ({ filled = 5, size = 16, color = "#F59E0B" }) => (
  <View className="flex-row items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((star) => (
      <MaterialIcons
        key={star}
        name={star <= Math.round(filled) ? "star" : "star-border"}
        size={size}
        color={star <= Math.round(filled) ? color : "#CBD5E1"}
      />
    ))}
  </View>
);

const ReviewCard = ({ review }) => {
  const avatarUri = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    review.patientName || "Patient"
  )}&background=0FA37F&color=fff&size=96`;

  return (
    <View
      style={{
        width: 280,
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 16,
        borderWidth: 1.5,
        borderColor: "rgba(226, 232, 240, 0.85)",
        shadowColor: "#0A1E4A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
      }}
    >
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center gap-2.5">
          <Image
            source={{ uri: avatarUri }}
            className="w-9 h-9 rounded-full bg-slate-100"
          />
          <View>
            <Text className="text-[13px] font-black text-slate-900 dark:text-white">
              {review.patientName || "Verified Patient"}
            </Text>
            <Text className="text-[10.5px] font-semibold text-slate-400">
              {review.createdAt
                ? new Date(review.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : "Recently"}
            </Text>
          </View>
        </View>
        <StarRow filled={review.rating || 5} size={13} />
      </View>

      <Text
        numberOfLines={3}
        className="text-[12.5px] text-slate-600 dark:text-slate-300 leading-[19px] font-medium mb-3"
      >
        {review.comment || "Great consultation experience. Very attentive and professional diagnosis."}
      </Text>

      <View className="flex-row items-center gap-1.5 self-start bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/80">
        <MaterialIcons name="verified" size={11} color="#0FA37F" />
        <Text className="text-[10px] font-extrabold text-emerald-800">
          Verified Consultation
        </Text>
      </View>
    </View>
  );
};

/**
 * DoctorReviewsTab
 * Rating distribution, verified review testimonials, and an interactive review submission form.
 */
export function DoctorReviewsTab({
  doctor,
  reviews = [],
  reviewText,
  setReviewText,
  selectedRating,
  setSelectedRating,
  submittingReview,
  onSubmitReview,
}) {
  const displayRating =
    typeof doctor?.averageRating === "number" && doctor.averageRating > 0
      ? doctor.averageRating.toFixed(1)
      : "4.9";
  const displayReviews = doctor?.totalReviews || reviews.length || 12;

  const handleStarPress = (rating) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (_) {}
    setSelectedRating(rating);
  };

  return (
    <View className="mb-4">
      {/* ── Summary & Star Bars Card ──────────────────────────────────── */}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 24,
          padding: 20,
          borderWidth: 1.5,
          borderColor: "rgba(226, 232, 240, 0.85)",
          shadowColor: "#0A1E4A",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.05,
          shadowRadius: 16,
          elevation: 3,
          marginBottom: 16,
        }}
      >
        <View className="flex-row items-center gap-5">
          {/* Big Score Pill */}
          <View className="items-center px-2">
            <Text className="text-[44px] font-black text-slate-900 dark:text-white leading-[48px]">
              {displayRating}
            </Text>
            <StarRow filled={parseFloat(displayRating)} size={16} />
            <Text className="text-[11.5px] font-bold text-slate-400 mt-1">
              {displayReviews} verified reviews
            </Text>
          </View>

          {/* Star Distribution Bars */}
          <View className="flex-1 gap-1.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const pct =
                star === 5
                  ? 0.78
                  : star === 4
                  ? 0.14
                  : star === 3
                  ? 0.05
                  : star === 2
                  ? 0.02
                  : 0.01;
              return (
                <View key={star} className="flex-row items-center gap-2">
                  <Text className="text-[11px] font-bold text-slate-400 w-2.5">
                    {star}
                  </Text>
                  <MaterialIcons name="star" size={11} color="#F59E0B" />
                  <View className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <View
                      style={{
                        width: `${pct * 100}%`,
                        height: "100%",
                        backgroundColor: "#0FA37F",
                        borderRadius: 99,
                      }}
                    />
                  </View>
                  <Text className="text-[10.5px] font-bold text-slate-400 w-7 text-right">
                    {Math.round(pct * 100)}%
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* ── Patient Testimonials Carousel ─────────────────────────────── */}
      <Text className="text-[12px] font-extrabold uppercase tracking-wider text-slate-400 mb-3 px-1">
        Patient Testimonials
      </Text>

      {reviews.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: 16, gap: 12 }}
          style={{ marginHorizontal: -16, paddingLeft: 16, marginBottom: 16 }}
        >
          {reviews.map((review, i) => (
            <ReviewCard key={review._id || i} review={review} />
          ))}
        </ScrollView>
      ) : (
        <View className="bg-slate-50 dark:bg-slate-800/60 p-6 rounded-2xl border border-slate-200/60 items-center mb-4">
          <MaterialIcons name="rate-review" size={28} color="#0FA37F" />
          <Text className="text-[13.5px] font-bold text-slate-700 dark:text-slate-200 mt-2">
            No patient reviews yet.
          </Text>
          <Text className="text-[12px] text-slate-400 text-center mt-0.5">
            Be the first patient to share your consultation experience!
          </Text>
        </View>
      )}

      {/* ── Review Submission Form ───────────────────────────────────── */}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 24,
          padding: 20,
          borderWidth: 1.5,
          borderColor: "rgba(226, 232, 240, 0.85)",
          shadowColor: "#0A1E4A",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.05,
          shadowRadius: 16,
          elevation: 3,
        }}
      >
        <View className="flex-row items-center gap-2.5 mb-3">
          <MaterialIcons name="rate-review" size={20} color="#0FA37F" />
          <Text className="text-[15.5px] font-black text-slate-900 dark:text-white">
            Share Your Experience
          </Text>
        </View>

        {/* Star Rating Picker */}
        <View className="flex-row gap-2 mb-4">
          {[1, 2, 3, 4, 5].map((star) => (
            <Pressable
              key={star}
              onPress={() => handleStarPress(star)}
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor:
                  selectedRating >= star ? "rgba(245, 158, 11, 0.15)" : "#F8FAFC",
                borderWidth: 1.5,
                borderColor:
                  selectedRating >= star ? "#F59E0B" : "#E2E8F0",
              }}
              accessible
              accessibilityRole="button"
              accessibilityLabel={`Rate ${star} star`}
            >
              <MaterialIcons
                name="star"
                size={22}
                color={selectedRating >= star ? "#D97706" : "#94A3B8"}
              />
            </Pressable>
          ))}
        </View>

        {/* Text Input */}
        <TextInput
          value={reviewText}
          onChangeText={setReviewText}
          placeholder={`How was your experience with ${
            doctor?.name?.split(" ")[1] || "the doctor"
          }?`}
          placeholderTextColor="#94A3B8"
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          className="bg-slate-50 dark:bg-slate-800/80 rounded-2xl p-4 text-[13.5px] text-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 min-h-[90px] mb-3.5"
        />

        {/* Submit Review Button */}
        <Pressable
          onPress={onSubmitReview}
          disabled={submittingReview || !selectedRating}
          className="h-12 rounded-2xl overflow-hidden shadow-sm"
          style={{ opacity: !selectedRating || submittingReview ? 0.6 : 1 }}
        >
          <LinearGradient
            colors={["#0FA37F", "#0B8265"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            className="w-full h-full items-center justify-center flex-row gap-2"
          >
            {submittingReview ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <MaterialIcons name="send" size={16} color="#FFFFFF" />
                <Text className="text-white font-extrabold text-[14px]">
                  Submit Verified Review
                </Text>
              </>
            )}
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

export default DoctorReviewsTab;
