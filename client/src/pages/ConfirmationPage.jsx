import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { CheckCircle, MapPin, Clock, User, CreditCard, Download, Share } from 'lucide-react'
import { formatCurrency, formatDateTime } from '../utils/helpers'
import Button from '../components/ui/Button'
import ButtonGroup from '../components/ui/ButtonGroup'

const ConfirmationPage = () => {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // In a real app, fetch booking details from API
    // For now, simulate booking data
    const mockBooking = {
      bookingId: bookingId,
      status: 'confirmed',
      pickup: {
        address: "123 Main Street, Delhi",
        coordinates: { lat: 28.6139, lng: 77.2090 }
      },
      dropoff: {
        address: "456 Business District, Delhi",
        coordinates: { lat: 28.6289, lng: 77.2065 }
      },
      vehicleType: "premium",
      vehicleName: "Premium",
      vehicleIcon: "🚙",
      distance: 12.5,
      estimatedDuration: 25,
      fare: {
        baseFare: 80,
        distanceFare: 187,
        tax: 13,
        totalFare: 280
      },
      scheduledFor: new Date(),
      passengerCount: 2,
      payment: {
        method: 'razorpay',
        status: 'completed',
        transactionId: 'pay_' + Math.random().toString(36).substr(2, 9),
        paidAt: new Date()
      },
      driver: {
        name: 'Rajesh Kumar',
        phone: '+91 98765 43210',
        rating: 4.8,
        vehicleNumber: 'DL01AB1234'
      },
      estimatedArrival: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes from now
    }
    
    setBooking(mockBooking)
    setLoading(false)
  }, [bookingId])

  const handleDownloadReceipt = () => {
    // In a real app, this would generate and download a PDF receipt
    alert('Receipt download functionality would be implemented here')
  }

  const handleShareTrip = () => {
    if (navigator.share) {
      navigator.share({
        title: 'My TaxiGo Trip',
        text: `I'm traveling from ${booking.pickup.address} to ${booking.dropoff.address}`,
        url: window.location.href,
      })
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(window.location.href)
      alert('Trip link copied to clipboard!')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading booking details...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
          <p className="text-gray-600">Your ride has been successfully booked</p>
          <p className="text-sm text-gray-500 mt-2">Booking ID: #{booking.bookingId}</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Driver Information */}
            {booking.driver && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Driver</h2>
                
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="h-8 w-8 text-gray-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{booking.driver.name}</h3>
                    <p className="text-gray-600">{booking.driver.vehicleNumber}</p>
                    <div className="flex items-center space-x-1 mt-1">
                      <span className="text-yellow-400">★</span>
                      <span className="text-sm text-gray-600">{booking.driver.rating}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">ETA</p>
                    <p className="font-semibold text-primary-600">
                      {formatDateTime(booking.estimatedArrival, 'HH:mm')}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <a
                    href={`tel:${booking.driver.phone}`}
                    className="btn-outline w-full text-center"
                  >
                    Call Driver
                  </a>
                </div>
              </div>
            )}

            {/* Trip Details */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Trip Details</h2>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">Pickup</p>
                    <p className="text-gray-600">{booking.pickup.address}</p>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    {formatDateTime(booking.scheduledFor, 'HH:mm')}
                  </div>
                </div>
                
                <div className="border-l-2 border-gray-200 ml-1.5 h-6"></div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-3 h-3 bg-red-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">Destination</p>
                    <p className="text-gray-600">{booking.dropoff.address}</p>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    ~{booking.estimatedDuration} min
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-3xl">{booking.vehicleIcon}</span>
                    <div>
                      <p className="font-semibold">{booking.vehicleName}</p>
                      <p className="text-sm text-gray-600">
                        {booking.distance} km • {booking.passengerCount} passengers
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary-600">
                      {formatCurrency(booking.fare.totalFare)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {booking.payment.status === 'completed' ? 'Paid' : 'Pending'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Information */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Payment Details</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Base Fare</span>
                  <span>{formatCurrency(booking.fare.baseFare)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Distance Fare</span>
                  <span>{formatCurrency(booking.fare.distanceFare)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax & Fees</span>
                  <span>{formatCurrency(booking.fare.tax)}</span>
                </div>
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total Paid</span>
                    <span className="text-primary-600">
                      {formatCurrency(booking.fare.totalFare)}
                    </span>
                  </div>
                </div>
              </div>

              {booking.payment.status === 'completed' && (
                <div className="mt-4 p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="text-sm font-medium text-green-800">Payment Successful</p>
                      <p className="text-xs text-green-700">
                        Transaction ID: {booking.payment.transactionId}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-24">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              
              <div className="space-y-4">
                <ButtonGroup orientation="vertical" fullWidth={true} spacing="spaced">
                  <Button
                    variant="outline"
                    size="md"
                    fullWidth={true}
                    icon={Download}
                    iconPosition="left"
                    onClick={handleDownloadReceipt}
                    animate={true}
                    haptic={true}
                    sound={true}
                    loadingText="Downloading..."
                    successText="Downloaded!"
                  >
                    Download Receipt
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="md"
                    fullWidth={true}
                    icon={Share}
                    iconPosition="left"
                    onClick={handleShareTrip}
                    animate={true}
                    haptic={true}
                    sound={true}
                    loadingText="Sharing..."
                    successText="Shared!"
                  >
                    Share Trip
                  </Button>
                </ButtonGroup>
                
                <ButtonGroup orientation="vertical" fullWidth={true} spacing="spaced" className="mt-6">
                  <Button
                    variant="secondary"
                    size="lg"
                    fullWidth={true}
                    onClick={() => navigate('/bookings')}
                    animate={true}
                    haptic={true}
                    sound={true}
                    loadingText="Loading..."
                  >
                    View All Bookings
                  </Button>
                  
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth={true}
                    onClick={() => navigate('/booking')}
                    animate={true}
                    haptic={true}
                    sound={true}
                    loadingText="Redirecting..."
                  >
                    Book Another Ride
                  </Button>
                </ButtonGroup>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="font-medium text-gray-900 mb-2">Need Help?</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Contact our support team if you have any questions about your booking.
                </p>
                <a
                  href="tel:+919876543210"
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                >
                  Call Support: +91 98765 43210
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ConfirmationPage
