// src/context/AuthContext.js
import React, { createContext, useContext, useEffect, useState, useRef, useMemo, useCallback } from 'react';
import auth from '@react-native-firebase/auth';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { Platform } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Config ────────────────────────────────────────────────────────────────
GoogleSignin.configure({
  webClientId: '586176380257-e7th7jd1rh2p33o6230ghr0bea648bf3.apps.googleusercontent.com',
  offlineAccess: true,
});

// For Android emulator specifically
const API_URL = 'http://10.0.2.2:5000/api/v1';
// ── Axios instance ────────────────────────────────────────────────────────
const api = axios.create({ baseURL: API_URL, timeout: 10000 });

// Attach JWT to every request automatically
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('authToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Silent access-token refresh ─────────────────────────────────────────────
// Access tokens are short-lived (15m). Instead of logging the user out when one
// expires, we transparently exchange the long-lived refresh token (30d) for a
// fresh pair and replay the failed request. The session therefore only ends when
// the refresh token itself is invalid — i.e. the user logged out (which revokes
// it on the backend) or it truly expired. A single in-flight refresh is shared
// across concurrent 401s via a queue so we never fire multiple refreshes at once.
let isRefreshing = false;
let pendingQueue = [];

const flushQueue = (error, token = null) => {
  pendingQueue.forEach(({ resolve, reject }) => (error ? reject(error) : resolve(token)));
  pendingQueue = [];
};

// Called when the refresh token is gone/rejected — the session is genuinely over.
// Assigned by the provider so we can reset React state alongside storage.
let onSessionExpired = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const url = original?.url || '';
    // Never try to refresh the auth endpoints themselves (avoids infinite loops).
    const isAuthCall =
      url.includes('/auth/refresh') || url.includes('/auth/firebase') || url.includes('/auth/logout');

    if (status !== 401 || !original || original._retry || isAuthCall) {
      return Promise.reject(error);
    }

    // A refresh is already running — wait for it, then replay with the new token.
    if (isRefreshing) {
      return new Promise((resolve, reject) => pendingQueue.push({ resolve, reject }))
        .then((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        });
    }

    original._retry = true;
    isRefreshing = true;

    try {
      const refreshToken = await AsyncStorage.getItem('refreshToken');
      if (!refreshToken) throw new Error('No refresh token stored');

      // Bare axios call (not `api`) so this request skips the interceptors above.
      const res = await axios.post(`${API_URL}/auth/refresh`, { refreshToken }, { timeout: 10000 });
      const { accessToken, refreshToken: newRefreshToken } = res.data?.data ?? {};
      if (!accessToken) throw new Error('Refresh response missing access token');

      await safeStore('authToken', accessToken);
      await safeStore('refreshToken', newRefreshToken);

      flushQueue(null, accessToken);
      original.headers.Authorization = `Bearer ${accessToken}`;
      return api(original);
    } catch (refreshErr) {
      // Refresh failed → the session is truly over. Clear it and sign out cleanly.
      flushQueue(refreshErr, null);
      await AsyncStorage.multiRemove(['authToken', 'refreshToken', 'user']);
      if (onSessionExpired) await onSessionExpired();
      return Promise.reject(refreshErr);
    } finally {
      isRefreshing = false;
    }
  }
);

// AsyncStorage throws if you pass null/undefined. This helper stores when a
// value exists and removes the key otherwise — safe for optional fields.
const safeStore = async (key, value) => {
  if (value === undefined || value === null) await AsyncStorage.removeItem(key);
  else await AsyncStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
};

