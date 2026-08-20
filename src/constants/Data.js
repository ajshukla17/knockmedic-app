import { colors } from './Colors';

// ─── Vitals ───────────────────────────────────────────────────────────────────
export const VITALS = [
  { icon: '❤️', value: '72',   unit: 'bpm',    color: colors.error,    delay: 0   },
  { icon: '🦶', value: '8.4k', unit: 'steps',  color: colors.tertiary, delay: 80  },
  { icon: '😴', value: '7.5',  unit: 'hrs',    color: colors.primary,  delay: 160 },
  { icon: '💧', value: '1.8',  unit: 'litres', color: '#38BDF8',       delay: 240 },
];

// ─── Quick Actions ────────────────────────────────────────────────────────────
export const QUICK_ACTIONS = [
  { icon: '🩺', label: 'Doctor',screen: 'DoctorsScreen'   },
  { icon: '🧪', label: 'Lab Test'   ,screen: 'LabTestScreen'   },
  { icon: '📹', label: 'Video'     ,screen: 'VideoConsultationScreen' },

  { icon: '🏥', label: 'Hospital'  ,screen : 'NearbyHospitals'   },
  { icon: '💬', label: 'Consult'  ,screen: 'Consult' },

  { icon: '📝', label: 'Prescription' , screen: 'PrescriptionScreen' },
];

// ─── Doctors ──────────────────────────────────────────────────────────────────
export const DOCTORS = [
  {
   name: 'Dr. Ananya Sharma',
  title: 'Senior Cardiologist',
  experience: '12+',
  patients: '10k+',
  rating: '4.9',
  fee: '₹499',
  about:
    'Dr. Ananya Sharma is a board-certified cardiologist with over 12 years of experience in treating complex heart conditions. She specializes in interventional cardiology, heart failure management, and preventive cardiac care.',
  education: ['AIIMS Delhi', 'KEM Mumbai'],
  imageUrl:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuB2oJsQZl_5-eAZCnRX9dyOTwEbTXoEmb8Is0c9KW-C8OgAjnax1Km47QoiytS82NyTGPKVUp5bNbDDbV08H1i1wH5wepP1CEt9xtWsCiwzLui3r_5n9FIDIRVKG5LJ6RV70-oUr0zKirZWxvMiQ5mL7zQVDwpH-5MZUqDTUFBTgBV0cIyxDlsjccnTHAyx94vpRNU8rUz0RN9j0AbE4ELa8YCjRyRiFVOultRsI5r7X4Mvr97Ff76Cv_1xQaN4EBstKeiUdhB38B2qOC0',
},
  {
    name: 'Dr. Rajesh Kumar',
    specialty: 'General Physician',
    rating: '4.8',
    reviews: '512',
    distance: null,
    availableTime: '11:00 AM',
    imageUrl: 'https://lh3.googleusercont ent.com/aida-public/AB6AXuAQ6hTH3GBWlZLYd3o03CZ7fNnwb-nhmf-ilduuYx8Zu8jk9J8WPJM4D4zKhNJqoOurlQk1XimZ6plOHvrmfgzCI36z9MZRoLNO-mw9iPbfaSnKEGpx-hUqAc0OwYpawc30vL-n6O0Dz_kBBL5FfoGxHlR5wJUNFrimo6rHXgWDmUo1m_JRxIt2hwKKrTjl1dr5AAJzTJ2ArYRaPyYaq5d5ddxvUaB9sAIt0UAJBEZPcmAW80u4aWj0D1bfHQTWcRKP_jQhFUbnMRY',
  },
];

// ─── Health Packages ──────────────────────────────────────────────────────────

// ─── Wellness Tips ────────────────────────────────────────────────────────────
export const WELLNESS_TIPS = [
  { icon: '💧', text: 'Drink a glass of water before your next meal', color: colors.primary   },
  { icon: '🌬️', text: '5-min breathing exercise for stress relief',  color: colors.tertiary  },
  { icon: '🌙', text: 'Reduce screen time 1 hour before bed',        color: colors.secondary  },
];

// ─── Trust Badges ─────────────────────────────────────────────────────────────
export const TRUST_BADGES = [
  { icon: '✅', label: 'NABL Certified' },
  { icon: '🏅', label: 'Verified Docs'  },
  { icon: '⭐', label: '4.9 Rating'     },
];
const SPECIALIZATIONS = [
  'Interventional Cardiology',
  'Heart Failure',
  'Preventive Care',
  'Echocardiography',
];
const TIMELINE = [
  { degree: 'DM Cardiology', institution: 'All India Institute of Medical Sciences, Delhi', year: '2014' },
  { degree: 'MD Internal Medicine', institution: 'KEM Hospital, Mumbai', year: '2011' },
  { degree: 'MBBS', institution: 'Maulana Azad Medical College, Delhi', year: '2008' },
];

