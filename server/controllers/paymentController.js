const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
const Razorpay = require('razorpay')
const Booking = require('../models/Booking')
const crypto = require('crypto')

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})

// @desc    Create Stripe payment intent
// @route   POST /api/payment/stripe/create-intent
// @access  Private
const createStripePaymentIntent = async (req, res, next) => {
  try {
    const { bookingId, amount } = req.body

    // Find booking
    const booking = await Booking.findOne({ bookingId })
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      })
    }

    // Check if user owns the booking
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      })
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to paise
      currency: 'inr',
      metadata: {
        bookingId: booking.bookingId,
        userId: req.user._id.toString(),
      },
    })

    // Update booking with payment intent
    booking.payment.paymentIntentId = paymentIntent.id
    booking.payment.method = 'stripe'
    await booking.save()

    res.status(200).json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      },
    })
  } catch (error) {
    console.error('Stripe payment intent error:', error)
    res.status(500).json({
      success: false,
      message: 'Error creating payment intent',
    })
  }
}

// @desc    Confirm Stripe payment
// @route   POST /api/payment/stripe/confirm
// @access  Private
const confirmStripePayment = async (req, res, next) => {
  try {
    const { paymentIntentId } = req.body

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

    if (paymentIntent.status === 'succeeded') {
      // Find and update booking
      const booking = await Booking.findOne({
        'payment.paymentIntentId': paymentIntentId,
      })

      if (booking) {
        booking.payment.status = 'completed'
        booking.payment.transactionId = paymentIntent.id
        booking.payment.paidAt = new Date()
        booking.status = 'confirmed'
        await booking.save()

        res.status(200).json({
          success: true,
          data: booking,
          message: 'Payment confirmed successfully',
        })
      } else {
        res.status(404).json({
          success: false,
          message: 'Booking not found',
        })
      }
    } else {
      res.status(400).json({
        success: false,
        message: 'Payment not successful',
      })
    }
  } catch (error) {
    console.error('Stripe payment confirmation error:', error)
    res.status(500).json({
      success: false,
      message: 'Error confirming payment',
    })
  }
}

// @desc    Handle Stripe webhook
// @route   POST /api/payment/stripe/webhook
// @access  Public
const handleStripeWebhook = async (req, res, next) => {
  const sig = req.headers['stripe-signature']
  let event

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message)
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object
      
      // Update booking status
      const booking = await Booking.findOne({
        'payment.paymentIntentId': paymentIntent.id,
      })

      if (booking) {
        booking.payment.status = 'completed'
        booking.payment.transactionId = paymentIntent.id
        booking.payment.paidAt = new Date()
        booking.status = 'confirmed'
        await booking.save()
      }
      break

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object
      
      // Update booking status
      const failedBooking = await Booking.findOne({
        'payment.paymentIntentId': failedPayment.id,
      })

      if (failedBooking) {
        failedBooking.payment.status = 'failed'
        await failedBooking.save()
      }
      break

    default:
      console.log(`Unhandled event type ${event.type}`)
  }

  res.json({ received: true })
}

// @desc    Create Razorpay order
// @route   POST /api/payment/razorpay/create-order
// @access  Private
const createRazorpayOrder = async (req, res, next) => {
  try {
    const { bookingId, amount } = req.body

    // Find booking
    const booking = await Booking.findOne({ bookingId })
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      })
    }

    // Check if user owns the booking
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      })
    }

    // Create Razorpay order
    const options = {
      amount: Math.round(amount * 100), // Convert to paise
      currency: 'INR',
      receipt: `receipt_${booking.bookingId}`,
      notes: {
        bookingId: booking.bookingId,
        userId: req.user._id.toString(),
      },
    }

    const order = await razorpay.orders.create(options)

    // Update booking with order details
    booking.payment.transactionId = order.id
    booking.payment.method = 'razorpay'
    await booking.save()

    res.status(200).json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    })
  } catch (error) {
    console.error('Razorpay order creation error:', error)
    res.status(500).json({
      success: false,
      message: 'Error creating Razorpay order',
    })
  }
}

// @desc    Verify Razorpay payment
// @route   POST /api/payment/razorpay/verify
// @access  Private
const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex')

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature',
      })
    }

    // Find and update booking
    const booking = await Booking.findOne({
      'payment.transactionId': razorpay_order_id,
    })

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      })
    }

    // Update booking status
    booking.payment.status = 'completed'
    booking.payment.transactionId = razorpay_payment_id
    booking.payment.paidAt = new Date()
    booking.status = 'confirmed'
    await booking.save()

    res.status(200).json({
      success: true,
      data: booking,
      message: 'Payment verified successfully',
    })
  } catch (error) {
    console.error('Razorpay payment verification error:', error)
    res.status(500).json({
      success: false,
      message: 'Error verifying payment',
    })
  }
}

module.exports = {
  createStripePaymentIntent,
  confirmStripePayment,
  handleStripeWebhook,
  createRazorpayOrder,
  verifyRazorpayPayment,
}
