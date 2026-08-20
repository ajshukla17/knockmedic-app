import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { C } from '../../../theme';

/**
 * FilterChipRow
 * 
 * Visual & UX Rationale:
 * - Horizontal smooth scrolling chip row with responsive spring-feel tap interactions.
 * - Selected chip gets a distinct gradient background + subtle glow shadow for immediate cognitive hierarchy.
 * - Emergency chip is specially styled with red alert accents and a distinct icon to emphasize life-critical routing.
 * - Chat & Audio filter chips show mode-specific micro-icons for rapid visual scanning.
 * - Haptic feedback triggers on every selection for high tactile confidence.
 */

const CHIP_CONFIG = {
  All: { icon: 'grid-outline', type: 'ion' },
  'Chat Available': { icon: 'chatbubble-ellipses-outline', type: 'ion' },
  'Audio Available': { icon: 'call-outline', type: 'ion' },
  Emergency: { icon: 'phone-alert', type: 'mci', isEmergency: true },
  Cardiologist: { icon: 'heart-pulse', type: 'mci' },
  Dermatologist: { icon: 'water-outline', type: 'ion' },
  'General Physician': { icon: 'stethoscope', type: 'mci' },
  Pediatrician: { icon: 'baby-face-outline', type: 'mci' },
};

function SingleChip({ filterKey, isSelected, onSelect }) {
  const config = CHIP_CONFIG[filterKey] || { icon: 'medical', type: 'ion' };
  const isEmergency = config.isEmergency;

  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.93, { damping: 14, stiffness: 260 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 14, stiffness: 260 });
  };

  const handlePress = () => {
    try {
      if (isEmergency) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (_) {}
    onSelect(filterKey);
  };

  // Static styling + separate dynamic style objects (adhering to NativeWind constraint)
  const getContainerStyle = () => {
    if (isSelected) {
      if (isEmergency) {
        return styles.emergencySelected;
      }
      return styles.primarySelected;
    }
    if (isEmergency) {
      return styles.emergencyUnselected;
    }
    return styles.defaultUnselected;
  };

  const getTextColor = () => {
    if (isSelected) return '#FFFFFF';
    if (isEmergency) return '#E11D48';
    return C.sub;
  };

  const getIconColor = () => {
    if (isSelected) return '#FFFFFF';
    if (isEmergency) return '#E11D48';
    return C.muted;
  };

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        activeOpacity={0.88}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={[styles.chipBase, getContainerStyle()]}
        accessibilityRole="radio"
        accessibilityState={{ selected: isSelected }}
        accessibilityLabel={`${filterKey} filter chip`}
      >
        {isSelected ? (
          <LinearGradient
            colors={isEmergency ? ['#F43F5E', '#BE123C'] : ['#0B5FE0', '#063A9E']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.selectedGradient}
          >
            {config.type === 'mci' ? (
              <MaterialCommunityIcons name={config.icon} size={15} color={getIconColor()} style={styles.chipIcon} />
            ) : (
              <Ionicons name={config.icon} size={14} color={getIconColor()} style={styles.chipIcon} />
            )}
            <Text style={[styles.chipText, { color: getTextColor(), fontWeight: '800' }]}>
              {filterKey}
            </Text>
          </LinearGradient>
        ) : (
          <View style={styles.innerRow}>
            {config.type === 'mci' ? (
              <MaterialCommunityIcons name={config.icon} size={15} color={getIconColor()} style={styles.chipIcon} />
            ) : (
              <Ionicons name={config.icon} size={14} color={getIconColor()} style={styles.chipIcon} />
            )}
            <Text style={[styles.chipText, { color: getTextColor(), fontWeight: isEmergency ? '800' : '600' }]}>
              {filterKey}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function FilterChipRow({ filters = [], activeFilter = 'All', onSelectFilter, horizontalPadding = 18 }) {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingHorizontal: horizontalPadding }]}
      >
        {filters.map((item) => (
          <SingleChip
            key={item}
            filterKey={item}
            isSelected={activeFilter === item}
            onSelect={onSelectFilter}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: 12,
    backgroundColor: C.bg,
  },
  scrollContent: {
    alignItems: 'center',
    gap: 8,
  },
  chipBase: {
    borderRadius: 22,
    overflow: 'hidden',
    minHeight: 38,
    justifyContent: 'center',
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  selectedGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 22,
  },
  chipIcon: {
    marginRight: 6,
  },
  chipText: {
    fontSize: 12.5,
    letterSpacing: 0.1,
  },
  primarySelected: {
    shadowColor: '#0B5FE0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 4,
  },
  emergencySelected: {
    shadowColor: '#E11D48',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  defaultUnselected: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emergencyUnselected: {
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
});
