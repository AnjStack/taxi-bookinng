const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const compression = require('compression')
const rateLimit = require('express-rate-limit')
const dotenv = require('dotenv')
const http = require('http')
const socketIo = require('socket.io')
const connectDB = require('./config/database')
const { errorHandler, notFound } = require('./middleware/errorMiddleware')

// Load environment variables
dotenv.config()

// Connect to database
connectDB()

const app = express()

// Security middleware
app.use(helmet())

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
})
app.use('/api/', limiter)

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}))

// Body parsing middleware
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Compression middleware
app.use(compression())

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  })
})

// API Routes
app.use('/api/auth', require('./routes/authRoutes'))
app.use('/api/booking', require('./routes/bookingRoutes'))
app.use('/api/vehicles', require('./routes/vehicleRoutes'))
app.use('/api/payment', require('./routes/paymentRoutes'))
app.use('/api/admin', require('./routes/adminRoutes'))
app.use('/api/notifications', require('./routes/notificationRoutes'))
app.use('/api/promotions', require('./routes/promotionRoutes'))
app.use('/api/loyalty', require('./routes/loyaltyRoutes'))

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static('public'))
  
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'public', 'index.html'))
  })
}

// Error handling middleware
app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000

// Create HTTP server
const server = http.createServer(app)

// Initialize Socket.io
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
})

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`🔌 User connected: ${socket.id}`)

  // Join booking room
  socket.on('join-booking', (bookingId) => {
    socket.join(`booking-${bookingId}`)
    console.log(`📱 User ${socket.id} joined booking room: ${bookingId}`)
  })

  // Join driver room
  socket.on('join-driver', (driverId) => {
    socket.join(`driver-${driverId}`)
    console.log(`🚗 Driver ${socket.id} joined driver room: ${driverId}`)
  })

  // Handle location updates from drivers
  socket.on('driver-location-update', (data) => {
    const { driverId, location, bookingId } = data
    // Broadcast location to booking room
    if (bookingId) {
      socket.to(`booking-${bookingId}`).emit('driver-location', {
        driverId,
        location,
        timestamp: new Date(),
      })
    }
  })

  // Handle booking status updates
  socket.on('booking-status-update', (data) => {
    const { bookingId, status, message } = data
    // Broadcast to all users in booking room
    io.to(`booking-${bookingId}`).emit('booking-status-changed', {
      status,
      message,
      timestamp: new Date(),
    })
  })

  // Handle driver assignment
  socket.on('driver-assigned', (data) => {
    const { bookingId, driverInfo } = data
    io.to(`booking-${bookingId}`).emit('driver-assigned', {
      driver: driverInfo,
      timestamp: new Date(),
    })
  })

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`🔌 User disconnected: ${socket.id}`)
  })
})

// Make io available to routes
app.set('io', io)

server.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`)
  console.log(`🔌 Socket.io server ready`)
})

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`❌ Error: ${err.message}`)
  // Close server & exit process
  server.close(() => {
    process.exit(1)
  })
})

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.log(`❌ Uncaught Exception: ${err.message}`)
  process.exit(1)
})

module.exports = app
