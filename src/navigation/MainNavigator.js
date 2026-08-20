import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/home/HomeScreen';
import DoctorProfile   from "../screens/doctor/DoctorProfile";
import ConfirmAppointment from '../screens/doctor/ConfirmAppointment';
import DoctorsScreen from '../screens/doctor/DoctorsScreen';
import NearbyHospitals from '../screens/hospitals/Nearby_hos';
import LabTestScreen from '../screens/labtest/LabTestScreen';
import LabDetailScreen from '../screens/labtest/LabDetailScreen.js';
import LabCheckoutScreen from '../screens/labtest/LabCheckoutScreen.js';
import VideoConsultationScreen from '../screens/videoconsult/VideoconsultScreen';
import VideoCallScreen from '../screens/videoconsult/VideoCallScreen.js';
import PaymentScreen from '../screens/payment/PaymentScreen.js';
import HealthScoreScreen from '../screens/ai/HealthScoreScreen.js';
import UpdateHealthScreen from '../screens/ai/UpdateHealthScreen.js';
import DrugCheckScreen from '../screens/ai/DrugCheckScreen.js';
import TriageScreen from '../screens/ai/TriageScreen.js';
import SmartMatchScreen from '../screens/ai/SmartMatchScreen.js';
import UpdateProfileScreen from '../screens/auth/UpdateProfileScreen.js';
import PrescriptionScreen from '../screens/report/PrescriptionScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import AppointmentScreen from '../screens/appointment/AppointmentScreen.js';
import AmbulanceScreen from '../screens/ambulance/AmbulanceScreen.js';
import AmbulanceTrackingScreen from '../screens/ambulance/AmbulanceTrackingScreen.js';
import LiveEmergencyTrackingScreen from '../screens/ambulance/LiveEmergencyTrackingScreen';
import SearchScreen from '../screens/search/SearchScreen.js';
import NotificationScreen from '../screens/notification/NotificationScreeen.js';
import PrivacyPolicyScreen from '../screens/legal/PrivacyPolicyScreen.js';
import TermsScreen from '../screens/legal/TermsScreen.js';
import RefundPolicyScreen from '../screens/legal/RefundPolicyScreen.js';
import DataPrivacyScreen from '../screens/legal/DataPrivacyScreen.js';
import SupportScreen from '../screens/legal/SupportScreen.js';
import AboutScreen from '../screens/legal/AboutScreen.js';
import ConsultScreen from '../screens/consult/ConsultScreen.js';
import ConsultProfileScreen from '../screens/consult/ConsultProfileScreen.js';
import ConsultCheckoutScreen from '../screens/consult/ConsultCheckoutScreen.js';
import ChatConsultScreen from '../screens/consult/ChatConsultScreen.js';
import AudioCallConsultScreen from '../screens/consult/AudioCallConsultScreen.js';
import ConsultWaitingScreen from '../screens/consult/ConsultWaitingScreen.js';
const Stack = createNativeStackNavigator();

export default function MainNavigator() {
  console.log('📱 MainNavigator rendering at', Date.now());
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="DoctorsScreen" component={DoctorsScreen} />
      <Stack.Screen name="DoctorProfile" component={DoctorProfile} />
      <Stack.Screen name="ConfirmAppointment" component={ConfirmAppointment} />
      <Stack.Screen name="NearbyHospitals" component={NearbyHospitals} />
      <Stack.Screen name="LabTestScreen" component={LabTestScreen} />
      <Stack.Screen name="LabDetail" component={LabDetailScreen} />
      <Stack.Screen name="LabCheckout" component={LabCheckoutScreen} />
      <Stack.Screen name="VideoConsultationScreen" component={ConsultScreen} />
      <Stack.Screen name="Consult" component={ConsultScreen} />
      <Stack.Screen name="ConsultProfile" component={ConsultProfileScreen} />
      <Stack.Screen name="ConsultCheckout" component={ConsultCheckoutScreen} />
      <Stack.Screen name="ChatConsult" component={ChatConsultScreen} />
      <Stack.Screen name="AudioCallConsult" component={AudioCallConsultScreen} />
      <Stack.Screen name="ConsultWaiting" component={ConsultWaitingScreen} />
      <Stack.Screen name="VideoCall" component={VideoCallScreen} />
      <Stack.Screen name="PaymentScreen" component={PaymentScreen} />
      <Stack.Screen name="HealthScore" component={HealthScoreScreen} />
      <Stack.Screen name="UpdateHealth" component={UpdateHealthScreen} />
      <Stack.Screen name="DrugCheck" component={DrugCheckScreen} />
      <Stack.Screen name="Triage" component={TriageScreen} />
      <Stack.Screen name="SmartMatch" component={SmartMatchScreen} />
      <Stack.Screen name="UpdateProfile" component={UpdateProfileScreen} />
      <Stack.Screen name="PrescriptionScreen" component={PrescriptionScreen} />
      <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
      <Stack.Screen name="AppointmentScreen" component={AppointmentScreen} />
      <Stack.Screen name="AmbulanceScreen" component={AmbulanceScreen} />
      <Stack.Screen name="AmbulanceTracking" component={AmbulanceTrackingScreen} />
      <Stack.Screen name="LiveEmergencyTracking" component={LiveEmergencyTrackingScreen} />
      <Stack.Screen name="SearchScreen" component={SearchScreen} />
      <Stack.Screen name="NotificationScreen" component={NotificationScreen} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
      <Stack.Screen name="Terms" component={TermsScreen} />
      <Stack.Screen name="RefundPolicy" component={RefundPolicyScreen} />
      <Stack.Screen name="DataPrivacy" component={DataPrivacyScreen} />
      <Stack.Screen name="Support" component={SupportScreen} />
      <Stack.Screen name="About" component={AboutScreen} />
    </Stack.Navigator>
  );
}