const CLINIC = {
  name: 'HeartCare Clinic',
  address: '301, Sunrise Tower, Near Infinity Mall, Andheri West, Mumbai — 400053',
  amenities: [
    { icon: 'wifi', label: 'Free WiFi' },
    { icon: 'local-parking', label: 'Parking' },
    { icon: 'accessible', label: 'Wheelchair' },
    { icon: 'meeting-room', label: 'Lounge' },
  ],
  mapUrl:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDfUMyhIUe9Ozkxv94IAknJDdkDdVMskMRzzH_5taYMvTVKGb01L_7Wndr7m5kQJsEbTm8a8_ooxp3bhbcVfwrJrK9wkRXOkaU8qWfRA152k1t_u3KfSSF-BeCqUIClq5zTPrM5JCXNGx5c1zQ2xHxEdM-ISWXvS6fFyDawfW6dOzh0atTI1O0gZN--tSIK1sV1l7cLasHPBvpvXDgcPXxupy78rYO7sdh_pb_rKTZvKkPtGKxCleBdvgc_yQfVmIHYbrptC0gAQxQB',
};

const REVIEWS = [
  {
    name: 'Rajesh Mehta',
    time: '2 days ago',
    rating: 5,
    text: 'Dr. Sharma is incredibly thorough and patient. She explained my heart condition in simple terms and the treatment plan has worked wonders.',
    tags: ['Verified', 'Video Call'],
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBtAq7RedH1RF0rdXguI_8OEhEXFRVLvwTAp5f7A6NpllgiiUWdJg1lHcEyULWmL-J9kurWxgcE0xNosCRiwHvmI28a3wM9C3bLH6ra8OotXnGCYVZBoVffn8jQL80FUcYTPyodhB7vFb3H4bs9KPtME9jM-JLfYlp8NiOkRtpHRlc-nEXBSEFLCguo5IDvv8onQJwptd3wi8uUdtpsufjOPPpomqrG_6fWCjf_m927bHFpyUAUCRgNyO4GJBZy9P3A8AIeq7vNCAam',
  },
  {
    name: 'Priya Nair',
    time: '1 week ago',
    rating: 5,
    text: 'Very professional and caring doctor. The clinic is well-equipped and the staff is courteous. She took time to address all my concerns.',
    tags: ['Verified', 'Clinic Visit'],
    avatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCFEpWssEj9cZdkPjPfcok4qdm5XUiq-x27H4Y_eMRJrRgy273XArNyngMQ2CW7LlCHN7uKxKCXJ05TyYRXTHiyU7cLD5DChCUvl7WrNTSS5gzp4Axmilke0AXGQpX8xQLqNm_qi04M5CI5wJTjQ6K1xjz2zaFX6tNKE31ss2x5EbnlCsWW5DZiD9-MGtYXxNbvEeTYMBYN-4RKj4hT5IboYfupj7Nf9ifhU0gamKj_RImqsUlR6tO9VEU3K4kt13FlUfR9Pk1l-I1X',
  },
];
// ─── Nearby Hospitals ─────────────────────────────────────────────────────────
export const NEARBY_HOSPITALS = [
  {
    id: '1',
    name: 'Apollo Hospital',
    specialty: 'Multi-Speciality',
    rating: '4.8',
    reviews: '12k+',
    distance: '1.2 km',
    eta: '5 min',
    emergency: true,
    ambulanceAvailable: true,
    consultationFee: '₹500',
    address: 'Sector 62, Noida',
    phone: '+91 9876543210',
    imageUrl:
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800',
  },
  {
    id: '2',
    name: 'Fortis Healthcare',
    specialty: 'Cardiology & Emergency',
    rating: '4.7',
    reviews: '9.8k',
    distance: '2.4 km',
    eta: '8 min',
    emergency: true,
    ambulanceAvailable: true,
    consultationFee: '₹600',
    address: 'Sector 18, Noida',
    phone: '+91 9876543211',
    imageUrl:
      'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=800',
  },
  {
    id: '3',
    name: 'Max Super Speciality Hospital',
    specialty: 'Neurology & Trauma Care',
    rating: '4.9',
    reviews: '15k+',
    distance: '3.1 km',
    eta: '10 min',
    emergency: true,
    ambulanceAvailable: true,
    consultationFee: '₹700',
    address: 'Vaishali, Ghaziabad',
    phone: '+91 9876543212',
    imageUrl:
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800',
  },
  {
    id: '4',
    name: 'Manipal Hospital',
    specialty: 'General & Surgical Care',
    rating: '4.6',
    reviews: '7.2k',
    distance: '4.3 km',
    eta: '12 min',
    emergency: false,
    ambulanceAvailable: true,
    consultationFee: '₹450',
    address: 'Dwarka, New Delhi',
    phone: '+91 9876543213',
    imageUrl:
      'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=800',
  },
  {
    id: '5',
    name: 'AIIMS Delhi',
    specialty: 'Government Multi-Speciality',
    rating: '4.8',
    reviews: '25k+',
    distance: '5.8 km',
    eta: '15 min',
    emergency: true,
    ambulanceAvailable: true,
    consultationFee: '₹300',
    address: 'Ansari Nagar, New Delhi',
    phone: '+91 9876543214',
    imageUrl:
      'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=800',
  },
];
