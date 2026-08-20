import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';

/**
 * ConsultStatsRow
 * 
 * Visual & UX Rationale:
 * - Floating card with distinct white background and soft ambient shadow.
 * - Sits cleanly below the header with exact 24px overlap, leaving generous breathing room above the card.
 * - Gradient-filled icon badges and count-up numbers build instant trust.
 */

function SingleStatItem({ iconGradient, iconName, label, targetNumber, suffix = '', isLast = false }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(targetNumber, 10) || 0;
    if (end === 0) {
      setDisplayValue(targetNumber);
      return;
    }

    const duration = 800; // ms
    const stepTime = 30;
    const totalSteps = duration / stepTime;
    const stepIncrement = Math.max(1, Math.ceil(end / totalSteps));

    const timer = setInterval(() => {
      start += stepIncrement;
      if (start >= end) {
        setDisplayValue(end);
        clearInterval(timer);
      } else {
        setDisplayValue(start);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [targetNumber]);

  return (
    <View style={styles.statCol}>
      <LinearGradient
        colors={iconGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.iconCircle}
      >
        <MaterialCommunityIcons name={iconName} size={18} color="#FFFFFF" />
      </LinearGradient>
      <Text style={styles.statValue}>
        {displayValue}{suffix}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function ConsultStatsRow({ doctor = {} }) {
  const expNum = doctor?.experience || 12;
  const patientsNum = doctor?.totalReviews ? Math.min(doctor.totalReviews * 10, 9999) : 240;
  const langsCount = Array.isArray(doctor?.languages) && doctor.languages.length > 0
    ? doctor.languages.length
    : 2;

  return (
    <Animated.View entering={FadeInUp.delay(100).duration(350)} style={styles.container}>
      <View style={styles.card}>
        <SingleStatItem
          iconGradient={['#0FA37F', '#047857']}
          iconName="briefcase-outline"
          label="Experience"
          targetNumber={expNum}
          suffix=" yrs"
        />

        <View style={styles.verticalDivider} />

        <SingleStatItem
          iconGradient={['#0B5FE0', '#063A9E']}
          iconName="account-group-outline"
          label="Patients"
          targetNumber={patientsNum}
          suffix="+"
        />

        <View style={styles.verticalDivider} />

        <SingleStatItem
          iconGradient={['#6366F1', '#4338CA']}
          iconName="translate"
          label="Languages"
          targetNumber={langsCount}
          suffix=" Spoken"
          isLast
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginTop: -24,
    zIndex: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#E6ECF8',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.09,
    shadowRadius: 16,
    elevation: 4,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statValue: {
    fontSize: 14.5,
    fontWeight: '900',
    color: '#0A1B3D',
    letterSpacing: -0.2,
  },
  statLabel: {
    fontSize: 10.5,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 1,
  },
  verticalDivider: {
    width: 1,
    height: 36,
    backgroundColor: '#F1F5F9',
  },
});
