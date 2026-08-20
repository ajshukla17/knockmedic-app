import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  FlatList,
  StatusBar,
  RefreshControl,
  useWindowDimensions,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import BottomNav from '../../components/BottomNav';
import { C } from '../../theme';

// Modular Sub-Components
import InstantConsultHeader from './components/InstantConsultHeader';
import FilterChipRow from './components/FilterChipRow';
import DoctorAvailableCard from './components/DoctorAvailableCard';
import SkeletonDoctorCard from './components/SkeletonDoctorCard';
import EmptyState from './components/EmptyState';
import FloatingActionCluster from './components/FloatingActionCluster';

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * CONSULT SCREEN — "Doctors Available Now" (Instant Medical Consult)
 * ══════════════════════════════════════════════════════════════════════════════
 * 
 * CORE VALUE PROPOSITION: URGENCY + TRUST ("Live, Available, Fast, Safe")
 * 
 * UI/UX ARCHITECTURAL DECISIONS & JUSTIFICATIONS:
 * 1. Chat & Audio as PRIMARY Action CTAs:
 *    When a patient opens "Doctors Available Now", their mental model is urgent
 *    need for quick diagnosis, second opinion, or immediate reassurance.
 *    Prominently displaying "Chat" and "Call Now" directly on each doctor card
 *    removes friction and shortens time-to-consultation from 4 clicks to 1 tap.
 *    "View Profile" is maintained as a secondary link for patients seeking
 *    comprehensive credentials without blocking the urgent flow.
 * 
 * 2. Real-Time Presence & Speed Signals:
 *    - Pulsing LIVE badge and avatar glow rings visually prove doctors are
 *      actively on-shift right now.
 *    - "~2 min response" elevated badge highlights instant gratification
 *      and sets clear patient expectations.
 * 
 * 3. Layered Navy-to-Teal Gradient Header with Ambient Glow:
 *    - Deep Navy establishes clinical authority and data safety.
 *    - Brand Teal / Emerald conveys healing, vitality, and active presence.
 *    - Gentle breathing background glow breathes life into the header without
 *      causing distraction.
 * 
 * 4. Progressive Filter Chips:
 *    - Instant spring transition on chip selection.
 *    - Emergency chip has distinct red urgent styling to prevent triage confusion.
 * 
 * 5. Layout Stability & Zero CLS:
 *    - Shimmering skeleton cards match the exact card geometry so that real
 *      data loads with zero jumping or visual instability.
 * 
 * 6. Background Auto-Sync:
 *    - Silent auto-refresh runs every 45 seconds to keep availability synchronized
 *      with the backend doctor queue in real time.
 * ══════════════════════════════════════════════════════════════════════════════
 */

const FILTERS = [
  'All',
  'Chat Available',
  'Audio Available',
  'Emergency',
  'Cardiologist',
  'Dermatologist',
  'General Physician',
  'Pediatrician',
];

