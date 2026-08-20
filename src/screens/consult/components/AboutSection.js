import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';

/**
 * AboutSection
 * 
 * Visual & UX Rationale:
 * - Un-cramped section layout: Title row on top with gradient icon badge.
 * - Dedicated qualifications badge row below the title accommodates long qualification strings gracefully.
 * - Enhanced line-height (22px) and generous padding improve medical biography readability.
 */
export default function AboutSection({ doctor = {} }) {
  const bio =
    doctor?.about ||
    doctor?.bio ||
    `${doctor?.name || 'This doctor'} is a verified ${doctor?.specialization || 'specialist'} dedicated to patient-first, evidence-based care. Each consultation includes comprehensive symptom evaluation, customized care advice, and a verified digital prescription where appropriate.`;

  const qualifications = Array.isArray(doctor?.qualifications) && doctor.qualifications.length > 0
    ? doctor.qualifications.join(' · ')
    : 'MBBS, MD';

  return (
    <Animated.View entering={FadeInUp.delay(150).duration(350)} style={styles.container}>
      <View style={styles.card}>
        {/* Section Header Row */}
        <View style={styles.headerRow}>
          <LinearGradient
            colors={['#0FA37F', '#0B5FE0']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerIconBadge}
          >
            <Ionicons name="medical-outline" size={15} color="#FFFFFF" />
          </LinearGradient>
          <Text style={styles.headerTitle}>About Doctor</Text>
        </View>

        {/* Dedicated Qualifications Pill Row */}
        <View style={styles.qualificationsRow}>
          <View style={styles.qualificationsPill}>
            <Ionicons name="school-outline" size={12} color="#0B5FE0" style={styles.schoolIcon} />
            <Text style={styles.qualificationsText}>{qualifications}</Text>
          </View>
        </View>

        {/* Bio text with generous line-height */}
        <Text style={styles.bioText}>{bio}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginTop: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E6ECF8',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  headerIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0A1B3D',
    letterSpacing: -0.2,
  },
  qualificationsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  qualificationsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  schoolIcon: {
    marginRight: 5,
  },
  qualificationsText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  bioText: {
    fontSize: 13.5,
    color: '#475569',
    lineHeight: 22,
    fontWeight: '400',
  },
});
