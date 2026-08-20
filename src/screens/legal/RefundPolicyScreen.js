import React from 'react';
import LegalLayout from './LegalLayout';

export default function RefundPolicyScreen({ navigation }) {
  return (
    <LegalLayout
      navigation={navigation}
      title="Refund & Cancellation"
      updated="2 July 2026"
      intro="We want you to book with confidence. Here is when and how you can cancel and get your money back."
      sections={[
        {
          heading: 'Doctor consultations',
          body: [
            'Cancel a consultation more than 2 hours before the scheduled time for a full refund.',
            'Cancel within 2 hours and a 50% fee may apply, since the slot is held for you.',
            'If a doctor cancels or does not join, you receive a full refund automatically.',
          ],
        },
        {
          heading: 'Lab tests & health packages',
          body: [
            'Cancel before sample collection for a full refund.',
            'Once a sample is collected or a package has begun, the amount is non-refundable.',
          ],
        },
        {
          heading: 'Ambulance services',
          body: 'Emergency dispatch fees are non-refundable once an ambulance has been assigned and is en route. If no ambulance could be assigned, you are not charged.',
        },
        {
          heading: 'How to request a refund',
          body: 'Open the relevant appointment or order and choose Cancel, or contact support@knockmedic.com with your booking details. Refunds are issued to your original payment method.',
        },
        {
          heading: 'Processing time',
          body: 'Approved refunds are initiated within 3 business days and typically reach your account within 5–7 business days, depending on your bank or provider.',
        },
      ]}
    />
  );
}
