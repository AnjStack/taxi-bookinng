# 🚀 Deployment Guide - TaxiGo

This guide covers deploying the TaxiGo taxi booking application to production.

## 📋 Prerequisites

- Node.js 18+ installed
- MongoDB Atlas account (or local MongoDB)
- Google Maps API key
- Stripe account (for payments)
- Razorpay account (for Indian payments)
- Vercel account (for frontend)
- Render/Railway account (for backend)

## 🔧 Environment Setup

### 1. Google Maps API Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable the following APIs:
   - Maps JavaScript API
   - Places API
   - Geocoding API
   - Distance Matrix API
4. Create credentials (API Key)
5. Restrict the API key to your domains

### 2. MongoDB Atlas Setup

1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Create database user
4. Whitelist IP addresses (0.0.0.0/0 for development)
5. Get connection string

### 3. Payment Gateway Setup

#### Stripe Setup
1. Create account at [Stripe](https://stripe.com)
2. Get publishable and secret keys from dashboard
3. Set up webhooks for payment events

#### Razorpay Setup
1. Create account at [Razorpay](https://razorpay.com)
2. Get Key ID and Key Secret from dashboard
3. Configure webhooks if needed

## 🚀 Deployment Steps

### Frontend Deployment (Vercel)

1. **Prepare the frontend:**
   ```bash
   cd client
   npm install
   npm run build
   ```

2. **Deploy to Vercel:**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Login to Vercel
   vercel login
   
   # Deploy
   vercel --prod
   ```

3. **Set environment variables in Vercel:**
   - `VITE_GOOGLE_MAPS_API_KEY`
   - `VITE_API_BASE_URL`
   - `VITE_STRIPE_PUBLISHABLE_KEY`
   - `VITE_RAZORPAY_KEY_ID`

### Backend Deployment (Render)

1. **Prepare the backend:**
   ```bash
   cd server
   npm install
   ```

2. **Create `render.yaml` in server directory** (already created)

3. **Deploy to Render:**
   - Connect your GitHub repository
   - Select the server directory
   - Set environment variables:
     - `NODE_ENV=production`
     - `MONGODB_URI=your_mongodb_connection_string`
     - `JWT_SECRET=your_jwt_secret`
     - `GOOGLE_MAPS_API_KEY=your_google_maps_key`
     - `STRIPE_SECRET_KEY=your_stripe_secret`
     - `RAZORPAY_KEY_ID=your_razorpay_key_id`
     - `RAZORPAY_KEY_SECRET=your_razorpay_secret`
     - `CLIENT_URL=your_vercel_frontend_url`

### Database Setup

1. **Seed the database:**
   ```bash
   cd server
   npm run seed
   ```

2. **Verify collections:**
   - users
   - bookings
   - vehicles

## 🐳 Docker Deployment (Alternative)

### Local Development with Docker

1. **Create `.env` file:**
   ```bash
   cp .env.example .env
   # Fill in your API keys
   ```

2. **Start services:**
   ```bash
   docker-compose up -d
   ```

3. **Access applications:**
   - Frontend: http://localhost:5173
   - Backend: http://localhost:5000
   - MongoDB: localhost:27017

### Production Docker Deployment

1. **Build production images:**
   ```bash
   docker-compose -f docker-compose.prod.yml build
   ```

2. **Deploy to cloud provider:**
   - AWS ECS
   - Google Cloud Run
   - Azure Container Instances

## 🔒 Security Checklist

- [ ] API keys are properly secured
- [ ] CORS is configured correctly
- [ ] Rate limiting is enabled
- [ ] Input validation is implemented
- [ ] HTTPS is enforced
- [ ] Database connection is secured
- [ ] JWT secrets are strong
- [ ] Error messages don't expose sensitive info

## 📊 Monitoring & Analytics

### Application Monitoring
- Set up error tracking (Sentry)
- Configure uptime monitoring
- Set up performance monitoring

### Analytics
- Google Analytics for user behavior
- Custom analytics for booking metrics
- Payment success/failure tracking

## 🧪 Testing

### Frontend Testing
```bash
cd client
npm run test
```

### Backend Testing
```bash
cd server
npm run test
```

### E2E Testing
```bash
npm run test:e2e
```

## 📈 Performance Optimization

### Frontend Optimizations
- Code splitting with React.lazy()
- Image optimization
- Bundle analysis and optimization
- CDN for static assets

### Backend Optimizations
- Database indexing
- API response caching
- Connection pooling
- Load balancing

## 🔄 CI/CD Pipeline

### GitHub Actions Example

```yaml
name: Deploy TaxiGo

on:
  push:
    branches: [main]

jobs:
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: cd client && npm ci && npm run build
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}

  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Render
        run: |
          curl -X POST ${{ secrets.RENDER_DEPLOY_HOOK }}
```

## 🆘 Troubleshooting

### Common Issues

1. **Google Maps not loading:**
   - Check API key validity
   - Verify API restrictions
   - Check browser console for errors

2. **Payment failures:**
   - Verify API keys
   - Check webhook configurations
   - Review payment gateway logs

3. **Database connection issues:**
   - Verify connection string
   - Check IP whitelist
   - Ensure database user permissions

4. **CORS errors:**
   - Update CLIENT_URL in backend
   - Check CORS configuration
   - Verify domain settings

### Debug Commands

```bash
# Check backend logs
heroku logs --tail -a your-app-name

# Test API endpoints
curl -X GET https://your-api-url/health

# Check database connection
mongo "your-mongodb-connection-string"
```

## 📞 Support

For deployment issues:
- Check the troubleshooting section
- Review application logs
- Contact support team

## 🎉 Post-Deployment

1. **Test all features:**
   - User registration/login
   - Booking flow
   - Payment processing
   - Admin dashboard

2. **Monitor performance:**
   - Response times
   - Error rates
   - User engagement

3. **Set up alerts:**
   - Server downtime
   - Payment failures
   - High error rates

---

**Congratulations! Your TaxiGo application is now live! 🚖✨**
