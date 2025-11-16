const Booking = require('../../models/Booking')
const User = require('../../models/User')

describe('Booking Model', () => {
  let user
  
  beforeEach(async () => {
    user = await global.testUtils.createTestUser()
  })
  
  describe('Booking Creation', () => {
    it('should create a booking with valid data', async () => {
      const bookingData = {
        user: user._id,
        pickup: {
          address: 'Test Pickup',
          coordinates: { lat: 12.9716, lng: 77.5946 },
        },
        dropoff: {
          address: 'Test Dropoff',
          coordinates: { lat: 12.9716, lng: 77.5946 },
        },
        vehicleType: 'economy',
        distance: 5,
        estimatedDuration: 20,
        fare: {
          baseFare: 50,
          distanceFare: 25,
          totalFare: 75,
        },
        payment: {
          method: 'stripe',
        },
      }
      
      const booking = await Booking.create(bookingData)
      
      expect(booking.user.toString()).toBe(user._id.toString())
      expect(booking.vehicleType).toBe('economy')
      expect(booking.status).toBe('pending')
      expect(booking.bookingId).toMatch(/^TXB[A-Z0-9]+$/)
    })
    
    it('should generate unique booking ID', async () => {
      const booking1 = await global.testUtils.createTestBooking({ user: user._id })
      const booking2 = await global.testUtils.createTestBooking({ user: user._id })
      
      expect(booking1.bookingId).not.toBe(booking2.bookingId)
    })
  })
  
  describe('Booking Methods', () => {
    let booking
    
    beforeEach(async () => {
      booking = await global.testUtils.createTestBooking({ user: user._id })
    })
    
    it('should calculate total fare', () => {
      booking.fare = {
        baseFare: 50,
        distanceFare: 30,
        timeFare: 10,
        surcharge: 5,
        discount: 10,
        tax: 8,
      }
      
      const totalFare = booking.calculateTotalFare()
      expect(totalFare).toBe(93) // 50 + 30 + 10 + 5 + 8 - 10
    })
    
    it('should update booking status with timestamps', () => {
      booking.updateStatus('in_progress')
      expect(booking.status).toBe('in_progress')
      expect(booking.startTime).toBeDefined()
      
      booking.updateStatus('completed')
      expect(booking.status).toBe('completed')
      expect(booking.endTime).toBeDefined()
      expect(booking.actualDuration).toBeDefined()
    })
    
    it('should handle cancellation', () => {
      booking.updateStatus('cancelled', 'user')
      expect(booking.status).toBe('cancelled')
      expect(booking.cancelledAt).toBeDefined()
      expect(booking.cancelledBy).toBe('user')
    })
  })
  
  describe('Recurring Bookings', () => {
    let booking
    
    beforeEach(async () => {
      booking = await global.testUtils.createTestBooking({
        user: user._id,
        recurring: {
          isRecurring: true,
          frequency: 'weekly',
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        },
      })
    })
    
    it('should create next recurring booking', () => {
      const nextBooking = booking.createNextRecurringBooking()
      
      expect(nextBooking).toBeDefined()
      expect(nextBooking.recurring.parentBookingId.toString()).toBe(booking._id.toString())
      expect(nextBooking.status).toBe('pending')
    })
    
    it('should calculate next recurring date', () => {
      const originalDate = new Date()
      booking.scheduledFor = originalDate
      booking.recurring.nextBookingDate = originalDate
      
      booking.calculateNextRecurringDate()
      
      const expectedDate = new Date(originalDate)
      expectedDate.setDate(expectedDate.getDate() + 7) // weekly
      
      expect(booking.recurring.nextBookingDate.getTime()).toBeCloseTo(expectedDate.getTime(), -3)
    })
    
    it('should stop recurring when end date is reached', () => {
      booking.recurring.endDate = new Date(Date.now() - 24 * 60 * 60 * 1000) // yesterday
      booking.calculateNextRecurringDate()
      
      expect(booking.recurring.isRecurring).toBe(false)
      expect(booking.recurring.nextBookingDate).toBeNull()
    })
  })
  
  describe('Ride Sharing', () => {
    let booking
    
    beforeEach(async () => {
      booking = await global.testUtils.createTestBooking({
        user: user._id,
        rideSharing: {
          isShared: true,
          maxPassengers: 3,
          currentPassengers: 1,
          costPerPerson: 25,
        },
      })
    })
    
    it('should allow joining ride share', async () => {
      const otherUser = await global.testUtils.createTestUser({
        email: 'other@example.com',
        phone: '9876543211',
      })
      
      const result = booking.joinRideShare(
        otherUser._id,
        'Other Pickup Address',
        'Other Dropoff Address'
      )
      
      expect(result).toBe(true)
      expect(booking.rideSharing.currentPassengers).toBe(2)
      expect(booking.rideSharing.sharedWith).toHaveLength(1)
    })
    
    it('should not allow joining when full', async () => {
      booking.rideSharing.currentPassengers = 3
      booking.rideSharing.maxPassengers = 3
      
      const otherUser = await global.testUtils.createTestUser({
        email: 'other@example.com',
        phone: '9876543211',
      })
      
      const result = booking.joinRideShare(
        otherUser._id,
        'Other Pickup Address',
        'Other Dropoff Address'
      )
      
      expect(result).toBe(false)
    })
  })
  
  describe('Static Methods', () => {
    beforeEach(async () => {
      // Create some test bookings
      await global.testUtils.createTestBooking({
        user: user._id,
        status: 'pending',
      })
      await global.testUtils.createTestBooking({
        user: user._id,
        status: 'completed',
      })
    })
    
    it('should get bookings by status', async () => {
      const pendingBookings = await Booking.getBookingsByStatus('pending')
      const completedBookings = await Booking.getBookingsByStatus('completed')
      
      expect(pendingBookings).toHaveLength(1)
      expect(completedBookings).toHaveLength(1)
    })
    
    it('should get user bookings', async () => {
      const userBookings = await Booking.getUserBookings(user._id)
      expect(userBookings).toHaveLength(2)
    })
    
    it('should get scheduled bookings for date', async () => {
      const today = new Date()
      await global.testUtils.createTestBooking({
        user: user._id,
        isScheduled: true,
        scheduledFor: today,
        status: 'confirmed',
      })
      
      const scheduledBookings = await Booking.getScheduledBookings(today)
      expect(scheduledBookings).toHaveLength(1)
    })
  })
})
