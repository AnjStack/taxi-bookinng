import { format, addMinutes, addHours } from 'date-fns'

// Format currency
export const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
  }).format(amount)
}

// Format distance
export const formatDistance = (distanceInKm) => {
  if (distanceInKm < 1) {
    return `${Math.round(distanceInKm * 1000)} m`
  }
  return `${distanceInKm.toFixed(1)} km`
}

// Format duration
export const formatDuration = (durationInMinutes) => {
  if (durationInMinutes < 60) {
    return `${Math.round(durationInMinutes)} min`
  }
  const hours = Math.floor(durationInMinutes / 60)
  const minutes = Math.round(durationInMinutes % 60)
  return `${hours}h ${minutes}m`
}

// Format date and time
export const formatDateTime = (date, formatString = 'PPp') => {
  return format(new Date(date), formatString)
}

// Calculate estimated arrival time
export const calculateETA = (durationInMinutes) => {
  const eta = addMinutes(new Date(), durationInMinutes)
  return format(eta, 'HH:mm')
}

// Generate time slots for scheduling
export const generateTimeSlots = () => {
  const slots = []
  const now = new Date()
  
  // Add "Now" option
  slots.push({
    label: 'Now',
    value: now,
    disabled: false,
  })
  
  // Add future time slots
  const intervals = [15, 30, 60, 120, 180, 240] // minutes
  
  intervals.forEach((minutes) => {
    const time = addMinutes(now, minutes)
    let label = ''
    
    if (minutes < 60) {
      label = `${minutes} minutes`
    } else {
      const hours = minutes / 60
      label = `${hours} hour${hours > 1 ? 's' : ''}`
    }
    
    slots.push({
      label,
      value: time,
      disabled: false,
    })
  })
  
  return slots
}

// Validate email
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Validate phone number (Indian format)
export const isValidPhone = (phone) => {
  const phoneRegex = /^[6-9]\d{9}$/
  return phoneRegex.test(phone.replace(/\D/g, ''))
}

// Generate booking ID
export const generateBookingId = () => {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substr(2, 5)
  return `TXB${timestamp}${random}`.toUpperCase()
}

// Calculate fare based on distance and vehicle type
export const calculateFare = (distance, vehicleType, baseFare = 0) => {
  const baseRate = vehicleType.baseRate || 10
  const vehicleBaseFare = vehicleType.baseFare || 50
  
  const distanceFare = distance * baseRate
  const totalFare = vehicleBaseFare + distanceFare + baseFare
  
  return {
    baseFare: vehicleBaseFare,
    distanceFare: Math.round(distanceFare),
    totalFare: Math.round(totalFare),
    breakdown: {
      base: vehicleBaseFare,
      distance: Math.round(distanceFare),
      additional: baseFare,
    },
  }
}

// Get user's current location
export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'))
      return
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
      },
      (error) => {
        reject(error)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    )
  })
}

// Debounce function
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Throttle function
export const throttle = (func, limit) => {
  let inThrottle
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

// Local storage helpers
export const storage = {
  get: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch (error) {
      console.error('Error reading from localStorage:', error)
      return defaultValue
    }
  },
  
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error('Error writing to localStorage:', error)
    }
  },
  
  remove: (key) => {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error('Error removing from localStorage:', error)
    }
  },
  
  clear: () => {
    try {
      localStorage.clear()
    } catch (error) {
      console.error('Error clearing localStorage:', error)
    }
  },
}

// URL helpers
export const buildQueryString = (params) => {
  const searchParams = new URLSearchParams()
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      searchParams.append(key, value.toString())
    }
  })
  
  return searchParams.toString()
}

// Error handling
export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error status
    return error.response.data?.message || 'An error occurred'
  } else if (error.request) {
    // Request was made but no response received
    return 'Network error. Please check your connection.'
  } else {
    // Something else happened
    return error.message || 'An unexpected error occurred'
  }
}
