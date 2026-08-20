import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar, Alert, Share, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenHeader } from './LegalLayout';
import { useAuth } from '../../context/AuthContext';
import { C } from '../../theme';

const STORED = [
  { icon: 'person', label: 'Profile details', desc: 'Name, contact, gender, date of birth' },
  { icon: 'favorite', label: 'Health information', desc: 'Blood group, reports, prescriptions' },
  { icon: 'event', label: 'Activity', desc: 'Appointments, orders, and bookings' },
  { icon: 'place', label: 'Location', desc: 'Only used to find nearby care, with your permission' },
];

const InfoRow = ({ icon, label, desc, last }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.containerLow }}>
    <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: C.primary + '15', alignItems: 'center', justifyContent: 'center' }}>
      <MaterialIcons name={icon} size={20} color={C.primary} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={{ fontSize: 14.5, fontWeight: '700', color: C.onSurface }}>{label}</Text>
      <Text style={{ fontSize: 12.5, color: C.onSurfaceVar, marginTop: 2, lineHeight: 17 }}>{desc}</Text>
    </View>
  </View>
);

const ActionRow = ({ icon, label, desc, danger, busy, disabled, onPress }) => (
  <TouchableOpacity activeOpacity={0.85} onPress={onPress} disabled={disabled || busy}
    style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: danger ? C.error + '33' : C.container, opacity: disabled && !busy ? 0.5 : 1 }}>
    <View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: (danger ? C.error : C.primary) + '15', alignItems: 'center', justifyContent: 'center' }}>
      <MaterialIcons name={icon} size={21} color={danger ? C.error : C.primary} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={{ fontSize: 15, fontWeight: '800', color: danger ? C.error : C.onSurface }}>{label}</Text>
      <Text style={{ fontSize: 12.5, color: C.onSurfaceVar, marginTop: 2, lineHeight: 17 }}>{desc}</Text>
    </View>
    {busy ? <ActivityIndicator size="small" color={danger ? C.error : C.primary} /> : <MaterialIcons name="chevron-right" size={22} color={C.outlineVar} />}
  </TouchableOpacity>
);

export default function DataPrivacyScreen({ navigation }) {
  const { api, dbUser, logout } = useAuth();
  const [busy, setBusy] = useState(null); // 'export' | 'delete' | null

  // Build a readable copy of the data the app holds and let the user save/share it.
  const exportData = async () => {
    try {
      setBusy('export');
      let user = dbUser || {};
      try { const res = await api.get('/users/profile'); user = res.data?.data?.user || user; } catch (_) {}
      const payload = {
        exportedAt: new Date().toISOString(),
        profile: {
          name: user.name ?? null,
          email: user.email ?? null,
          phone: user.phone ?? null,
          gender: user.gender ?? null,
          dateOfBirth: user.dateOfBirth ?? null,
          bloodGroup: user.medicalInfo?.bloodGroup ?? null,
        },
        addresses: (user.addresses || []).map((a) => ({ label: a.label, street: a.street, city: a.city, state: a.state, pincode: a.pincode, isDefault: !!a.isDefault })),
        emergencyContacts: user.emergencyContacts || [],
      };
      await Share.share({ title: 'My KnockMedic data', message: JSON.stringify(payload, null, 2) });
    } catch (e) {
      Alert.alert('Export failed', 'Could not prepare your data right now. Please try again.');
    } finally {
      setBusy(null);
    }
  };

  const requestCopy = () => Alert.alert(
    'Download a copy of your data',
    'We’ll gather your profile, addresses, and contacts into a file you can save or share.',
    [{ text: 'Cancel', style: 'cancel' }, { text: 'Continue', onPress: exportData }],
  );

  const doDelete = async () => {
    try {
      setBusy('delete');
      await api.delete('/users/account');
      Alert.alert('Account deleted', 'Your account has been deactivated. We’re sorry to see you go.');
      await logout?.();
    } catch (e) {
      Alert.alert('Could not delete', e.response?.data?.message || 'Please try again, or contact privacy@knockmedic.com.');
    } finally {
      setBusy(null);
    }
  };

  const deleteAccount = () => Alert.alert(
    'Delete my account',
    'This deactivates your account and stops all activity. Medical records may be retained where the law requires. This cannot be undone.',
    [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete account', style: 'destructive', onPress: doDelete }],
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="Your Data" navigation={navigation} />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        <Text style={{ color: C.sub, fontSize: 14.5, lineHeight: 23, marginBottom: 22 }}>
          You’re in control of your information. Here’s what KnockMedic stores and what you can do with it.
        </Text>

        <Text style={{ fontSize: 13, fontWeight: '800', color: C.onSurfaceVar, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10, marginLeft: 4 }}>What we store</Text>
        <View style={{ backgroundColor: C.surface, borderRadius: 20, borderWidth: 1, borderColor: C.container, overflow: 'hidden', marginBottom: 26 }}>
          {STORED.map((s, i) => <InfoRow key={s.label} {...s} last={i === STORED.length - 1} />)}
        </View>

        <Text style={{ fontSize: 13, fontWeight: '800', color: C.onSurfaceVar, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10, marginLeft: 4 }}>Manage your data</Text>
        <View style={{ gap: 12 }}>
          <ActionRow icon="file-download" label="Download a copy of my data" desc="Save or share your profile and addresses" busy={busy === 'export'} disabled={busy === 'delete'} onPress={requestCopy} />
          <ActionRow icon="delete-outline" label="Delete my account" desc="Permanently deactivate your account" danger busy={busy === 'delete'} disabled={busy === 'export'} onPress={deleteAccount} />
        </View>

        <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 20 }}>
          Learn more in our Privacy Policy. For anything else, contact privacy@knockmedic.com.
        </Text>
      </ScrollView>
    </View>
  );
}
