const { body, param, query, validationResult } = require('express-validator')

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => ({
      field: error.param,
      message: error.msg,
      value: error.value,
    }))
    
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errorMessages,
    })
  }
  
  next()
}

// User registration validation
const validateUserRegistration = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  
  body('phone')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please provide a valid Indian phone number'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  
  handleValidationErrors,
]

// User login validation
const validateUserLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  handleValidationErrors,
]

// Booking creation validation
const validateBookingCreation = [
  body('pickup.address')
    .notEmpty()
    .withMessage('Pickup address is required'),
  
  body('pickup.coordinates.lat')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Valid pickup latitude is required'),
  
  body('pickup.coordinates.lng')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Valid pickup longitude is required'),
  
  body('dropoff.address')
    .notEmpty()
    .withMessage('Dropoff address is required'),
  
  body('dropoff.coordinates.lat')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Valid dropoff latitude is required'),
  
  body('dropoff.coordinates.lng')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Valid dropoff longitude is required'),
  
  body('vehicleType')
    .isIn(['economy', 'premium', 'luxury', 'suv'])
    .withMessage('Valid vehicle type is required'),
  
  body('passengerCount')
    .isInt({ min: 1, max: 6 })
    .withMessage('Passenger count must be between 1 and 6'),
  
  body('distance')
    .isFloat({ min: 0.1 })
    .withMessage('Valid distance is required'),
  
  body('estimatedDuration')
    .isInt({ min: 1 })
    .withMessage('Valid estimated duration is required'),
  
  body('fare.totalFare')
    .isFloat({ min: 0 })
    .withMessage('Valid total fare is required'),
  
  body('payment.method')
    .isIn(['stripe', 'razorpay', 'cash'])
    .withMessage('Valid payment method is required'),
  
  handleValidationErrors,
]

// Fare calculation validation
const validateFareCalculation = [
  body('pickup.coordinates.lat')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Valid pickup latitude is required'),
  
  body('pickup.coordinates.lng')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Valid pickup longitude is required'),
  
  body('dropoff.coordinates.lat')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Valid dropoff latitude is required'),
  
  body('dropoff.coordinates.lng')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Valid dropoff longitude is required'),
  
  body('vehicleType')
    .isIn(['economy', 'premium', 'luxury', 'suv'])
    .withMessage('Valid vehicle type is required'),
  
  body('distance')
    .isFloat({ min: 0.1 })
    .withMessage('Valid distance is required'),
  
  handleValidationErrors,
]

// Payment validation
const validatePayment = [
  body('bookingId')
    .notEmpty()
    .withMessage('Booking ID is required'),
  
  body('amount')
    .isFloat({ min: 0 })
    .withMessage('Valid amount is required'),
  
  body('paymentMethod')
    .isIn(['stripe', 'razorpay'])
    .withMessage('Valid payment method is required'),
  
  handleValidationErrors,
]

// Update booking status validation
const validateBookingStatusUpdate = [
  param('id')
    .isMongoId()
    .withMessage('Valid booking ID is required'),
  
  body('status')
    .isIn(['pending', 'confirmed', 'driver_assigned', 'driver_arrived', 'in_progress', 'completed', 'cancelled'])
    .withMessage('Valid status is required'),
  
  handleValidationErrors,
]

// Rating validation
const validateRating = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  
  body('feedback')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Feedback must not exceed 500 characters'),
  
  handleValidationErrors,
]

// Profile update validation
const validateProfileUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  
  body('phone')
    .optional()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please provide a valid Indian phone number'),
  
  body('preferences.preferredVehicleType')
    .optional()
    .isIn(['economy', 'premium', 'luxury', 'suv'])
    .withMessage('Valid vehicle type is required'),
  
  handleValidationErrors,
]

// Admin query validation
const validateAdminQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  query('status')
    .optional()
    .isIn(['pending', 'confirmed', 'driver_assigned', 'driver_arrived', 'in_progress', 'completed', 'cancelled'])
    .withMessage('Valid status is required'),
  
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Valid start date is required'),
  
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('Valid end date is required'),
  
  handleValidationErrors,
]

module.exports = {
  handleValidationErrors,
  validateUserRegistration,
  validateUserLogin,
  validateBookingCreation,
  validateFareCalculation,
  validatePayment,
  validateBookingStatusUpdate,
  validateRating,
  validateProfileUpdate,
  validateAdminQuery,
}
