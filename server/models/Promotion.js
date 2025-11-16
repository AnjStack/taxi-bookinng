const mongoose = require('mongoose')

const promotionSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    maxlength: 20,
  },
  
  title: {
    type: String,
    required: true,
    maxlength: 100,
  },
  
  description: {
    type: String,
    required: true,
    maxlength: 500,
  },
  
  type: {
    type: String,
    enum: ['percentage', 'fixed_amount', 'free_ride', 'loyalty_points'],
    required: true,
  },
  
  value: {
    type: Number,
    required: true,
    min: 0,
  },
  
  // Usage limits
  usage: {
    maxUses: {
      type: Number,
      default: null, // null means unlimited
    },
    maxUsesPerUser: {
      type: Number,
      default: 1,
    },
    currentUses: {
      type: Number,
      default: 0,
    },
    usedBy: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      usageCount: {
        type: Number,
        default: 0,
      },
      lastUsed: Date,
    }],
  },
  
  // Validity period
  validity: {
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    daysValid: Number, // Alternative to endDate
  },
  
  // Conditions
  conditions: {
    minFare: {
      type: Number,
      default: 0,
    },
    maxDiscount: {
      type: Number,
      default: null,
    },
    vehicleTypes: [{
      type: String,
      enum: ['economy', 'premium', 'luxury', 'suv'],
    }],
    userTiers: [{
      type: String,
      enum: ['bronze', 'silver', 'gold', 'platinum'],
    }],
    newUsersOnly: {
      type: Boolean,
      default: false,
    },
    firstRideOnly: {
      type: Boolean,
      default: false,
    },
    timeRestrictions: {
      daysOfWeek: [{
        type: Number, // 0-6 (Sunday-Saturday)
        min: 0,
        max: 6,
      }],
      timeSlots: [{
        start: String, // "HH:MM"
        end: String,   // "HH:MM"
      }],
    },
    locationRestrictions: {
      cities: [String],
      areas: [String],
      excludedAreas: [String],
    },
  },
  
  // Targeting
  targeting: {
    userSegments: [{
      type: String,
      enum: ['all', 'new_users', 'loyal_customers', 'inactive_users', 'high_value'],
    }],
    specificUsers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
  },
  
  status: {
    type: String,
    enum: ['draft', 'active', 'paused', 'expired', 'cancelled'],
    default: 'draft',
  },
  
  metadata: {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    campaign: String,
    source: String,
    tags: [String],
  },
}, {
  timestamps: true,
})

// Indexes
promotionSchema.index({ code: 1 })
promotionSchema.index({ status: 1 })
promotionSchema.index({ 'validity.startDate': 1, 'validity.endDate': 1 })
promotionSchema.index({ 'targeting.userSegments': 1 })

// Virtual for checking if promotion is currently valid
promotionSchema.virtual('isValid').get(function() {
  const now = new Date()
  return this.status === 'active' && 
         this.validity.startDate <= now && 
         this.validity.endDate >= now &&
         (this.usage.maxUses === null || this.usage.currentUses < this.usage.maxUses)
})

// Method to check if user can use this promotion
promotionSchema.methods.canUserUse = function(userId, userProfile = {}) {
  if (!this.isValid) return { canUse: false, reason: 'Promotion is not valid' }
  
  // Check user-specific usage limits
  const userUsage = this.usage.usedBy.find(u => u.user.toString() === userId.toString())
  if (userUsage && userUsage.usageCount >= this.usage.maxUsesPerUser) {
    return { canUse: false, reason: 'Usage limit exceeded for this user' }
  }
  
  // Check new users only condition
  if (this.conditions.newUsersOnly && userProfile.loyalty?.totalRides > 0) {
    return { canUse: false, reason: 'This promotion is for new users only' }
  }
  
  // Check first ride only condition
  if (this.conditions.firstRideOnly && userProfile.loyalty?.totalRides > 0) {
    return { canUse: false, reason: 'This promotion is for first ride only' }
  }
  
  // Check user tier restrictions
  if (this.conditions.userTiers.length > 0 && 
      !this.conditions.userTiers.includes(userProfile.loyalty?.tier)) {
    return { canUse: false, reason: 'User tier not eligible for this promotion' }
  }
  
  // Check time restrictions
  if (this.conditions.timeRestrictions.daysOfWeek.length > 0) {
    const currentDay = new Date().getDay()
    if (!this.conditions.timeRestrictions.daysOfWeek.includes(currentDay)) {
      return { canUse: false, reason: 'Promotion not valid on this day' }
    }
  }
  
  return { canUse: true }
}

