import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { C } from '../../../theme';

/**
 * CheckoutSummaryCard
 * 
 * Visual & UX Rationale:
 * - High-trust summary card showing doctor avatar, verified badge, and clinic affiliation.
 * - Gradient-filled consultation mode badge.
 * - Prominent "Change" link allows 1-tap navigation back to customize date/time/type without losing context.
 */

const avatarFor = (d = {}) =>
  d?.profilePhoto ||
  `https://ui-avatars.com/api/?name=${encodeURIComponent(d?.name || 'Dr')}&background=0F766E&color=fff&size=160`;

export default function CheckoutSummaryCard({
  doctor = {},
  type = 'chat',
  meta = {},
  dateLabel,
  slot,
  onChangePress,
}) {
  const handleChange = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    onChangePress?.();
  };

  const isEmergency = type === 'emergency';
  const iconGradient = isEmergency
    ? ['#F43F5E', '#BE123C']
    : type === 'audio'
    ? ['#0B5FE0', '#063A9E']
    : ['#10B981', '#047857'];

  return (
    <Animated.View entering={FadeInUp.duration(300)} style={styles.container}>
      <View style={styles.card}>
        {/* Doctor Summary Row */}
        <View style={styles.doctorRow}>
          <View style={styles.avatarWrap}>
            <Image source={{ uri: avatarFor(doctor) }} style={styles.avatarImage} />
            <View style={styles.avatarLiveDot} />
          </View>

          <View style={styles.detailsCol}>
            <View style={styles.nameRow}>
              <Text style={styles.doctorName} numberOfLines={1}>
                {doctor?.name || 'Dr. Specialist'}
              </Text>
              {doctor?.isVerified !== false && (
                <MaterialCommunityIcons
                  name="check-decagram"
                  size={16}
                  color={C.primary}
                  style={styles.verifiedIcon}
                />
              )}
            </View>

            <View style={styles.specialtyRow}>
              <View style={styles.specialtyPill}>
                <Text style={styles.specialtyText} numberOfLines={1}>
                  {doctor?.specialization || 'General Physician'}
                </Text>
              </View>
              {Boolean(doctor?.experience) && (
                <Text style={styles.experienceText}>
                  {doctor.experience} yrs exp
                </Text>
              )}
            </View>

            <View style={styles.clinicRow}>
              <Ionicons name="business-outline" size={12} color="#64748B" style={styles.clinicIcon} />
              <Text style={styles.clinicName} numberOfLines={1}>
                {doctor?.clinicName || 'KnockMedic Care'}
              </Text>
            </View>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Consultation Mode & Time Row */}
        <View style={styles.consultationModeRow}>
          <LinearGradient
            colors={iconGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.modeIconBadge}
          >
            {meta?.mci ? (
              <MaterialCommunityIcons name={meta.icon || 'phone-alert'} size={18} color="#FFFFFF" />
            ) : (
              <Ionicons name={meta.icon || 'chatbubble-ellipses'} size={17} color="#FFFFFF" />
            )}
          </LinearGradient>

          <View style={styles.modeTextCol}>
            <Text style={styles.modeTitle}>{meta?.label || 'Consultation'}</Text>
            <View style={styles.dateTimeRow}>
              <Ionicons name="time-outline" size={12} color="#64748B" style={styles.timeIcon} />
              <Text style={styles.dateTimeText}>
                {isEmergency ? 'Immediate connection (~30-90s)' : `${dateLabel || 'Today'} · ${slot || 'Next slot'}`}
              </Text>
            </View>
          </View>

          {/* Change / Edit Button */}
          {Boolean(onChangePress) && (
            <TouchableOpacity
              onPress={handleChange}
              activeOpacity={0.75}
              style={styles.changeButton}
              accessibilityRole="button"
              accessibilityLabel="Change consultation type, date or slot"
            >
              <Text style={styles.changeButtonText}>Change</Text>
              <Ionicons name="pencil" size={11} color={C.primary} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginTop: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6ECF8',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 3,
  },
  doctorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatarImage: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#EDF2FE',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  avatarLiveDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  detailsCol: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0A1B3D',
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  verifiedIcon: {
    marginLeft: 2,
  },
  specialtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  specialtyPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  specialtyText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  experienceText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  clinicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  clinicIcon: {
    marginTop: 0.5,
  },
  clinicName: {
    fontSize: 11.5,
    color: '#64748B',
    fontWeight: '500',
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 14,
  },
  consultationModeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modeIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTextCol: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0A1B3D',
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  timeIcon: {
    marginTop: 0.5,
  },
  dateTimeText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  changeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  changeButtonText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: C.primary,
  },
});
