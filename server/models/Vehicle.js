const mongoose = require('mongoose')

const vehicleSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['economy', 'premium', 'luxury', 'suv'],
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: [true, 'Vehicle name is required'],
  },
  description: {
    type: String,
    required: [true, 'Vehicle description is required'],
  },
  capacity: {
    type: Number,
    required: [true, 'Vehicle capacity is required'],
    min: 1,
    max: 8,
  },
  
  // Pricing structure
  pricing: {
    baseFare: {
      type: Number,
      required: [true, 'Base fare is required'],
      min: 0,
    },
    baseRate: {
      type: Number, // per km
      required: [true, 'Base rate per km is required'],
      min: 0,
    },
    timeRate: {
      type: Number, // per minute
      default: 0,
      min: 0,
    },
    minimumFare: {
      type: Number,
      required: [true, 'Minimum fare is required'],
      min: 0,
    },
    cancellationFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    
    // Surge pricing
    surgeMultiplier: {
      type: Number,
      default: 1,
      min: 1,
      max: 5,
    },
    
    // Time-based pricing
    peakHours: [{
      start: String, // "HH:MM" format
      end: String,   // "HH:MM" format
      multiplier: {
        type: Number,
        default: 1.2,
        min: 1,
      },
    }],
    
    // Distance-based pricing tiers
    distanceTiers: [{
      minDistance: Number, // km
      maxDistance: Number, // km
      rate: Number, // per km
    }],
  },
  
  // Vehicle features and amenities
  features: [{
    type: String,
    enum: [
      'AC',
      'Music',
      'WiFi',
      'Water',
      'Snacks',
      'Leather Seats',
      'Extra Space',
      'Child Seat',
      'Wheelchair Accessible',
      'Pet Friendly',
    ],
  }],
  
  // Vehicle specifications
  specifications: {
    fuelType: {
      type: String,
      enum: ['petrol', 'diesel', 'electric', 'hybrid'],
      default: 'petrol',
    },
    transmission: {
      type: String,
      enum: ['manual', 'automatic'],
      default: 'manual',
    },
    airConditioning: {
      type: Boolean,
      default: true,
    },
    luggage: {
      small: Number, // number of small bags
      large: Number, // number of large bags
    },
  },
  
  // Availability and timing
  availability: {
    isActive: {
      type: Boolean,
      default: true,
    },
    operatingHours: {
      start: {
        type: String,
        default: '00:00',
      },
      end: {
        type: String,
        default: '23:59',
      },
    },
    operatingDays: [{
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    }],
  },
  
  // Vehicle media
  images: [{
    url: String,
    alt: String,
    isPrimary: {
      type: Boolean,
      default: false,
    },
  }],
  icon: {
    type: String,
    default: '🚗',
  },
  
  // Estimated arrival time
  estimatedArrival: {
    min: {
      type: Number, // minutes
      default: 2,
    },
    max: {
      type: Number, // minutes
      default: 10,
    },
  },
  
  // Vehicle statistics
  stats: {
    totalBookings: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 5,
      min: 1,
      max: 5,
    },
    totalRatings: {
      type: Number,
      default: 0,
    },
  },
  
  // Metadata
  metadata: {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    lastUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
}, {
  timestamps: true,
})

// Indexes
vehicleSchema.index({ type: 1 })
vehicleSchema.index({ 'availability.isActive': 1 })
vehicleSchema.index({ 'pricing.baseFare': 1 })

// Virtual for formatted pricing
vehicleSchema.virtual('formattedPricing').get(function() {
  return {
    baseFare: `₹${this.pricing.baseFare}`,
    baseRate: `₹${this.pricing.baseRate}/km`,
    minimumFare: `₹${this.pricing.minimumFare}`,
  }
})

// Method to calculate fare for a trip
vehicleSchema.methods.calculateFare = function(distance, duration = 0, options = {}) {
  const { baseFare, baseRate, timeRate, minimumFare, surgeMultiplier } = this.pricing
  const { isPeakHour = false, customSurge = 1 } = options
  
  // Base calculation
  let totalFare = baseFare + (distance * baseRate) + (duration * timeRate)
  
  // Apply surge pricing
  let surge = surgeMultiplier
  if (isPeakHour) {
    const peakMultiplier = this.pricing.peakHours[0]?.multiplier || 1.2
    surge = Math.max(surge, peakMultiplier)
  }
  if (customSurge > 1) {
    surge = Math.max(surge, customSurge)
  }
  
  totalFare *= surge
  
  // Ensure minimum fare
  totalFare = Math.max(totalFare, minimumFare)
  
  return {
    baseFare,
    distanceFare: Math.round(distance * baseRate),
    timeFare: Math.round(duration * timeRate),
    surgeMultiplier: surge,
    totalFare: Math.round(totalFare),
    breakdown: {
      base: baseFare,
      distance: Math.round(distance * baseRate),
      time: Math.round(duration * timeRate),
      surge: surge > 1 ? Math.round(totalFare - (totalFare / surge)) : 0,
    },
  }
}

// Method to check availability
vehicleSchema.methods.isAvailable = function(dateTime = new Date()) {
  if (!this.availability.isActive) return false
  
  const day = dateTime.toLocaleDateString('en-US', { weekday: 'lowercase' })
  const time = dateTime.toTimeString().slice(0, 5) // HH:MM format
  
  // Check operating days
  if (this.availability.operatingDays.length > 0 && 
      !this.availability.operatingDays.includes(day)) {
    return false
  }
  
  // Check operating hours
  const { start, end } = this.availability.operatingHours
  if (time < start || time > end) {
    return false
  }
  
  return true
}

// Static method to get available vehicles
vehicleSchema.statics.getAvailableVehicles = function(dateTime = new Date()) {
  return this.find({ 'availability.isActive': true })
    .sort({ 'pricing.baseFare': 1 })
}

// Static method to get vehicle by type
vehicleSchema.statics.getVehicleByType = function(type) {
  return this.findOne({ type, 'availability.isActive': true })
}

// Update stats after booking
vehicleSchema.methods.updateStats = function(rating = null) {
  this.stats.totalBookings += 1
  
  if (rating) {
    const totalRatings = this.stats.totalRatings
    const currentAverage = this.stats.averageRating
    const newTotal = totalRatings + 1
    const newAverage = ((currentAverage * totalRatings) + rating) / newTotal
    
    this.stats.averageRating = Math.round(newAverage * 10) / 10 // Round to 1 decimal
    this.stats.totalRatings = newTotal
  }
  
  return this.save()
}

module.exports = mongoose.model('Vehicle', vehicleSchema)
