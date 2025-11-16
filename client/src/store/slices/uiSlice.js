import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  // Loading states
  isPageLoading: false,
  isMapLoading: false,
  
  // Modal states
  isLoginModalOpen: false,
  isRegisterModalOpen: false,
  isBookingModalOpen: false,
  
  // Map states
  mapCenter: { lat: 28.6139, lng: 77.2090 }, // Delhi default
  mapZoom: 12,
  
  // Theme
  theme: 'light',
  
  // Notifications
  notifications: [],
  
  // Mobile menu
  isMobileMenuOpen: false,
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Loading states
    setPageLoading: (state, action) => {
      state.isPageLoading = action.payload
    },
    setMapLoading: (state, action) => {
      state.isMapLoading = action.payload
    },
    
    // Modal states
    openLoginModal: (state) => {
      state.isLoginModalOpen = true
      state.isRegisterModalOpen = false
    },
    closeLoginModal: (state) => {
      state.isLoginModalOpen = false
    },
    openRegisterModal: (state) => {
      state.isRegisterModalOpen = true
      state.isLoginModalOpen = false
    },
    closeRegisterModal: (state) => {
      state.isRegisterModalOpen = false
    },
    openBookingModal: (state) => {
      state.isBookingModalOpen = true
    },
    closeBookingModal: (state) => {
      state.isBookingModalOpen = false
    },
    closeAllModals: (state) => {
      state.isLoginModalOpen = false
      state.isRegisterModalOpen = false
      state.isBookingModalOpen = false
    },
    
    // Map states
    setMapCenter: (state, action) => {
      state.mapCenter = action.payload
    },
    setMapZoom: (state, action) => {
      state.mapZoom = action.payload
    },
    
    // Theme
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light'
    },
    setTheme: (state, action) => {
      state.theme = action.payload
    },
    
    // Notifications
    addNotification: (state, action) => {
      const notification = {
        id: Date.now(),
        type: 'info',
        ...action.payload,
      }
      state.notifications.push(notification)
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(
        (notification) => notification.id !== action.payload
      )
    },
    clearNotifications: (state) => {
      state.notifications = []
    },
    
    // Mobile menu
    toggleMobileMenu: (state) => {
      state.isMobileMenuOpen = !state.isMobileMenuOpen
    },
    closeMobileMenu: (state) => {
      state.isMobileMenuOpen = false
    },
  },
})

export const {
  setPageLoading,
  setMapLoading,
  openLoginModal,
  closeLoginModal,
  openRegisterModal,
  closeRegisterModal,
  openBookingModal,
  closeBookingModal,
  closeAllModals,
  setMapCenter,
  setMapZoom,
  toggleTheme,
  setTheme,
  addNotification,
  removeNotification,
  clearNotifications,
  toggleMobileMenu,
  closeMobileMenu,
} = uiSlice.actions

export default uiSlice.reducer
