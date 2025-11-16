const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server')

let mongoServer

// Setup test database
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create()
  const mongoUri = mongoServer.getUri()
  
  await mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
})

// Clean up after each test
afterEach(async () => {
  const collections = mongoose.connection.collections
  for (const key in collections) {
    const collection = collections[key]
    await collection.deleteMany({})
  }
})

// Cleanup after all tests
afterAll(async () => {
  await mongoose.connection.dropDatabase()
  await mongoose.connection.close()
  await mongoServer.stop()
})

// Global test utilities
global.testUtils = {
  createTestUser: async (userData = {}) => {
    const User = require('../models/User')
    const defaultUser = {
      name: 'Test User',
      email: 'test@example.com',
      phone: '9876543210',
      password: 'password123',
      ...userData,
    }
    return await User.create(defaultUser)
  },
  
  createTestBooking: async (bookingData = {}) => {
    const Booking = require('../models/Booking')
    const defaultBooking = {
      pickup: {
        address: 'Test Pickup Address',
        coordinates: { lat: 12.9716, lng: 77.5946 },
      },
      dropoff: {
        address: 'Test Dropoff Address',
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
      ...bookingData,
    }
    return await Booking.create(defaultBooking)
  },
  
  generateAuthToken: (user) => {
    const jwt = require('jsonwebtoken')
    return jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'test-secret', {
      expiresIn: '1d',
    })
  },
}
