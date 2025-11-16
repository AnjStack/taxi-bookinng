import { io } from 'socket.io-client'

class SocketService {
  constructor() {
    this.socket = null
    this.isConnected = false
  }

  connect() {
    if (!this.socket) {
      const serverUrl = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:5000'
      
      this.socket = io(serverUrl, {
        transports: ['websocket'],
        autoConnect: true,
      })

      this.socket.on('connect', () => {
        console.log('🔌 Connected to server')
        this.isConnected = true
      })

      this.socket.on('disconnect', () => {
        console.log('🔌 Disconnected from server')
        this.isConnected = false
      })

      this.socket.on('connect_error', (error) => {
        console.error('🔌 Connection error:', error)
        this.isConnected = false
      })
    }
    return this.socket
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
      this.isConnected = false
    }
  }

  // Booking related methods
  joinBookingRoom(bookingId) {
    if (this.socket && bookingId) {
      this.socket.emit('join-booking', bookingId)
    }
  }

  leaveBookingRoom(bookingId) {
    if (this.socket && bookingId) {
      this.socket.emit('leave-booking', bookingId)
    }
  }

  // Driver related methods
  joinDriverRoom(driverId) {
    if (this.socket && driverId) {
      this.socket.emit('join-driver', driverId)
    }
  }

  updateDriverLocation(driverId, location, bookingId = null) {
    if (this.socket) {
      this.socket.emit('driver-location-update', {
        driverId,
        location,
        bookingId,
      })
    }
  }

  updateBookingStatus(bookingId, status, message = '') {
    if (this.socket) {
      this.socket.emit('booking-status-update', {
        bookingId,
        status,
        message,
      })
    }
  }

  assignDriver(bookingId, driverInfo) {
    if (this.socket) {
      this.socket.emit('driver-assigned', {
        bookingId,
        driverInfo,
      })
    }
  }

  // Event listeners
  onDriverLocation(callback) {
    if (this.socket) {
      this.socket.on('driver-location', callback)
    }
  }

  onBookingStatusChanged(callback) {
    if (this.socket) {
      this.socket.on('booking-status-changed', callback)
    }
  }

  onDriverAssigned(callback) {
    if (this.socket) {
      this.socket.on('driver-assigned', callback)
    }
  }

  // Remove event listeners
  offDriverLocation() {
    if (this.socket) {
      this.socket.off('driver-location')
    }
  }

  offBookingStatusChanged() {
    if (this.socket) {
      this.socket.off('booking-status-changed')
    }
  }

  offDriverAssigned() {
    if (this.socket) {
      this.socket.off('driver-assigned')
    }
  }

  // Generic event methods
  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback)
    }
  }

  off(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback)
    }
  }

  emit(event, data) {
    if (this.socket) {
      this.socket.emit(event, data)
    }
  }

  getSocket() {
    return this.socket
  }

  isSocketConnected() {
    return this.isConnected && this.socket?.connected
  }
}

// Create a singleton instance
const socketService = new SocketService()

export default socketService
