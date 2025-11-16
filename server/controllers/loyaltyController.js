const asyncHandler = require('express-async-handler')
const User = require('../models/User')
const Booking = require('../models/Booking')

// @desc    Get user loyalty profile
// @route   GET /api/loyalty/profile
// @access  Private
const getLoyaltyProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  
  const loyaltyData = {
    points: user.loyalty.points,
    tier: user.loyalty.tier,
    totalRides: user.loyalty.totalRides,
    totalSpent: user.loyalty.totalSpent,
    referralCode: user.loyalty.referralCode,
    referrals: user.loyalty.referrals.length,
    benefits: user.getLoyaltyBenefits(),
    nextTierRequirements: getNextTierRequirements(user.loyalty),
  }
  
  res.json({
    success: true,
    data: loyaltyData,
  })
})

// @desc    Get tier benefits
// @route   GET /api/loyalty/benefits
// @access  Private
const getTierBenefits = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  const benefits = user.getLoyaltyBenefits()
  
  const allTierBenefits = {
    bronze: {
      pointsMultiplier: 1,
      discountPercentage: 0,
      prioritySupport: false,
      freeRides: 0,
      requirements: { rides: 0, spending: 0 },
    },
    silver: {
      pointsMultiplier: 1.2,
      discountPercentage: 5,
      prioritySupport: false,
      freeRides: 1,
      requirements: { rides: 20, spending: 2000 },
    },
    gold: {
      pointsMultiplier: 1.5,
      discountPercentage: 10,
      prioritySupport: true,
      freeRides: 2,
      requirements: { rides: 50, spending: 5000 },
    },
    platinum: {
      pointsMultiplier: 2,
      discountPercentage: 15,
      prioritySupport: true,
      freeRides: 5,
      requirements: { rides: 100, spending: 10000 },
    },
  }
  
  res.json({
    success: true,
    data: {
      currentTier: user.loyalty.tier,
      currentBenefits: benefits,
      allTiers: allTierBenefits,
    },
  })
})

// @desc    Get loyalty history
// @route   GET /api/loyalty/history
// @access  Private
const getLoyaltyHistory = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query
  const skip = (page - 1) * limit
  
  // Get recent bookings for points history
  const bookings = await Booking.find({ user: req.user._id })
    .select('bookingId fare.totalFare createdAt status')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
  
  const user = await User.findById(req.user._id)
  
  // Calculate points earned from each booking
  const history = bookings.map(booking => {
    const benefits = user.getLoyaltyBenefits()
    const pointsEarned = booking.status === 'completed' 
      ? Math.floor(booking.fare.totalFare * benefits.pointsMultiplier)
      : 0
    
    return {
      bookingId: booking.bookingId,
      date: booking.createdAt,
      amount: booking.fare.totalFare,
      pointsEarned,
      status: booking.status,
      type: 'ride_completion',
    }
  })
  
  // Add referral bonuses
  user.loyalty.referrals.forEach(referral => {
    history.push({
      date: referral.dateReferred,
      pointsEarned: referral.rewardEarned,
      type: 'referral_bonus',
      description: 'Referral bonus',
    })
  })
  
  // Sort by date
  history.sort((a, b) => new Date(b.date) - new Date(a.date))
  
  const total = await Booking.countDocuments({ user: req.user._id })
  
  res.json({
    success: true,
    data: history,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: total + user.loyalty.referrals.length,
      pages: Math.ceil((total + user.loyalty.referrals.length) / limit),
    },
  })
})

// @desc    Get referral code
// @route   GET /api/loyalty/referral-code
// @access  Private
const getReferralCode = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  
  if (!user.loyalty.referralCode) {
    user.generateReferralCode()
    await user.save()
  }
  
  res.json({
    success: true,
    data: {
      referralCode: user.loyalty.referralCode,
      referrals: user.loyalty.referrals.length,
      totalEarned: user.loyalty.referrals.reduce((sum, ref) => sum + ref.rewardEarned, 0),
    },
  })
})

