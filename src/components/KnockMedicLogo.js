import React from "react";
import { View, Text } from "react-native";
import Svg, { Path } from "react-native-svg";
import { C } from "../theme";

// ─────────────────────────────────────────────────────────────────────────────
// KnockMedic brand logo — pure SVG recreation (no image asset needed).
// A teal heartbeat/ECG line flows into a stylised "K" built from two arrows
// (up-right growth arrow + down-right arrow), paired with the "KnockMedic"
// wordmark and a red medical "+".
// ─────────────────────────────────────────────────────────────────────────────

const GREEN = C.green;      // #0FA37F
const INK   = C.ink;        // dark navy
const RED   = C.red;        // medical plus

// The green symbol only. `size` controls the square footprint.
export function KnockMedicMark({ size = 48, color = GREEN }) {
  const sw = 7;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      {/* Heartbeat lead-in on the left, feeding into the K spine */}
      <Path
        d="M6 52 L18 52 L22 42 L27 62 L31 52 L40 52"
        stroke={color}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* K spine (vertical) */}
      <Path
        d="M40 24 L40 82"
        stroke={color}
        strokeWidth={sw}
        strokeLinecap="round"
      />
      {/* Upper diagonal — growth arrow pointing up-right */}
      <Path
        d="M40 52 L76 20 M76 20 L62 20 M76 20 L76 33"
        stroke={color}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lower diagonal — arrow pointing down-right */}
      <Path
        d="M40 52 L74 84 M74 84 L60 84 M74 84 L74 71"
        stroke={color}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// Full horizontal lockup: mark + "KnockMedic" wordmark + red "+".
export function KnockMedicLogo({
  markSize = 46,
  fontSize = 26,
  color = INK,
  showTagline = false,
  style,
}) {
  return (
    <View style={[{ alignItems: "center" }, style]}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <KnockMedicMark size={markSize} />
        <View style={{ flexDirection: "row", alignItems: "flex-start", marginLeft: 4 }}>
          <Text
            style={{
              fontSize,
              fontWeight: "800",
              color,
              letterSpacing: -0.5,
            }}
          >
            Knock<Text style={{ color: GREEN }}>Medic</Text>
          </Text>
          <Text
            style={{
              fontSize: fontSize * 0.55,
              fontWeight: "900",
              color: RED,
              marginTop: -2,
              marginLeft: 1,
            }}
          >
            +
          </Text>
        </View>
      </View>
      {showTagline && (
        <Text
          style={{
            marginTop: 8,
            fontSize: 12,
            fontWeight: "600",
            letterSpacing: 3,
            color: C.sub,
            textTransform: "uppercase",
          }}
        >
          Rapid Care, Right There
        </Text>
      )}
    </View>
  );
}

export default KnockMedicLogo;
