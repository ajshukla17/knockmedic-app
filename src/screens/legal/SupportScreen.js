import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar, Alert, Linking } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenHeader } from './LegalLayout';
import { C } from '../../theme';

const open = (url) => Linking.openURL(url).catch(() => Alert.alert('Unable to open', 'Please try again or reach us at support@knockmedic.com.'));

const CONTACTS = [
  { icon: 'mail', label: 'Email us', desc: 'support@knockmedic.com', action: () => open('mailto:support@knockmedic.com?subject=KnockMedic support') },
  { icon: 'call', label: 'Call support', desc: '1800-000-000 · 24×7', action: () => open('tel:1800000000') },
  { icon: 'chat', label: 'WhatsApp', desc: 'Chat with our care team', action: () => open('https://wa.me/910000000000') },
  { icon: 'language', label: 'Visit help centre', desc: 'knockmedic.com/help', action: () => open('https://knockmedic.com/help') },
];

const ContactRow = ({ icon, label, desc, action, last }) => (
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

export default function SupportScreen({ navigation }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="Help & Support" navigation={navigation} />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        <Text style={{ color: C.sub, fontSize: 14.5, lineHeight: 23, marginBottom: 22 }}>
          Something not working, or a question about your care? Our team is here around the clock.
        </Text>

        <View style={{ backgroundColor: C.surface, borderRadius: 20, borderWidth: 1, borderColor: C.container, overflow: 'hidden' }}>
          {CONTACTS.map((c, i) => <ContactRow key={c.label} {...c} last={i === CONTACTS.length - 1} />)}
        </View>

        <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 20 }}>
          For a medical emergency, call your local emergency number or book an ambulance from the home screen.
        </Text>
      </ScrollView>
    </View>
  );
}