// @desc    Process referral
// @route   POST /api/loyalty/referral
// @access  Private
const processReferral = asyncHandler(async (req, res) => {
  const { referralCode } = req.body
  
  if (!referralCode) {
    res.status(400)
    throw new Error('Referral code is required')
  }
  
  // Find user with this referral code
  const referrer = await User.findOne({ 'loyalty.referralCode': referralCode })
  
  if (!referrer) {
    res.status(404)
    throw new Error('Invalid referral code')
  }
  
  if (referrer._id.toString() === req.user._id.toString()) {
    res.status(400)
    throw new Error('Cannot use your own referral code')
  }
  
  // Check if user was already referred
  const currentUser = await User.findById(req.user._id)
  if (currentUser.loyalty.referredBy) {
    res.status(400)
    throw new Error('You have already been referred by someone')
  }
  
  // Check if this is a new user (no previous rides)
  if (currentUser.loyalty.totalRides > 0) {
    res.status(400)
    throw new Error('Referral codes can only be used by new users')
  }
  
  // Process referral
  const rewardAmount = 100 // 100 points for referral
  
  // Update referrer
  referrer.processReferral(req.user._id, rewardAmount)
  await referrer.save()
  
  // Update referred user
  currentUser.loyalty.referredBy = referrer._id
  currentUser.addLoyaltyPoints(rewardAmount, 'referral_signup')
  await currentUser.save()
  
  res.json({
    success: true,
    message: 'Referral processed successfully',
    data: {
      pointsEarned: rewardAmount,
      referrerName: referrer.name,
    },
  })
})

// @desc    Redeem loyalty points
// @route   POST /api/loyalty/redeem
// @access  Private
const redeemPoints = asyncHandler(async (req, res) => {
  const { points, rewardType } = req.body
  
  if (!points || points <= 0) {
    res.status(400)
    throw new Error('Valid points amount is required')
  }
  
  const user = await User.findById(req.user._id)
  
  if (user.loyalty.points < points) {
    res.status(400)
    throw new Error('Insufficient loyalty points')
  }
  
  // Define redemption options
  const redemptionOptions = {
    discount: {
      minPoints: 100,
      value: 1, // 1 rupee per point
      description: 'Discount on next ride',
    },
    free_ride: {
      minPoints: 500,
      value: 500, // 500 rupee value
      description: 'Free ride up to ₹500',
    },
  }
  
  const option = redemptionOptions[rewardType]
  if (!option) {
    res.status(400)
    throw new Error('Invalid reward type')
  }
  
  if (points < option.minPoints) {
    res.status(400)
    throw new Error(`Minimum ${option.minPoints} points required for this reward`)
  }
  
  // Redeem points
  user.redeemPoints(points)
  await user.save()
  
  // Here you would typically create a voucher or credit for the user
  // For now, we'll just return the redemption details
  
  res.json({
    success: true,
    message: 'Points redeemed successfully',
    data: {
      pointsRedeemed: points,
      rewardType,
      rewardValue: Math.floor(points * option.value),
      remainingPoints: user.loyalty.points,
    },
  })
})

// Helper function to get next tier requirements
const getNextTierRequirements = (loyalty) => {
  const { tier, totalRides, totalSpent } = loyalty
  
  const tierRequirements = {
    bronze: { rides: 20, spending: 2000, nextTier: 'silver' },
    silver: { rides: 50, spending: 5000, nextTier: 'gold' },
    gold: { rides: 100, spending: 10000, nextTier: 'platinum' },
    platinum: null, // Highest tier
  }
  
  const current = tierRequirements[tier]
  if (!current) return null
  
  return {
    nextTier: current.nextTier,
    ridesNeeded: Math.max(0, current.rides - totalRides),
    spendingNeeded: Math.max(0, current.spending - totalSpent),
    progress: {
      rides: Math.min(100, (totalRides / current.rides) * 100),
      spending: Math.min(100, (totalSpent / current.spending) * 100),
    },
  }
}

module.exports = {
  getLoyaltyProfile,
  getTierBenefits,
  getLoyaltyHistory,
  getReferralCode,
  processReferral,
  redeemPoints,
}
