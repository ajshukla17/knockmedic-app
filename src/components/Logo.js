import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Path } from 'react-native-svg';

// Brand ECG-"K" mark: a heartbeat line that flows into a K whose upper arm
// becomes an upward arrow. Recreated as vector art (crisp + theme-able).
export function LogoMark({ size = 34, color = '#0FA37F', strokeWidth = 4 }) {
  const common = { stroke: color, strokeWidth, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <Svg width={size} height={size} viewBox="0 0 56 60">
      {/* ECG pulse feeding into the stem */}
      <Path d="M3 32 H11 L14 23 L18 43 L22 32 H26" {...common} />
      {/* K vertical stem */}
      <Path d="M26 13 V51" {...common} />
      {/* Upper arm → arrow */}
      <Path d="M26 32 L49 11" {...common} />
      <Path d="M49 11 L40 12 M49 11 L48 20" {...common} />
      {/* Lower arm */}
      <Path d="M26 32 L48 53" {...common} />
    </Svg>
  );
}

// Full wordmark: mark + "KnockMedic" with a small coral plus.
export function LogoWordmark({ markSize = 34, color = '#0FA37F', ink = '#0A1B3D', plus = '#F2564B', fontSize = 20, onDark = false }) {
  const textColor = onDark ? '#FFFFFF' : ink;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <LogoMark size={markSize} color={color} />
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginLeft: 6 }}>
        <Text style={{ fontSize, fontWeight: '800', color: textColor, letterSpacing: -0.4 }}>
          Knock<Text style={{ color: onDark ? '#FFFFFF' : color }}>Medic</Text>
        </Text>
        <Text style={{ fontSize: fontSize * 0.6, fontWeight: '800', color: plus, marginTop: -2, marginLeft: 1 }}>+</Text>
      </View>
    </View>
  );
}

export default LogoMark;
