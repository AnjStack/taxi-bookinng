const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema({
  bookingId: {
    type: String,
    unique: true,
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  
  // Trip details
  pickup: {
    address: {
      type: String,
      required: [true, 'Pickup address is required'],
    },
    coordinates: {
      lat: {
        type: Number,
        required: true,
      },
      lng: {
        type: Number,
        required: true,
      },
    },
    landmark: String,
  },
  
  dropoff: {
    address: {
      type: String,
      required: [true, 'Dropoff address is required'],
    },
    coordinates: {
      lat: {
        type: Number,
        required: true,
      },
      lng: {
        type: Number,
        required: true,
      },
    },
    landmark: String,
  },
  
  // Vehicle and trip info
  vehicleType: {
    type: String,
    enum: ['economy', 'premium', 'luxury', 'suv'],
    required: true,
  },
  passengerCount: {
    type: Number,
    default: 1,
    min: 1,
    max: 6,
  },
  
  // Distance and time
  distance: {
    type: Number, // in kilometers
    required: true,
  },
  estimatedDuration: {
    type: Number, // in minutes
    required: true,
  },
  actualDuration: {
    type: Number, // in minutes
    default: null,
  },
  
  // Fare details
  fare: {
    baseFare: {
      type: Number,
      required: true,
    },
    distanceFare: {
      type: Number,
      required: true,
    },
    timeFare: {
      type: Number,
      default: 0,
    },
    surcharge: {
      type: Number,
      default: 0,
    },
    discount: {
      type: Number,
      default: 0,
    },
    tax: {
      type: Number,
      default: 0,
    },
    totalFare: {
      type: Number,
      required: true,
    },
  },
  
  // Booking status
  status: {
    type: String,
    enum: [
      'pending',
      'confirmed',
      'driver_assigned',
      'driver_arrived',
      'in_progress',
      'completed',
      'cancelled',
    ],
    default: 'pending',
  },
  
  // Payment details
  payment: {
    method: {
      type: String,
      enum: ['stripe', 'razorpay', 'cash'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
    transactionId: String,
    paymentIntentId: String,
    paidAt: Date,
  },
  
  // Advanced Scheduling
  scheduledFor: {
    type: Date,
    default: Date.now,
  },
  isScheduled: {
    type: Boolean,
    default: false,
  },
  
  // Recurring bookings
  recurring: {
    isRecurring: {
      type: Boolean,
      default: false,
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      default: null,
    },
    daysOfWeek: [{
      type: Number, // 0-6 (Sunday-Saturday)
      min: 0,
      max: 6,
    }],
    endDate: Date,
    nextBookingDate: Date,
    parentBookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
  },
  
  // Ride sharing
  rideSharing: {
    isShared: {
      type: Boolean,
      default: false,
    },
    maxPassengers: {
      type: Number,
      default: 1,
      min: 1,
      max: 4,
    },
    currentPassengers: {
      type: Number,
      default: 1,
    },
    sharedWith: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      pickupAddress: String,
      dropoffAddress: String,
      fareShare: Number,
      status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled'],
        default: 'pending',
      },
    }],
    costPerPerson: Number,
  },
  
  // Trip tracking
  startTime: Date,
  endTime: Date,
  route: [{
    lat: Number,
    lng: Number,
    timestamp: {
      type: Date,
      default: Date.now,
    },
  }],
  
  // Ratings and feedback
  userRating: {
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    feedback: String,
    ratedAt: Date,
  },
  driverRating: {
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    feedback: String,
    ratedAt: Date,
  },
  
  // Additional info
  specialRequests: String,
  cancellationReason: String,
  cancelledBy: {
    type: String,
    enum: ['user', 'driver', 'admin'],
  },
  cancelledAt: Date,
  
  // Metadata
  metadata: {
    userAgent: String,
    ipAddress: String,
    platform: String,
  },
}, {
  timestamps: true,
})

// Indexes for better query performance
bookingSchema.index({ user: 1, createdAt: -1 })
bookingSchema.index({ driver: 1, createdAt: -1 })
bookingSchema.index({ status: 1 })
bookingSchema.index({ bookingId: 1 })
bookingSchema.index({ 'pickup.coordinates': '2dsphere' })
bookingSchema.index({ 'dropoff.coordinates': '2dsphere' })

// Generate unique booking ID before saving
bookingSchema.pre('save', async function(next) {
  if (!this.bookingId) {
    const timestamp = Date.now().toString(36)
    const random = Math.random().toString(36).substr(2, 5)
    this.bookingId = `TXB${timestamp}${random}`.toUpperCase()
  }
  next()
})

// Virtual for formatted booking ID
bookingSchema.virtual('formattedBookingId').get(function() {
  return this.bookingId
})

// Calculate total fare
bookingSchema.methods.calculateTotalFare = function() {
  const { baseFare, distanceFare, timeFare, surcharge, discount, tax } = this.fare
  this.fare.totalFare = baseFare + distanceFare + timeFare + surcharge + tax - discount
  return this.fare.totalFare
}

