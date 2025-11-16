# 🚖 Taxi Booking App - Complete Setup Guide

## 📋 Prerequisites

Before setting up the application, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** - [Download here](https://www.mongodb.com/try/download/community) or use MongoDB Atlas
- **Git** - [Download here](https://git-scm.com/)

## 🚀 Quick Start (Automated)

### Option 1: Using Batch Script (Windows)
```bash
# Run the automated setup script
./start-dev.bat
```

### Option 2: Using NPM Scripts
```bash
# Install all dependencies
npm run install:all

# Seed the database
npm run seed

# Start development servers
npm run dev
```

## 🔧 Manual Setup

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Environment Configuration

#### Server Environment (.env)
Create `server/.env` file:
```env
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/taxibooking

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# Google Maps API
GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret_here

# Razorpay
RAZORPAY_KEY_ID=rzp_test_your_razorpay_key_id_here
RAZORPAY_KEY_SECRET=your_razorpay_key_secret_here

# Email (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Client URL
CLIENT_URL=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### Client Environment (.env)
Create `client/.env` file:
```env
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
VITE_API_BASE_URL=http://localhost:5000/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
VITE_RAZORPAY_KEY_ID=rzp_test_your_razorpay_key_id_here
```

### 3. Database Setup

#### Option A: Local MongoDB
1. Install MongoDB Community Edition
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   sudo systemctl start mongod
   ```

#### Option B: MongoDB Atlas (Cloud)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a cluster
3. Get connection string and update `MONGODB_URI` in server/.env

### 4. API Keys Setup

#### Google Maps API
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project or select existing one
3. Enable these APIs:
   - Maps JavaScript API
   - Geocoding API
   - Distance Matrix API
   - Places API
4. Create API key and add to environment files

#### Stripe (Payment Processing)
1. Create account at [Stripe](https://stripe.com/)
2. Get test keys from dashboard
3. Add to environment files

#### Razorpay (Alternative Payment)
1. Create account at [Razorpay](https://razorpay.com/)
2. Get test keys from dashboard
3. Add to environment files

### 5. Seed Database

```bash
# Seed with initial data (vehicles, admin user, etc.)
cd server
npm run seed
```

### 6. Start Development Servers

```bash
# Start both servers concurrently
npm run dev

# Or start individually:
# Backend (Terminal 1)
cd server
npm run dev

# Frontend (Terminal 2)
cd client
npm run dev
```

## 🌐 Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health

## 👤 Default Admin Credentials

After seeding the database:
- **Email**: admin@taxibooking.com
- **Password**: admin123

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run server tests only
cd server
npm test

# Run client tests only
cd client
npm test
```

## 📱 Features

### ✅ Completed Features
- **User Authentication** (Register, Login, JWT)
- **Booking System** (Create, Track, Manage bookings)
- **Payment Integration** (Stripe & Razorpay)
- **Google Maps Integration** (Geocoding, Distance calculation)
- **Admin Dashboard** (Booking management, Analytics)
- **Real-time Updates** (Socket.io for live tracking)
- **Responsive Design** (Mobile-first approach)
- **Vehicle Management** (Different vehicle types & pricing)

### 🎯 Core Functionality
1. **User Registration/Login**
2. **Book a Taxi** with pickup/dropoff locations
3. **Real-time Fare Calculation**
4. **Multiple Vehicle Types** (Economy, Premium, Luxury, SUV)
5. **Payment Processing** (Multiple payment methods)
6. **Booking Tracking** (Real-time status updates)
7. **Admin Panel** (Manage bookings, users, analytics)
8. **Driver Assignment** (Automatic driver matching)
9. **Rating System** (Rate drivers and trips)
10. **Booking History** (View past bookings)

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd client
npm run build
# Deploy to Vercel
```

### Backend (Railway/Render)
```bash
cd server
# Deploy to your preferred platform
```

## 🔧 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in .env

2. **API Key Errors**
   - Verify all API keys are correctly set
   - Check API quotas and billing

3. **Port Already in Use**
   - Change PORT in server/.env
   - Kill existing processes: `npx kill-port 5000`

4. **CORS Errors**
   - Verify CLIENT_URL in server/.env
   - Check CORS configuration in server.js

### Getting Help

1. Check the logs in terminal
2. Verify environment variables
3. Ensure all dependencies are installed
4. Check API key permissions and quotas

## 📄 License

MIT License - Feel free to use this project for learning and development.

---

**Happy Coding! 🚖✨**
