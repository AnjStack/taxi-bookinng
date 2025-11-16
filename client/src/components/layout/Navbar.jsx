import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { Menu, X, User, LogOut, Settings, MapPin } from 'lucide-react'
import { logout } from '../../store/slices/userSlice'
import { toggleMobileMenu, closeMobileMenu } from '../../store/slices/uiSlice'
import { gsap } from 'gsap'
import Button from '../ui/Button'
import IconButton from '../ui/IconButton'

const Navbar = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { isAuthenticated, user } = useSelector((state) => state.user)
  const { isMobileMenuOpen } = useSelector((state) => state.ui)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    // Animate navbar on mount
    gsap.fromTo(
      '.navbar',
      { y: -100, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' }
    )
  }, [])

  const handleLogout = () => {
    dispatch(logout())
    dispatch(closeMobileMenu())
    navigate('/')
  }

  const handleMobileMenuToggle = () => {
    dispatch(toggleMobileMenu())
  }

  const handleLinkClick = () => {
    dispatch(closeMobileMenu())
  }

  return (
    <nav
      className={`navbar fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled
          ? 'bg-white/90 backdrop-blur-xl shadow-2xl border-b border-white/20'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link
            to="/"
            className="group flex items-center space-x-3 text-2xl font-bold transition-all duration-300"
            onClick={handleLinkClick}
          >
            <div className="relative">
              <MapPin className={`h-8 w-8 transition-all duration-300 ${
                isScrolled ? 'text-orange-600' : 'text-white'
              } group-hover:scale-110`} />
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full blur-lg opacity-0 group-hover:opacity-30 transition-opacity duration-300"></div>
            </div>
            <span className={`gradient-text group-hover:scale-105 transition-transform duration-300 ${
              isScrolled ? '' : 'text-white'
            }`}>TaxiGo</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className={`relative font-semibold transition-all duration-300 hover:scale-105 ${
                isScrolled ? 'text-gray-700 hover:text-orange-600' : 'text-white/90 hover:text-white'
              }`}
            >
              <span className="relative z-10">Home</span>
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-pink-500 rounded-lg opacity-0 hover:opacity-10 transition-opacity duration-300 -m-2"></div>
            </Link>
            <Link
              to="/booking"
              className={`relative font-semibold transition-all duration-300 hover:scale-105 ${
                isScrolled ? 'text-gray-700 hover:text-orange-600' : 'text-white/90 hover:text-white'
              }`}
            >
              <span className="relative z-10">Book Ride</span>
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-pink-500 rounded-lg opacity-0 hover:opacity-10 transition-opacity duration-300 -m-2"></div>
            </Link>
            {isAuthenticated && (
              <Link
                to="/bookings"
                className={`relative font-semibold transition-all duration-300 hover:scale-105 ${
                  isScrolled ? 'text-gray-700 hover:text-orange-600' : 'text-white/90 hover:text-white'
                }`}
              >
                <span className="relative z-10">My Bookings</span>
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-pink-500 rounded-lg opacity-0 hover:opacity-10 transition-opacity duration-300 -m-2"></div>
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className={`relative font-semibold transition-all duration-300 hover:scale-105 ${
                  isScrolled ? 'text-gray-700 hover:text-orange-600' : 'text-white/90 hover:text-white'
                }`}
              >
                <span className="relative z-10">Admin</span>
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-pink-500 rounded-lg opacity-0 hover:opacity-10 transition-opacity duration-300 -m-2"></div>
              </Link>
            )}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition-colors">
                  <User className="h-5 w-5" />
                  <span className="font-medium">{user?.name}</span>
                </button>
                
                {/* Dropdown Menu */}
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  <div className="py-2">
                    <Link
                      to="/profile"
                      className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <Settings className="h-4 w-4" />
                      <span>Profile</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-2 w-full px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-primary-600 font-medium transition-colors"
                >
                  Login
                </Link>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => navigate('/register')}
                  animate={true}
                  haptic={true}
                  sound={true}
                  loadingText="Redirecting..."
                >
                  Sign Up
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <IconButton
            icon={isMobileMenuOpen ? X : Menu}
            variant="ghost"
            size="md"
            onClick={handleMobileMenuToggle}
            tooltip={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden"
            animate={true}
            haptic={true}
          />
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-16 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
            <div className="px-4 py-6 space-y-4">
              <Link
                to="/"
                className="block text-gray-700 hover:text-primary-600 font-medium transition-colors"
                onClick={handleLinkClick}
              >
                Home
              </Link>
              <Link
                to="/booking"
                className="block text-gray-700 hover:text-primary-600 font-medium transition-colors"
                onClick={handleLinkClick}
              >
                Book Ride
              </Link>
              {isAuthenticated && (
                <Link
                  to="/bookings"
                  className="block text-gray-700 hover:text-primary-600 font-medium transition-colors"
                  onClick={handleLinkClick}
                >
                  My Bookings
                </Link>
              )}
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="block text-gray-700 hover:text-primary-600 font-medium transition-colors"
                  onClick={handleLinkClick}
                >
                  Admin
                </Link>
              )}
              
              <div className="border-t border-gray-200 pt-4">
                {isAuthenticated ? (
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 text-gray-700">
                      <User className="h-5 w-5" />
                      <span className="font-medium">{user?.name}</span>
                    </div>
                    <Link
                      to="/profile"
                      className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition-colors"
                      onClick={handleLinkClick}
                    >
                      <Settings className="h-4 w-4" />
                      <span>Profile</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Link
                      to="/login"
                      className="block text-gray-700 hover:text-primary-600 font-medium transition-colors"
                      onClick={handleLinkClick}
                    >
                      Login
                    </Link>
                    <Button
                      variant="primary"
                      size="md"
                      fullWidth={true}
                      onClick={() => {
                        handleLinkClick()
                        navigate('/register')
                      }}
                      animate={true}
                      haptic={true}
                      sound={true}
                      loadingText="Redirecting..."
                    >
                      Sign Up
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar
