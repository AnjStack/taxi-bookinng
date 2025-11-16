const asyncHandler = require('express-async-handler')
const Promotion = require('../models/Promotion')
const User = require('../models/User')

// @desc    Get available promotions for user
// @route   GET /api/promotions/available
// @access  Private
const getAvailablePromotions = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  const promotions = await Promotion.findValidPromotions(req.user._id, user)
  
  res.json({
    success: true,
    data: promotions,
  })
})

// @desc    Validate promotion code
// @route   POST /api/promotions/validate-code
// @access  Public
const validatePromotionCode = asyncHandler(async (req, res) => {
  const { code, userId } = req.body
  
  if (!code) {
    res.status(400)
    throw new Error('Promotion code is required')
  }
  
  let userProfile = {}
  if (userId) {
    const user = await User.findById(userId)
    userProfile = user ? user.toObject() : {}
  }
  
  const result = await Promotion.validateCode(code, userId, userProfile)
  
  if (!result.valid) {
    res.status(400)
    throw new Error(result.message)
  }
  
  res.json({
    success: true,
    data: {
      promotion: result.promotion,
      message: 'Promotion code is valid',
    },
  })
})

// @desc    Get promotion by ID
// @route   GET /api/promotions/:id
// @access  Private
const getPromotionById = asyncHandler(async (req, res) => {
  const promotion = await Promotion.findById(req.params.id)
  
  if (!promotion) {
    res.status(404)
    throw new Error('Promotion not found')
  }
  
  res.json({
    success: true,
    data: promotion,
  })
})

// @desc    Create new promotion
// @route   POST /api/promotions
// @access  Private/Admin
const createPromotion = asyncHandler(async (req, res) => {
  const promotionData = {
    ...req.body,
    metadata: {
      ...req.body.metadata,
      createdBy: req.user._id,
    },
  }
  
  const promotion = await Promotion.create(promotionData)
  
  res.status(201).json({
    success: true,
    data: promotion,
    message: 'Promotion created successfully',
  })
})

// @desc    Update promotion
// @route   PUT /api/promotions/:id
// @access  Private/Admin
const updatePromotion = asyncHandler(async (req, res) => {
  const promotion = await Promotion.findById(req.params.id)
  
  if (!promotion) {
    res.status(404)
    throw new Error('Promotion not found')
  }
  
  const updatedPromotion = await Promotion.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  )
  
  res.json({
    success: true,
    data: updatedPromotion,
    message: 'Promotion updated successfully',
  })
})

// @desc    Delete promotion
// @route   DELETE /api/promotions/:id
// @access  Private/Admin
const deletePromotion = asyncHandler(async (req, res) => {
  const promotion = await Promotion.findById(req.params.id)
  
  if (!promotion) {
    res.status(404)
    throw new Error('Promotion not found')
  }
  
  await promotion.deleteOne()
  
  res.json({
    success: true,
    message: 'Promotion deleted successfully',
  })
})

// @desc    Get all promotions (admin)
// @route   GET /api/promotions
// @access  Private/Admin
const getAllPromotions = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, type } = req.query
  const skip = (page - 1) * limit
  
  const query = {}
  if (status) query.status = status
  if (type) query.type = type
  
  const promotions = await Promotion.find(query)
    .populate('metadata.createdBy', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
  
  const total = await Promotion.countDocuments(query)
  
  res.json({
    success: true,
    data: promotions,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  })
})

// @desc    Get promotion statistics
// @route   GET /api/promotions/:id/stats
// @access  Private/Admin
const getPromotionStats = asyncHandler(async (req, res) => {
  const promotion = await Promotion.findById(req.params.id)
  
  if (!promotion) {
    res.status(404)
    throw new Error('Promotion not found')
  }
  
  const stats = {
    totalUses: promotion.usage.currentUses,
    uniqueUsers: promotion.usage.usedBy.length,
    usageRate: promotion.usage.maxUses 
      ? (promotion.usage.currentUses / promotion.usage.maxUses) * 100 
      : null,
    averageUsesPerUser: promotion.usage.usedBy.length > 0 
      ? promotion.usage.currentUses / promotion.usage.usedBy.length 
      : 0,
    isActive: promotion.isValid,
    daysRemaining: Math.ceil((promotion.validity.endDate - new Date()) / (1000 * 60 * 60 * 24)),
  }
  
  res.json({
    success: true,
    data: stats,
  })
})

// Helper function to apply promotion to booking
const applyPromotionToBooking = async (promotionCode, bookingData, userId) => {
  try {
    const user = await User.findById(userId)
    const validation = await Promotion.validateCode(promotionCode, userId, user)
    
    if (!validation.valid) {
      throw new Error(validation.message)
    }
    
    const promotion = validation.promotion
    const fareResult = promotion.applyToFare(bookingData.fare.totalFare, bookingData.vehicleType)
    
    // Record usage
    await promotion.recordUsage(userId)
    
    return {
      originalFare: fareResult.originalFare,
      discount: fareResult.discount,
      finalFare: fareResult.finalFare,
      loyaltyPoints: fareResult.loyaltyPoints,
      promotion: {
        code: promotion.code,
        title: promotion.title,
        type: promotion.type,
      },
    }
  } catch (error) {
    throw new Error(`Promotion error: ${error.message}`)
  }
}

module.exports = {
  getAvailablePromotions,
  validatePromotionCode,
  getPromotionById,
  createPromotion,
  updatePromotion,
  deletePromotion,
  getAllPromotions,
  getPromotionStats,
  applyPromotionToBooking,
}
