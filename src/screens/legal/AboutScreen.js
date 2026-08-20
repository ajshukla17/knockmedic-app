import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar, Alert, Linking } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenHeader } from './LegalLayout';
import { LogoMark } from '../../components/Logo';
import { C } from '../../theme';

const APP_VERSION = '1.0.0';

const open = (url) => Linking.openURL(url).catch(() => Alert.alert('Unable to open', 'Please try again later.'));

const LINKS = [
  { icon: 'star-rate', label: 'Rate KnockMedic', desc: 'Tell us how we’re doing', action: () => open('https://knockmedic.com/rate') },
  { icon: 'language', label: 'Visit our website', desc: 'knockmedic.com', action: () => open('https://knockmedic.com') },
  { icon: 'favorite-border', label: 'Follow us', desc: 'Health tips and updates', action: () => open('https://instagram.com/knockmedic') },
];

const LinkRow = ({ icon, label, desc, action, last }) => (
  <TouchableOpacity activeOpacity={0.85} onPress={action}
    style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 15, paddingHorizontal: 16, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.containerLow }}>
    <View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: C.primary + '15', alignItems: 'center', justifyContent: 'center' }}>
      <MaterialIcons name={icon} size={21} color={C.primary} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={{ fontSize: 15, fontWeight: '700', color: C.onSurface }}>{label}</Text>
      <Text style={{ fontSize: 13, color: C.onSurfaceVar, marginTop: 2 }}>{desc}</Text>
    </View>
    <MaterialIcons name="chevron-right" size={22} color={C.outlineVar} />
  </TouchableOpacity>
);

export default function AboutScreen({ navigation }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="About" navigation={navigation} />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        {/* Identity */}
        <View style={{ alignItems: 'center', paddingVertical: 24 }}>
          <View style={{ width: 88, height: 88, borderRadius: 26, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.container, shadowColor: '#0B1B3D', shadowOpacity: 0.06, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 3 }}>
            <LogoMark size={48} />
          </View>
          <Text style={{ fontSize: 22, fontWeight: '800', color: C.ink, marginTop: 16, letterSpacing: -0.3 }}>KnockMedic</Text>
          <View style={{ backgroundColor: C.containerLow, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99, marginTop: 8 }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: C.onSurfaceVar }}>Version {APP_VERSION}</Text>
          </View>
        </View>

        <Text style={{ color: C.sub, fontSize: 14.5, lineHeight: 23, textAlign: 'center', marginBottom: 28 }}>
          Care that feels within reach. KnockMedic brings doctors, labs, hospitals, and emergency help into one calm, trustworthy place — so getting the right care is never the hard part.
        </Text>

        <View style={{ backgroundColor: C.surface, borderRadius: 20, borderWidth: 1, borderColor: C.container, overflow: 'hidden' }}>
          {LINKS.map((l, i) => <LinkRow key={l.label} {...l} last={i === LINKS.length - 1} />)}
        </View>

        <Text style={{ color: C.muted, fontSize: 12, textAlign: 'center', marginTop: 28 }}>
          Made with care for your health{'\n'}© {new Date().getFullYear()} KnockMedic. All rights reserved.
        </Text>
      </ScrollView>
    </View>
  );
}
