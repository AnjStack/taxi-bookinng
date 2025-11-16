const express = require('express')
const router = express.Router()
const {
  register,
  login,
  getProfile,
  updateProfile,
  forgotPassword,
  resetPassword,
  verifyEmail,
} = require('../controllers/authController')
const { protect } = require('../middleware/authMiddleware')
const {
  validateUserRegistration,
  validateUserLogin,
  validateProfileUpdate,
} = require('../middleware/validationMiddleware')

// Public routes
router.post('/register', validateUserRegistration, register)
router.post('/login', validateUserLogin, login)
router.post('/forgot-password', forgotPassword)
router.put('/reset-password/:resetToken', resetPassword)
router.get('/verify-email/:token', verifyEmail)

// Protected routes
router.get('/profile', protect, getProfile)
router.put('/profile', protect, validateProfileUpdate, updateProfile)

module.exports = router
