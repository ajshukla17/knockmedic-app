import { initializeApp, getApps, getApp } from '@react-native-firebase/app';

const firebaseConfig = {
  apiKey: "AIzaSyAR4EFk3hRUx6B8rJvBQVeT7dFS16-FJgI",
  authDomain: "knockmedic-healthcare.firebaseapp.com",
  projectId: "knockmedic-healthcare",
  storageBucket: "knockmedic-healthcare.firebasestorage.app",
  messagingSenderId: "586176380257",
  appId: "1:586176380257:web:0fea1f234e0fbe90149920",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export { app };