import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, Animated, Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LogoMark } from './Logo';

import { C } from '../theme';

// Tab config. `home` renders the ECG-K brand mark; others use vector icons.
const TABS = [
  { key: 'home',         label: 'Home',    screen: 'Home',              brand: true },
  { key: 'appointments', label: 'Appts',   screen: 'AppointmentScreen', icon: 'calendar-outline', activeIcon: 'calendar' },
  null, // SOS center slot
  { key: 'consult',      label: 'Consult', screen: 'Consult',           icon: 'chatbubbles-outline', activeIcon: 'chatbubbles' },
  { key: 'profile',      label: 'Profile', screen: 'ProfileScreen',     icon: 'person-outline', activeIcon: 'person' },
];

const BottomNav = ({ activeTab = 'home', onTabPress, navigation }) => {
  const insets = useSafeAreaInsets();
  const sosScale = useRef(new Animated.Value(1)).current;

  const press = (item) => { onTabPress?.(item.key); if (navigation && item.screen) navigation.navigate(item.screen); };
  const spring = (to) => Animated.spring(sosScale, { toValue: to, tension: 90, friction: 7, useNativeDriver: true }).start();

  return (
    <View style={[s.wrap, { paddingBottom: insets.bottom || 10 }]}>
      {TABS.map((item, i) => {
        // ── Center SOS / Ambulance ──
        if (!item) {
          return (
            <View key="sos" style={s.sosSlot}>
              <Animated.View style={{ transform: [{ scale: sosScale }] }}>
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPressIn={() => spring(0.9)}
                  onPressOut={() => spring(1)}
                  onPress={() => navigation?.navigate('AmbulanceScreen')}
                  style={s.sosBtn}
                >
                  <LinearGradient colors={[C.red, C.redDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.sosGrad}>
                    <MaterialCommunityIcons name="ambulance" size={26} color="#fff" />
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
              <Text style={[s.label, { color: C.red, fontWeight: '800' }]}>Ambulance</Text>
            </View>
          );
        }

        const active = activeTab === item.key;
        return (
          <TouchableOpacity key={item.key} activeOpacity={0.7} onPress={() => press(item)} style={s.tab}>
            <View style={[s.iconWrap, active && s.iconWrapActive]}>
              {item.brand ? (
                <LogoMark size={24} color={active ? C.brandGreen : C.muted} strokeWidth={4.5} />
              ) : (
                <Ionicons name={active ? item.activeIcon : item.icon} size={23} color={active ? C.primary : C.muted} />
              )}
            </View>
            <Text style={[s.label, { color: active ? (item.brand ? C.brandGreen : C.primary) : C.muted, fontWeight: active ? '800' : '600' }]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const s = StyleSheet.create({
  wrap: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end',
    paddingTop: 10, paddingHorizontal: 10,
    backgroundColor: C.surface,
    borderTopLeftRadius: 26, borderTopRightRadius: 26,
    borderTopWidth: 1, borderColor: C.border,
    shadowColor: '#0B1B3D', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 16,
  },
  tab: { alignItems: 'center', flex: 1, paddingBottom: 2 },
  iconWrap: { width: 46, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  iconWrapActive: { backgroundColor: '#EAF1FF' },
  label: { fontSize: 10.5, marginTop: 3, letterSpacing: 0.2 },
  sosSlot: { alignItems: 'center', marginTop: -38, flex: 1 },
  sosBtn: {
    borderRadius: 36,
    backgroundColor: C.surface,
    padding: 2,
    borderWidth: 4,
    borderColor: C.surface,
    shadowColor: C.redDeep,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.40,
    shadowRadius: 12,
    elevation: 12,
  },
  sosGrad: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
});

export default BottomNav;
