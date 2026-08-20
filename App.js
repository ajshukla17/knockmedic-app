import React, { useState, useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import MainNavigator from "./src/navigation/MainNavigator";
import AuthNavigator from "./src/navigation/AuthNavigator";
import SplashScreen from "./src/screens/SplashScreen";
import { AuthProvider, useAuth } from "./src/context/AuthContext";

const MIN_SPLASH_MS = 1600;

function Root() {
  const { user, authLoading } = useAuth();
  const [minElapsed, setMinElapsed] = useState(false);

  console.log(
    "🧭 Root deciding view at",
    Date.now(),
    "- authLoading:",
    authLoading,
    "user:",
    !!user,
    "minElapsed:",
    minElapsed
  );

  useEffect(() => {
    const t = setTimeout(() => setMinElapsed(true), MIN_SPLASH_MS);
    return () => clearTimeout(t);
  }, []);

  // 1. Show splash while auth resolves in background (outside NavigationContainer)
  if (authLoading || !minElapsed) {
    return <SplashScreen onFinish={() => {}} />;
  }

  // 2. Mount NavigationContainer only when auth is resolved, directly with the appropriate stack
  return (
    <NavigationContainer>
      {user ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <Root />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