// Update booking status
bookingSchema.methods.updateStatus = function(newStatus, updatedBy = null) {
  this.status = newStatus
  
  // Set timestamps for specific status changes
  switch (newStatus) {
    case 'in_progress':
      this.startTime = new Date()
      break
    case 'completed':
      this.endTime = new Date()
      if (this.startTime) {
        this.actualDuration = Math.round((this.endTime - this.startTime) / (1000 * 60))
      }
      break
    case 'cancelled':
      this.cancelledAt = new Date()
      if (updatedBy) {
        this.cancelledBy = updatedBy
      }
      break
  }
}

// Static method to get bookings by status
bookingSchema.statics.getBookingsByStatus = function(status) {
  return this.find({ status })
    .populate('user', 'name email phone')
    .populate('driver', 'name email phone driverInfo.rating')
    .sort({ createdAt: -1 })
}

// Static method to get user bookings
bookingSchema.statics.getUserBookings = function(userId) {
  return this.find({ user: userId })
    .populate('driver', 'name phone driverInfo.rating driverInfo.vehicleInfo')
    .sort({ createdAt: -1 })
}

// Static method to get driver bookings
bookingSchema.statics.getDriverBookings = function(driverId) {
  return this.find({ driver: driverId })
    .populate('user', 'name phone')
    .sort({ createdAt: -1 })
}

// Method to create next recurring booking
bookingSchema.methods.createNextRecurringBooking = function() {
  if (!this.recurring.isRecurring) return null
  
  const nextDate = new Date(this.recurring.nextBookingDate)
  const newBooking = new this.constructor({
    ...this.toObject(),
    _id: undefined,
    bookingId: undefined,
    scheduledFor: nextDate,
    status: 'pending',
    payment: {
      method: this.payment.method,
      status: 'pending',
    },
    recurring: {
      ...this.recurring,
      parentBookingId: this.recurring.parentBookingId || this._id,
    },
    createdAt: undefined,
    updatedAt: undefined,
  })
  
  // Calculate next booking date
  this.calculateNextRecurringDate()
  
  return newBooking
}

// Calculate next recurring date
bookingSchema.methods.calculateNextRecurringDate = function() {
  if (!this.recurring.isRecurring) return
  
  const currentDate = new Date(this.recurring.nextBookingDate || this.scheduledFor)
  let nextDate = new Date(currentDate)
  
  switch (this.recurring.frequency) {
    case 'daily':
      nextDate.setDate(nextDate.getDate() + 1)
      break
    case 'weekly':
      nextDate.setDate(nextDate.getDate() + 7)
      break
    case 'monthly':
      nextDate.setMonth(nextDate.getMonth() + 1)
      break
  }
  
  // Check if next date is beyond end date
  if (this.recurring.endDate && nextDate > this.recurring.endDate) {
    this.recurring.isRecurring = false
    this.recurring.nextBookingDate = null
  } else {
    this.recurring.nextBookingDate = nextDate
  }
}

// Method to join ride sharing
bookingSchema.methods.joinRideShare = function(userId, pickupAddress, dropoffAddress) {
  if (!this.rideSharing.isShared) return false
  if (this.rideSharing.currentPassengers >= this.rideSharing.maxPassengers) return false
  
  this.rideSharing.sharedWith.push({
    user: userId,
    pickupAddress,
    dropoffAddress,
    fareShare: this.rideSharing.costPerPerson,
    status: 'pending',
  })
  
  this.rideSharing.currentPassengers += 1
  return true
}

// Static method to find available ride shares
bookingSchema.statics.findAvailableRideShares = function(pickup, dropoff, scheduledTime) {
  const timeWindow = 30 * 60 * 1000 // 30 minutes
  const startTime = new Date(scheduledTime.getTime() - timeWindow)
  const endTime = new Date(scheduledTime.getTime() + timeWindow)
  
  return this.find({
    'rideSharing.isShared': true,
    'rideSharing.currentPassengers': { $lt: this.rideSharing?.maxPassengers || 4 },
    status: { $in: ['pending', 'confirmed'] },
    scheduledFor: { $gte: startTime, $lte: endTime },
    // Add proximity check for pickup/dropoff locations
  })
}

// Static method to get scheduled bookings
bookingSchema.statics.getScheduledBookings = function(date = new Date()) {
  const startOfDay = new Date(date)
  startOfDay.setHours(0, 0, 0, 0)
  
  const endOfDay = new Date(date)
  endOfDay.setHours(23, 59, 59, 999)
  
  return this.find({
    isScheduled: true,
    scheduledFor: { $gte: startOfDay, $lte: endOfDay },
    status: { $in: ['pending', 'confirmed'] },
  })
    .populate('user', 'name phone')
    .populate('driver', 'name phone')
    .sort({ scheduledFor: 1 })
}

module.exports = mongoose.model('Booking', bookingSchema)
