const express = require('express')
const router = express.Router()
const {
  getAvailablePromotions,
  validatePromotionCode,
  getPromotionById,
  createPromotion,
  updatePromotion,
  deletePromotion,
  getAllPromotions,
  getPromotionStats,
} = require('../controllers/promotionController')
const { protect, authorize } = require('../middleware/authMiddleware')
const {
  validatePromotionCreation,
  validatePromotionCode,
} = require('../middleware/validationMiddleware')

// Public routes (no auth required)
router.post('/validate-code', validatePromotionCode, validatePromotionCode)

// Protected routes
router.use(protect)

// User routes
router.get('/available', getAvailablePromotions)
router.get('/:id', getPromotionById)

// Admin routes
router.use(authorize('admin'))

router.route('/')
  .get(getAllPromotions)
  .post(validatePromotionCreation, createPromotion)

router.route('/:id')
  .put(validatePromotionCreation, updatePromotion)
  .delete(deletePromotion)

router.get('/:id/stats', getPromotionStats)

module.exports = router
