const asyncHandler = require('express-async-handler')
const Notification = require('../models/Notification')
const User = require('../models/User')

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
const getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, unreadOnly = false } = req.query
  
  const notifications = await Notification.getUserNotifications(
    req.user._id, 
    { page: parseInt(page), limit: parseInt(limit), unreadOnly: unreadOnly === 'true' }
  )
  
  const total = await Notification.countDocuments({ recipient: req.user._id })
  const unreadCount = await Notification.getUnreadCount(req.user._id)
  
  res.json({
    success: true,
    data: notifications,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
    unreadCount,
  })
})

// @desc    Get unread notifications count
// @route   GET /api/notifications/unread-count
// @access  Private
const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.getUnreadCount(req.user._id)
  
  res.json({
    success: true,
    data: { count },
  })
})

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    recipient: req.user._id,
  })
  
  if (!notification) {
    res.status(404)
    throw new Error('Notification not found')
  }
  
  await notification.markAsRead()
  
  res.json({
    success: true,
    message: 'Notification marked as read',
  })
})

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/mark-all-read
// @access  Private
const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.markAllAsRead(req.user._id)
  
  res.json({
    success: true,
    message: 'All notifications marked as read',
  })
})

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    recipient: req.user._id,
  })
  
  if (!notification) {
    res.status(404)
    throw new Error('Notification not found')
  }
  
  await notification.deleteOne()
  
  res.json({
    success: true,
    message: 'Notification deleted',
  })
})

// @desc    Update notification settings
// @route   PUT /api/notifications/settings
// @access  Private
const updateNotificationSettings = asyncHandler(async (req, res) => {
  const { push, email, sms } = req.body
  
  const user = await User.findById(req.user._id)
  
  if (push) {
    user.notifications.push = { ...user.notifications.push, ...push }
  }
  
  if (email) {
    user.notifications.email = { ...user.notifications.email, ...email }
  }
  
  if (sms) {
    user.notifications.sms = { ...user.notifications.sms, ...sms }
  }
  
  await user.save()
  
  res.json({
    success: true,
    message: 'Notification settings updated',
    data: user.notifications,
  })
})

// Helper function to create and send notification
const createNotification = async (notificationData) => {
  try {
    const notification = await Notification.createAndSend(notificationData)
    return notification
  } catch (error) {
    console.error('Error creating notification:', error)
    throw error
  }
}

// Helper function to send booking notifications
const sendBookingNotification = async (bookingId, type, userId, additionalData = {}) => {
  const notificationMessages = {
    booking_confirmed: {
      title: 'Booking Confirmed',
      message: 'Your taxi booking has been confirmed. We are finding a driver for you.',
    },
    driver_assigned: {
      title: 'Driver Assigned',
      message: `Driver ${additionalData.driverName} has been assigned to your booking.`,
    },
    driver_arrived: {
      title: 'Driver Arrived',
      message: 'Your driver has arrived at the pickup location.',
    },
    trip_started: {
      title: 'Trip Started',
      message: 'Your trip has started. Have a safe journey!',
    },
    trip_completed: {
      title: 'Trip Completed',
      message: 'Your trip has been completed. Thank you for using our service!',
    },
    booking_cancelled: {
      title: 'Booking Cancelled',
      message: 'Your booking has been cancelled.',
    },
  }
  
  const messageData = notificationMessages[type]
  if (!messageData) return
  
  await createNotification({
    recipient: userId,
    type,
    title: messageData.title,
    message: messageData.message,
    data: {
      bookingId,
      ...additionalData,
    },
    priority: ['driver_arrived', 'trip_started'].includes(type) ? 'high' : 'normal',
  })
}

module.exports = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  updateNotificationSettings,
  createNotification,
  sendBookingNotification,
}
