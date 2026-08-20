import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { C } from '../../../theme';

/**
 * DoctorAvailableCard
 * 
 * Clean, stable doctor card without any shaking/oscillating animations.
 * Primary CTAs for Chat and Call Now enable rapid instant consultation.
 */

const avatarFor = (d) =>
  d?.profilePhoto ||
  `https://ui-avatars.com/api/?name=${encodeURIComponent(d?.name || 'Dr')}&background=0F766E&color=fff&size=160`;

const feeOf = (d) => d?.fees?.video ?? d?.fees?.clinic ?? d?.fees?.emergency ?? 399;

export default function DoctorAvailableCard({
  doc,
  index = 0,
  onOpenProfile,
  onStartChat,
  onStartAudio,
}) {
  // Card press scale
  const cardScale = useSharedValue(1);

  // Chat / Audio CTA press scales
  const chatScale = useSharedValue(1);
  const audioScale = useSharedValue(1);

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  const animatedChatStyle = useAnimatedStyle(() => ({
    transform: [{ scale: chatScale.value }],
  }));

  const animatedAudioStyle = useAnimatedStyle(() => ({
    transform: [{ scale: audioScale.value }],
  }));

  const handleCardPressIn = () => {
    cardScale.value = withSpring(0.98, { damping: 15, stiffness: 300 });
  };

  const handleCardPressOut = () => {
    cardScale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const handleChatPress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (_) {}
    if (onStartChat) {
      onStartChat(doc);
    } else {
      onOpenProfile?.();
    }
  };

  const handleAudioPress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (_) {}
    if (onStartAudio) {
      onStartAudio(doc);
    } else {
      onOpenProfile?.();
    }
  };

  const handleProfilePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    onOpenProfile?.();
  };

  const rating =
    typeof doc?.averageRating === 'number' && doc.averageRating > 0
      ? doc.averageRating.toFixed(1)
      : '4.9';

  const reviewsCount = doc?.totalReviews || 120 + ((index * 37) % 80);
  const languagesList = Array.isArray(doc?.languages) && doc.languages.length ? doc.languages : ['English', 'Hindi'];
  const baseFee = feeOf(doc);
  const chatFee = Math.round(baseFee * 0.7);
  const isChatAvailable = doc?.consultationModes ? doc.consultationModes.video !== false : true;
  const isAudioAvailable = doc?.consultationModes ? doc.consultationModes.video !== false : true;

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      style={animatedCardStyle}
    >
      <TouchableOpacity
        activeOpacity={0.96}
        onPressIn={handleCardPressIn}
        onPressOut={handleCardPressOut}
        onPress={handleProfilePress}
        style={styles.cardContainer}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={`Doctor ${doc?.name || 'Doctor'}, ${doc?.specialization || 'Specialist'}, rated ${rating} stars. Consultation fee ₹${baseFee}.`}
      >
        {/* Top Section: Avatar + Verified & Specialty info */}
        <View style={styles.topInfoRow}>
          {/* Avatar with Live Presence Ring & Clean Live Tag */}
          <View style={styles.avatarWrapper}>
            <View style={styles.avatarRing}>
              <Image source={{ uri: avatarFor(doc) }} style={styles.avatarImage} />
            </View>

            {/* Stable Live Micro Badge */}
            <View style={styles.liveBadgeWrapper}>
              <LinearGradient
                colors={['#10B981', '#059669']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.liveBadgeGradient}
              >
                <View style={styles.liveBadgeDot} />
                <Text style={styles.liveBadgeText}>LIVE</Text>
              </LinearGradient>
            </View>
          </View>

          {/* Core Doctor Details */}
          <View style={styles.detailsColumn}>
            <View style={styles.nameRow}>
              <Text style={styles.doctorName} numberOfLines={1}>
                {doc?.name || 'Dr. Specialist'}
              </Text>
              {doc?.isVerified !== false && (
                <MaterialCommunityIcons
                  name="check-decagram"
                  size={16}
                  color={C.primary}
                  style={styles.verifiedIcon}
                />
              )}
            </View>

            {/* Specialty Pill + Experience */}
            <View style={styles.specialtyRow}>
              <View style={styles.specialtyBadge}>
                <Text style={styles.specialtyText} numberOfLines={1}>
                  {doc?.specialization || 'General Physician'}
                </Text>
              </View>
              {Boolean(doc?.experience) && (
                <Text style={styles.experienceText}>
                  {doc.experience} yrs exp
                </Text>
              )}
            </View>

            {/* Hospital / Clinic Affiliation */}
            <View style={styles.clinicRow}>
              <Ionicons name="business-outline" size={12} color="#64748B" style={styles.clinicIcon} />
              <Text style={styles.clinicName} numberOfLines={1}>
                {doc?.clinicName || 'KnockMedic Verified Clinic'}
              </Text>
            </View>

            {/* Trust Badges: Rating & Response Time */}
            <View style={styles.trustBadgesRow}>
              {/* Rating Pill */}
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={11} color="#F59E0B" />
                <Text style={styles.ratingValue}>{rating}</Text>
                <Text style={styles.ratingCount}>({reviewsCount})</Text>
              </View>

              {/* Response Time Pill */}
              <View style={styles.responseTimeBadge}>
                <Ionicons name="time" size={11} color="#0FA37F" />
                <Text style={styles.responseTimeText}>~2 min response</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Languages Spoken Chips */}
        <View style={styles.languagesRow}>
          <MaterialCommunityIcons name="translate" size={13} color="#94A3B8" style={styles.langIcon} />
          <View style={styles.langChipsWrap}>
            {languagesList.slice(0, 3).map((lang) => (
              <View key={lang} style={styles.langChip}>
                <Text style={styles.langChipText}>{lang}</Text>
              </View>
            ))}
            {languagesList.length > 3 && (
              <View style={styles.langMoreChip}>
                <Text style={styles.langMoreText}>+{languagesList.length - 3}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Divider */}
        <View style={styles.cardDivider} />

        {/* Bottom Section: Primary Action CTAs & Fee */}
        <View style={styles.actionsRow}>
          {/* Fee display */}
          <View style={styles.feeContainer}>
            <Text style={styles.feeLabel}>Starts at</Text>
            <View style={styles.feeNumberRow}>
              <Text style={styles.feeAmount}>₹{baseFee}</Text>
              <Text style={styles.feeUnit}>/session</Text>
            </View>
          </View>

          {/* Primary Action Buttons: Chat & Audio Call */}
          <View style={styles.ctaButtonGroup}>
            {/* Chat CTA */}
            <Animated.View style={animatedChatStyle}>
              <TouchableOpacity
                activeOpacity={0.88}
                onPressIn={() => { chatScale.value = withSpring(0.92); }}
                onPressOut={() => { chatScale.value = withSpring(1); }}
                onPress={handleChatPress}
                style={[
                  styles.chatActionButton,
                  !isChatAvailable && styles.disabledButton,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Chat with ${doc?.name || 'doctor'} for ₹${chatFee}`}
              >
                <Ionicons name="chatbubble-ellipses" size={13} color="#0FA37F" />
                <Text style={styles.chatActionText}>Chat</Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Audio Call CTA */}
            <Animated.View style={animatedAudioStyle}>
              <TouchableOpacity
                activeOpacity={0.88}
                onPressIn={() => { audioScale.value = withSpring(0.92); }}
                onPressOut={() => { audioScale.value = withSpring(1); }}
                onPress={handleAudioPress}
                style={[
                  styles.audioActionButton,
                  !isAudioAvailable && styles.disabledButton,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Call ${doc?.name || 'doctor'} now for ₹${baseFee}`}
              >
                <LinearGradient
                  colors={isAudioAvailable ? ['#0B5FE0', '#063A9E'] : ['#94A3B8', '#64748B']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.audioActionGradient}
                >
                  <Ionicons name="call" size={13} color="#FFFFFF" />
                  <Text style={styles.audioActionText}>Call Now</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>

        {/* View Profile Link */}
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={handleProfilePress}
          style={styles.profileLinkContainer}
          accessibilityRole="button"
          accessibilityLabel={`View full profile of ${doc?.name || 'doctor'}`}
        >
          <Text style={styles.profileLinkText}>View Profile & Schedule</Text>
          <Ionicons name="chevron-forward" size={13} color={C.primary} />
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E6ECF8',
    shadowColor: '#0A1B3D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  topInfoRow: {
    flexDirection: 'row',
    gap: 14,
  },
  avatarWrapper: {
    position: 'relative',
    alignItems: 'center',
  },
  avatarRing: {
    width: 76,
    height: 76,
    borderRadius: 22,
    padding: 2.5,
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    borderWidth: 2,
    borderColor: '#10B981',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
    backgroundColor: '#EDF2FE',
  },
  liveBadgeWrapper: {
    position: 'absolute',
    bottom: -6,
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  liveBadgeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  liveBadgeDot: {
    width: 4.5,
    height: 4.5,
    borderRadius: 2.5,
    backgroundColor: '#FFFFFF',
  },
  liveBadgeText: {
    color: '#FFFFFF',
    fontSize: 7.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  detailsColumn: {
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
    marginTop: 4,
  },
  specialtyBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  specialtyText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  experienceText: {
    fontSize: 11.5,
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
  trustBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    flexWrap: 'wrap',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  ratingValue: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#92400E',
  },
  ratingCount: {
    fontSize: 10,
    color: '#B45309',
    fontWeight: '600',
  },
  responseTimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.5,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  responseTimeText: {
    fontSize: 11,
    color: '#047857',
    fontWeight: '700',
  },
  languagesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
  },
  langIcon: {
    marginRight: 2,
  },
  langChipsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexWrap: 'wrap',
  },
  langChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  langChipText: {
    fontSize: 10.5,
    color: '#475569',
    fontWeight: '600',
  },
  langMoreChip: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
  },
  langMoreText: {
    fontSize: 10,
    color: '#475569',
    fontWeight: '700',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  feeContainer: {
    justifyContent: 'center',
  },
  feeLabel: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  feeNumberRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
  },
  feeAmount: {
    fontSize: 16.5,
    fontWeight: '900',
    color: '#0A1B3D',
  },
  feeUnit: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  ctaButtonGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chatActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  chatActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#047857',
  },
  audioActionButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#0B5FE0',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  audioActionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8.5,
    borderRadius: 12,
  },
  audioActionText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  disabledButton: {
    opacity: 0.5,
  },
  profileLinkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    paddingTop: 6,
    gap: 3,
  },
  profileLinkText: {
    fontSize: 11.5,
    color: C.primary,
    fontWeight: '700',
  },
});
