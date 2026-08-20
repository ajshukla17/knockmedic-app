import React from "react";
import { View, Text, Pressable } from "react-native";
import * as Haptics from "expo-haptics";

const TABS = [
  { id: "upcoming", label: "Upcoming" },
  { id: "recent", label: "Past & Recent" },
];

/**
 * AppointmentTabs
 * Animated pill-segmented tab bar matching Doctor Profile's tab language:
 * - Active tab: Bold typography + crisp white elevated card
 * - Inactive tab: Muted slate
 * - Pill count badge showing appointment tally
 * - Tactile haptic feedback on switch
 */
export function AppointmentTabs({
  activeTab = "upcoming",
  onTabChange,
  upcomingCount = 0,
  recentCount = 0,
}) {
  const handleTabPress = (tabId) => {
    if (tabId === activeTab) return;
    try {
      Haptics.selectionAsync();
    } catch (_) {}
    onTabChange(tabId);
  };

  return (
    <View className="px-4 mt-4 mb-2">
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "#F1F5F9",
          padding: 5,
          borderRadius: 18,
          borderWidth: 1,
          borderColor: "rgba(226, 232, 240, 0.8)",
        }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const count = tab.id === "upcoming" ? upcomingCount : recentCount;

          return (
            <Pressable
              key={tab.id}
              onPress={() => handleTabPress(tab.id)}
              style={{
                flex: 1,
                paddingVertical: 10,
                borderRadius: 14,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isActive ? "#FFFFFF" : "transparent",
                borderWidth: isActive ? 1 : 0,
                borderColor: isActive ? "rgba(226, 232, 240, 0.7)" : "transparent",
                shadowColor: isActive ? "#0A1E4A" : "transparent",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: isActive ? 0.07 : 0,
                shadowRadius: 6,
                elevation: isActive ? 2 : 0,
              }}
              accessible
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`${tab.label} tab, ${count} items`}
            >
              <View className="flex-row items-center gap-2">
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

                {count > 0 && (
                  <View
                    style={{
                      paddingHorizontal: 6.5,
                      paddingVertical: 1.5,
                      borderRadius: 10,
                      backgroundColor: isActive ? "#D1FAE5" : "#E2E8F0",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: "900",
                        color: isActive ? "#065F46" : "#64748B",
                      }}
                    >
                      {count}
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

export default AppointmentTabs;
