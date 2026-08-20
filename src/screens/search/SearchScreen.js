import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, Image,
  StatusBar, StyleSheet, Platform, useWindowDimensions, Keyboard,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { C } from '../../theme';
import { useAuth } from '../../context/AuthContext';

const KIND = {
  doctor:   { icon: 'stethoscope',       lib: MaterialCommunityIcons, color: C.doctor,   label: 'Doctor' },
  hospital: { icon: 'hospital-building',  lib: MaterialCommunityIcons, color: C.hospital, label: 'Hospital' },
  lab:      { icon: 'flask-outline',      lib: MaterialCommunityIcons, color: C.lab,      label: 'Lab' },
};

const POPULAR = ['Cardiologist', 'Dermatologist', 'Pediatrician', 'Physician', 'Gynecologist', 'Dentist'];

const avatarFor = (item) =>
  item.profilePhoto || item.logo ||
  `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name || '?')}&background=0B5FE0&color=fff&size=120`;

const ratingText = (r) => (typeof r === 'number' && r > 0 ? r.toFixed(1) : 'New');

const subtitleFor = (item) => {
  if (item.kind === 'doctor') {
    return [item.specialization, item.experience ? `${item.experience} yrs` : null].filter(Boolean).join(' · ');
  }
  return [item.type, item.address?.city].filter(Boolean).join(' · ');
};

