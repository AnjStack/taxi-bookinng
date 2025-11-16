const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters'],
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email',
    ],
  },
  phone: {
    type: String,
    required: [true, 'Please provide a phone number'],
    match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian phone number'],
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false, // Don't include password in queries by default
  },
  role: {
    type: String,
    enum: ['user', 'driver', 'admin'],
    default: 'user',
  },
  avatar: {
    type: String,
    default: '',
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  verificationToken: String,
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  
  // User preferences
  preferences: {
    defaultPickupLocation: {
      address: String,
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    favoriteLocations: [{
      name: String,
      address: String,
      coordinates: {
        lat: Number,
        lng: Number,
      },
    }],
    preferredVehicleType: {
      type: String,
      enum: ['economy', 'premium', 'luxury', 'suv'],
      default: 'economy',
    },
    notifications: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
    },
  },
  
  // Driver specific fields
  driverInfo: {
    licenseNumber: String,
    vehicleInfo: {
      make: String,
      model: String,
      year: Number,
      color: String,
      plateNumber: String,
      vehicleType: {
        type: String,
        enum: ['economy', 'premium', 'luxury', 'suv'],
      },
    },
    rating: {
      type: Number,
      default: 5,
      min: 1,
      max: 5,
    },
    totalRides: {
      type: Number,
      default: 0,
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    currentLocation: {
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        index: '2dsphere',
      },
    },
  },
  
  // Loyalty Program & Rewards
  loyalty: {
    points: {
      type: Number,
      default: 0,
    },
    tier: {
      type: String,
      enum: ['bronze', 'silver', 'gold', 'platinum'],
      default: 'bronze',
    },
    totalRides: {
      type: Number,
      default: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
    },
    referralCode: {
      type: String,
      unique: true,
    },
    referredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    referrals: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      dateReferred: {
        type: Date,
        default: Date.now,
      },
      rewardEarned: {
        type: Number,
        default: 0,
      },
    }],
  },
  
  // Notifications & Preferences
  notifications: {
    push: {
      enabled: { type: Boolean, default: true },
      bookingUpdates: { type: Boolean, default: true },
      promotions: { type: Boolean, default: true },
      driverArrival: { type: Boolean, default: true },
    },
    email: {
      enabled: { type: Boolean, default: true },
      bookingConfirmation: { type: Boolean, default: true },
      receipts: { type: Boolean, default: true },
      promotions: { type: Boolean, default: false },
    },
    sms: {
      enabled: { type: Boolean, default: true },
      bookingUpdates: { type: Boolean, default: true },
      driverArrival: { type: Boolean, default: true },
    },
  },
  
  // Security & Privacy
  security: {
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },
    lastLogin: Date,
    loginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: Date,
    emergencyContacts: [{
      name: String,
      phone: String,
      relationship: String,
    }],
  },
}, {
  timestamps: true,
})

// Index for geospatial queries
userSchema.index({ 'driverInfo.currentLocation': '2dsphere' })

// Encrypt password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next()
  }
  
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
})

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password)
}

// Generate verification token
userSchema.methods.generateVerificationToken = function() {
  const crypto = require('crypto')
  const token = crypto.randomBytes(20).toString('hex')
  this.verificationToken = token
  return token
}

// Generate password reset token
userSchema.methods.getResetPasswordToken = function() {
  const crypto = require('crypto')
  const resetToken = crypto.randomBytes(20).toString('hex')
  
  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex')
  
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000 // 10 minutes
  
  return resetToken
}

// Generate referral code
userSchema.methods.generateReferralCode = function() {
  const crypto = require('crypto')
  const code = crypto.randomBytes(4).toString('hex').toUpperCase()
  this.loyalty.referralCode = `REF${code}`
  return this.loyalty.referralCode
}

// Add loyalty points
userSchema.methods.addLoyaltyPoints = function(points, reason = 'ride_completion') {
  this.loyalty.points += points
  this.updateLoyaltyTier()
  
  // Log the points transaction (you might want to create a separate model for this)
  console.log(`Added ${points} points to user ${this.email} for ${reason}`)
  
  return this.loyalty.points
}

// Update loyalty tier based on total rides and spending
userSchema.methods.updateLoyaltyTier = function() {
  const { totalRides, totalSpent } = this.loyalty
  
  if (totalRides >= 100 || totalSpent >= 10000) {
    this.loyalty.tier = 'platinum'
  } else if (totalRides >= 50 || totalSpent >= 5000) {
    this.loyalty.tier = 'gold'
  } else if (totalRides >= 20 || totalSpent >= 2000) {
    this.loyalty.tier = 'silver'
  } else {
    this.loyalty.tier = 'bronze'
  }
  
  return this.loyalty.tier
}

// Redeem loyalty points
userSchema.methods.redeemPoints = function(points) {
  if (this.loyalty.points < points) {
    throw new Error('Insufficient loyalty points')
  }
  
  this.loyalty.points -= points
  return this.loyalty.points
}

// Get loyalty benefits based on tier
userSchema.methods.getLoyaltyBenefits = function() {
  const benefits = {
    bronze: {
      pointsMultiplier: 1,
      discountPercentage: 0,
      prioritySupport: false,
      freeRides: 0,
    },
    silver: {
      pointsMultiplier: 1.2,
      discountPercentage: 5,
      prioritySupport: false,
      freeRides: 1,
    },
    gold: {
      pointsMultiplier: 1.5,
      discountPercentage: 10,
      prioritySupport: true,
      freeRides: 2,
    },
    platinum: {
      pointsMultiplier: 2,
      discountPercentage: 15,
      prioritySupport: true,
      freeRides: 5,
    },
  }
  
  return benefits[this.loyalty.tier] || benefits.bronze
}

// Handle successful referral
userSchema.methods.processReferral = function(referredUserId, rewardAmount = 100) {
  this.loyalty.referrals.push({
    user: referredUserId,
    rewardEarned: rewardAmount,
  })
  
  // Add points for successful referral
  this.addLoyaltyPoints(rewardAmount, 'referral')
  
  return this.loyalty.points
}

// Update ride statistics
userSchema.methods.updateRideStats = function(fareAmount) {
  this.loyalty.totalRides += 1
  this.loyalty.totalSpent += fareAmount
  
  // Calculate points earned (1 point per rupee spent)
  const pointsEarned = Math.floor(fareAmount * this.getLoyaltyBenefits().pointsMultiplier)
  this.addLoyaltyPoints(pointsEarned, 'ride_completion')
  
  return {
    totalRides: this.loyalty.totalRides,
    totalSpent: this.loyalty.totalSpent,
    pointsEarned,
  }
}

// Check if account is locked
userSchema.methods.isLocked = function() {
  return !!(this.security.lockUntil && this.security.lockUntil > Date.now())
}

// Increment login attempts
userSchema.methods.incLoginAttempts = function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.security.lockUntil && this.security.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { 'security.lockUntil': 1 },
      $set: { 'security.loginAttempts': 1 }
    })
  }
  
  const updates = { $inc: { 'security.loginAttempts': 1 } }
  
  // Lock account after 5 failed attempts for 2 hours
  if (this.security.loginAttempts + 1 >= 5 && !this.isLocked()) {
    updates.$set = { 'security.lockUntil': Date.now() + 2 * 60 * 60 * 1000 }
  }
  
  return this.updateOne(updates)
}

// Reset login attempts
userSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $unset: {
      'security.loginAttempts': 1,
      'security.lockUntil': 1
    },
    $set: {
      'security.lastLogin': Date.now()
    }
  })
}

module.exports = mongoose.model('User', userSchema)
