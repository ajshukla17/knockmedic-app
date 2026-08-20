import React from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { MaterialIcons, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { getSymptomsForSpecialization } from "../../../constants/specialtySymptoms";

const GENDERS = ["Male", "Female", "Other"];

/**
 * AppointmentPatientForm
 * Step 2: Patient identification, gender picker, dynamic specialization symptom tags, and clinical notes.
 */
export function AppointmentPatientForm({
  patientName,
  onChangePatientName,
  age,
  onChangeAge,
  gender,
  onChangeGender,
  selectedSymptoms = [],
  onToggleSymptom,
  notes,
  onChangeNotes,
  specialization = "General Physician",
}) {
  const dynamicSymptoms = getSymptomsForSpecialization(specialization);

  const handleGenderPress = (g) => {
    try {
      Haptics.selectionAsync();
    } catch (_) {}
    onChangeGender(g);
  };

  const handleSymptomPress = (symptom) => {
    try {
      Haptics.selectionAsync();
    } catch (_) {}
    onToggleSymptom(symptom);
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
        marginBottom: 20,
      }}
    >
      {/* Section Header */}
      <View className="flex-row items-center gap-2.5 mb-5">
        <View className="w-8 h-8 rounded-full bg-emerald-100 items-center justify-center">
          <MaterialIcons name="person" size={18} color="#0FA37F" />
        </View>
        <Text className="text-[17px] font-black text-slate-900 dark:text-white">
          Patient Information
        </Text>
      </View>

      {/* Patient Name */}
      <View className="mb-4">
        <Text className="text-[11.5px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 ml-1">
          Patient Full Name *
        </Text>
        <View className="flex-row items-center bg-slate-50 dark:bg-slate-800/80 rounded-2xl px-4 py-3 border border-slate-200 dark:border-slate-700">
          <MaterialIcons name="badge" size={19} color="#94A3B8" style={{ marginRight: 10 }} />
          <TextInput
            value={patientName}
            onChangeText={onChangePatientName}
            placeholder="e.g. Rahul Verma"
            placeholderTextColor="#94A3B8"
            className="flex-1 text-[14.5px] font-bold text-slate-900 dark:text-white"
          />
        </View>
      </View>

      {/* Age & Gender Row */}
      <View className="flex-row gap-3 mb-5">
        {/* Age Input */}
        <View className="w-28">
          <Text className="text-[11.5px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 ml-1">
            Age *
          </Text>
          <View className="flex-row items-center bg-slate-50 dark:bg-slate-800/80 rounded-2xl px-4 py-3 border border-slate-200 dark:border-slate-700">
            <TextInput
              value={age}
              onChangeText={onChangeAge}
              placeholder="28"
              placeholderTextColor="#94A3B8"
              keyboardType="numeric"
              maxLength={3}
              className="flex-1 text-[14.5px] font-bold text-slate-900 dark:text-white text-center"
            />
            <Text className="text-[12px] font-semibold text-slate-400">Yrs</Text>
          </View>
        </View>

        {/* Gender Segmented Picker */}
        <View className="flex-1">
          <Text className="text-[11.5px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 ml-1">
            Gender
          </Text>
          <View className="flex-row bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700">
            {GENDERS.map((g) => {
              const isSelected = gender === g;
              return (
                <Pressable
                  key={g}
                  onPress={() => handleGenderPress(g)}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 12,
                    alignItems: "center",
                    backgroundColor: isSelected ? "#FFFFFF" : "transparent",
                    shadowColor: isSelected ? "#0A1E4A" : "transparent",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: isSelected ? 0.08 : 0,
                    shadowRadius: 4,
                    elevation: isSelected ? 2 : 0,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12.5,
                      fontWeight: isSelected ? "900" : "600",
                      color: isSelected ? "#0FA37F" : "#64748B",
                    }}
                  >
                    {g}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      {/* Dynamic Primary Symptoms Multi-Select */}
      <View className="mb-5">
        <View className="flex-row items-center justify-between mb-2 ml-1 mr-1">
          <Text className="text-[11.5px] font-extrabold uppercase tracking-wider text-slate-400">
            Primary Symptoms (Optional)
          </Text>
          <Text className="text-[10.5px] font-bold text-[#0FA37F]">
            {specialization}
          </Text>
        </View>

        <View className="flex-row flex-wrap gap-2">
          {dynamicSymptoms.map((symptom) => {
            const isSelected = selectedSymptoms.includes(symptom);
            return (
              <Pressable
                key={symptom}
                onPress={() => handleSymptomPress(symptom)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 5,
                  paddingHorizontal: 13,
                  paddingVertical: 8,
                  borderRadius: 99,
                  backgroundColor: isSelected ? "#ECFDF5" : "#F8FAFC",
                  borderWidth: 1.5,
                  borderColor: isSelected ? "#0FA37F" : "#E2E8F0",
                }}
              >
                {isSelected && (
                  <Ionicons name="checkmark-circle" size={14} color="#0FA37F" />
                )}
                <Text
                  style={{
                    fontSize: 12.5,
                    fontWeight: isSelected ? "800" : "600",
                    color: isSelected ? "#065F46" : "#475569",
                  }}
                >
                  {symptom}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Clinical Notes Textarea */}
      <View>
        <Text className="text-[11.5px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 ml-1">
          Additional Medical Notes / History
        </Text>
        <TextInput
          value={notes}
          onChangeText={onChangeNotes}
          placeholder="Briefly describe your symptoms, duration, or any past medical history..."
          placeholderTextColor="#94A3B8"
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          className="bg-slate-50 dark:bg-slate-800/80 rounded-2xl p-4 text-[13.5px] text-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 min-h-[84px]"
        />
      </View>
    </View>
  );
}

export default AppointmentPatientForm;
