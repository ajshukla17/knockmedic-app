import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { C } from '../../../theme';

/**
 * EmptyState
 * 
 * Visual & UX Rationale:
 * - A high-trust, calming state that reduces patient anxiety when no doctors match their immediate filter.
 * - Reassuring medical copy explains that specialists continuously log on.
 * - Prominent "Reset Filters" action button enables 1-tap recovery.
 * - Direct emergency hotline reference in case the user has urgent critical symptoms.
 */
export default function EmptyState({
  search = '',
  activeFilter = 'All',
  onResetFilters,
  onEmergencyPress,
}) {
  const btnScale = useSharedValue(1);

  const animatedBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value }],
  }));

  const handleReset = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    onResetFilters?.();
  };

  const isSearchActive = Boolean(search && search.trim().length > 0);
  const isFiltered = activeFilter !== 'All';

  return (
    <Animated.View entering={FadeIn.duration(350)} style={styles.container}>
      {/* Visual illustration badge with soft glow */}
      <View style={styles.iconBackdrop}>
        <View style={styles.iconInnerGlow}>
          <MaterialCommunityIcons name="doctor" size={42} color={C.primary} />
        </View>
      </View>

      {/* Main heading */}
      <Text style={styles.title}>
        {isSearchActive
          ? `No doctors found for "${search}"`
          : `No ${isFiltered ? activeFilter + ' ' : ''}doctors online right now`}
      </Text>

      {/* Reassuring description */}
      <Text style={styles.subtitle}>
        Verified physicians log on continuously. Try switching to "All" specialties or clearing your search keywords.
      </Text>

      {/* Action Button: Reset Filters / Clear Search */}
      {(isSearchActive || isFiltered) && (
        <Animated.View style={[styles.btnWrapper, animatedBtnStyle]}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPressIn={() => { btnScale.value = withSpring(0.94); }}
            onPressOut={() => { btnScale.value = withSpring(1); }}
            onPress={handleReset}
            style={styles.resetButton}
            accessibilityRole="button"
            accessibilityLabel="Reset all filters and search to show all available doctors"
          >
            <Ionicons name="refresh-outline" size={16} color="#FFFFFF" style={styles.btnIcon} />
            <Text style={styles.resetButtonText}>Show All Available Doctors</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* Emergency Assurance Note */}
      <View style={styles.emergencyNoteCard}>
        <View style={styles.emergencyNoteHeader}>
          <MaterialCommunityIcons name="alert-circle-outline" size={16} color="#E11D48" />
          <Text style={styles.emergencyNoteTitle}>In case of a medical emergency</Text>
        </View>
        <Text style={styles.emergencyNoteBody}>
          If you or someone else requires immediate hospital-level trauma or cardiac care, please use our 24/7 Ambulance SOS.
        </Text>
        {Boolean(onEmergencyPress) && (
          <TouchableOpacity
            onPress={onEmergencyPress}
            activeOpacity={0.75}
            style={styles.emergencyLink}
          >
            <Text style={styles.emergencyLinkText}>Launch Emergency SOS</Text>
            <Ionicons name="arrow-forward" size={13} color="#E11D48" />
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
  },
  iconBackdrop: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#EAF1FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    borderWidth: 6,
    borderColor: '#F4F7FE',
  },
  iconInnerGlow: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0B5FE0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 3,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0A1B3D',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 320,
    marginBottom: 20,
  },
  btnWrapper: {
    marginBottom: 24,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  btnIcon: {
    marginRight: 6,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  emergencyNoteCard: {
    backgroundColor: '#FFF1F2',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FECDD3',
    maxWidth: 340,
    width: '100%',
  },
  emergencyNoteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  emergencyNoteTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#9F1239',
  },
  emergencyNoteBody: {
    fontSize: 11.5,
    color: '#881337',
    lineHeight: 16,
  },
  emergencyLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#FFE4E6',
  },
  emergencyLinkText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#E11D48',
  },
});
