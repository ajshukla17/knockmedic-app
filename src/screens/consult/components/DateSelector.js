import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

/**
 * DateSelector
 * 
 * Bulletproof date chip rendering:
 * - Handles both { dow, dom, month } and { day, date, month } object formats.
 * - Solid brand background on selected state guarantees full contrast and eliminates blank native rendering.
 * - High-contrast white typography on selected state, dark ink typography on unselected state.
 */

function SingleDateChip({ dateObj = {}, index = 0, isSelected = false, onSelect }) {
  const chipScale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: chipScale.value }],
  }));

  const handlePressIn = () => {
    chipScale.value = withSpring(0.93, { damping: 14, stiffness: 280 });
  };

  const handlePressOut = () => {
    chipScale.value = withSpring(1, { damping: 14, stiffness: 280 });
  };

  const handlePress = () => {
    try {
      Haptics.selectionAsync();
    } catch (_) {}
    onSelect?.(index);
  };

  const isToday = index === 0;
  const dayName = isToday ? 'TODAY' : (dateObj?.dow || dateObj?.day || 'Day');
  const dateNum = String(dateObj?.dom ?? dateObj?.date ?? (15 + index));
  const monthName = dateObj?.month || 'Aug';

  return (
    <Animated.View style={[styles.chipWrapper, animatedStyle]}>
      <TouchableOpacity
        activeOpacity={0.88}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={[
          styles.dateCard,
          isSelected ? styles.dateCardSelected : styles.dateCardUnselected,
        ]}
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        accessibilityLabel={`${dayName}, ${dateNum} ${monthName}`}
      >
        {isSelected ? (
          <LinearGradient
            colors={['#0B5FE0', '#063A9E']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.contentGradient}
          >
            <Text style={styles.selectedDayText} numberOfLines={1}>
              {dayName}
            </Text>
            <Text style={styles.selectedDateText}>
              {dateNum}
            </Text>
            <Text style={styles.selectedMonthText} numberOfLines={1}>
              {monthName}
            </Text>
          </LinearGradient>
        ) : (
          <View style={styles.contentPlain}>
            <Text style={[styles.unselectedDayText, isToday && styles.unselectedTodayText]} numberOfLines={1}>
              {dayName}
            </Text>
            <Text style={styles.unselectedDateText}>
              {dateNum}
            </Text>
            <Text style={styles.unselectedMonthText} numberOfLines={1}>
              {monthName}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function DateSelector({
  dates = [],
  selectedDateIdx = 0,
  onSelectDateIdx,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <View style={styles.stepBadge}>
          <Text style={styles.stepNumber}>STEP 2</Text>
        </View>
        <Text style={styles.stepTitle}>Select Date</Text>
      </View>

      <View style={styles.scrollWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {dates.map((d, i) => (
            <SingleDateChip
              key={d?.iso || `${d?.dow || d?.day}-${d?.dom || d?.date}-${i}`}
              dateObj={d}
              index={i}
              isSelected={selectedDateIdx === i}
              onSelect={onSelectDateIdx}
            />
          ))}
        </ScrollView>

        {/* Soft edge fade gradient */}
        <LinearGradient
          colors={['transparent', 'rgba(244, 247, 254, 0.95)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.rightFade}
          pointerEvents="none"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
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
  scrollWrapper: {
    position: 'relative',
  },
  scrollContent: {
    gap: 8,
    paddingRight: 24,
    paddingVertical: 4,
  },
  chipWrapper: {
    borderRadius: 18,
  },
  dateCard: {
    width: 66,
    height: 82,
    borderRadius: 16,
    overflow: 'hidden',
  },
  dateCardSelected: {
    backgroundColor: '#0B5FE0',
    shadowColor: '#0B5FE0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  dateCardUnselected: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  contentGradient: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    backgroundColor: '#0B5FE0', // Solid fallback
  },
  contentPlain: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    backgroundColor: '#FFFFFF',
  },
  selectedDayText: {
    color: '#BAE6FD',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  unselectedDayText: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '700',
  },
  unselectedTodayText: {
    color: '#0B5FE0',
    fontWeight: '900',
  },
  selectedDateText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
    marginVertical: 1,
  },
  unselectedDateText: {
    color: '#0A1B3D',
    fontSize: 19,
    fontWeight: '800',
    marginVertical: 1,
  },
  selectedMonthText: {
    color: '#E0F2FE',
    fontSize: 10,
    fontWeight: '700',
  },
  unselectedMonthText: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '600',
  },
  rightFade: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 28,
  },
});
