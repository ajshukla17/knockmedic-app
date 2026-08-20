import React from 'react';
import LegalLayout from './LegalLayout';

export default function PrivacyPolicyScreen({ navigation }) {
  return (
    <LegalLayout
      navigation={navigation}
      title="Privacy Policy"
      updated="2 July 2026"
      intro="KnockMedic is built around your health, so we treat your data with the care it deserves. This policy explains what we collect, why, and the control you have over it."
      sections={[
        {
          heading: 'What we collect',
          body: [
            'Account details you provide: name, email, phone number, gender, and date of birth.',
            'Health information you add or generate through the app: appointments, prescriptions, lab reports, symptoms you describe, and your blood group.',
            'Location, only when you allow it, to show nearby doctors, labs, and ambulances and to route emergency help to you.',
            'Device and usage information that helps us keep the app secure and working reliably.',
          ],
        },
        {
          heading: 'How we use your information',
          body: [
            'To provide care services: book and manage consultations, deliver reports, and dispatch ambulances.',
            'To personalise your experience, such as suggesting relevant doctors or surfacing your upcoming appointment.',
            'To keep your account safe, prevent misuse, and meet our legal and regulatory obligations.',
            'We do not sell your personal or health data. Ever.',
          ],
        },
        {
          heading: 'Who we share it with',
          body: [
            'Doctors, labs, hospitals, and ambulance partners — only the information they need to serve your request.',
            'Payment providers to process transactions securely; we never store full card details.',
            'Service providers who help us run the app under strict confidentiality obligations.',
          ],
        },
        {
          heading: 'How we protect it',
          body: 'Your data is encrypted in transit and at rest. Access is limited to what is necessary, and sensitive actions are logged. No system is perfectly secure, but we work continuously to protect your information.',
        },
        {
          heading: 'Your rights',
          body: 'You can view and edit your profile at any time, request a copy of your data, or ask us to delete your account from Profile → Your Data. Some records may be retained where the law requires it.',
        },
        {
          heading: 'Changes to this policy',
          body: 'If we make meaningful changes we will notify you in the app. Continuing to use KnockMedic after an update means you accept the revised policy.',
        },
      ]}
    />
  );
}
