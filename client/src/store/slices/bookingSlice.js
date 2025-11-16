import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { bookingAPI } from '../../utils/api'

// Async thunks
export const calculateFare = createAsyncThunk(
  'booking/calculateFare',
  async (fareData, { rejectWithValue }) => {
    try {
      const response = await bookingAPI.calculateFare(fareData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to calculate fare')
    }
  }
)

export const createBooking = createAsyncThunk(
  'booking/createBooking',
  async (bookingData, { rejectWithValue }) => {
    try {
      const response = await bookingAPI.createBooking(bookingData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create booking')
    }
  }
)

export const getBookings = createAsyncThunk(
  'booking/getBookings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await bookingAPI.getBookings()
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch bookings')
    }
  }
)

const initialState = {
  // Current booking form data
  pickup: {
    location: '',
    coordinates: null,
  },
  dropoff: {
    location: '',
    coordinates: null,
  },
  selectedVehicle: null,
  passengerCount: 1,
  scheduledTime: null,
  
  // Fare calculation
  fare: {
    distance: 0,
    duration: 0,
    baseFare: 0,
    totalFare: 0,
    breakdown: null,
  },
  
  // Current booking
  currentBooking: null,
  
  // User bookings
  bookings: [],
  
  // UI states
  isCalculatingFare: false,
  isCreatingBooking: false,
  isFetchingBookings: false,
  
  // Errors
  fareError: null,
  bookingError: null,
  fetchError: null,
}

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    setPickupLocation: (state, action) => {
      state.pickup = action.payload
      // Reset fare when locations change
      if (state.fare.totalFare > 0) {
        state.fare = initialState.fare
      }
    },
    setDropoffLocation: (state, action) => {
      state.dropoff = action.payload
      // Reset fare when locations change
      if (state.fare.totalFare > 0) {
        state.fare = initialState.fare
      }
    },
    setSelectedVehicle: (state, action) => {
      state.selectedVehicle = action.payload
    },
    setPassengerCount: (state, action) => {
      state.passengerCount = action.payload
    },
    setScheduledTime: (state, action) => {
      state.scheduledTime = action.payload
    },
    clearBookingForm: (state) => {
      state.pickup = initialState.pickup
      state.dropoff = initialState.dropoff
      state.selectedVehicle = null
      state.passengerCount = 1
      state.scheduledTime = null
      state.fare = initialState.fare
    },
    clearErrors: (state) => {
      state.fareError = null
      state.bookingError = null
      state.fetchError = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Calculate fare
      .addCase(calculateFare.pending, (state) => {
        state.isCalculatingFare = true
        state.fareError = null
      })
      .addCase(calculateFare.fulfilled, (state, action) => {
        state.isCalculatingFare = false
        state.fare = action.payload
      })
      .addCase(calculateFare.rejected, (state, action) => {
        state.isCalculatingFare = false
        state.fareError = action.payload
      })
      
      // Create booking
      .addCase(createBooking.pending, (state) => {
        state.isCreatingBooking = true
        state.bookingError = null
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.isCreatingBooking = false
        state.currentBooking = action.payload
        // Add to bookings list
        state.bookings.unshift(action.payload)
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.isCreatingBooking = false
        state.bookingError = action.payload
      })
      
      // Get bookings
      .addCase(getBookings.pending, (state) => {
        state.isFetchingBookings = true
        state.fetchError = null
      })
      .addCase(getBookings.fulfilled, (state, action) => {
        state.isFetchingBookings = false
        state.bookings = action.payload
      })
      .addCase(getBookings.rejected, (state, action) => {
        state.isFetchingBookings = false
        state.fetchError = action.payload
      })
  },
})

export const {
  setPickupLocation,
  setDropoffLocation,
  setSelectedVehicle,
  setPassengerCount,
  setScheduledTime,
  clearBookingForm,
  clearErrors,
} = bookingSlice.actions

export default bookingSlice.reducer
