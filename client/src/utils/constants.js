// Vehicle types and pricing
export const VEHICLE_TYPES = [
  {
    id: 'economy',
    name: 'Economy',
    description: 'Affordable rides for everyday travel',
    capacity: 4,
    baseRate: 10, // per km
    baseFare: 50,
    icon: '🚗',
    features: ['AC', 'Music'],
    estimatedTime: '2-5 min',
  },
  {
    id: 'premium',
    name: 'Premium',
    description: 'Comfortable rides with extra space',
    capacity: 4,
    baseRate: 15,
    baseFare: 80,
    icon: '🚙',
    features: ['AC', 'Music', 'WiFi', 'Water'],
    estimatedTime: '3-7 min',
  },
  {
    id: 'luxury',
    name: 'Luxury',
    description: 'Premium experience with luxury vehicles',
    capacity: 4,
    baseRate: 25,
    baseFare: 150,
    icon: '🏎️',
    features: ['AC', 'Music', 'WiFi', 'Water', 'Snacks', 'Leather Seats'],
    estimatedTime: '5-10 min',
  },
  {
    id: 'suv',
    name: 'SUV',
    description: 'Spacious rides for groups and families',
    capacity: 6,
    baseRate: 20,
    baseFare: 120,
    icon: '🚐',
    features: ['AC', 'Music', 'Extra Space'],
    estimatedTime: '4-8 min',
  },
]

// Booking status
export const BOOKING_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  DRIVER_ASSIGNED: 'driver_assigned',
  DRIVER_ARRIVED: 'driver_arrived',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
}

// Payment methods
export const PAYMENT_METHODS = {
  STRIPE: 'stripe',
  RAZORPAY: 'razorpay',
  CASH: 'cash',
}

// Map default settings
export const MAP_CONFIG = {
  DEFAULT_CENTER: { lat: 28.6139, lng: 77.2090 }, // Delhi
  DEFAULT_ZOOM: 12,
  STYLES: [
    {
      featureType: 'poi',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
    {
      featureType: 'transit',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
  ],
}

// Time slots for scheduling
export const TIME_SLOTS = [
  'Now',
  '15 minutes',
  '30 minutes',
  '1 hour',
  '2 hours',
  'Custom',
]

// Cities supported
export const SUPPORTED_CITIES = [
  { name: 'Delhi', coordinates: { lat: 28.6139, lng: 77.2090 } },
  { name: 'Mumbai', coordinates: { lat: 19.0760, lng: 72.8777 } },
  { name: 'Bangalore', coordinates: { lat: 12.9716, lng: 77.5946 } },
  { name: 'Chennai', coordinates: { lat: 13.0827, lng: 80.2707 } },
  { name: 'Hyderabad', coordinates: { lat: 17.3850, lng: 78.4867 } },
  { name: 'Pune', coordinates: { lat: 18.5204, lng: 73.8567 } },
]

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  LOCATION_ERROR: 'Unable to get your location. Please enable location services.',
  PAYMENT_ERROR: 'Payment failed. Please try again.',
  BOOKING_ERROR: 'Failed to create booking. Please try again.',
  INVALID_ROUTE: 'Unable to calculate route. Please check your locations.',
}

// Success messages
export const SUCCESS_MESSAGES = {
  BOOKING_CREATED: 'Booking created successfully!',
  PAYMENT_SUCCESS: 'Payment completed successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
}

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    PROFILE: '/auth/profile',
  },
  BOOKING: {
    CREATE: '/booking',
    LIST: '/booking',
    CALCULATE_FARE: '/booking/calculate-fare',
  },
  PAYMENT: {
    CREATE_INTENT: '/payment/create-intent',
    CONFIRM: '/payment/confirm',
  },
  ADMIN: {
    BOOKINGS: '/admin/bookings',
    STATS: '/admin/stats',
  },
}
