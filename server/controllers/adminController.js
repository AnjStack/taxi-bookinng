const Booking = require('../models/Booking')
const User = require('../models/User')
const Vehicle = require('../models/Vehicle')

// @desc    Get all bookings (admin)
// @route   GET /api/admin/bookings
// @access  Private/Admin
const getAllBookings = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      startDate,
      endDate,
      search,
    } = req.query

    // Build query
    const query = {}
    
    if (status) {
      query.status = status
    }
    
    if (startDate || endDate) {
      query.createdAt = {}
      if (startDate) query.createdAt.$gte = new Date(startDate)
      if (endDate) query.createdAt.$lte = new Date(endDate)
    }

    // Search functionality
    if (search) {
      query.$or = [
        { bookingId: { $regex: search, $options: 'i' } },
        { 'pickup.address': { $regex: search, $options: 'i' } },
        { 'dropoff.address': { $regex: search, $options: 'i' } },
      ]
    }

    // Pagination
    const skip = (page - 1) * limit
    const total = await Booking.countDocuments(query)

    const bookings = await Booking.find(query)
      .populate('user', 'name email phone')
      .populate('driver', 'name email phone driverInfo.rating')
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
    console.error('Get all bookings error:', error)
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
    })
  }
}

// @desc    Get booking statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getBookingStats = async (req, res, next) => {
  try {
    // Get current date ranges
    const today = new Date()
    const startOfDay = new Date(today.setHours(0, 0, 0, 0))
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()))
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    const startOfYear = new Date(today.getFullYear(), 0, 1)

    // Total bookings
    const totalBookings = await Booking.countDocuments()
    
    // Bookings by status
    const bookingsByStatus = await Booking.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ])

    // Revenue statistics
    const revenueStats = await Booking.aggregate([
      {
        $match: {
          'payment.status': 'completed',
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$fare.totalFare' },
          averageOrderValue: { $avg: '$fare.totalFare' },
          totalCompletedBookings: { $sum: 1 },
        },
      },
    ])

    // Daily bookings (last 7 days)
    const dailyBookings = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          count: { $sum: 1 },
          revenue: {
            $sum: {
              $cond: [
                { $eq: ['$payment.status', 'completed'] },
                '$fare.totalFare',
                0,
              ],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ])

    // Vehicle type popularity
    const vehicleTypeStats = await Booking.aggregate([
      {
        $group: {
          _id: '$vehicleType',
          count: { $sum: 1 },
          revenue: {
            $sum: {
              $cond: [
                { $eq: ['$payment.status', 'completed'] },
                '$fare.totalFare',
                0,
              ],
            },
          },
        },
      },
      { $sort: { count: -1 } },
    ])

    // User statistics
    const totalUsers = await User.countDocuments({ role: 'user' })
    const totalDrivers = await User.countDocuments({ role: 'driver' })
    const activeDrivers = await User.countDocuments({
      role: 'driver',
      'driverInfo.isOnline': true,
    })

    // Recent bookings
    const recentBookings = await Booking.find()
      .populate('user', 'name email')
      .populate('driver', 'name email')
      .sort({ createdAt: -1 })
      .limit(10)

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalBookings,
          totalUsers,
          totalDrivers,
          activeDrivers,
          totalRevenue: revenueStats[0]?.totalRevenue || 0,
          averageOrderValue: revenueStats[0]?.averageOrderValue || 0,
        },
        bookingsByStatus: bookingsByStatus.reduce((acc, item) => {
          acc[item._id] = item.count
          return acc
        }, {}),
        dailyBookings,
        vehicleTypeStats,
        recentBookings,
      },
    })
  } catch (error) {
    console.error('Get booking stats error:', error)
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
    })
  }
}

// @desc    Update booking (admin)
// @route   PUT /api/admin/bookings/:id
// @access  Private/Admin
const updateBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    ).populate('user', 'name email phone')
     .populate('driver', 'name email phone')

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      })
    }

    res.status(200).json({
      success: true,
      data: booking,
      message: 'Booking updated successfully',
    })
  } catch (error) {
    console.error('Update booking error:', error)
    res.status(500).json({
      success: false,
      message: 'Error updating booking',
    })
  }
}

// @desc    Delete booking (admin)
// @route   DELETE /api/admin/bookings/:id
// @access  Private/Admin
const deleteBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      })
    }

    await booking.deleteOne()

    res.status(200).json({
      success: true,
      message: 'Booking deleted successfully',
    })
  } catch (error) {
    console.error('Delete booking error:', error)
    res.status(500).json({
      success: false,
      message: 'Error deleting booking',
    })
  }
}

// @desc    Get all users (admin)
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query

    // Build query
    const query = {}
    if (role) {
      query.role = role
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ]
    }

    // Pagination
    const skip = (page - 1) * limit
    const total = await User.countDocuments(query)

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: users,
    })
  } catch (error) {
    console.error('Get all users error:', error)
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
    })
  }
}

// @desc    Update user (admin)
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
const updateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    ).select('-password')

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    res.status(200).json({
      success: true,
      data: user,
      message: 'User updated successfully',
    })
  } catch (error) {
    console.error('Update user error:', error)
    res.status(500).json({
      success: false,
      message: 'Error updating user',
    })
  }
}

// @desc    Delete user (admin)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    await user.deleteOne()

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    })
  } catch (error) {
    console.error('Delete user error:', error)
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
    })
  }
}

module.exports = {
  getAllBookings,
  getBookingStats,
  updateBooking,
  deleteBooking,
  getAllUsers,
  updateUser,
  deleteUser,
}
