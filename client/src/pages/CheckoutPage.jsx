import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { loadStripe } from '@stripe/stripe-js'
import toast from 'react-hot-toast'
import { 
  CreditCard, 
  Shield, 
  Clock, 
  MapPin, 
  User,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import Button from '../components/ui/Button'
import { paymentAPI } from '../utils/api'
import { formatCurrency, formatDateTime } from '../utils/helpers'

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)

const CheckoutPage = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.user)
  
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('razorpay')

  const bookingId = location.state?.bookingId

  useEffect(() => {
    if (!bookingId) {
      navigate('/booking')
      return
    }

    // In a real app, you would fetch booking details from API
    // For now, we'll simulate booking data
    const mockBooking = {
      bookingId: bookingId,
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
      status: 'pending'
    }
    
    setBooking(mockBooking)
    setLoading(false)
  }, [bookingId, navigate])

  const handleStripePayment = async () => {
    try {
      setProcessing(true)
      
      // Create payment intent
      const response = await paymentAPI.createStripePaymentIntent({
        bookingId: booking.bookingId,
        amount: booking.fare.totalFare,
      })

      const stripe = await stripePromise
      
      // Redirect to Stripe Checkout
      const { error } = await stripe.redirectToCheckout({
        sessionId: response.data.sessionId,
      })

      if (error) {
        throw new Error(error.message)
      }
    } catch (error) {
      console.error('Stripe payment error:', error)
      toast.error('Payment failed. Please try again.')
      setProcessing(false)
    }
  }

  const handleRazorpayPayment = async () => {
    try {
      setProcessing(true)
      
      // Create Razorpay order
      const response = await paymentAPI.createRazorpayOrder({
        bookingId: booking.bookingId,
        amount: booking.fare.totalFare,
      })

      const options = {
        key: response.data.keyId,
        amount: response.data.amount,
        currency: response.data.currency,
        name: 'TaxiGo',
        description: `Booking #${booking.bookingId}`,
        order_id: response.data.orderId,
        handler: async (paymentResponse) => {
          try {
            // Verify payment
            await paymentAPI.verifyRazorpayPayment({
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            })
            
            toast.success('Payment successful!')
            navigate(`/confirmation/${booking.bookingId}`)
          } catch (error) {
            console.error('Payment verification failed:', error)
            toast.error('Payment verification failed')
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email,
          contact: user?.phone,
        },
        theme: {
          color: '#F97316',
        },
        modal: {
          ondismiss: () => {
            setProcessing(false)
          },
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (error) {
      console.error('Razorpay payment error:', error)
      toast.error('Payment failed. Please try again.')
      setProcessing(false)
    }
  }

  const handleCashPayment = () => {
    // For cash payment, we just confirm the booking
    toast.success('Booking confirmed! Pay cash to the driver.')
    navigate(`/confirmation/${booking.bookingId}`)
  }

  const handlePayment = () => {
    switch (paymentMethod) {
      case 'stripe':
        handleStripePayment()
        break
      case 'razorpay':
        handleRazorpayPayment()
        break
      case 'cash':
        handleCashPayment()
        break
      default:
        toast.error('Please select a payment method')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Loading booking details...</p>
        </div>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Not Found</h2>
          <p className="text-gray-600 mb-4">The booking you're looking for doesn't exist.</p>
          <Button
            variant="primary"
            size="lg"
            onClick={() => navigate('/booking')}
            animate={true}
            haptic={true}
            sound={true}
            loadingText="Redirecting..."
          >
            Create New Booking
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Complete Your Booking</h1>
          <p className="text-gray-600 mt-2">Review your trip details and complete payment</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Booking Summary */}
          <div className="lg:col-span-2 space-y-6">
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
                </div>
                
                <div className="border-l-2 border-gray-200 ml-1.5 h-6"></div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-3 h-3 bg-red-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">Destination</p>
                    <p className="text-gray-600">{booking.dropoff.address}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Scheduled</p>
                      <p className="font-medium">{formatDateTime(booking.scheduledFor, 'PPp')}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <User className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Passengers</p>
                      <p className="font-medium">{booking.passengerCount}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Vehicle Details */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Vehicle</h2>
              
              <div className="flex items-center space-x-4">
                <div className="text-4xl">{booking.vehicleIcon}</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{booking.vehicleName}</h3>
                  <p className="text-gray-600">
                    {booking.distance} km • ~{booking.estimatedDuration} min
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary-600">
                    {formatCurrency(booking.fare.totalFare)}
                  </p>
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Payment Method</h2>
              
              <div className="space-y-3">
                <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="razorpay"
                    checked={paymentMethod === 'razorpay'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-3"
                  />
                  <CreditCard className="h-6 w-6 text-blue-600 mr-3" />
                  <div className="flex-1">
                    <p className="font-medium">Razorpay</p>
                    <p className="text-sm text-gray-600">UPI, Cards, Wallets & More</p>
                  </div>
                  <div className="text-green-600">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                </label>

                <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="stripe"
                    checked={paymentMethod === 'stripe'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-3"
                  />
                  <CreditCard className="h-6 w-6 text-purple-600 mr-3" />
                  <div className="flex-1">
                    <p className="font-medium">Stripe</p>
                    <p className="text-sm text-gray-600">International Cards</p>
                  </div>
                </label>

                <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                    checked={paymentMethod === 'cash'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-3"
                  />
                  <div className="h-6 w-6 text-green-600 mr-3 text-xl">💰</div>
                  <div className="flex-1">
                    <p className="font-medium">Cash</p>
                    <p className="text-sm text-gray-600">Pay to driver</p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Payment Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-24">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Payment Summary</h2>
              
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
                    <span>Total</span>
                    <span className="text-primary-600">
                      {formatCurrency(booking.fare.totalFare)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-blue-600" />
                  <p className="text-sm text-blue-800 font-medium">Secure Payment</p>
                </div>
                <p className="text-sm text-blue-700 mt-1">
                  Your payment information is encrypted and secure
                </p>
              </div>

              <Button
                variant="primary"
                size="lg"
                fullWidth={true}
                icon={ArrowRight}
                iconPosition="right"
                onClick={handlePayment}
                loading={processing}
                disabled={processing}
                animate={true}
                haptic={true}
                sound={true}
                loadingText="Processing Payment..."
                successText="Payment Successful!"
                confirmAction={paymentMethod !== 'cash'}
                confirmMessage={`Proceed with ${paymentMethod === 'razorpay' ? 'Razorpay' : 'Stripe'} payment of ${booking?.fare?.totalFare ? formatCurrency(booking.fare.totalFare) : ''}?`}
                className="mt-6"
              >
                {paymentMethod === 'cash' ? 'Confirm Booking' : 'Pay Now'}
              </Button>

              <p className="text-xs text-gray-500 text-center mt-3">
                By confirming, you agree to our Terms of Service and Privacy Policy
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage
