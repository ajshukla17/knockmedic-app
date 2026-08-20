import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, FlatList, Image, StatusBar,
  ActivityIndicator, RefreshControl, useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { C } from '../../theme';

const PAGE_SIZE = 20;

// Fallback chips until the live specialization list loads (or if that request fails).
const FALLBACK_FILTERS = [
  'Cardiologist', 'Dermatologist', 'General Physician', 'Pediatrician',
  'Orthopedist', 'Gynecologist', 'Neurologist', 'Psychiatrist',
];

// Backend doctors may not have a photo — fall back to an initials avatar.
const avatarFor = (doc) =>
  doc.profilePhoto ||
  `https://ui-avatars.com/api/?name=${encodeURIComponent(doc.name || 'Dr')}&background=0B5FE0&color=fff&size=140`;

// Return the cheapest available consultation fee as a display string.
const feeLabel = (fees = {}) => {
  const amount = fees.video ?? fees.clinic ?? fees.emergency ?? 0;
  return `₹${amount}`;
};

// Consultation modes → real vector icons (no emoji).
const modeChips = (modes = {}) => {
  const chips = [];
  if (modes.video)      chips.push({ label: 'Video', icon: 'videocam', lib: 'ion' });
  if (modes.clinic)     chips.push({ label: 'Clinic', icon: 'hospital-building', lib: 'mci' });
  if (modes.emergency)  chips.push({ label: 'Emergency', icon: 'ambulance', lib: 'mci' });
  return chips;
};

const ChipIcon = ({ lib, name, size, color }) =>
  lib === 'mci'
    ? <MaterialCommunityIcons name={name} size={size} color={color} />
    : <Ionicons name={name} size={size} color={color} />;

