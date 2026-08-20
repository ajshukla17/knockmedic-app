import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { C } from "../../../theme";

const specChips = (specialization) => {
  const map = {
    Cardiologist: [
      { label: "Interventional Cardiology", icon: "heart-pulse" },
      { label: "Heart Failure & Rhythm", icon: "monitor-heart" },
      { label: "Preventive Cardiology", icon: "shield-check" },
      { label: "Echocardiography", icon: "waveform" },
      { label: "Hypertension Management", icon: "stethoscope" },
    ],
    Dermatologist: [
      { label: "Acne & Pigmentation", icon: "face-woman-profile" },
      { label: "Laser Dermatology", icon: "flare" },
      { label: "Cosmetic Procedures", icon: "spa" },
      { label: "Skin Allergy & Eczema", icon: "shield-bug" },
    ],
    "General Physician": [
      { label: "Family Medicine", icon: "account-group" },
      { label: "Chronic Disease Care", icon: "heart-plus" },
      { label: "Comprehensive Checkups", icon: "clipboard-text-outline" },
      { label: "Infectious Disease", icon: "virus-outline" },
    ],
    Pediatrician: [
      { label: "Newborn Care", icon: "baby-carriage" },
      { label: "Childhood Immunisation", icon: "needle" },
      { label: "Developmental Milestones", icon: "head-snowflake-outline" },
      { label: "Pediatric Nutrition", icon: "food-apple-outline" },
    ],
    Neurologist: [
      { label: "Headache & Migraine", icon: "brain" },
      { label: "Stroke Rehabilitation", icon: "lightning-bolt" },
      { label: "Movement Disorders", icon: "walk" },
      { label: "Epilepsy Management", icon: "pulse" },
    ],
    Orthopedist: [
      { label: "Joint Replacement", icon: "bone" },
      { label: "Sports Injury Rehab", icon: "run" },
      { label: "Arthroscopy & Spine", icon: "human" },
      { label: "Fracture Management", icon: "bandage" },
    ],
    Gynecologist: [
      { label: "Women's Wellness", icon: "gender-female" },
      { label: "High-Risk Pregnancy", icon: "baby-face-outline" },
      { label: "Minimally Invasive Surgery", icon: "hospital-box" },
      { label: "Hormonal Balance", icon: "meditation" },
    ],
    Psychiatrist: [
      { label: "Anxiety & Depression", icon: "emoticon-happy-outline" },
      { label: "Sleep Medicine", icon: "sleep" },
      { label: "Cognitive Therapy", icon: "lightbulb-on-outline" },
      { label: "Stress Management", icon: "meditation" },
    ],
  };
  return (
    map[specialization] || [
      { label: specialization || "General Medicine", icon: "stethoscope" },
      { label: "Clinical Consultation", icon: "medical-bag" },
      { label: "Preventive Healthcare", icon: "shield-check" },
    ]
  );
};

/**
 * DoctorAboutTab
 * Detailed clinical biography, specialization chips (with expandable overflow toggle),
 * languages spoken, and hospital affiliations.
 */
export function DoctorAboutTab({ doctor }) {
  const [expandedTags, setExpandedTags] = useState(false);
  const rawChips = specChips(doctor?.specialization);
  const visibleChips = expandedTags ? rawChips : rawChips.slice(0, 3);
  const hiddenCount = rawChips.length - 3;

  const handleToggleTags = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    setExpandedTags(!expandedTags);
  };

  return (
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
      {/* Section Header */}
      <View className="flex-row items-center gap-3 mb-4">
        <LinearGradient
          colors={["#0FA37F", "#0B8265"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: 38,
            height: 38,
            borderRadius: 13,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <MaterialIcons name="person" size={20} color="#FFFFFF" />
        </LinearGradient>
        <Text className="text-[17px] font-black text-slate-900 dark:text-white tracking-tight">
          About Doctor
        </Text>
      </View>

      {/* Bio Body */}
      <Text className="text-[14px] text-slate-600 dark:text-slate-300 leading-6 font-medium mb-5">
        {doctor?.about ||
          `${doctor?.name || "Dr. KnockMedic"} is a seasoned ${
            doctor?.specialization || "medical specialist"
          } dedicated to evidence-based clinical diagnostics, compassionate bedside care, and preventive health optimization.`}
      </Text>

      {/* Specialization Tags Header */}
      <Text className="text-[11.5px] font-extrabold uppercase tracking-wider text-slate-400 mb-3">
        Clinical Specializations & Services
      </Text>

      {/* Specialization Chips with Responsive Wrap & Expandable Overflow */}
      <View className="flex-row flex-wrap gap-2 mb-5">
        {visibleChips.map((chip, idx) => (
          <View
            key={idx}
            className="flex-row items-center gap-1.5 bg-emerald-50/90 dark:bg-emerald-950/40 px-3 py-2 rounded-xl border border-emerald-200/80"
          >
            <MaterialCommunityIcons name={chip.icon} size={15} color="#0FA37F" />
            <Text className="text-[12px] font-bold text-emerald-900 dark:text-emerald-200">
              {chip.label}
            </Text>
          </View>
        ))}

        {rawChips.length > 3 && (
          <Pressable
            onPress={handleToggleTags}
            className="flex-row items-center gap-1 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 active:opacity-70"
          >
            <Text className="text-[12px] font-extrabold text-slate-700 dark:text-slate-300">
              {expandedTags ? "Show Less" : `+${hiddenCount} More`}
            </Text>
            <MaterialIcons
              name={expandedTags ? "expand-less" : "expand-more"}
              size={16}
              color="#64748B"
            />
          </Pressable>
        )}
      </View>

      {/* Languages Spoken Row */}
      {Array.isArray(doctor?.languages) && doctor.languages.length > 0 && (
        <View className="flex-row items-center gap-3.5 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-700 mb-3">
          <View className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 items-center justify-center border border-blue-100">
            <MaterialIcons name="language" size={18} color="#0B5FE0" />
          </View>
          <View className="flex-1">
            <Text className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
              Languages Spoken
            </Text>
            <Text className="text-[13.5px] font-bold text-slate-800 dark:text-slate-200 mt-0.5">
              {doctor.languages.join(" · ")}
            </Text>
          </View>
        </View>
      )}

      {/* Primary Hospital / Practice Row */}
      {doctor?.clinicName && (
        <View className="flex-row items-center gap-3.5 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-700">
          <View className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 items-center justify-center border border-emerald-100">
            <MaterialIcons name="local-hospital" size={18} color="#0FA37F" />
          </View>
          <View className="flex-1">
            <Text className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
              Primary Hospital Affiliation
            </Text>
            <Text className="text-[13.5px] font-bold text-slate-800 dark:text-slate-200 mt-0.5">
              {doctor.clinicName}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

export default DoctorAboutTab;
