import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  googleAuth: (googleData) => api.post('/auth/google', googleData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
}

// Booking API
export const bookingAPI = {
  calculateFare: (fareData) => api.post('/booking/calculate-fare', fareData),
  createBooking: (bookingData) => api.post('/booking', bookingData),
  getBookings: () => api.get('/booking'),
  getBookingById: (id) => api.get(`/booking/${id}`),
  updateBookingStatus: (id, status) => api.put(`/booking/${id}/status`, { status }),
  cancelBooking: (id) => api.put(`/booking/${id}/cancel`),
}

// Vehicle API
export const vehicleAPI = {
  getVehicles: () => api.get('/vehicles'),
  getVehicleById: (id) => api.get(`/vehicles/${id}`),
}

// Payment API
export const paymentAPI = {
  createPaymentIntent: (paymentData) => api.post('/payment/create-intent', paymentData),
  confirmPayment: (paymentData) => api.post('/payment/confirm', paymentData),
  createRazorpayOrder: (orderData) => api.post('/payment/razorpay/create-order', orderData),
  verifyRazorpayPayment: (paymentData) => api.post('/payment/razorpay/verify', paymentData),
}

// Admin API
export const adminAPI = {
  getAllBookings: (params) => api.get('/admin/bookings', { params }),
  getBookingStats: () => api.get('/admin/stats'),
  updateBooking: (id, data) => api.put(`/admin/bookings/${id}`, data),
  deleteBooking: (id) => api.delete(`/admin/bookings/${id}`),
  getUsers: () => api.get('/admin/users'),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
}

// Notifications API
export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/mark-all-read'),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
  updateSettings: (settings) => api.put('/notifications/settings', settings),
}

// Promotions API
export const promotionAPI = {
  getAvailable: () => api.get('/promotions/available'),
  validateCode: (code, userId) => api.post('/promotions/validate-code', { code, userId }),
  getById: (id) => api.get(`/promotions/${id}`),
  // Admin routes
  getAll: (params) => api.get('/promotions', { params }),
  create: (data) => api.post('/promotions', data),
  update: (id, data) => api.put(`/promotions/${id}`, data),
  delete: (id) => api.delete(`/promotions/${id}`),
  getStats: (id) => api.get(`/promotions/${id}/stats`),
}

// Loyalty API
export const loyaltyAPI = {
  getProfile: () => api.get('/loyalty/profile'),
  getBenefits: () => api.get('/loyalty/benefits'),
  getHistory: (params) => api.get('/loyalty/history', { params }),
  getReferralCode: () => api.get('/loyalty/referral-code'),
  processReferral: (referralCode) => api.post('/loyalty/referral', { referralCode }),
  redeemPoints: (points, rewardType) => api.post('/loyalty/redeem', { points, rewardType }),
}

// Enhanced Booking API
export const enhancedBookingAPI = {
  ...bookingAPI,
  createScheduled: (bookingData) => api.post('/booking/scheduled', bookingData),
  createRecurring: (bookingData) => api.post('/booking/recurring', bookingData),
  getScheduled: (date) => api.get(`/booking/scheduled/${date || ''}`),
  findRideShares: (params) => api.get('/booking/rideshare/find', { params }),
  joinRideShare: (id, data) => api.post(`/booking/${id}/rideshare/join`, data),
  applyPromotion: (data) => api.post('/booking/apply-promotion', data),
}

// Google Maps API helpers
export const mapsAPI = {
  geocode: async (address) => {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        address
      )}&key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}`
    )
    return response.json()
  },
  
  reverseGeocode: async (lat, lng) => {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${
        import.meta.env.VITE_GOOGLE_MAPS_API_KEY
      }`
    )
    return response.json()
  },
  
  calculateDistance: async (origin, destination) => {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(
        origin
      )}&destinations=${encodeURIComponent(destination)}&key=${
        import.meta.env.VITE_GOOGLE_MAPS_API_KEY
      }`
    )
    return response.json()
  },
}

export default api
