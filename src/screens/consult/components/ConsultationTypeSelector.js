import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

/**
 * ConsultationTypeSelector
 * 
 * Visual & UX Rationale:
 * - Clear visual separation for the "STEP 1" header with 10px+ gap and proper margin-top.
 * - Identical padding (16px), icon dimensions (48x48), and alignment across all 3 consultation options.
 * - Clean separation between title badges (FASTEST/POPULAR/LIVE NOW) and the right-aligned price.
 */

const TYPES_CONFIG = [
  {
    key: 'chat',
    title: 'Chat Consultation',
    meta: 'Text chat · replies in ~3 min · 30 min session',
    badge: 'FASTEST',
    badgeBg: '#ECFDF5',
    badgeColor: '#047857',
    badgeBorder: '#A7F3D0',
    icon: 'chatbubble-ellipses',
    iconType: 'ion',
    iconGradient: ['#10B981', '#047857'],
    accentColor: '#0FA37F',
  },
  {
    key: 'audio',
    title: 'Scheduled Audio Call',
    meta: 'Voice call · 15 min · pick a time slot',
    badge: 'POPULAR',
    badgeBg: '#EFF6FF',
    badgeColor: '#1D4ED8',
    badgeBorder: '#BFDBFE',
    icon: 'call',
    iconType: 'ion',
    iconGradient: ['#0B5FE0', '#063A9E'],
    accentColor: '#0B5FE0',
  },
  {
    key: 'emergency',
    title: 'Emergency Audio Call',
    meta: 'Connect instantly · wait 30–90 sec',
    badge: 'LIVE NOW',
    badgeBg: '#FFF1F2',
    badgeColor: '#BE123C',
    badgeBorder: '#FECDD3',
    icon: 'phone-alert',
    iconType: 'mci',
    iconGradient: ['#F43F5E', '#BE123C'],
    accentColor: '#E11D48',
    isEmergency: true,
  },
];

function SingleTypeCard({ config, isSelected, fee, onSelect }) {
  const cardScale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  const handlePressIn = () => {
    cardScale.value = withSpring(0.97, { damping: 14, stiffness: 280 });
  };

  const handlePressOut = () => {
    cardScale.value = withSpring(1, { damping: 14, stiffness: 280 });
  };

  const handlePress = () => {
    try {
      if (config.isEmergency) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      } else {
        Haptics.selectionAsync();
      }
    } catch (_) {}
    onSelect(config.key);
  };

  return (
    <Animated.View style={[styles.cardWrapper, animatedStyle]}>
      <TouchableOpacity
        activeOpacity={0.92}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={[
          styles.typeCard,
          isSelected
            ? {
                borderColor: config.accentColor,
                backgroundColor: config.isEmergency ? '#FFF8F8' : '#F8FAFF',
                borderWidth: 2,
                shadowColor: config.accentColor,
                shadowOpacity: 0.12,
                shadowRadius: 10,
                elevation: 3,
              }
            : styles.unselectedCard,
        ]}
        accessibilityRole="radio"
        accessibilityState={{ selected: isSelected }}
        accessibilityLabel={`${config.title}, ${fee} rupees. ${config.meta}`}
      >
        <View style={styles.cardContentRow}>
          {/* Symmetrical Gradient Icon Badge */}
          <LinearGradient
            colors={config.iconGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconBadge}
          >
            {config.iconType === 'mci' ? (
              <MaterialCommunityIcons name={config.icon} size={24} color="#FFFFFF" />
            ) : (
              <Ionicons name={config.icon} size={22} color="#FFFFFF" />
            )}
          </LinearGradient>

          {/* Details (Flex-1) */}
          <View style={styles.detailsCol}>
            <View style={styles.titleRow}>
              <Text style={[styles.typeTitle, isSelected && { color: '#0A1B3D', fontWeight: '900' }]}>
                {config.title}
              </Text>
              <View
                style={[
                  styles.badgePill,
                  { backgroundColor: config.badgeBg, borderColor: config.badgeBorder },
                ]}
              >
                <Text style={[styles.badgeText, { color: config.badgeColor }]}>{config.badge}</Text>
              </View>
            </View>
            <Text style={styles.typeMeta}>{config.meta}</Text>
          </View>

          {/* Pricing & Selection Radio */}
          <View style={styles.priceCol}>
            <Text style={[styles.priceText, isSelected && { color: config.accentColor }]}>
              ₹{fee}
            </Text>
            <Text style={styles.priceUnit}>/session</Text>

            <View
              style={[
                styles.radioOuter,
                isSelected ? { borderColor: config.accentColor } : { borderColor: '#CBD5E1' },
              ]}
            >
              {isSelected && (
                <View style={[styles.radioInner, { backgroundColor: config.accentColor }]} />
              )}
            </View>
          </View>
        </View>

        {/* Emergency Immediate Note */}
        {config.isEmergency && isSelected && (
          <View style={styles.emergencyBanner}>
            <Ionicons name="flash" size={13} color="#BE123C" />
            <Text style={styles.emergencyBannerText}>
              Zero wait time — priority triage connects you immediately after payment.
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function ConsultationTypeSelector({
  selectedType = 'chat',
  fees = { chat: 350, audio: 500, emergency: 800 },
  onSelectType,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <View style={styles.stepBadge}>
          <Text style={styles.stepNumber}>STEP 1</Text>
        </View>
        <Text style={styles.stepTitle}>Choose Consultation Type</Text>
      </View>

      <View style={styles.cardsList}>
        {TYPES_CONFIG.map((config) => (
          <SingleTypeCard
            key={config.key}
            config={config}
            isSelected={selectedType === config.key}
            fee={fees[config.key] || 399}
            onSelect={onSelectType}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  stepBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  stepNumber: {
    fontSize: 10.5,
    fontWeight: '900',
    color: '#0B5FE0',
    letterSpacing: 0.5,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0A1B3D',
    letterSpacing: -0.2,
  },
  cardsList: {
    gap: 12,
  },
  cardWrapper: {
    borderRadius: 20,
  },
  typeCard: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  unselectedCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  cardContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsCol: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  typeTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0A1B3D',
  },
  badgePill: {
    paddingHorizontal: 6.5,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  typeMeta: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 3,
    lineHeight: 16,
  },
  priceCol: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingLeft: 6,
  },
  priceText: {
    fontSize: 16.5,
    fontWeight: '900',
    color: '#0A1B3D',
  },
  priceUnit: {
    fontSize: 9.5,
    color: '#94A3B8',
    fontWeight: '600',
    marginTop: -2,
    marginBottom: 5,
  },
  radioOuter: {
    width: 19,
    height: 19,
    borderRadius: 9.5,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 9.5,
    height: 9.5,
    borderRadius: 4.75,
  },
  emergencyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFE4E6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  emergencyBannerText: {
    fontSize: 11.5,
    color: '#9F1239',
    fontWeight: '700',
    flex: 1,
    lineHeight: 16,
  },
});
