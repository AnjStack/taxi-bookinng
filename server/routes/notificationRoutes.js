const express = require('express')
const router = express.Router()
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount,
  deleteNotification,
  updateNotificationSettings,
} = require('../controllers/notificationController')
const { protect } = require('../middleware/authMiddleware')

// All routes are protected
router.use(protect)

// Get user notifications
router.get('/', getNotifications)

// Get unread count
router.get('/unread-count', getUnreadCount)

// Mark notification as read
router.put('/:id/read', markAsRead)

// Mark all notifications as read
router.put('/mark-all-read', markAllAsRead)

// Delete notification
router.delete('/:id', deleteNotification)

// Update notification settings
router.put('/settings', updateNotificationSettings)

module.exports = router
