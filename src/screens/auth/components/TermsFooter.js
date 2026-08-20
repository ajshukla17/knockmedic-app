import React from "react";
import { View, Text, Pressable, Alert } from "react-native";
import * as Haptics from "expo-haptics";
import { C } from "../../../theme";

/**
 * TermsFooter
 * Clean, accessible legal disclaimers for account creation with tactile link interactions.
 */
export function TermsFooter({ onTermsPress, onPrivacyPress, className = "" }) {
  const handleTerms = () => {
    try {
      Haptics.selectionAsync();
    } catch (_) {}
    if (onTermsPress) {
      onTermsPress();
    } else {
      Alert.alert(
        "Terms & Conditions",
        "By using KnockMedic, you agree to our patient service terms, data handling, and care standards."
      );
    }
  };

  const handlePrivacy = () => {
    try {
      Haptics.selectionAsync();
    } catch (_) {}
    if (onPrivacyPress) {
      onPrivacyPress();
    } else {
      Alert.alert(
        "Privacy Policy",
        "Your medical records and personal health data are encrypted end-to-end and stored securely."
      );
    }
  };

  return (
    <View className={`w-full items-center px-3 mt-4 ${className}`}>
      <Text className="text-[12.5px] text-slate-500 dark:text-slate-400 text-center leading-5">
        By creating an account, you agree to our{" "}
        <Text
          onPress={handleTerms}
          suppressHighlighting={false}
          style={{
            color: C.green,
            fontWeight: "700",
            textDecorationLine: "underline",
          }}
          accessibilityRole="link"
          accessibilityLabel="Read Terms and Conditions"
        >
          Terms & Conditions
        </Text>
        {" "}and{" "}
        <Text
          onPress={handlePrivacy}
          suppressHighlighting={false}
          style={{
            color: C.green,
            fontWeight: "700",
            textDecorationLine: "underline",
          }}
          accessibilityRole="link"
          accessibilityLabel="Read Privacy Policy"
        >
          Privacy Policy
        </Text>
      </Text>
    </View>
  );
}

export default TermsFooter;
