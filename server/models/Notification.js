const mongoose = require('mongoose')

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  
  type: {
    type: String,
    enum: [
      'booking_confirmed',
      'driver_assigned',
      'driver_arrived',
      'trip_started',
      'trip_completed',
      'payment_received',
      'booking_cancelled',
      'promotion',
      'loyalty_reward',
      'referral_bonus',
      'system_update',
    ],
    required: true,
  },
  
  title: {
    type: String,
    required: true,
    maxlength: 100,
  },
  
  message: {
    type: String,
    required: true,
    maxlength: 500,
  },
  
  data: {
    bookingId: String,
    driverId: String,
    amount: Number,
    actionUrl: String,
    imageUrl: String,
  },
  
  channels: {
    push: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      deviceTokens: [String],
      response: mongoose.Schema.Types.Mixed,
    },
    email: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      emailAddress: String,
      response: mongoose.Schema.Types.Mixed,
    },
    sms: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      phoneNumber: String,
      response: mongoose.Schema.Types.Mixed,
    },
  },
  
  status: {
    type: String,
    enum: ['pending', 'sent', 'delivered', 'failed', 'read'],
    default: 'pending',
  },
  
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal',
  },
  
  scheduledFor: {
    type: Date,
    default: Date.now,
  },
  
  readAt: Date,
  
  metadata: {
    platform: String,
    userAgent: String,
    ipAddress: String,
  },
}, {
  timestamps: true,
})

// Indexes
notificationSchema.index({ recipient: 1, createdAt: -1 })
notificationSchema.index({ type: 1 })
notificationSchema.index({ status: 1 })
notificationSchema.index({ scheduledFor: 1 })

// Mark notification as read
notificationSchema.methods.markAsRead = function() {
  this.status = 'read'
  this.readAt = new Date()
  return this.save()
}

// Send push notification
notificationSchema.methods.sendPushNotification = async function(deviceTokens = []) {
  try {
    // This would integrate with Firebase FCM or similar service
    // For now, we'll just mark as sent
    this.channels.push.sent = true
    this.channels.push.sentAt = new Date()
    this.channels.push.deviceTokens = deviceTokens
    this.status = 'sent'
    
    console.log(`Push notification sent to ${deviceTokens.length} devices: ${this.title}`)
    
    return await this.save()
  } catch (error) {
    this.status = 'failed'
    this.channels.push.response = { error: error.message }
    await this.save()
    throw error
  }
}

// Send email notification
notificationSchema.methods.sendEmailNotification = async function(emailAddress) {
  try {
    // This would integrate with nodemailer or email service
    this.channels.email.sent = true
    this.channels.email.sentAt = new Date()
    this.channels.email.emailAddress = emailAddress
    this.status = 'sent'
    
    console.log(`Email notification sent to ${emailAddress}: ${this.title}`)
    
    return await this.save()
  } catch (error) {
    this.status = 'failed'
    this.channels.email.response = { error: error.message }
    await this.save()
    throw error
  }
}

// Send SMS notification
notificationSchema.methods.sendSMSNotification = async function(phoneNumber) {
  try {
    // This would integrate with Twilio or SMS service
    this.channels.sms.sent = true
    this.channels.sms.sentAt = new Date()
    this.channels.sms.phoneNumber = phoneNumber
    this.status = 'sent'
    
    console.log(`SMS notification sent to ${phoneNumber}: ${this.title}`)
    
    return await this.save()
  } catch (error) {
    this.status = 'failed'
    this.channels.sms.response = { error: error.message }
    await this.save()
    throw error
  }
}

// Static method to create and send notification
notificationSchema.statics.createAndSend = async function(notificationData) {
  const notification = new this(notificationData)
  await notification.save()
  
  // Send based on user preferences
  const user = await mongoose.model('User').findById(notification.recipient)
  if (!user) throw new Error('User not found')
  
  const promises = []
  
  // Send push notification if enabled
  if (user.notifications?.push?.enabled) {
    // In a real app, you'd get device tokens from a separate collection
    promises.push(notification.sendPushNotification([]))
  }
  
  // Send email if enabled
  if (user.notifications?.email?.enabled) {
    promises.push(notification.sendEmailNotification(user.email))
  }
  
  // Send SMS if enabled
  if (user.notifications?.sms?.enabled) {
    promises.push(notification.sendSMSNotification(user.phone))
  }
  
  await Promise.allSettled(promises)
  return notification
}

// Static method to get user notifications
notificationSchema.statics.getUserNotifications = function(userId, options = {}) {
  const { page = 1, limit = 20, unreadOnly = false } = options
  const skip = (page - 1) * limit
  
  const query = { recipient: userId }
  if (unreadOnly) {
    query.status = { $ne: 'read' }
  }
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
}

// Static method to mark all as read
notificationSchema.statics.markAllAsRead = function(userId) {
  return this.updateMany(
    { recipient: userId, status: { $ne: 'read' } },
    { status: 'read', readAt: new Date() }
  )
}

// Static method to get unread count
notificationSchema.statics.getUnreadCount = function(userId) {
  return this.countDocuments({
    recipient: userId,
    status: { $ne: 'read' }
  })
}

// Static method to clean old notifications
notificationSchema.statics.cleanOldNotifications = function(daysOld = 30) {
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - daysOld)
  
  return this.deleteMany({
    createdAt: { $lt: cutoffDate },
    status: 'read'
  })
}

module.exports = mongoose.model('Notification', notificationSchema)
