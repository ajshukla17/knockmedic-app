import React from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

/**
 * AuthBackground
 * Subtle, soft mesh-gradient (teal-to-mint with clinical navy & cyan undertones).
 * Uses organic gradient discs diffused through an Expo BlurView layer to create
 * a gentle, authentic optical blur rather than harsh flat circles.
 */
export function AuthBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Base Canvas Tint */}
      <LinearGradient
        colors={["#F8FAF9", "#F0F5F3", "#EBF3F0"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Organic Mesh Gradient Nodes */}
      {/* 1. Top-Left Brand Teal Glow */}
      <View
        style={[
          styles.blob,
          {
            top: -SCREEN_HEIGHT * 0.08,
            left: -SCREEN_WIDTH * 0.25,
            width: SCREEN_WIDTH * 0.85,
            height: SCREEN_WIDTH * 0.85,
            borderRadius: (SCREEN_WIDTH * 0.85) / 2,
            backgroundColor: "rgba(15, 163, 127, 0.14)", // #0FA37F brand teal
          },
        ]}
      />

      {/* 2. Top-Right Mint Ambient Glow */}
      <View
        style={[
          styles.blob,
          {
            top: SCREEN_HEIGHT * 0.05,
            right: -SCREEN_WIDTH * 0.28,
            width: SCREEN_WIDTH * 0.75,
            height: SCREEN_WIDTH * 0.75,
            borderRadius: (SCREEN_WIDTH * 0.75) / 2,
            backgroundColor: "rgba(95, 240, 198, 0.16)", // mint accent
          },
        ]}
      />

      {/* 3. Mid-Right Clinical Blue Glow */}
      <View
        style={[
          styles.blob,
          {
            top: SCREEN_HEIGHT * 0.38,
            right: -SCREEN_WIDTH * 0.2,
            width: SCREEN_WIDTH * 0.65,
            height: SCREEN_WIDTH * 0.65,
            borderRadius: (SCREEN_WIDTH * 0.65) / 2,
            backgroundColor: "rgba(11, 95, 224, 0.07)", // #0B5FE0 trust blue
          },
        ]}
      />

      {/* 4. Bottom-Left Soft Emerald Glow */}
      <View
        style={[
          styles.blob,
          {
            bottom: -SCREEN_HEIGHT * 0.06,
            left: -SCREEN_WIDTH * 0.15,
            width: SCREEN_WIDTH * 0.7,
            height: SCREEN_WIDTH * 0.7,
            borderRadius: (SCREEN_WIDTH * 0.7) / 2,
            backgroundColor: "rgba(16, 185, 129, 0.09)", // emerald glow
          },
        ]}
      />

      {/* Layered Optical Blur Diffusion */}
      <BlurView
        intensity={50}
        tint="light"
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  blob: {
    position: "absolute",
  },
});

export default AuthBackground;