// Method to apply promotion to fare
promotionSchema.methods.applyToFare = function(originalFare, vehicleType = 'economy') {
  if (!this.isValid) throw new Error('Promotion is not valid')
  
  // Check minimum fare requirement
  if (originalFare < this.conditions.minFare) {
    throw new Error(`Minimum fare of ₹${this.conditions.minFare} required`)
  }
  
  // Check vehicle type restriction
  if (this.conditions.vehicleTypes.length > 0 && 
      !this.conditions.vehicleTypes.includes(vehicleType)) {
    throw new Error('Vehicle type not eligible for this promotion')
  }
  
  let discount = 0
  
  switch (this.type) {
    case 'percentage':
      discount = Math.round(originalFare * (this.value / 100))
      break
    case 'fixed_amount':
      discount = this.value
      break
    case 'free_ride':
      discount = originalFare
      break
    case 'loyalty_points':
      // This doesn't affect fare, just awards points
      discount = 0
      break
  }
  
  // Apply maximum discount limit
  if (this.conditions.maxDiscount && discount > this.conditions.maxDiscount) {
    discount = this.conditions.maxDiscount
  }
  
  // Ensure discount doesn't exceed fare
  discount = Math.min(discount, originalFare)
  
  const finalFare = originalFare - discount
  
  return {
    originalFare,
    discount,
    finalFare,
    loyaltyPoints: this.type === 'loyalty_points' ? this.value : 0,
  }
}

// Method to record usage
promotionSchema.methods.recordUsage = async function(userId) {
  this.usage.currentUses += 1
  
  const userUsageIndex = this.usage.usedBy.findIndex(u => u.user.toString() === userId.toString())
  
  if (userUsageIndex >= 0) {
    this.usage.usedBy[userUsageIndex].usageCount += 1
    this.usage.usedBy[userUsageIndex].lastUsed = new Date()
  } else {
    this.usage.usedBy.push({
      user: userId,
      usageCount: 1,
      lastUsed: new Date(),
    })
  }
  
  return await this.save()
}

// Static method to find valid promotions for user
promotionSchema.statics.findValidPromotions = function(userId, userProfile = {}) {
  const now = new Date()
  
  return this.find({
    status: 'active',
    'validity.startDate': { $lte: now },
    'validity.endDate': { $gte: now },
    $or: [
      { 'usage.maxUses': null },
      { $expr: { $lt: ['$usage.currentUses', '$usage.maxUses'] } }
    ],
    $or: [
      { 'targeting.userSegments': 'all' },
      { 'targeting.specificUsers': userId },
      { 'targeting.userSegments': { $in: this.getUserSegments(userProfile) } }
    ]
  })
}

// Static method to get user segments
promotionSchema.statics.getUserSegments = function(userProfile) {
  const segments = []
  
  if (userProfile.loyalty?.totalRides === 0) {
    segments.push('new_users')
  } else if (userProfile.loyalty?.totalRides >= 50) {
    segments.push('loyal_customers')
  } else if (userProfile.loyalty?.totalSpent >= 5000) {
    segments.push('high_value')
  }
  
  // Check for inactive users (no rides in last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  if (userProfile.lastBookingDate && userProfile.lastBookingDate < thirtyDaysAgo) {
    segments.push('inactive_users')
  }
  
  return segments
}

// Static method to validate promotion code
promotionSchema.statics.validateCode = async function(code, userId, userProfile = {}) {
  const promotion = await this.findOne({ 
    code: code.toUpperCase(),
    status: 'active'
  })
  
  if (!promotion) {
    return { valid: false, message: 'Invalid promotion code' }
  }
  
  const canUse = promotion.canUserUse(userId, userProfile)
  if (!canUse.canUse) {
    return { valid: false, message: canUse.reason }
  }
  
  return { valid: true, promotion }
}

// Static method to expire old promotions
promotionSchema.statics.expireOldPromotions = function() {
  const now = new Date()
  return this.updateMany(
    { 
      status: 'active',
      'validity.endDate': { $lt: now }
    },
    { status: 'expired' }
  )
}

module.exports = mongoose.model('Promotion', promotionSchema)
