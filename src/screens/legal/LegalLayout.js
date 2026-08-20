import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../theme';

// Shared back-header for every legal / support screen so they feel like one family.
export function ScreenHeader({ title, navigation }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 6, paddingBottom: 12, paddingLeft: 8, paddingRight: 16, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.bg, borderBottomWidth: 1, borderBottomColor: C.container }}>
      <TouchableOpacity
        onPress={() => navigation?.goBack?.()}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }}
      >
        <Ionicons name="chevron-back" size={24} color={C.ink} />
      </TouchableOpacity>
      <Text style={{ fontSize: 19, fontWeight: '800', color: C.ink, flex: 1, letterSpacing: -0.3 }} numberOfLines={1}>{title}</Text>
    </View>
  );
}

// Renders a readable long-form document from a { heading, body } section list.
export default function LegalLayout({ navigation, title, updated, intro, sections = [] }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title={title} navigation={navigation} />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        {updated ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 }}>
            <Ionicons name="time-outline" size={13} color={C.muted} />
            <Text style={{ color: C.muted, fontSize: 12 }}>Last updated {updated}</Text>
          </View>
        ) : null}

        {intro ? <Text style={{ color: C.sub, fontSize: 14.5, lineHeight: 23, marginBottom: 24 }}>{intro}</Text> : null}

        {sections.map((s, i) => (
          <View key={i} style={{ marginBottom: 22 }}>
            <Text style={{ color: C.ink, fontSize: 16, fontWeight: '800', marginBottom: 8, letterSpacing: -0.2 }}>{s.heading}</Text>
            {(Array.isArray(s.body) ? s.body : [s.body]).map((p, j) => (
              <Text key={j} style={{ color: C.sub, fontSize: 14, lineHeight: 22, marginBottom: 8 }}>{p}</Text>
            ))}
          </View>
        ))}

        <View style={{ height: 1, backgroundColor: C.container, marginVertical: 8 }} />
        <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 8 }}>
          Questions about this document? Reach us at support@knockmedic.com. This is a summary provided for transparency and does not replace the full agreement where one applies.
        </Text>
      </ScrollView>
    </View>
  );
}
