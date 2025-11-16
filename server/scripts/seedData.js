const mongoose = require('mongoose')
const dotenv = require('dotenv')
const Vehicle = require('../models/Vehicle')
const User = require('../models/User')

// Load env vars
dotenv.config()

// Connect to database
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    console.log(`MongoDB Connected: ${conn.connection.host}`)
  } catch (error) {
    console.error(error)
    process.exit(1)
  }
}

// Vehicle data
const vehicles = [
  {
    type: 'economy',
    name: 'Economy',
    description: 'Affordable rides for everyday travel',
    capacity: 4,
    pricing: {
      baseFare: 50,
      baseRate: 10,
      timeRate: 1,
      minimumFare: 80,
      cancellationFee: 20,
      surgeMultiplier: 1,
      peakHours: [
        { start: '07:00', end: '10:00', multiplier: 1.3 },
        { start: '17:00', end: '20:00', multiplier: 1.3 },
      ],
    },
    features: ['AC', 'Music'],
    specifications: {
      fuelType: 'petrol',
      transmission: 'manual',
      airConditioning: true,
      luggage: { small: 2, large: 1 },
    },
    availability: {
      isActive: true,
      operatingHours: { start: '00:00', end: '23:59' },
      operatingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    },
    icon: '🚗',
    estimatedArrival: { min: 2, max: 5 },
  },
  {
    type: 'premium',
    name: 'Premium',
    description: 'Comfortable rides with extra space',
    capacity: 4,
    pricing: {
      baseFare: 80,
      baseRate: 15,
      timeRate: 1.5,
      minimumFare: 120,
      cancellationFee: 30,
      surgeMultiplier: 1,
      peakHours: [
        { start: '07:00', end: '10:00', multiplier: 1.3 },
        { start: '17:00', end: '20:00', multiplier: 1.3 },
      ],
    },
    features: ['AC', 'Music', 'WiFi', 'Water'],
    specifications: {
      fuelType: 'petrol',
      transmission: 'automatic',
      airConditioning: true,
      luggage: { small: 3, large: 2 },
    },
    availability: {
      isActive: true,
      operatingHours: { start: '00:00', end: '23:59' },
      operatingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    },
    icon: '🚙',
    estimatedArrival: { min: 3, max: 7 },
  },
  {
    type: 'luxury',
    name: 'Luxury',
    description: 'Premium experience with luxury vehicles',
    capacity: 4,
    pricing: {
      baseFare: 150,
      baseRate: 25,
      timeRate: 2,
      minimumFare: 200,
      cancellationFee: 50,
      surgeMultiplier: 1,
      peakHours: [
        { start: '07:00', end: '10:00', multiplier: 1.2 },
        { start: '17:00', end: '20:00', multiplier: 1.2 },
      ],
    },
    features: ['AC', 'Music', 'WiFi', 'Water', 'Snacks', 'Leather Seats'],
    specifications: {
      fuelType: 'petrol',
      transmission: 'automatic',
      airConditioning: true,
      luggage: { small: 3, large: 2 },
    },
    availability: {
      isActive: true,
      operatingHours: { start: '06:00', end: '23:00' },
      operatingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    },
    icon: '🏎️',
    estimatedArrival: { min: 5, max: 10 },
  },
  {
    type: 'suv',
    name: 'SUV',
    description: 'Spacious rides for groups and families',
    capacity: 6,
    pricing: {
      baseFare: 120,
      baseRate: 20,
      timeRate: 1.8,
      minimumFare: 160,
      cancellationFee: 40,
      surgeMultiplier: 1,
      peakHours: [
        { start: '07:00', end: '10:00', multiplier: 1.3 },
        { start: '17:00', end: '20:00', multiplier: 1.3 },
      ],
    },
    features: ['AC', 'Music', 'Extra Space'],
    specifications: {
      fuelType: 'diesel',
      transmission: 'automatic',
      airConditioning: true,
      luggage: { small: 4, large: 3 },
    },
    availability: {
      isActive: true,
      operatingHours: { start: '00:00', end: '23:59' },
      operatingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    },
    icon: '🚐',
    estimatedArrival: { min: 4, max: 8 },
  },
]

// Admin user data
const adminUser = {
  name: 'Admin User',
  email: 'admin@taxigo.com',
  phone: '9876543210',
  password: 'admin123',
  role: 'admin',
  isVerified: true,
}

// Sample driver data
const sampleDriver = {
  name: 'John Driver',
  email: 'driver@taxigo.com',
  phone: '9876543211',
  password: 'driver123',
  role: 'driver',
  isVerified: true,
  driverInfo: {
    licenseNumber: 'DL1234567890',
    vehicleInfo: {
      make: 'Maruti',
      model: 'Swift',
      year: 2020,
      color: 'White',
      plateNumber: 'DL01AB1234',
      vehicleType: 'economy',
    },
    rating: 4.8,
    totalRides: 150,
    isOnline: true,
    currentLocation: {
      type: 'Point',
      coordinates: [77.2090, 28.6139], // [longitude, latitude] for Delhi
    },
  },
}

// Seed function
const seedData = async () => {
  try {
    await connectDB()

    // Clear existing data
    console.log('Clearing existing data...')
    await Vehicle.deleteMany()
    await User.deleteMany({ role: { $in: ['admin', 'driver'] } })

    // Insert vehicles
    console.log('Seeding vehicles...')
    await Vehicle.insertMany(vehicles)
    console.log('✅ Vehicles seeded successfully')

    // Insert admin user
    console.log('Creating admin user...')
    await User.create(adminUser)
    console.log('✅ Admin user created successfully')

    // Insert sample driver
    console.log('Creating sample driver...')
    await User.create(sampleDriver)
    console.log('✅ Sample driver created successfully')

    console.log('🎉 Database seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Error seeding database:', error)
    process.exit(1)
  }
}

// Run seeder
if (require.main === module) {
  seedData()
}

module.exports = seedData
