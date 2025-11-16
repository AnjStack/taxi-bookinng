const express = require('express')
const router = express.Router()
const {
  createBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  calculateFare,
  rateBooking,
  createScheduledBooking,
  createRecurringBooking,
  getScheduledBookings,
  findRideShares,
  joinRideShare,
  applyPromotion,
} = require('../controllers/bookingController')
const { protect } = require('../middleware/authMiddleware')
const {
  validateBookingCreation,
  validateFareCalculation,
  validateBookingStatusUpdate,
  validateRating,
} = require('../middleware/validationMiddleware')

// All routes are protected
router.use(protect)

// Fare calculation
router.post('/calculate-fare', validateFareCalculation, calculateFare)

// Booking CRUD
router.route('/')
  .get(getBookings)
  .post(validateBookingCreation, createBooking)

router.route('/:id')
  .get(getBookingById)

router.put('/:id/status', validateBookingStatusUpdate, updateBookingStatus)
router.put('/:id/cancel', cancelBooking)
router.post('/:id/rate', validateRating, rateBooking)

// Advanced booking features
router.post('/scheduled', validateBookingCreation, createScheduledBooking)
router.post('/recurring', validateBookingCreation, createRecurringBooking)
router.get('/scheduled/:date?', getScheduledBookings)

// Ride sharing
router.get('/rideshare/find', findRideShares)
router.post('/:id/rideshare/join', joinRideShare)

// Promotions
router.post('/apply-promotion', applyPromotion)

module.exports = router