export default function DoctorsScreen({ navigation }) {
  const { api } = useAuth();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  // ── Responsive tokens ──────────────────────────────────────────────────
  const H = width >= 768 ? 32 : 20;          // horizontal gutter
  const AV = width < 360 ? 60 : 70;          // avatar size
  const CONTENT_MAX = 720;                   // cap width on tablets

  const [search, setSearch]                   = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeFilter, setActiveFilter]       = useState('All');

  const [filters, setFilters]       = useState(['All', ...FALLBACK_FILTERS]);
  const [doctors, setDoctors]       = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, hasNextPage: false, total: 0 });

  const [loading, setLoading]         = useState(true);
  const [refreshing, setRefreshing]   = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError]             = useState(null);

  // ── Debounce the search box so we don't hit the API on every keystroke ──
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);

  // ── Load specialization chips from the backend (falls back silently) ────
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get('/doctors/specializations');
        const list = res.data?.data?.specializations ?? [];
        if (active && list.length) {
          setFilters(['All', ...list.map((s) => s.specialization)]);
        }
      } catch (_) { /* keep fallback filters */ }
    })();
    return () => { active = false; };
  }, [api]);

  // ── Core fetch: mode = 'initial' | 'refresh' | 'more' ───────────────────
  const fetchDoctors = useCallback(async (pageToLoad, mode) => {
    const params = { page: pageToLoad, limit: PAGE_SIZE, sort: 'rating' };
    if (debouncedSearch)        params.search = debouncedSearch;
    if (activeFilter !== 'All') params.specialization = activeFilter;

    try {
      if (mode === 'refresh')      setRefreshing(true);
      else if (mode === 'more')    setLoadingMore(true);
      else                         setLoading(true);
      setError(null);

      const res  = await api.get('/doctors', { params });
      const data = res.data?.data ?? {};
      const list = data.doctors ?? [];
      const meta = data.pagination ?? { page: pageToLoad, totalPages: 1, hasNextPage: false, total: list.length };

      setDoctors((prev) => (mode === 'more' ? [...prev, ...list] : list));
      setPagination(meta);
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to load doctors');
      if (mode !== 'more') setDoctors([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [api, debouncedSearch, activeFilter]);

  useEffect(() => { fetchDoctors(1, 'initial'); }, [fetchDoctors]);

  const onRefresh    = useCallback(() => fetchDoctors(1, 'refresh'), [fetchDoctors]);
  const onEndReached = useCallback(() => {
    if (!loadingMore && !loading && pagination.hasNextPage) {
      fetchDoctors(pagination.page + 1, 'more');
    }
  }, [loadingMore, loading, pagination, fetchDoctors]);

  // ── Doctor card ─────────────────────────────────────────────────────────
  const renderCard = ({ item: doc }) => {
    const rating    = typeof doc.averageRating === 'number' && doc.averageRating > 0 ? doc.averageRating.toFixed(1) : 'New';
    const available = doc.acceptingAppointments !== false;
    const chips     = modeChips(doc.consultationModes);
    const qualStr   = Array.isArray(doc.qualifications)
      ? doc.qualifications.map((q) => (typeof q === 'string' ? q : q?.degree)).filter(Boolean).join(', ')
      : '';

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => navigation.navigate('DoctorProfile', { doctorId: doc._id, doctor: doc })}
        style={{
          backgroundColor: C.surface,
          borderRadius: 20,
          padding: 16,
          flexDirection: 'row',
          alignItems: 'center',
          borderWidth: 1,
          borderColor: C.border,
          shadowColor: '#0B1B3D',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.05,
          shadowRadius: 12,
          elevation: 2,
        }}
      >
        {/* Avatar */}
        <View>
          <Image source={{ uri: avatarFor(doc) }} style={{ width: AV, height: AV, borderRadius: 16, backgroundColor: C.surfaceAlt }} />
          {available && (
            <View style={{ position: 'absolute', bottom: 2, right: 2, width: 15, height: 15, borderRadius: 8, backgroundColor: C.green, borderWidth: 2.5, borderColor: C.surface }} />
          )}
        </View>

        {/* Info */}
        <View style={{ flex: 1, marginLeft: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: C.ink, flexShrink: 1 }} numberOfLines={1}>{doc.name}</Text>
            {doc.isVerified ? <MaterialCommunityIcons name="check-decagram" size={14} color={C.primary} /> : null}
          </View>

          <Text style={{ fontSize: 12, color: C.sub, marginTop: 2 }} numberOfLines={1}>
            {doc.specialization}{doc.experience ? ` • ${doc.experience} yrs exp` : ''}
          </Text>

          {qualStr ? (
            <Text style={{ fontSize: 11, color: C.muted, marginTop: 1 }} numberOfLines={1}>{qualStr}</Text>
          ) : null}

          {Array.isArray(doc.languages) && doc.languages.length > 0 && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 }}>
              <Ionicons name="language" size={11} color={C.muted} />
              <Text style={{ fontSize: 10, color: C.muted, flex: 1 }} numberOfLines={1}>{doc.languages.join(' · ')}</Text>
            </View>
          )}

          {/* Stats row */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8, flexWrap: 'wrap' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#FFF7ED', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
              <Ionicons name="star" size={11} color={C.amber} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#92400E' }}>{rating}</Text>
              {doc.totalReviews > 0 && <Text style={{ fontSize: 10, color: '#B45309' }}>({doc.totalReviews})</Text>}
            </View>

            <Text style={{ fontSize: 13, fontWeight: '800', color: C.primary }}>{feeLabel(doc.fees)}</Text>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: available ? C.green : C.red }} />
              <Text style={{ fontSize: 11, color: available ? C.green : C.red, fontWeight: '700' }}>{available ? 'Available' : 'Busy'}</Text>
            </View>
          </View>

          {/* Mode chips */}
          {chips.length > 0 && (
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
              {chips.map((c) => (
                <View key={c.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.primary + '10', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, borderWidth: 1, borderColor: C.primary + '22' }}>
                  <ChipIcon lib={c.lib} name={c.icon} size={11} color={C.primary} />
                  <Text style={{ fontSize: 10, fontWeight: '700', color: C.primary }}>{c.label}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Chevron */}
        <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: C.surfaceAlt, alignItems: 'center', justifyContent: 'center', marginLeft: 8 }}>
          <Ionicons name="chevron-forward" size={18} color={C.primary} />
        </View>
      </TouchableOpacity>
    );
  };

  // ── Empty / error states ─────────────────────────────────────────────────
  const renderEmpty = () => {
    if (loading) return null;
    return (
      <View style={{ alignItems: 'center', paddingTop: 60, paddingHorizontal: 30 }}>
        <View style={{ width: 76, height: 76, borderRadius: 24, backgroundColor: error ? C.redDim : C.primary + '12', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
          <MaterialCommunityIcons name={error ? 'alert-circle-outline' : 'stethoscope'} size={34} color={error ? C.red : C.primary} />
        </View>
        <Text style={{ fontSize: 16, fontWeight: '800', color: C.ink, textAlign: 'center' }}>
          {error ? 'Could not load doctors' : 'No doctors found'}
        </Text>
        <Text style={{ fontSize: 13, color: C.muted, textAlign: 'center', marginTop: 6, lineHeight: 19 }}>
          {error || 'Try a different search or filter.'}
        </Text>
        {error && (
          <TouchableOpacity onPress={() => fetchDoctors(1, 'initial')} style={{ marginTop: 18, backgroundColor: C.primary, paddingHorizontal: 24, paddingVertical: 11, borderRadius: 14 }}>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Retry</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />

      {/* Gradient header — top padding keeps the status-bar clock clear */}
      <LinearGradient colors={[C.primary, C.primaryDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ paddingHorizontal: H, paddingTop: insets.top + 12, paddingBottom: 18, borderBottomLeftRadius: 26, borderBottomRightRadius: 26, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', top: -50, right: -40, width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,255,255,0.08)' }} />

        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 12 }}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#fff', letterSpacing: -0.3 }}>Find Doctors</Text>
            {pagination.total > 0 && (
              <Text style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.8)', marginTop: 1 }}>
                {pagination.total} doctor{pagination.total === 1 ? '' : 's'} available
              </Text>
            )}
          </View>
        </View>

        {/* Search */}
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: 14, paddingHorizontal: 14, height: 50, shadowColor: '#00306B', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 5 }}>
          <Ionicons name="search" size={18} color={C.muted} style={{ marginRight: 10 }} />
          <TextInput
            placeholder="Search by name, specialty, clinic…"
            placeholderTextColor={C.muted}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
            style={{ flex: 1, fontSize: 14, color: C.ink }}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close-circle" size={18} color={C.muted} />
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      {/* Filter chips — sourced from /doctors/specializations */}
      <View style={{ paddingVertical: 12 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: H, gap: 8 }}>
          {filters.map((f) => {
            const on = activeFilter === f;
            return (
              <TouchableOpacity
                key={f}
                activeOpacity={0.85}
                onPress={() => setActiveFilter(f)}
                style={{ paddingHorizontal: 16, paddingVertical: 9, borderRadius: 99, backgroundColor: on ? C.primary : C.surface, borderWidth: 1, borderColor: on ? C.primary : C.border }}
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: on ? '#fff' : C.sub }}>{f}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Doctor list */}
      {loading && doctors.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={C.primary} />
          <Text style={{ marginTop: 12, color: C.sub, fontSize: 13 }}>Loading doctors…</Text>
        </View>
      ) : (
        <FlatList
          data={doctors}
          keyExtractor={(item) => String(item._id)}
          renderItem={renderCard}
          contentContainerStyle={{ paddingHorizontal: H, paddingTop: 4, paddingBottom: insets.bottom + 28, gap: 12, flexGrow: 1, width: '100%', maxWidth: CONTENT_MAX, alignSelf: 'center' }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={loadingMore ? (
            <ActivityIndicator size="small" color={C.primary} style={{ marginVertical: 16 }} />
          ) : null}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.4}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        />
      )}
    </View>
  );
}