// ── Context ───────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]             = useState(null);
  const [dbUser, setDbUser]         = useState(null); // our MongoDB user
  const [authLoading, setAuthLoading] = useState(true);
  const confirmationRef             = useRef(null);

  // ── Sync Firebase user with our backend ────────────────────────────────
  const syncWithBackend = async (firebaseUser) => {
    try {
      const idToken = await firebaseUser.getIdToken(true);

      const res = await api.post('/auth/firebase', { idToken });

      // Backend envelope: { success, message, data: { accessToken, refreshToken, user } }
      const { accessToken, refreshToken, user: dbUserData } = res.data?.data ?? {};

      await safeStore('authToken', accessToken);
      await safeStore('refreshToken', refreshToken);
      await safeStore('user', dbUserData);

      setDbUser(dbUserData ?? null);
      return dbUserData;
    } catch (err) {
      console.error('[AuthContext] Backend sync failed:', err.message);
      return null;
    }
  };

  // ── Hook the interceptor's "session over" path into React state ─────────
  // When the refresh token is rejected (logged out / expired), the response
  // interceptor calls this so the UI drops back to the auth stack.
  useEffect(() => {
    onSessionExpired = async () => {
      setUser(null);
      setDbUser(null);
      try { await auth().signOut(); } catch (_) {}
    };
    return () => { onSessionExpired = null; };
  }, []);

  // ── Auth state listener ────────────────────────────────────────────────
  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(async (firebaseUser) => {
      console.log(
        '🔥 onAuthStateChanged FIRED at',
        Date.now(),
        '- firebaseUser:',
        firebaseUser?.uid ?? 'null'
      );
      if (firebaseUser) {
        const token = await firebaseUser.getIdToken(true);
        console.log('🔑 Firebase ID Token:', token); // copy this
        await syncWithBackend(firebaseUser);
        setUser(firebaseUser);
      } else {
        await AsyncStorage.multiRemove(['authToken', 'refreshToken', 'user']);
        setUser(null);
        setDbUser(null);
      }
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // ── Restore dbUser from storage on cold start ─────────────────────────
  useEffect(() => {
    const restoreUser = async () => {
      const stored = await AsyncStorage.getItem('user');
      if (stored) setDbUser(JSON.parse(stored));
    };
    restoreUser();
  }, []);

  // ── Email login ────────────────────────────────────────────────────────
  const loginWithEmail = useCallback(async (email, password) => {
    const result = await auth().signInWithEmailAndPassword(email, password);
    return result.user;
  }, []);

  // ── Google login ───────────────────────────────────────────────────────
  const loginWithGoogle = useCallback(async () => {
    try {
      try {
        await GoogleSignin.revokeAccess();
        await GoogleSignin.signOut();
      } catch (_) {}

      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      await GoogleSignin.signIn();

      const { idToken, accessToken } = await GoogleSignin.getTokens();
      if (!idToken) throw new Error('No ID token received from Google');

      const googleCredential = auth.GoogleAuthProvider.credential(idToken, accessToken);
      const result = await auth().signInWithCredential(googleCredential);
      return result.user;
    } catch (error) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) throw new Error('Sign in cancelled');
      if (error.code === statusCodes.IN_PROGRESS)       throw new Error('Sign in already in progress');
      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) throw new Error('Play Services unavailable');
      throw error;
    }
  }, []);

  const registerWithEmail = useCallback(async ({ name, email, password, phone }) => {
    const result = await auth().createUserWithEmailAndPassword(email, password);
    await result.user.updateProfile({ displayName: name });
    const idToken = await result.user.getIdToken(true);
    await api.post('/auth/firebase', { idToken, name, phone });
    return result.user;
  }, []);

  // ── Apple login ────────────────────────────────────────────────────────
  const loginWithApple = useCallback(async () => {
    if (Platform.OS !== 'ios') throw new Error('Apple Sign-In is iOS only');
    const AppleAuthentication = require('expo-apple-authentication');
    const appleCredential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });
    const provider = new auth.OAuthProvider('apple.com');
    const credential = provider.credential({ idToken: appleCredential.identityToken });
    const result = await auth().signInWithCredential(credential);
    return result.user;
  }, []);

  // ── Phone OTP ──────────────────────────────────────────────────────────
  const sendOtp = useCallback(async (phoneNumber) => {
    const formatted = phoneNumber.startsWith('+')
      ? phoneNumber
      : `+91${phoneNumber.replace(/\s/g, '')}`;
    const confirmation = await auth().signInWithPhoneNumber(formatted);
    confirmationRef.current = confirmation;
  }, []);

  const verifyOtp = useCallback(async (code) => {
    if (!confirmationRef.current) throw new Error('Call sendOtp first');
    const result = await confirmationRef.current.confirm(code);
    confirmationRef.current = null;
    return result.user;
  }, []);

  // ── Logout ─────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      const refreshToken = await AsyncStorage.getItem('refreshToken');
      await api.post('/auth/logout', refreshToken ? { refreshToken } : {});
    } catch (_) {}

    try {
      const isSignedIn = await GoogleSignin.isSignedIn();
      if (isSignedIn) await GoogleSignin.signOut();
    } catch (_) {}

    await AsyncStorage.multiRemove(['authToken', 'refreshToken', 'user']);
    return auth().signOut();
  }, []);

  // ── Update profile on backend ──────────────────────────────────────────
  const updateProfile = useCallback(async (profileData) => {
    const res = await api.patch('/users/profile', profileData);
    const updated = res.data?.data?.user;
    await safeStore('user', updated);
    setDbUser(updated ?? null);
    return updated;
  }, []);

  // ── Get fresh token (for manual use) ──────────────────────────────────
  const getAuthToken = useCallback(async () => AsyncStorage.getItem('authToken'), []);

  const value = React.useMemo(
    () => ({
      user,
      dbUser,
      setDbUser,
      authLoading,
      loginWithEmail,
      loginWithGoogle,
      loginWithApple,
      sendOtp,
      verifyOtp,
      logout,
      registerWithEmail,
      updateProfile,
      getAuthToken,
      api,
      setRecaptchaRef: () => {},
    }),
    [
      user,
      dbUser,
      authLoading,
      loginWithEmail,
      loginWithGoogle,
      loginWithApple,
      sendOtp,
      verifyOtp,
      logout,
      registerWithEmail,
      updateProfile,
      getAuthToken,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);