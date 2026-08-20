import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import * as Haptics from "expo-haptics";
import { C } from "../../../theme";

const TABS = [
  { id: "about", label: "About" },
  { id: "education", label: "Education" },
  { id: "clinic", label: "Clinic" },
  { id: "reviews", label: "Reviews" },
];

/**
 * DoctorProfileTabs
 * Sliding pill tab switcher with tactile feedback.
 */
export function DoctorProfileTabs({
  activeTab,
  onTabChange,
  reviewCount = 0,
}) {
  const handleTabPress = (tabId) => {
    if (tabId === activeTab) return;
    try {
      Haptics.selectionAsync();
    } catch (_) {}
    onTabChange(tabId);
  };

  return (
    <View style={{ paddingHorizontal: 16, marginTop: 24, marginBottom: 8 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "#F1F5F9",
          padding: 6,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: "rgba(226, 232, 240, 0.8)",
        }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => handleTabPress(tab.id)}
              style={{
                flex: 1,
                paddingVertical: 10,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isActive ? "#FFFFFF" : "transparent",
                borderWidth: isActive ? 1 : 0,
                borderColor: isActive ? "rgba(226, 232, 240, 0.6)" : "transparent",
                shadowColor: isActive ? "#0A1E4A" : "transparent",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: isActive ? 0.06 : 0,
                shadowRadius: 4,
                elevation: isActive ? 2 : 0,
              }}
              accessible
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`${tab.label} tab`}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: isActive ? "900" : "700",
                    color: isActive ? "#0FA37F" : "#64748B",
                    letterSpacing: -0.2,
                  }}
                >
                  {tab.label}
                </Text>
                {tab.id === "reviews" && reviewCount > 0 && (
                  <View
                    style={{
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                      borderRadius: 10,
                      backgroundColor: isActive ? "#D1FAE5" : "#E2E8F0",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 9.5,
                        fontWeight: "900",
                        color: isActive ? "#065F46" : "#475569",
                      }}
                    >
                      {reviewCount}
                    </Text>
                  </View>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default DoctorProfileTabs;
