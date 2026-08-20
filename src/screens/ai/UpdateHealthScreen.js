import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, StatusBar,
  ActivityIndicator, Alert, Platform, KeyboardAvoidingView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { C } from '../../theme';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// DOB helpers
const isoDate = (d) => { if (!d) return ''; const t = new Date(d); return Number.isNaN(t.getTime()) ? '' : t.toISOString().slice(0, 10); };
const ageFromDob = (dob) => {
  if (!dob) return null;
  const t = new Date(dob);
  if (Number.isNaN(t.getTime())) return null;
  return Math.floor((Date.now() - t.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
};
const bmiOf = (h, w) => {
  const hn = Number(h), wn = Number(w);
  if (!hn || !wn) return null;
  const m = hn / 100;
  return +(wn / (m * m)).toFixed(1);
};
const listToText = (a) => (Array.isArray(a) ? a.filter(Boolean).join(', ') : '');
const textToList = (t) => (t || '').split(',').map((s) => s.trim()).filter(Boolean);

// Small labelled input
const Field = ({ label, hint, children }) => (
  <View style={{ marginBottom: 18 }}>
    <Text style={{ fontSize: 12, fontWeight: '800', color: C.onSurfaceVar, opacity: 0.75, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>
      {label}
    </Text>
    {children}
    {hint ? <Text style={{ fontSize: 11, color: C.muted, marginTop: 6 }}>{hint}</Text> : null}
  </View>
);

const inputStyle = {
  backgroundColor: C.surface, borderRadius: 14, paddingHorizontal: 14, height: 50,
  fontSize: 15, color: C.onSurface, borderWidth: 1, borderColor: C.container,
};

export default function UpdateHealthScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { api, dbUser, setDbUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    dob: '', height: '', weight: '', bloodGroup: '',
    chronic: '', allergies: '', meds: '',
  });

  const set = (k) => (v) => setForm((p) => ({ ...p, [k]: v }));

  // Hydrate from the full profile (dbUser may not carry medicalInfo after login).
  const hydrate = useCallback((u) => {
    const m = u?.medicalInfo || {};
    setForm({
      dob: isoDate(u?.dateOfBirth),
      height: m.height != null ? String(m.height) : '',
      weight: m.weight != null ? String(m.weight) : '',
      bloodGroup: m.bloodGroup || '',
      chronic: listToText(m.chronicDiseases),
      allergies: listToText(m.allergies),
      meds: listToText(m.currentMeds),
    });
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (dbUser) hydrate(dbUser);
      try {
        const res = await api.get('/users/profile');
        const u = res.data?.data?.user;
        if (active && u) { hydrate(u); }
      } catch (_) {} finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [api, hydrate]);

  const age = useMemo(() => ageFromDob(form.dob), [form.dob]);
  const bmi = useMemo(() => bmiOf(form.height, form.weight), [form.height, form.weight]);

  const onSave = useCallback(async () => {
    // Validate DOB if entered
    if (form.dob && ageFromDob(form.dob) == null) {
      Alert.alert('Invalid date', 'Enter your date of birth as YYYY-MM-DD.');
      return;
    }
    if (age != null && (age < 0 || age > 120)) {
      Alert.alert('Check date of birth', 'That date of birth looks off — please verify it.');
      return;
    }
    setSaving(true);
    try {
      // DOB lives on the core profile; the rest is medical info.
      const reqs = [
        api.patch('/users/medical-info', {
          bloodGroup: form.bloodGroup || undefined,
          height: form.height ? Number(form.height) : undefined,
          weight: form.weight ? Number(form.weight) : undefined,
          chronicDiseases: textToList(form.chronic),
          allergies: textToList(form.allergies),
          currentMeds: textToList(form.meds),
        }),
      ];
      if (form.dob) reqs.push(api.patch('/users/profile', { dateOfBirth: form.dob }));

      const results = await Promise.all(reqs);
      const updated = results.map((r) => r.data?.data?.user).filter(Boolean).pop();
      if (updated) setDbUser(updated);

      Alert.alert('Health details saved', 'Your health score has been updated.', [
        { text: 'OK', onPress: () => navigation?.goBack?.() },
      ]);
    } catch (e) {
      Alert.alert('Could not save', e.response?.data?.message || 'Please try again.');
    } finally {
      setSaving(false);
    }
  }, [api, form, age, setDbUser, navigation]);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={[C.primary, C.primaryDeep]}
        style={{
          flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
          paddingTop: insets.top + 12, paddingBottom: 16, paddingHorizontal: 16,
          borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
        }}
      >
        <TouchableOpacity onPress={() => navigation?.goBack?.()} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>Update Health Details</Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11, marginTop: 1 }}>Improves your health score accuracy</Text>
        </View>
        <MaterialCommunityIcons name="clipboard-pulse-outline" size={22} color="#fff" />
      </LinearGradient>

      {loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={C.primary} />
        </View>
      ) : (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 120, maxWidth: 720, width: '100%', alignSelf: 'center' }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Live preview */}
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 22 }}>
              <View style={{ flex: 1, backgroundColor: C.surface, borderRadius: 18, borderWidth: 1, borderColor: C.container, padding: 16, alignItems: 'center' }}>
                <MaterialCommunityIcons name="cake-variant-outline" size={20} color={C.primary} />
                <Text style={{ fontSize: 22, fontWeight: '900', color: C.ink, marginTop: 6 }}>{age != null ? age : '—'}</Text>
                <Text style={{ fontSize: 10, fontWeight: '700', color: C.muted, letterSpacing: 0.5 }}>YEARS OLD</Text>
              </View>
              <View style={{ flex: 1, backgroundColor: C.surface, borderRadius: 18, borderWidth: 1, borderColor: C.container, padding: 16, alignItems: 'center' }}>
                <MaterialCommunityIcons name="scale-bathroom" size={20} color={C.teal} />
                <Text style={{ fontSize: 22, fontWeight: '900', color: C.ink, marginTop: 6 }}>{bmi != null ? bmi : '—'}</Text>
                <Text style={{ fontSize: 10, fontWeight: '700', color: C.muted, letterSpacing: 0.5 }}>BMI</Text>
              </View>
            </View>

            <Field label="Date of Birth" hint="Your age is calculated automatically and used across the app.">
              <TextInput
                value={form.dob}
                onChangeText={set('dob')}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={C.outline}
                keyboardType="numbers-and-punctuation"
                style={inputStyle}
              />
            </Field>

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Field label="Height (cm)">
                  <TextInput value={form.height} onChangeText={set('height')} placeholder="170" placeholderTextColor={C.outline} keyboardType="numeric" style={inputStyle} />
                </Field>
              </View>
              <View style={{ flex: 1 }}>
                <Field label="Weight (kg)">
                  <TextInput value={form.weight} onChangeText={set('weight')} placeholder="65" placeholderTextColor={C.outline} keyboardType="numeric" style={inputStyle} />
                </Field>
              </View>
            </View>

            <Field label="Blood Group">
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {BLOOD_GROUPS.map((bg) => {
                  const on = form.bloodGroup === bg;
                  return (
                    <TouchableOpacity
                      key={bg}
                      onPress={() => set('bloodGroup')(on ? '' : bg)}
                      style={{
                        paddingHorizontal: 16, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
                        backgroundColor: on ? C.primary : C.surface, borderWidth: 1, borderColor: on ? C.primary : C.container,
                      }}
                    >
                      <Text style={{ color: on ? '#fff' : C.onSurfaceVar, fontWeight: '800', fontSize: 13 }}>{bg}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Field>

            <Field label="Chronic Conditions" hint="Separate multiple with commas — e.g. Diabetes, Hypertension.">
              <TextInput value={form.chronic} onChangeText={set('chronic')} placeholder="None" placeholderTextColor={C.outline} style={inputStyle} />
            </Field>

            <Field label="Allergies" hint="e.g. Penicillin, Peanuts.">
              <TextInput value={form.allergies} onChangeText={set('allergies')} placeholder="None" placeholderTextColor={C.outline} style={inputStyle} />
            </Field>

            <Field label="Current Medications" hint="e.g. Metformin, Atorvastatin.">
              <TextInput value={form.meds} onChangeText={set('meds')} placeholder="None" placeholderTextColor={C.outline} style={inputStyle} />
            </Field>
          </ScrollView>

          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, paddingBottom: insets.bottom + 12, backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: C.container }}>
            <TouchableOpacity
              activeOpacity={0.9}
              disabled={saving}
              onPress={onSave}
              style={{ backgroundColor: C.primary, borderRadius: 16, height: 54, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, opacity: saving ? 0.7 : 1 }}
            >
              {saving ? <ActivityIndicator color="#fff" /> : (
                <>
                  <MaterialCommunityIcons name="content-save-outline" size={20} color="#fff" />
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>Save & Update Score</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}
