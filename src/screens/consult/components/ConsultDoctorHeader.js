import React from 'react';
import { View, Text, Image, TouchableOpacity, Platform, StyleSheet, Share } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeIn,
} from 'react-native-reanimated';

/**
 * ConsultDoctorHeader
 * 
 * Visual & UX Rationale:
 * - Generous bottom padding (56px) ensures clean visual clearance above the floating stats card.
 * - Symmetrical top bar with frosted Back and Share/Info action buttons.
 * - Avatar features an online presence ring with verified badge and LIVE NOW indicator.
 */

const avatarFor = (d = {}) =>
  d?.profilePhoto ||
  `https://ui-avatars.com/api/?name=${encodeURIComponent(d?.name || 'Dr')}&background=0F766E&color=fff&size=240`;

export default function ConsultDoctorHeader({
  doctor = {},
  rating = '4.9',
  onBack,
  insets,
}) {
  const backScale = useSharedValue(1);
  const shareScale = useSharedValue(1);

  const animatedBackStyle = useAnimatedStyle(() => ({
    transform: [{ scale: backScale.value }],
  }));

  const animatedShareStyle = useAnimatedStyle(() => ({
    transform: [{ scale: shareScale.value }],
  }));

  const handleBack = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (_) {}
    onBack?.();
  };

  const handleShare = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await Share.share({
        message: `Consult ${doctor?.name || 'Dr. Specialist'} (${doctor?.specialization || 'Doctor'}) on KnockMedic: https://knockmedic.com/doctor/${doctor?._id || ''}`,
      });
    } catch (_) {}
  };

  const reviewsCount = doctor?.totalReviews || 240;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#061C3D', '#0B3B6D', '#0F766E']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.gradientContainer,
          { paddingTop: (insets?.top || 20) + 12 }
        ]}
      >
        {/* Top bar with frosted back button, screen title, and share button */}
        <View style={styles.topRow}>
          <Animated.View style={animatedBackStyle}>
            <TouchableOpacity
              onPressIn={() => { backScale.value = withSpring(0.92); }}
              onPressOut={() => { backScale.value = withSpring(1); }}
              onPress={handleBack}
              activeOpacity={0.9}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={styles.actionButtonWrap}
            >
              {Platform.OS === 'ios' ? (
                <BlurView intensity={25} tint="light" style={styles.frostedButton}>
                  <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
                </BlurView>
              ) : (
                <View style={styles.androidGlassButton}>
                  <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>

          <Text style={styles.screenTitle}>Doctor Profile & Booking</Text>

          <Animated.View style={animatedShareStyle}>
            <TouchableOpacity
              onPressIn={() => { shareScale.value = withSpring(0.92); }}
              onPressOut={() => { shareScale.value = withSpring(1); }}
              onPress={handleShare}
              activeOpacity={0.9}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Share doctor profile"
              style={styles.actionButtonWrap}
            >
              {Platform.OS === 'ios' ? (
                <BlurView intensity={25} tint="light" style={styles.frostedButton}>
                  <Ionicons name="share-outline" size={19} color="#FFFFFF" />
                </BlurView>
              ) : (
                <View style={styles.androidGlassButton}>
                  <Ionicons name="share-outline" size={19} color="#FFFFFF" />
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Hero Doctor Info Card */}
        <Animated.View entering={FadeIn.duration(300)} style={styles.heroRow}>
          {/* Avatar with glowing online ring & LIVE badge */}
          <View style={styles.avatarWrapper}>
            <View style={styles.avatarRing}>
              <Image source={{ uri: avatarFor(doctor) }} style={styles.avatarImage} />
            </View>

            {/* LIVE NOW badge with clean positioning */}
            <View style={styles.liveBadgeWrapper}>
              <LinearGradient
                colors={['#10B981', '#059669']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.liveBadgeGradient}
              >
                <View style={styles.liveBadgeDot} />
                <Text style={styles.liveBadgeText}>LIVE NOW</Text>
              </LinearGradient>
            </View>
          </View>

          {/* Details */}
          <View style={styles.detailsColumn}>
            <View style={styles.nameRow}>
              <Text style={styles.doctorName} numberOfLines={1}>
                {doctor?.name || 'Dr. Specialist'}
              </Text>
              {doctor?.isVerified !== false && (
                <MaterialCommunityIcons
                  name="check-decagram"
                  size={18}
                  color="#38BDF8"
                  style={styles.verifiedIcon}
                />
              )}
            </View>

            {/* Specialty Pill Badge */}
            <View style={styles.specialtyPill}>
              <Text style={styles.specialtyText} numberOfLines={1}>
                {doctor?.specialization || 'General Physician'}
              </Text>
            </View>

            {/* Clinic Affiliation */}
            <View style={styles.clinicRow}>
              <Ionicons name="business-outline" size={13} color="rgba(255,255,255,0.85)" style={styles.clinicIcon} />
              <Text style={styles.clinicText} numberOfLines={1}>
                {doctor?.clinicName || 'KnockMedic Verified Clinic'}
              </Text>
            </View>

            {/* Trust Pill: Star Rating + Reviews */}
            <View style={styles.ratingPill}>
              <Ionicons name="star" size={12} color="#FBBF24" />
              <Text style={styles.ratingNumber}>{rating}</Text>
              <Text style={styles.ratingCount}>({reviewsCount} reviews)</Text>
            </View>
          </View>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#061C3D',
  },
  gradientContainer: {
    paddingBottom: 56, // Generous clearance for the floating stats card
    paddingHorizontal: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  actionButtonWrap: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  frostedButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  androidGlassButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  screenTitle: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarWrapper: {
    position: 'relative',
    alignItems: 'center',
  },
  avatarRing: {
    width: 84,
    height: 84,
    borderRadius: 26,
    padding: 3,
    backgroundColor: 'rgba(16, 185, 129, 0.25)',
    borderWidth: 2,
    borderColor: '#34D399',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 22,
    backgroundColor: '#0B3B6D',
  },
  liveBadgeWrapper: {
    position: 'absolute',
    bottom: -5,
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 3,
  },
  liveBadgeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6.5,
    paddingVertical: 2.5,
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
    fontSize: 8,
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
    color: '#FFFFFF',
    fontSize: 19.5,
    fontWeight: '900',
    letterSpacing: -0.4,
    flexShrink: 1,
  },
  verifiedIcon: {
    marginLeft: 2,
  },
  specialtyPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  specialtyText: {
    color: '#E0F2FE',
    fontSize: 12,
    fontWeight: '700',
  },
  clinicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 5,
  },
  clinicIcon: {
    marginTop: 0.5,
  },
  clinicText: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 8,
    marginTop: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  ratingNumber: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
  ratingCount: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 10.5,
    fontWeight: '600',
  },
});
