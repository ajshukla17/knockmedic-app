import { useState, useRef } from 'react';
import auth from '@react-native-firebase/auth';

export function usePhoneAuth() {
  const confirmationRef = useRef(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);

  const sendOTP = async (phoneNumber) => {
    setLoading(true);
    setError(null);
    try {
      const confirmation = await auth().signInWithPhoneNumber(phoneNumber);
      confirmationRef.current = confirmation;
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async (otp) => {
    setLoading(true);
    setError(null);
    try {
      const result = await confirmationRef.current.confirm(otp);
      return result.user;
    } catch (err) {
      setError('Invalid OTP. Please try again.');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { sendOTP, verifyOTP, loading, error };
}