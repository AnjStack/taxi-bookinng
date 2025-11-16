import { googleLogout } from '@react-oauth/google'

// Google OAuth configuration
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'your-google-client-id'

// Google Auth service class
class GoogleAuthService {
  constructor() {
    this.isInitialized = false
  }

  // Initialize Google Auth
  async initialize() {
    try {
      if (typeof window !== 'undefined' && window.google) {
        this.isInitialized = true
        return true
      }
      return false
    } catch (error) {
      console.error('Google Auth initialization failed:', error)
      return false
    }
  }

  // Handle successful Google login
  async handleLoginSuccess(credentialResponse) {
    try {
      const { credential } = credentialResponse
      
      // Decode the JWT token to get user info
      const userInfo = this.decodeJWT(credential)
      
      // Prepare user data for your backend
      const userData = {
        googleId: userInfo.sub,
        email: userInfo.email,
        name: userInfo.name,
        firstName: userInfo.given_name,
        lastName: userInfo.family_name,
        picture: userInfo.picture,
        emailVerified: userInfo.email_verified,
        provider: 'google',
        accessToken: credential
      }

      // Send to your backend API for authentication
      const response = await this.authenticateWithBackend(userData)
      
      return {
        success: true,
        user: response.user,
        token: response.token,
        message: 'Google login successful'
      }
    } catch (error) {
      console.error('Google login error:', error)
      return {
        success: false,
        error: error.message || 'Google login failed'
      }
    }
  }

  // Handle Google login error
  handleLoginError(error) {
    console.error('Google login error:', error)
    return {
      success: false,
      error: 'Google login failed. Please try again.'
    }
  }

  // Decode JWT token
  decodeJWT(token) {
    try {
      const base64Url = token.split('.')[1]
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      )
      return JSON.parse(jsonPayload)
    } catch (error) {
      console.error('JWT decode error:', error)
      throw new Error('Invalid token')
    }
  }

  // Authenticate with your backend
  async authenticateWithBackend(userData) {
    try {
      const response = await fetch('/api/auth/google', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      })

      if (!response.ok) {
        throw new Error('Backend authentication failed')
      }

      const data = await response.json()
      
      // Store token in localStorage
      if (data.token) {
        localStorage.setItem('authToken', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
      }

      return data
    } catch (error) {
      // For demo purposes, return mock data
      console.warn('Backend not available, using mock data:', error.message)
      
      const mockUser = {
        id: userData.googleId,
        email: userData.email,
        name: userData.name,
        firstName: userData.firstName,
        lastName: userData.lastName,
        picture: userData.picture,
        provider: 'google',
        emailVerified: userData.emailVerified
      }

      const mockToken = 'mock-jwt-token-' + Date.now()
      
      // Store in localStorage for demo
      localStorage.setItem('authToken', mockToken)
      localStorage.setItem('user', JSON.stringify(mockUser))
      
      return {
        user: mockUser,
        token: mockToken
      }
    }
  }

  // Logout from Google
  async logout() {
    try {
      // Google logout
      googleLogout()
      
      // Clear local storage
      localStorage.removeItem('authToken')
      localStorage.removeItem('user')
      
      // Call backend logout if needed
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          }
        })
      } catch (error) {
        console.warn('Backend logout failed:', error.message)
      }

      return { success: true }
    } catch (error) {
      console.error('Logout error:', error)
      return { success: false, error: error.message }
    }
  }

  // Check if user is authenticated
  isAuthenticated() {
    const token = localStorage.getItem('authToken')
    const user = localStorage.getItem('user')
    return !!(token && user)
  }

  // Get current user
  getCurrentUser() {
    try {
      const userStr = localStorage.getItem('user')
      return userStr ? JSON.parse(userStr) : null
    } catch (error) {
      console.error('Error getting current user:', error)
      return null
    }
  }

  // Get auth token
  getAuthToken() {
    return localStorage.getItem('authToken')
  }
}

// Create and export singleton instance
const googleAuthService = new GoogleAuthService()
export default googleAuthService

// Export utility functions
export const handleGoogleLoginSuccess = (credentialResponse) => {
  return googleAuthService.handleLoginSuccess(credentialResponse)
}

export const handleGoogleLoginError = (error) => {
  return googleAuthService.handleLoginError(error)
}

export const logoutFromGoogle = () => {
  return googleAuthService.logout()
}
