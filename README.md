# 🚖 Taxi Booking Website

A full-stack taxi booking application built with React, Node.js, Google Maps API, and payment integration.

## 🚀 Features

- **Modern UI/UX**: Built with React, Tailwind CSS, and GSAP animations
- **Google Maps Integration**: Real-time location services and route calculation
- **Payment Gateway**: Stripe and Razorpay integration
- **Admin Dashboard**: Booking management and analytics
- **Responsive Design**: Mobile-first approach
- **Real-time Updates**: Live booking status updates

## 🛠️ Tech Stack

### Frontend
- React.js with Vite
- Tailwind CSS
- GSAP (Animations)
- Redux Toolkit (State Management)
- React Hook Form
- Google Maps JavaScript API

### Backend
- Node.js + Express
- MongoDB with Mongoose
- JWT Authentication
- Stripe/Razorpay APIs
- Socket.io (Real-time updates)

## 📁 Project Structure

```
taxi-booking-app/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom hooks
│   │   ├── store/         # Redux store
│   │   ├── utils/         # Helper functions
│   │   ├── animations/    # GSAP animations
│   │   └── assets/        # Images, icons
│   └── public/
├── server/                # Node.js backend
│   ├── controllers/       # Route controllers
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   └── utils/            # Helper functions
└── docs/                 # Documentation
```

## 🚀 Quick Start

1. **Install dependencies**:
   ```bash
   npm run install:all
   ```

2. **Set up environment variables**:
   - Copy `.env.example` to `.env` in both client and server directories
   - Add your Google Maps API key, MongoDB URI, and payment gateway keys

3. **Start development servers**:
   ```bash
   npm run dev
   ```

4. **Access the application**:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:5000

## 🔧 Environment Variables

### Client (.env)
```
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
VITE_API_BASE_URL=http://localhost:5000/api
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### Server (.env)
```
NODE_ENV=development
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=your_stripe_secret_key
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

## 📱 API Endpoints

- `GET /api/vehicles` - Get available vehicles
- `POST /api/booking` - Create new booking
- `POST /api/fare` - Calculate fare
- `POST /api/payment` - Process payment
- `GET /api/bookings` - Get user bookings
- `GET /api/admin/bookings` - Admin: Get all bookings

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd client
npm run build
vercel --prod
```

### Backend (Render/Railway)
```bash
cd server
git push origin main
```

## 📄 License

MIT License - see LICENSE file for details.
