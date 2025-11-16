const express = require('express')
const router = express.Router()
const {
  getLoyaltyProfile,
  redeemPoints,
  getReferralCode,
  processReferral,
  getLoyaltyHistory,
  getTierBenefits,
} = require('../controllers/loyaltyController')
const { protect } = require('../middleware/authMiddleware')

// All routes are protected
router.use(protect)

// Get user loyalty profile
router.get('/profile', getLoyaltyProfile)

// Get tier benefits
router.get('/benefits', getTierBenefits)

// Get loyalty history
router.get('/history', getLoyaltyHistory)

// Get referral code
router.get('/referral-code', getReferralCode)

// Process referral
router.post('/referral', processReferral)

// Redeem points
router.post('/redeem', redeemPoints)

module.exports = router
