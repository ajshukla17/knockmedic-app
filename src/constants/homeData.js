// Home Screen Static Data

export const services = [
  { 
    id: 1, 
    icon: '👨‍⚕️', 
    title: 'Doctors', 
    subtitle: 'Find & Book', 
    gradient: ['#3B82F6', '#60A5FA'] 
  },
  { 
    id: 2, 
    icon: '🎥', 
    title: 'Video Consult', 
    subtitle: 'Connect online', 
    gradient: ['#10B981', '#34D399'] 
  },
  { 
    id: 3, 
    icon: '🧪', 
    title: 'Labs', 
    subtitle: 'Book tests', 
    gradient: ['#8B5CF6', '#A78BFA'] 
  },
  { 
    id: 4, 
    icon: '🏥', 
    title: 'Hospitals', 
    subtitle: 'Find nearby', 
    gradient: ['#06B6D4', '#22D3EE'] 
  },
];

export const upcomingAppointment = {
  doctorName: 'Dr. Sharma',
  specialty: 'General Physician',
  time: 'Today • 04:30 PM',
  avatar: 'https://i.pravatar.cc/150?img=33',
};

export const quickStats = [
  { 
    id: 1,
    icon: '💬',
    title: 'Consults',
    count: '12',
    subtitle: 'View all',
    gradient: ['#3B82F6', '#2563EB']
  },
  { 
    id: 2, 
    icon: '💊', 
    title: 'Prescriptions', 
    count: '8', 
    subtitle: 'Check now', 
    gradient: ['#10B981', '#059669'] 
  },
];

export const nearbyDoctors = [
  { 
    id: 1, 
    name: 'Dr. Anjali Verma', 
    specialty: 'Dentist', 
    rating: '4.8', 
    fee: '500', 
    avatar: 'https://i.pravatar.cc/150?img=47', 
    available: true 
  },
  { 
    id: 2, 
    name: 'Dr. Rohan Mehta', 
    specialty: 'Cardiologist', 
    rating: '4.7', 
    fee: '800', 
    avatar: 'https://i.pravatar.cc/150?img=12', 
    available: true 
  },
  { 
    id: 3, 
    name: 'Dr. Priya Singh', 
    specialty: 'Pediatrician', 
    rating: '4.9', 
    fee: '600', 
    avatar: 'https://i.pravatar.cc/150?img=48', 
    available: false 
  },
];

export const healthPackages = [
  { 
    id: 1, 
    icon: '💉', 
    title: 'Full Body Checkup', 
    tests: '60+ tests', 
    price: '799', 
    discount: '20', 
    color: '#3B82F6' 
  },
  { 
    id: 2, 
    icon: '🩺', 
    title: 'Diabetes Package', 
    tests: '15+ tests', 
    price: '599', 
    discount: '15', 
    color: '#8B5CF6' 
  },
];

// User data (can be dynamic later)
export const userData = {
  name: 'Yash',
  greeting: 'Good Morning',
  greetingEmoji: '👋',
  notificationCount: 2,
  profileImage: 'https://i.pravatar.cc/150?img=68',
};
