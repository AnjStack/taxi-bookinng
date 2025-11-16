import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { 
  MapPin, 
  Navigation, 
  Clock, 
  Users, 
  CreditCard,
  ArrowRight,
  Calendar
} from 'lucide-react'
import MapComponent from '../components/maps/MapComponent'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import Button from '../components/ui/Button'
import IconButton from '../components/ui/IconButton'
import { 
  calculateFare, 
  createBooking,
  setSelectedVehicle,
  setPassengerCount,
  setScheduledTime,
  clearBookingForm
} from '../store/slices/bookingSlice'
import { VEHICLE_TYPES } from '../utils/constants'
import { formatCurrency, formatDistance, formatDuration, generateTimeSlots } from '../utils/helpers'

const BookingPage = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { isAuthenticated } = useSelector((state) => state.user)
  const { 
    pickup, 
    dropoff, 
    selectedVehicle, 
    passengerCount,
    scheduledTime,
    fare,
    isCalculatingFare,
    isCreatingBooking,
    fareError,
    bookingError
  } = useSelector((state) => state.booking)

  const [step, setStep] = useState(1)
  const [distance, setDistance] = useState(0)
  const [duration, setDuration] = useState(0)
  const [timeSlots] = useState(generateTimeSlots())

  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm({
    defaultValues: {
      passengerCount: 1,
      scheduledTime: 'now',
      paymentMethod: 'razorpay',
      specialRequests: '',
    }
  })

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Please login to book a ride')
      navigate('/login', { state: { from: '/booking' } })
    }
  }, [isAuthenticated, navigate])

  // Calculate distance and fare when pickup and dropoff are selected
  useEffect(() => {
    if (pickup.coordinates && dropoff.coordinates && window.google) {
      const service = new window.google.maps.DistanceMatrixService()
      
      service.getDistanceMatrix({
        origins: [pickup.coordinates],
        destinations: [dropoff.coordinates],
        travelMode: window.google.maps.TravelMode.DRIVING,
        unitSystem: window.google.maps.UnitSystem.METRIC,
      }, (response, status) => {
        if (status === 'OK' && response.rows[0].elements[0].status === 'OK') {
          const element = response.rows[0].elements[0]
          const distanceInKm = element.distance.value / 1000
          const durationInMinutes = element.duration.value / 60
          
          setDistance(distanceInKm)
          setDuration(durationInMinutes)
          
          // Auto-calculate fare for all vehicle types if none selected
          if (!selectedVehicle) {
            VEHICLE_TYPES.forEach(vehicle => {
              dispatch(calculateFare({
                pickup,
                dropoff,
                vehicleType: vehicle.id,
                distance: distanceInKm,
                estimatedDuration: durationInMinutes,
              }))
            })
          }
        }
      })
    }
  }, [pickup.coordinates, dropoff.coordinates, selectedVehicle, dispatch])

  // Handle vehicle selection
  const handleVehicleSelect = (vehicle) => {
    dispatch(setSelectedVehicle(vehicle))
    
    // Calculate fare for selected vehicle
    if (distance > 0) {
      dispatch(calculateFare({
        pickup,
        dropoff,
        vehicleType: vehicle.id,
        distance,
        estimatedDuration: duration,
      }))
    }
    
    setStep(3)
  }

  // Handle form submission
  const onSubmit = async (data) => {
    if (!pickup.coordinates || !dropoff.coordinates || !selectedVehicle) {
      toast.error('Please complete all booking details')
      return
    }

    const bookingData = {
      pickup: {
        address: pickup.location,
        coordinates: pickup.coordinates,
      },
      dropoff: {
        address: dropoff.location,
        coordinates: dropoff.coordinates,
      },
      vehicleType: selectedVehicle.id,
      passengerCount: data.passengerCount,
      distance,
      estimatedDuration: duration,
      fare: {
        baseFare: selectedVehicle.baseFare,
        distanceFare: Math.round(distance * selectedVehicle.baseRate),
        totalFare: fare.totalFare,
      },
      payment: {
        method: data.paymentMethod,
      },
      scheduledFor: data.scheduledTime === 'now' ? new Date() : new Date(data.scheduledTime),
      specialRequests: data.specialRequests,
    }

    try {
      const result = await dispatch(createBooking(bookingData)).unwrap()
      toast.success('Booking created successfully!')
      navigate(`/checkout`, { state: { bookingId: result.bookingId } })
    } catch (error) {
      toast.error(error || 'Failed to create booking')
    }
  }

  const canProceedToVehicleSelection = pickup.coordinates && dropoff.coordinates
  const canProceedToBookingDetails = selectedVehicle && fare.totalFare > 0

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            {[1, 2, 3].map((stepNumber) => (
              <div key={stepNumber} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                    step >= stepNumber
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {stepNumber}
                </div>
                {stepNumber < 3 && (
                  <div
                    className={`w-16 h-1 mx-2 ${
                      step > stepNumber ? 'bg-primary-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-center mt-4 space-x-8 text-sm">
            <span className={step >= 1 ? 'text-primary-600 font-medium' : 'text-gray-500'}>
              Locations
            </span>
            <span className={step >= 2 ? 'text-primary-600 font-medium' : 'text-gray-500'}>
              Vehicle
            </span>
            <span className={step >= 3 ? 'text-primary-600 font-medium' : 'text-gray-500'}>
              Details
            </span>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Map Section */}
          <div className="order-2 lg:order-1">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <MapComponent
                height="500px"
                showDirections={canProceedToVehicleSelection}
                showLocationInputs={step === 1}
                className="w-full"
              />
            </div>
          </div>

          {/* Booking Form Section */}
          <div className="order-1 lg:order-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              {/* Step 1: Location Selection */}
              {step === 1 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Where are you going?
                  </h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pickup Location
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-500 h-5 w-5" />
                        <input
                          type="text"
                          value={pickup.location}
                          readOnly
                          placeholder="Select pickup location on map"
                          className="input-field pl-10 bg-gray-50"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Destination
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-red-500 h-5 w-5" />
                        <input
                          type="text"
                          value={dropoff.location}
                          readOnly
                          placeholder="Select destination on map"
                          className="input-field pl-10 bg-gray-50"
                        />
                      </div>
                    </div>
                  </div>

                  {canProceedToVehicleSelection && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between items-center text-sm text-gray-600">
                        <span>Distance: {formatDistance(distance)}</span>
                        <span>Duration: {formatDuration(duration)}</span>
                      </div>
                    </div>
                  )}

                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth={true}
                    icon={ArrowRight}
                    iconPosition="right"
                    disabled={!canProceedToVehicleSelection}
                    onClick={() => setStep(2)}
                    animate={true}
                    haptic={true}
                    sound={true}
                    className="mt-4"
                  >
                    Choose Vehicle
                  </Button>
                </div>
              )}

              {/* Step 2: Vehicle Selection */}
              {step === 2 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">
                      Choose Your Ride
                    </h2>
                    <IconButton
                      icon={ArrowRight}
                      variant="ghost"
                      size="sm"
                      onClick={() => setStep(1)}
                      tooltip="Go back"
                      className="rotate-180"
                      animate={true}
                      haptic={true}
                    />
                  </div>

                  <div className="space-y-4">
                    {VEHICLE_TYPES.map((vehicle) => (
                      <div
                        key={vehicle.id}
                        onClick={() => handleVehicleSelect(vehicle)}
                        className={`p-4 border-2 rounded-lg cursor-pointer transition-all hover:shadow-md ${
                          selectedVehicle?.id === vehicle.id
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="text-3xl">{vehicle.icon}</div>
                            <div>
                              <h3 className="font-semibold text-gray-900">
                                {vehicle.name}
                              </h3>
                              <p className="text-sm text-gray-600">
                                {vehicle.description}
                              </p>
                              <div className="flex items-center space-x-2 mt-1">
                                <Users className="h-4 w-4 text-gray-400" />
                                <span className="text-sm text-gray-600">
                                  {vehicle.capacity} seats
                                </span>
                                <span className="text-sm text-gray-600">
                                  • {vehicle.estimatedTime}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-gray-900">
                              {formatCurrency(vehicle.baseFare + (distance * vehicle.baseRate))}
                            </div>
                            <div className="text-sm text-gray-500">
                              {formatDistance(distance)}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {isCalculatingFare && (
                    <div className="flex items-center justify-center py-4">
                      <LoadingSpinner />
                      <span className="ml-2 text-gray-600">Calculating fare...</span>
                    </div>
                  )}

                  {fareError && (
                    <div className="text-red-600 text-sm">{fareError}</div>
                  )}
                </div>
              )}

              {/* Step 3: Booking Details */}
              {step === 3 && (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">
                      Booking Details
                    </h2>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-primary-600 hover:text-primary-700"
                    >
                      Back
                    </button>
                  </div>

                  {/* Selected Vehicle Summary */}
                  {selectedVehicle && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{selectedVehicle.icon}</span>
                          <div>
                            <h3 className="font-semibold">{selectedVehicle.name}</h3>
                            <p className="text-sm text-gray-600">
                              {formatDistance(distance)} • {formatDuration(duration)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold">
                            {formatCurrency(fare.totalFare)}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Passengers
                      </label>
                      <select
                        {...register('passengerCount', { 
                          required: 'Please select number of passengers',
                          min: { value: 1, message: 'At least 1 passenger required' },
                          max: { value: selectedVehicle?.capacity || 6, message: 'Exceeds vehicle capacity' }
                        })}
                        className="input-field"
                      >
                        {Array.from({ length: selectedVehicle?.capacity || 6 }, (_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {i + 1} {i === 0 ? 'Passenger' : 'Passengers'}
                          </option>
                        ))}
                      </select>
                      {errors.passengerCount && (
                        <p className="text-red-600 text-sm mt-1">{errors.passengerCount.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        When?
                      </label>
                      <select
                        {...register('scheduledTime')}
                        className="input-field"
                      >
                        <option value="now">Now</option>
                        {timeSlots.slice(1).map((slot, index) => (
                          <option key={index} value={slot.value.toISOString()}>
                            {slot.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Method
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          {...register('paymentMethod')}
                          value="razorpay"
                          className="mr-3"
                        />
                        <CreditCard className="h-5 w-5 mr-2" />
                        Razorpay (Card/UPI/Wallet)
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          {...register('paymentMethod')}
                          value="stripe"
                          className="mr-3"
                        />
                        <CreditCard className="h-5 w-5 mr-2" />
                        Stripe (International Cards)
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          {...register('paymentMethod')}
                          value="cash"
                          className="mr-3"
                        />
                        💰 Cash Payment
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Special Requests (Optional)
                    </label>
                    <textarea
                      {...register('specialRequests')}
                      rows={3}
                      placeholder="Any special requests or instructions..."
                      className="input-field"
                    />
                  </div>

                  {bookingError && (
                    <div className="text-red-600 text-sm">{bookingError}</div>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth={true}
                    icon={ArrowRight}
                    iconPosition="right"
                    loading={isCreatingBooking}
                    disabled={isCreatingBooking}
                    animate={true}
                    haptic={true}
                    sound={true}
                    loadingText="Creating Booking..."
                    successText="Booking Created!"
                    confirmAction={true}
                    confirmMessage="Are you sure you want to confirm this booking?"
                  >
                    Confirm Booking
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BookingPage