export default function ConsultScreen({ navigation }) {
  const { api } = useAuth();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const horizontalPadding = width >= 768 ? 28 : 18;

  // Search & Filter State
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  // Doctor Data & Loading State
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const autoRefreshTimerRef = useRef(null);

  // Debounce search input (350ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  // Data Fetching
  const fetchDoctors = useCallback(
    async (mode = 'initial') => {
      try {
        if (mode === 'refresh') {
          setRefreshing(true);
        } else if (mode === 'initial') {
          setLoading(true);
        }

        const params = { limit: 25, sort: 'rating' };
        if (debouncedSearch) {
          params.search = debouncedSearch;
        }

        const SPECIALTIES = ['Cardiologist', 'Dermatologist', 'General Physician', 'Pediatrician'];
        if (SPECIALTIES.includes(activeFilter)) {
          params.specialization = activeFilter;
        }

        const res = await api.get('/doctors', { params });
        let docs = res?.data?.data?.doctors ?? [];

        // Client-side filtering for mode-specific filters
        if (activeFilter === 'Chat Available') {
          docs = docs.filter((d) => d.consultationModes?.video !== false);
        } else if (activeFilter === 'Audio Available') {
          docs = docs.filter((d) => d.consultationModes?.video !== false);
        } else if (activeFilter === 'Emergency') {
          docs = docs.filter((d) => d.consultationModes?.emergency === true || d.fees?.emergency > 0);
        }

        setDoctors(docs);
      } catch (_) {
        setDoctors([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [api, debouncedSearch, activeFilter]
  );

  // Initial & Dependency Load
  useEffect(() => {
    fetchDoctors('initial');
  }, [fetchDoctors]);

  // Background Auto-Sync every 45 seconds (Silent real-time refresh)
  useEffect(() => {
    autoRefreshTimerRef.current = setInterval(() => {
      fetchDoctors('silent');
    }, 45000);

    return () => {
      if (autoRefreshTimerRef.current) clearInterval(autoRefreshTimerRef.current);
    };
  }, [fetchDoctors]);

  // Navigation handlers
  const handleOpenProfile = (doc) => {
    navigation?.navigate?.('ConsultProfile', { doctor: doc });
  };

  const handleStartChat = (doc) => {
    const baseFee = doc?.fees?.video ?? doc?.fees?.clinic ?? 399;
    const chatFee = Math.round(baseFee * 0.7);
    navigation?.navigate?.('ConsultCheckout', {
      doctor: doc,
      type: 'chat',
      fee: chatFee,
    });
  };

  const handleStartAudio = (doc) => {
    const baseFee = doc?.fees?.video ?? doc?.fees?.clinic ?? 399;
    navigation?.navigate?.('ConsultCheckout', {
      doctor: doc,
      type: activeFilter === 'Emergency' ? 'emergency' : 'audio',
      fee: activeFilter === 'Emergency' ? Math.round(baseFee * 1.6) : baseFee,
    });
  };

  const handleResetFilters = () => {
    setSearch('');
    setActiveFilter('All');
  };

  const handleEmergencySOS = () => {
    navigation?.navigate?.('AmbulanceScreen');
  };

  return (
    <View style={styles.screenContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#061C3D" />

      {/* Flagship Header with layered gradient, ambient breathing glow, and live badge */}
      <InstantConsultHeader
        insets={insets}
        search={search}
        onSearchChange={setSearch}
        onClearSearch={() => setSearch('')}
        onBack={() => navigation?.goBack?.()}
        activeFilter={activeFilter}
        totalDoctors={doctors.length}
      />

      {/* Filter Chip Row with spring-feel selection and emergency accent */}
      <FilterChipRow
        filters={FILTERS}
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        horizontalPadding={horizontalPadding}
      />

      {/* Main Content Area */}
      {loading ? (
        // High-fidelity skeleton placeholders to prevent layout shifts
        <View style={[styles.listContentContainer, { paddingHorizontal: horizontalPadding }]}>
          <SkeletonDoctorCard />
          <SkeletonDoctorCard />
          <SkeletonDoctorCard />
        </View>
      ) : (
        <FlatList
          data={doctors}
          keyExtractor={(item, index) => String(item._id || item.id || item.email || `doc-${index}`)}
          renderItem={({ item, index }) => (
            <DoctorAvailableCard
              doc={item}
              index={index}
              onOpenProfile={() => handleOpenProfile(item)}
              onStartChat={() => handleStartChat(item)}
              onStartAudio={() => handleStartAudio(item)}
            />
          )}
          contentContainerStyle={[
            styles.listContentContainer,
            {
              paddingHorizontal: horizontalPadding,
              paddingBottom: (insets?.bottom || 10) + 100,
            },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchDoctors('refresh')}
              tintColor={C.primary}
              colors={[C.primary, C.green]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              search={debouncedSearch}
              activeFilter={activeFilter}
              onResetFilters={handleResetFilters}
              onEmergencyPress={handleEmergencySOS}
            />
          }
        />
      )}

      {/* Floating Action Cluster: Live Sync Reassurance + Tactile Refresh Button */}
      <FloatingActionCluster
        isRefreshing={refreshing}
        onRefresh={() => fetchDoctors('refresh')}
        bottomOffset={(insets?.bottom || 10) + 72}
      />

      {/* Bottom Navigation Bar */}
      <BottomNav activeTab="consult" navigation={navigation} />
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: C.bg,
  },
  listContentContainer: {
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
    flexGrow: 1,
    paddingTop: 4,
  },
});