export default function SearchScreen({ navigation }) {
  const { api } = useAuth();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const PAD  = width >= 600 ? 24 : 16;
  const MAXW = 640;

  const [query, setQuery]         = useState('');
  const [debounced, setDebounced] = useState('');
  const [type, setType]           = useState('All');
  const [results, setResults]     = useState({ doctors: [], hospitals: [], labs: [] });
  const [total, setTotal]         = useState(0);
  const [loading, setLoading]     = useState(false);
  const [focused, setFocused]     = useState(false);
  const [recents, setRecents]     = useState([]);
  const [kbHeight, setKbHeight]   = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query]);

  // Track the on-screen keyboard height so the results list can reserve space
  // for it. With Android edge-to-edge the keyboard overlays content instead of
  // resizing the window, which otherwise hides the lower results behind it.
  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const onShow = (e) => setKbHeight(e?.endCoordinates?.height ?? 0);
    const onHide = () => setKbHeight(0);
    const s = Keyboard.addListener(showEvt, onShow);
    const h = Keyboard.addListener(hideEvt, onHide);
    return () => { s.remove(); h.remove(); };
  }, []);

  // Extra bottom space so the last result clears the keyboard and stays scrollable.
  const kbPad = kbHeight > 0 ? kbHeight - (insets.bottom || 0) + 24 : 0;

  const typeParam = { All: undefined, Doctors: 'doctors', Hospitals: 'hospitals', Labs: 'labs' }[type];

  useEffect(() => {
    if (debounced.length < 2) { setResults({ doctors: [], hospitals: [], labs: [] }); setTotal(0); return; }
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const params = { q: debounced, limit: 10 };
        if (typeParam) params.type = typeParam;
        const res = await api.get('/search', { params });
        const d = res.data?.data;
        if (!active) return;
        setResults(d?.results ?? { doctors: [], hospitals: [], labs: [] });
        setTotal(d?.total ?? 0);
      } catch (_) {
        if (active) { setResults({ doctors: [], hospitals: [], labs: [] }); setTotal(0); }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [api, debounced, typeParam]);

  const rememberRecent = useCallback((q) => {
    const term = (q || '').trim();
    if (term.length < 2) return;
    setRecents((prev) => [term, ...prev.filter((x) => x.toLowerCase() !== term.toLowerCase())].slice(0, 6));
  }, []);

  const openItem = useCallback((item) => {
    rememberRecent(debounced);
    Keyboard.dismiss();
    if (item.kind === 'doctor')        navigation?.navigate?.('DoctorProfile', { doctorId: item._id, doctor: item });
    else if (item.kind === 'hospital') navigation?.navigate?.('NearbyHospitals');
    else if (item.kind === 'lab')      navigation?.navigate?.('LabTestScreen');
  }, [navigation, debounced, rememberRecent]);

  const applySuggestion = (term) => { setQuery(term); inputRef.current?.focus?.(); };

  const container = { width: '100%', maxWidth: MAXW, alignSelf: 'center' };

  // ── Result row ──────────────────────────────────────────────────────────────
  const Row = ({ item }) => {
    const meta = KIND[item.kind] || KIND.doctor;
    const Lib = meta.lib;
    return (
      <TouchableOpacity style={styles.row} activeOpacity={0.85} onPress={() => openItem(item)}>
        <View style={styles.avatarWrap}>
          <Image source={{ uri: avatarFor(item) }} style={[styles.avatar, { borderColor: meta.color + '33' }]} />
          <View style={[styles.kindDot, { backgroundColor: meta.color }]}>
            <Lib name={meta.icon} size={11} color="#fff" />
          </View>
        </View>
        <View style={{ flex: 1, marginLeft: 12, minWidth: 0 }}>
          <Text style={styles.rowTitle} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.rowSub} numberOfLines={1}>{subtitleFor(item) || meta.label}</Text>
        </View>
        <View style={styles.rowRight}>
          <View style={styles.ratingPill}>
            <Ionicons name="star" size={11} color={C.amber} />
            <Text style={styles.ratingText}>{ratingText(item.averageRating)}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={C.outlineVar} />
        </View>
      </TouchableOpacity>
    );
  };

  const Section = ({ title, items, color, icon }) => {
    if (!items?.length) return null;
    return (
      <View style={{ gap: 10 }}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIcon, { backgroundColor: color + '18' }]}>
            <MaterialCommunityIcons name={icon} size={14} color={color} />
          </View>
          <Text style={styles.sectionTitle}>{title}</Text>
          <View style={styles.sectionCountPill}><Text style={styles.sectionCount}>{items.length}</Text></View>
        </View>
        <View style={{ gap: 10 }}>
          {items.map((it) => <Row key={`${it.kind}_${it._id}`} item={it} />)}
        </View>
      </View>
    );
  };

  const Skeleton = () => (
    <View style={[container, { padding: PAD, gap: 12 }]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <View key={i} style={styles.skelRow}>
          <View style={styles.skelAvatar} />
          <View style={{ flex: 1, marginLeft: 12, gap: 8 }}>
            <View style={[styles.skelBar, { width: '62%' }]} />
            <View style={[styles.skelBar, { width: '40%', height: 10 }]} />
          </View>
        </View>
      ))}
    </View>
  );

  const ChipRow = ({ label, items, onTap }) => (
    <View style={{ gap: 10 }}>
      <Text style={styles.suggestLabel}>{label}</Text>
      <View style={styles.chipWrap}>
        {items.map((sug) => (
          <TouchableOpacity key={sug} style={styles.suggestChip} activeOpacity={0.8} onPress={() => onTap(sug)}>
            <MaterialCommunityIcons name="magnify" size={14} color={C.primary} />
            <Text style={styles.suggestChipText}>{sug}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />

      {/* ── Light header (title row) ── */}
      <View style={[styles.topbar, { paddingTop: insets.top + 6 }]}>
        <View style={[container, { paddingHorizontal: PAD, flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation?.goBack()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="chevron-back" size={22} color={C.ink} />
          </TouchableOpacity>
          <Text style={styles.title}>Search</Text>
        </View>
      </View>

      {/* ── Search field + filters (below the header) ── */}
      <View style={styles.searchBlock}>
        <View style={[container, { paddingHorizontal: PAD, gap: 12 }]}>
          <View style={[styles.searchWrap, focused && styles.searchWrapFocused]}>
            <Ionicons name="search" size={19} color={focused ? C.primary : C.muted} />
            <TextInput
              ref={inputRef}
              style={styles.searchInput}
              placeholder="Search doctors, hospitals, labs"
              placeholderTextColor={C.muted}
              value={query}
              onChangeText={setQuery}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              autoFocus
              returnKeyType="search"
              onSubmitEditing={() => rememberRecent(query)}
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={19} color={C.muted} />
              </TouchableOpacity>
            )}
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">
            {['All', 'Doctors', 'Hospitals', 'Labs'].map((t) => {
              const active = type === t;
              return (
                <TouchableOpacity key={t} onPress={() => setType(t)} style={[styles.chip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{t}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* ── Body ── */}
      {loading ? (
        <Skeleton />
      ) : debounced.length < 2 ? (
        <ScrollView contentContainerStyle={{ paddingTop: 26, paddingBottom: 26 + kbPad }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={[container, { paddingHorizontal: PAD, gap: 24 }]}>
            <View style={{ alignItems: 'center', gap: 10 }}>
              <View style={styles.heroIcon}><Ionicons name="search" size={30} color={C.primary} /></View>
              <Text style={styles.heroTitle}>Find care, fast</Text>
              <Text style={styles.heroBody}>Search across doctors, hospitals and labs. Type at least two letters to begin.</Text>
            </View>
            {recents.length > 0 && <ChipRow label="Recent" items={recents} onTap={applySuggestion} />}
            <ChipRow label="Popular specialties" items={POPULAR} onTap={applySuggestion} />
          </View>
        </ScrollView>
      ) : total === 0 ? (
        <ScrollView contentContainerStyle={{ paddingTop: 26, paddingBottom: 26 + kbPad }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={[container, { paddingHorizontal: PAD, gap: 24 }]}>
            <View style={{ alignItems: 'center', gap: 10 }}>
              <View style={styles.heroIcon}><MaterialCommunityIcons name="magnify-close" size={30} color={C.primary} /></View>
              <Text style={styles.heroTitle}>No matches for “{debounced}”</Text>
              <Text style={styles.heroBody}>Check the spelling, or try a name, specialty, or city.</Text>
            </View>
            <ChipRow label="Try a specialty" items={POPULAR} onTap={applySuggestion} />
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 60 + kbPad }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={[container, { paddingHorizontal: PAD, gap: 18 }]}>
            <Text style={styles.resultCount}>{total} result{total === 1 ? '' : 's'} for “{debounced}”</Text>
            <Section title="Doctors"   items={results.doctors}   color={C.doctor}   icon="stethoscope" />
            <Section title="Hospitals" items={results.hospitals} color={C.hospital} icon="hospital-building" />
            <Section title="Labs"      items={results.labs}      color={C.lab}      icon="flask-outline" />
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },

  topbar: { paddingBottom: 6, backgroundColor: C.bg },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '800', color: C.ink, letterSpacing: -0.4 },

  searchBlock: { paddingBottom: 14, backgroundColor: C.bg, borderBottomWidth: 1, borderBottomColor: C.container },
  searchWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.surface, borderRadius: 16, paddingHorizontal: 14, height: 52, borderWidth: 1.5, borderColor: C.border, shadowColor: '#0B1B3D', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 3 },
  searchWrapFocused: { borderColor: C.primary, shadowOpacity: 0.12 },
  searchInput: { flex: 1, fontSize: 15.5, color: C.ink, padding: 0 },

  chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 99, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border },
  chipActive: { backgroundColor: C.primary, borderColor: C.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: C.sub },
  chipTextActive: { color: '#fff', fontWeight: '800' },

  // Hero / empty
  heroIcon: { width: 68, height: 68, borderRadius: 22, backgroundColor: C.containerLow, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontSize: 19, fontWeight: '800', color: C.ink, textAlign: 'center' },
  heroBody: { fontSize: 13.5, color: C.sub, textAlign: 'center', lineHeight: 20, maxWidth: 320 },
  suggestLabel: { fontSize: 12, fontWeight: '800', color: C.onSurfaceVar, letterSpacing: 0.6, textTransform: 'uppercase' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  suggestChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border },
  suggestChipText: { fontSize: 13, fontWeight: '600', color: C.primary },

  // Results
  resultCount: { fontSize: 12.5, color: C.muted, fontWeight: '700' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionIcon: { width: 26, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: C.ink, flex: 1 },
  sectionCountPill: { minWidth: 22, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 99, backgroundColor: C.containerLow, alignItems: 'center' },
  sectionCount: { fontSize: 11, fontWeight: '800', color: C.sub },

  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 18, padding: 12, borderWidth: 1, borderColor: C.border },
  avatarWrap: { width: 50, height: 50 },
  avatar: { width: 50, height: 50, borderRadius: 14, backgroundColor: C.containerLow, borderWidth: 1 },
  kindDot: { position: 'absolute', bottom: -3, right: -3, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.card },
  rowTitle: { fontSize: 15, fontWeight: '800', color: C.ink },
  rowSub: { fontSize: 12.5, color: C.sub, marginTop: 3 },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 8 },
  ratingPill: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#FFF7ED', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 9 },
  ratingText: { fontSize: 12, fontWeight: '800', color: '#92400E' },

  // Skeleton
  skelRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 18, padding: 12, borderWidth: 1, borderColor: C.border },
  skelAvatar: { width: 50, height: 50, borderRadius: 14, backgroundColor: C.containerLow },
  skelBar: { height: 13, borderRadius: 7, backgroundColor: C.containerLow },
});
