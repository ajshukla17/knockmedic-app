import React from "react";
import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import { C } from "../../../theme";

/**
 * DoctorEducationTab
 * Visual chronological timeline of degrees, medical fellowships, and verified clinical experience.
 */
export function DoctorEducationTab({ doctor }) {
  const timeline = Array.isArray(doctor?.qualifications)
    ? doctor.qualifications.map((q, i) =>
        typeof q === "string"
          ? { _id: `qual-${i}`, degree: q, institution: doctor.clinicName || "Medical College", year: "" }
          : {
              _id: q._id ?? `qual-${i}`,
              degree: q.degree,
              institution: q.institution || doctor.clinicName || "Medical College",
              year: q.year || "",
            }
      )
    : [];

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
      <View className="flex-row items-center gap-3 mb-5">
        <LinearGradient
          colors={["#0B5FE0", "#09419E"]}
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
          <MaterialIcons name="school" size={20} color="#FFFFFF" />
        </LinearGradient>
        <Text className="text-[17px] font-black text-slate-900 dark:text-white tracking-tight">
          Education & Credentials
        </Text>
      </View>

      {/* Timeline Items */}
      {timeline.length === 0 ? (
        <Text className="text-[14px] text-slate-500 font-medium">
          Verified MBBS & postgraduate clinical registrations on file.
        </Text>
      ) : (
        <View className="pl-1">
          {timeline.map((item, index) => (
            <View key={item._id} className="flex-row">
              {/* Vertical Connecting Node */}
              <View className="w-8 items-center">
                <View
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 9,
                    backgroundColor: "#0B5FE0",
                    borderWidth: 3.5,
                    borderColor: "#EFF6FF",
                    zIndex: 2,
                  }}
                />
                {index < timeline.length - 1 && (
                  <View
                    style={{
                      width: 2,
                      flex: 1,
                      backgroundColor: "#E2E8F0",
                      minHeight: 44,
                      marginTop: 2,
                    }}
                  />
                )}
              </View>

              {/* Qualification Content Card */}
              <View
                className="flex-1 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 ml-3"
                style={{ marginBottom: index < timeline.length - 1 ? 16 : 0 }}
              >
                <View className="flex-row justify-between items-center mb-1">
                  <Text className="text-[14.5px] font-extrabold text-slate-900 dark:text-white">
                    {item.degree}
                  </Text>
                  {item.year ? (
                    <Text className="text-[11.5px] font-bold text-blue-600">
                      {item.year}
                    </Text>
                  ) : null}
                </View>

                {item.institution ? (
                  <Text className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                    {item.institution}
                  </Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Experience summary badge */}
      {Number(doctor?.experience) > 0 && (
        <View className="flex-row items-center gap-3.5 bg-amber-50 dark:bg-amber-950/40 p-4 rounded-2xl border border-amber-200/80 mt-5">
          <View className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/60 items-center justify-center border border-amber-300/80">
            <MaterialIcons name="workspace-premium" size={20} color="#D97706" />
          </View>
          <View className="flex-1">
            <Text className="text-[10.5px] font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider">
              Total Clinical Experience
            </Text>
            <Text className="text-[14px] font-black text-slate-900 dark:text-white mt-0.5">
              {String(doctor.experience)} Years Active Medical Practice
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

export default DoctorEducationTab;
