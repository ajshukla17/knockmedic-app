import React from 'react';
import LegalLayout from './LegalLayout';

export default function TermsScreen({ navigation }) {
  return (
    <LegalLayout
      navigation={navigation}
      title="Terms of Service"
      updated="2 July 2026"
      intro="These terms explain what you can expect from KnockMedic and what we ask of you in return. By using the app, you agree to them."
      sections={[
        {
          heading: 'Using KnockMedic',
          body: 'KnockMedic connects you with doctors, labs, hospitals, and ambulance services. You agree to use the app for lawful, personal healthcare purposes and to provide accurate information about yourself.',
        },
        {
          heading: 'Not a substitute for emergency care',
          body: [
            'KnockMedic supports your care but does not replace professional medical judgment.',
            'In a life-threatening emergency, call your local emergency number first. The in-app ambulance and AI triage features are aids, not a guarantee of response time or diagnosis.',
          ],
        },
        {
          heading: 'Bookings and payments',
          body: 'When you book a consultation, test, or service, you agree to pay the listed fee. Prices, availability, and partner details may change. Refunds are handled under our Refund & Cancellation Policy.',
        },
        {
          heading: 'Your account',
          body: 'You are responsible for keeping your login secure and for activity on your account. Let us know immediately if you suspect unauthorised access.',
        },
        {
          heading: 'Acceptable use',
          body: 'Do not misuse the app, attempt to disrupt it, impersonate others, or upload content you do not have the right to share. We may suspend accounts that break these terms.',
        },
        {
          heading: 'Limitation of liability',
          body: 'KnockMedic is provided on a reasonable-effort basis. To the extent permitted by law, we are not liable for outcomes of care delivered by third-party providers or for issues outside our reasonable control.',
        },
      ]}
    />
  );
}
