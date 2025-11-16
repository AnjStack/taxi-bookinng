const Booking = require('../models/Booking')
const Vehicle = require('../models/Vehicle')
const User = require('../models/User')
const axios = require('axios')

// @desc    Calculate fare for a trip
// @route   POST /api/booking/calculate-fare
// @access  Private
const calculateFare = async (req, res, next) => {
  try {
    const { pickup, dropoff, vehicleType, distance, estimatedDuration } = req.body

    // Get vehicle pricing
    const vehicle = await Vehicle.findOne({ type: vehicleType })
    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle type not found',
      })
    }

    // Check if it's peak hour (simplified logic)
    const currentHour = new Date().getHours()
    const isPeakHour = (currentHour >= 7 && currentHour <= 10) || (currentHour >= 17 && currentHour <= 20)

    // Calculate fare using vehicle method
    const fareCalculation = vehicle.calculateFare(distance, estimatedDuration, { isPeakHour })

    // Add additional charges
    const tax = Math.round(fareCalculation.totalFare * 0.05) // 5% tax
    const finalFare = fareCalculation.totalFare + tax

    res.status(200).json({
      success: true,
      data: {
        distance: Math.round(distance * 10) / 10, // Round to 1 decimal
        estimatedDuration,
        vehicleType,
        baseFare: fareCalculation.baseFare,
        distanceFare: fareCalculation.distanceFare,
        timeFare: fareCalculation.timeFare,
        surgeMultiplier: fareCalculation.surgeMultiplier,
        tax,
        totalFare: finalFare,
        breakdown: {
          ...fareCalculation.breakdown,
          tax,
        },
        isPeakHour,
      },
    })
  } catch (error) {
    console.error('Fare calculation error:', error)
    res.status(500).json({
      success: false,
      message: 'Error calculating fare',
    })
  }
}

// @desc    Create new booking
// @route   POST /api/booking
// @access  Private
const createBooking = async (req, res, next) => {
  try {
    const bookingData = {
      ...req.body,
      user: req.user._id,
    }

    // Validate vehicle type exists
    const vehicle = await Vehicle.findOne({ type: bookingData.vehicleType })
    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle type not found',
      })
    }

    // Create booking
    const booking = await Booking.create(bookingData)

    // Populate user details
    await booking.populate('user', 'name email phone')

    // Update vehicle stats
    await vehicle.updateStats()

    res.status(201).json({
      success: true,
      data: booking,
      message: 'Booking created successfully',
    })
  } catch (error) {
    console.error('Create booking error:', error)
    res.status(500).json({
      success: false,
      message: 'Error creating booking',
    })
  }
}

// @desc    Get user bookings
// @route   GET /api/booking
// @access  Private
const getBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query

    // Build query
    const query = { user: req.user._id }
    if (status) {
      query.status = status
    }

    // Pagination
    const skip = (page - 1) * limit
    const total = await Booking.countDocuments(query)

    const bookings = await Booking.find(query)
      .populate('driver', 'name phone driverInfo.rating driverInfo.vehicleInfo')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))

    res.status(200).json({
      success: true,
      count: bookings.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: bookings,
    })
  } catch (error) {
    console.error('Get bookings error:', error)
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
    })
  }
}

// @desc    Get single booking
// @route   GET /api/booking/:id
// @access  Private
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('driver', 'name phone driverInfo')

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      })
    }

    // Check if user owns the booking or is admin
    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this booking',
      })
    }

    res.status(200).json({
      success: true,
      data: booking,
    })
  } catch (error) {
    console.error('Get booking error:', error)
    res.status(500).json({
      success: false,
      message: 'Error fetching booking',
    })
  }
}

// @desc    Update booking status
// @route   PUT /api/booking/:id/status
// @access  Private
const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body
    const booking = await Booking.findById(req.params.id)

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      })
    }

    // Check authorization
    const isOwner = booking.user.toString() === req.user._id.toString()
    const isDriver = booking.driver && booking.driver.toString() === req.user._id.toString()
    const isAdmin = req.user.role === 'admin'

    if (!isOwner && !isDriver && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this booking',
      })
    }

    // Update status using booking method
    booking.updateStatus(status, req.user.role)
    await booking.save()

    res.status(200).json({
      success: true,
      data: booking,
      message: 'Booking status updated successfully',
    })
  } catch (error) {
    console.error('Update booking status error:', error)
    res.status(500).json({
      success: false,
      message: 'Error updating booking status',
    })
  }
}

// @desc    Cancel booking
// @route   PUT /api/booking/:id/cancel
// @access  Private
const cancelBooking = async (req, res, next) => {
  try {
    const { reason } = req.body
    const booking = await Booking.findById(req.params.id)

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      })
    }

    // Check if user can cancel
    const isOwner = booking.user.toString() === req.user._id.toString()
    const isDriver = booking.driver && booking.driver.toString() === req.user._id.toString()
    const isAdmin = req.user.role === 'admin'

    if (!isOwner && !isDriver && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking',
      })
    }

    // Check if booking can be cancelled
    if (['completed', 'cancelled'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: 'Booking cannot be cancelled',
      })
    }

    // Cancel booking
    booking.updateStatus('cancelled', req.user.role)
    booking.cancellationReason = reason
    await booking.save()

    res.status(200).json({
      success: true,
      data: booking,
      message: 'Booking cancelled successfully',
    })
  } catch (error) {
    console.error('Cancel booking error:', error)
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
    })
  }
}

// @desc    Rate booking
// @route   POST /api/booking/:id/rate
// @access  Private
const rateBooking = async (req, res, next) => {
  try {
    const { rating, feedback } = req.body
    const booking = await Booking.findById(req.params.id)

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      })
    }

    // Check if booking is completed
    if (booking.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Can only rate completed bookings',
      })
    }

    // Check if user is the booking owner
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to rate this booking',
      })
    }

    // Check if already rated
    if (booking.userRating.rating) {
      return res.status(400).json({
        success: false,
        message: 'Booking already rated',
      })
    }

    // Add rating
    booking.userRating = {
      rating,
      feedback,
      ratedAt: new Date(),
    }
    await booking.save()

    // Update driver rating if driver exists
    if (booking.driver) {
      const driver = await User.findById(booking.driver)
      if (driver && driver.driverInfo) {
        const currentRating = driver.driverInfo.rating || 5
        const totalRides = driver.driverInfo.totalRides || 0
        const newRating = ((currentRating * totalRides) + rating) / (totalRides + 1)
        
        driver.driverInfo.rating = Math.round(newRating * 10) / 10
        driver.driverInfo.totalRides = totalRides + 1
        await driver.save()
      }
    }

    res.status(200).json({
      success: true,
      data: booking,
      message: 'Booking rated successfully',
    })
  } catch (error) {
    console.error('Rate booking error:', error)
    res.status(500).json({
      success: false,
      message: 'Error rating booking',
    })
  }
}

module.exports = {
  calculateFare,
  createBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  rateBooking,
}
