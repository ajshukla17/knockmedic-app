import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image, StatusBar,
  Modal, TextInput, Alert, ActivityIndicator, RefreshControl, Platform, KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';

// ─── Palette (single source of truth) ────────────────────────────────────────
import { C } from '../../theme';

const GENDERS = [{ k: 'male', l: 'Male' }, { k: 'female', l: 'Female' }, { k: 'other', l: 'Other' }];
const avatarUri = (a, name) => a || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=0055c9&color=fff&size=200`;
const isoDate = (d) => { if (!d) return ''; const t = new Date(d); return Number.isNaN(t.getTime()) ? '' : t.toISOString().slice(0, 10); };
const prettyDate = (d) => { if (!d) return '—'; const t = new Date(d); if (Number.isNaN(t.getTime())) return '—'; const m = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return `${t.getUTCDate()} ${m[t.getUTCMonth()]} ${t.getUTCFullYear()}`; };
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '—');
const bmiLabel = (b) => (b == null ? '' : b < 18.5 ? 'Underweight' : b < 25 ? 'Normal' : b < 30 ? 'Overweight' : 'Obese');

// ─── Detail row ───────────────────────────────────────────────────────────────
const DetailRow = ({ icon, label, value, last }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 16, paddingHorizontal: 20, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.containerLow }}>
    <View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: C.containerLow, alignItems: 'center', justifyContent: 'center' }}>
      <MaterialIcons name={icon} size={21} color={C.primary} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={{ fontSize: 12, fontWeight: '600', color: C.onSurfaceVar, opacity: 0.6 }}>{label}</Text>
      <Text style={{ fontSize: 15, fontWeight: '700', color: value && value !== '—' ? C.onSurface : C.outline, marginTop: 2 }} numberOfLines={1}>{value || '—'}</Text>
    </View>
  </View>
);

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function UpdateProfileScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { api, dbUser, setDbUser, updateProfile, logout } = useAuth();

  const [profile, setProfile]   = useState(dbUser || null);
  const [refreshing, setRefreshing] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving]     = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async (mode) => {
    if (mode === 'refresh') setRefreshing(true);
    try {
      const res = await api.get('/users/profile');
      const u = res.data?.data?.user;
      if (u) { setProfile(u); setDbUser(u); }
    } catch (_) {} finally { setRefreshing(false); }
  }, [api, setDbUser]);

  useEffect(() => { load(); }, [load]);

  // Pick + upload a new avatar
  const changeAvatar = useCallback(async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) { Alert.alert('Permission needed', 'Allow photo access to update your picture.'); return; }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true, aspect: [1, 1], quality: 0.7,
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      setUploading(true);
      const form = new FormData();
      const name = asset.fileName || `avatar_${Date.now()}.jpg`;
      const type = asset.mimeType || 'image/jpeg';
      form.append('file', { uri: asset.uri, name, type });
      const res = await api.post('/users/avatar/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      const u = res.data?.data?.user;
      if (u) { setProfile(u); setDbUser(u); }
    } catch (e) {
      Alert.alert('Upload failed', e.response?.data?.message || 'Could not update photo. Please try again.');
    } finally { setUploading(false); }
  }, [api, setDbUser]);

  const u = profile || {};
  const age = u.age ?? null;
  const bmi = u.bmi ?? null;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />

      {/* Top app bar */}
      <View style={{ paddingTop: insets.top + 6, paddingBottom: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.bg, borderBottomWidth: 1, borderBottomColor: C.container }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <TouchableOpacity onPress={() => navigation?.goBack?.()} style={{ padding: 6 }}>
            <MaterialIcons name="arrow-back-ios-new" size={20} color={C.onSurfaceVar} />
          </TouchableOpacity>
          <Text style={{ fontSize: 22, fontWeight: '700', color: C.primary }}>My Profile</Text>
        </View>
        <TouchableOpacity onPress={() => setEditOpen(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99, backgroundColor: C.containerLow }}>
          <MaterialIcons name="edit" size={16} color={C.primary} />
          <Text style={{ color: C.primary, fontWeight: '700', fontSize: 13 }}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load('refresh')} tintColor={C.primary} />}
      >
        {/* Hero card */}
        <LinearGradient colors={[C.primary, C.primaryDeep, C.primaryDeepest]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ borderRadius: 28, padding: 24, alignItems: 'center', overflow: 'hidden' }}>
          <View style={{ position: 'absolute', top: -60, right: -60, width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(255,255,255,0.06)' }} />
          <TouchableOpacity activeOpacity={0.85} onPress={changeAvatar}>
            <Image source={{ uri: avatarUri(u.avatar, u.name) }} style={{ width: 104, height: 104, borderRadius: 52, borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)' }} />
            <View style={{ position: 'absolute', bottom: 0, right: 0, width: 34, height: 34, borderRadius: 17, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.primaryDeep }}>
              {uploading ? <ActivityIndicator size="small" color={C.primary} /> : <MaterialIcons name="photo-camera" size={18} color={C.primary} />}
            </View>
          </TouchableOpacity>
          <Text style={{ color: '#fff', fontSize: 24, fontWeight: '800', marginTop: 14 }} numberOfLines={1}>{u.name || 'Your Name'}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 3 }}>{u.email || u.phone || 'Add your contact details'}</Text>
          {u.isProfileComplete ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 12, backgroundColor: 'rgba(108,248,187,0.18)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99 }}>
              <MaterialIcons name="verified" size={15} color="#6cf8bb" />
              <Text style={{ color: '#6cf8bb', fontSize: 12, fontWeight: '700' }}>Verified Profile</Text>
            </View>
          ) : (
            <TouchableOpacity onPress={() => setEditOpen(true)} style={{ marginTop: 12, backgroundColor: 'rgba(255,255,255,0.14)', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99 }}>
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>Complete your profile</Text>
            </TouchableOpacity>
          )}
        </LinearGradient>

        {/* Account details */}
        <View>
          <Text style={{ fontSize: 13, fontWeight: '800', color: C.onSurfaceVar, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10, marginLeft: 6 }}>Account Details</Text>
          <View style={{ backgroundColor: C.surface, borderRadius: 24, borderWidth: 1, borderColor: C.container, overflow: 'hidden' }}>
            <DetailRow icon="person" label="Full Name" value={u.name} />
            <DetailRow icon="mail" label="Email Address" value={u.email} />
            <DetailRow icon="phone" label="Phone Number" value={u.phone} />
            <DetailRow icon="wc" label="Gender" value={cap(u.gender)} />
            <DetailRow icon="cake" label="Date of Birth" value={u.dateOfBirth ? `${prettyDate(u.dateOfBirth)}${age ? `  ·  ${age} yrs` : ''}` : '—'} />
            <DetailRow icon="monitor-weight" label="BMI" value={bmi != null ? `${bmi}  ·  ${bmiLabel(bmi)}` : '—'} last />
          </View>
        </View>

        {/* Edit + Logout */}
        <TouchableOpacity activeOpacity={0.9} onPress={() => setEditOpen(true)}
          style={{ borderRadius: 20, marginTop: 4, shadowColor: '#0070EB', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 14, elevation: 6 }}>
          <LinearGradient colors={['#0C77F2', '#0055c9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={{ borderRadius: 20, height: 54, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }}>
            <MaterialIcons name="edit" size={20} color="#fff" />
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>Edit Profile</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.85}
          onPress={() => Alert.alert('Log out', 'Are you sure you want to log out?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Log out', style: 'destructive', onPress: () => logout?.() },
          ])}
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.surface, borderWidth: 1, borderColor: C.error + '33', paddingVertical: 16, borderRadius: 20 }}>
          <MaterialIcons name="logout" size={22} color={C.error} />
          <Text style={{ color: C.error, fontWeight: '800', fontSize: 15 }}>Logout Account</Text>
        </TouchableOpacity>

        <View style={{ alignItems: 'center', marginTop: 4 }}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: C.onSurfaceVar, opacity: 0.4, letterSpacing: 1 }}>KNOCKMEDIC SECURE PLATFORM</Text>
          <Text style={{ fontSize: 10, color: C.onSurfaceVar, opacity: 0.3, marginTop: 2 }}>Version 2.4.1</Text>
        </View>
      </ScrollView>

      <EditProfileModal
        visible={editOpen}
        onClose={() => setEditOpen(false)}
        user={u}
        avatar={avatarUri(u.avatar, u.name)}
        uploading={uploading}
        onChangeAvatar={changeAvatar}
        saving={saving}
        onSave={async (form) => {
          try {
            setSaving(true);
            await updateProfile?.({
              name: form.name.trim(),
              email: form.email.trim(),
              phone: form.phone.trim(),
              gender: form.gender,
              ...(form.dob ? { dateOfBirth: form.dob } : {}),
            });
            setEditOpen(false);
            load();
          } catch (e) {
            Alert.alert('Update failed', e.response?.data?.message || 'Please try again.');
          } finally { setSaving(false); }
        }}
      />
    </View>
  );
}

// ─── Edit modal ───────────────────────────────────────────────────────────────
function EditProfileModal({ visible, onClose, user, avatar, uploading, onChangeAvatar, onSave, saving }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', gender: 'male', dob: '' });

  useEffect(() => {
    if (visible) setForm({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      gender: user.gender || 'male',
      dob: isoDate(user.dateOfBirth),
    });
  }, [visible]);

  const set = (k) => (v) => setForm((p) => ({ ...p, [k]: v }));

  const Lbl = ({ children }) => (
    <Text style={{ fontSize: 12, fontWeight: '700', color: C.onSurfaceVar, opacity: 0.7, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 7 }}>{children}</Text>
  );
  const input = { backgroundColor: C.containerLow, borderRadius: 14, paddingHorizontal: 14, height: 50, fontSize: 15, color: C.onSurface, borderWidth: 1, borderColor: C.container };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(11,28,48,0.45)', justifyContent: 'flex-end' }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={{ backgroundColor: C.bg, borderTopLeftRadius: 30, borderTopRightRadius: 30, maxHeight: '92%', paddingBottom: 28 }}>
            <View style={{ alignItems: 'center', paddingTop: 12 }}>
              <View style={{ width: 44, height: 5, borderRadius: 3, backgroundColor: C.outlineVar }} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 14 }}>
              <Text style={{ fontSize: 20, fontWeight: '800', color: C.onSurface }}>Edit Profile</Text>
              <TouchableOpacity onPress={onClose} style={{ padding: 6 }}><Ionicons name="close" size={24} color={C.onSurfaceVar} /></TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 16, gap: 18 }} showsVerticalScrollIndicator={false}>
              {/* Avatar */}
              <View style={{ alignItems: 'center' }}>
                <TouchableOpacity activeOpacity={0.85} onPress={onChangeAvatar}>
                  <Image source={{ uri: avatar }} style={{ width: 92, height: 92, borderRadius: 46, borderWidth: 2, borderColor: C.container }} />
                  <View style={{ position: 'absolute', bottom: 0, right: 0, width: 30, height: 30, borderRadius: 15, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.bg }}>
                    {uploading ? <ActivityIndicator size="small" color="#fff" /> : <MaterialIcons name="photo-camera" size={16} color="#fff" />}
                  </View>
                </TouchableOpacity>
                <Text style={{ color: C.primary, fontSize: 13, fontWeight: '700', marginTop: 8 }}>Change photo</Text>
              </View>

              <View>
                <Lbl>Full Name</Lbl>
                <TextInput value={form.name} onChangeText={set('name')} placeholder="Your name" placeholderTextColor={C.outline} style={input} />
              </View>

              <View>
                <Lbl>Email Address</Lbl>
                <TextInput value={form.email} onChangeText={set('email')} placeholder="you@example.com" placeholderTextColor={C.outline} keyboardType="email-address" autoCapitalize="none" style={input} />
              </View>

              <View>
                <Lbl>Phone Number</Lbl>
                <TextInput value={form.phone} onChangeText={set('phone')} placeholder="+91 98765 43210" placeholderTextColor={C.outline} keyboardType="phone-pad" style={input} />
              </View>

              <View>
                <Lbl>Gender</Lbl>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  {GENDERS.map((g) => {
                    const on = form.gender === g.k;
                    return (
                      <TouchableOpacity key={g.k} onPress={() => set('gender')(g.k)}
                        style={{ flex: 1, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.primary : C.containerLow, borderWidth: 1, borderColor: on ? C.primary : C.container }}>
                        <Text style={{ color: on ? '#fff' : C.onSurfaceVar, fontWeight: '700' }}>{g.l}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View>
                <Lbl>Date of Birth</Lbl>
                <TextInput value={form.dob} onChangeText={set('dob')} placeholder="YYYY-MM-DD" placeholderTextColor={C.outline} keyboardType="numbers-and-punctuation" style={input} />
              </View>
            </ScrollView>

            <View style={{ paddingHorizontal: 22, paddingTop: 8 }}>
              <TouchableOpacity activeOpacity={0.9} disabled={saving || !form.name.trim()} onPress={() => onSave(form)}
                style={{ backgroundColor: form.name.trim() ? C.primary : C.outlineVar, borderRadius: 18, height: 54, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }}>
                {saving ? <ActivityIndicator color="#fff" /> : <>
                  <MaterialIcons name="check" size={20} color="#fff" />
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>Save Changes</Text>
                </>}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
