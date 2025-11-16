const express = require('express')
const router = express.Router()
const {
  createStripePaymentIntent,
  confirmStripePayment,
  createRazorpayOrder,
  verifyRazorpayPayment,
  handleStripeWebhook,
} = require('../controllers/paymentController')
const { protect } = require('../middleware/authMiddleware')
const { validatePayment } = require('../middleware/validationMiddleware')

// Stripe routes
router.post('/stripe/create-intent', protect, validatePayment, createStripePaymentIntent)
router.post('/stripe/confirm', protect, confirmStripePayment)
router.post('/stripe/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook)

// Razorpay routes
router.post('/razorpay/create-order', protect, validatePayment, createRazorpayOrder)
router.post('/razorpay/verify', protect, verifyRazorpayPayment)

module.exports = router
