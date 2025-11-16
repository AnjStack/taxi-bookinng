const express = require('express')
const router = express.Router()
const {
  getAllBookings,
  getBookingStats,
  updateBooking,
  deleteBooking,
  getAllUsers,
  updateUser,
  deleteUser,
} = require('../controllers/adminController')
const { protect, admin } = require('../middleware/authMiddleware')
const { validateAdminQuery } = require('../middleware/validationMiddleware')

// All routes require admin access
router.use(protect, admin)

// Booking management
router.get('/bookings', validateAdminQuery, getAllBookings)
router.get('/stats', getBookingStats)
router.put('/bookings/:id', updateBooking)
router.delete('/bookings/:id', deleteBooking)

// User management
router.get('/users', getAllUsers)
router.put('/users/:id', updateUser)
router.delete('/users/:id', deleteUser)

module.exports = router
