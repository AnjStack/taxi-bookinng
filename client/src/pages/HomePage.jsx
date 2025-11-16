import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { 
  MapPin, 
  Clock, 
  Shield, 
  Star, 
  Users, 
  Car, 
  CreditCard,
  CheckCircle,
  ArrowRight,
  UserPlus,
  BookOpen
} from 'lucide-react'
import { heroAnimations, scrollAnimations } from '../animations/gsapAnimations'
import Button from '../components/ui/Button'
import ButtonGroup from '../components/ui/ButtonGroup'

gsap.registerPlugin(ScrollTrigger)

const HomePage = () => {
  const { isAuthenticated } = useSelector((state) => state.user)
  const navigate = useNavigate()
  const heroRef = useRef(null)
  const featuresRef = useRef(null)
  const statsRef = useRef(null)

  const handleBookRide = async () => {
    // Simulate navigation delay for smooth UX
    await new Promise(resolve => setTimeout(resolve, 500))
    navigate('/booking')
  }

  const handleSignUp = async () => {
    await new Promise(resolve => setTimeout(resolve, 300))
    navigate('/register')
  }

  const handleLearnMore = async () => {
    await new Promise(resolve => setTimeout(resolve, 200))
    navigate('/about')
  }

  useEffect(() => {
    // Hero animations
    heroAnimations.init()
    heroAnimations.taxiFloat()

    // Initialize scroll animations
    scrollAnimations.init()

    // Stats counter animation
    const statsElements = document.querySelectorAll('.stat-number')
    statsElements.forEach((element) => {
      const finalValue = parseInt(element.textContent)
      gsap.fromTo(
        element,
        { textContent: 0 },
        {
          textContent: finalValue,
          duration: 2,
          ease: 'power2.out',
          snap: { textContent: 1 },
          scrollTrigger: {
            trigger: element,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      )
    })

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill())
    }
  }, [])

  const features = [
    {
      icon: <Clock className="h-8 w-8" />,
      title: 'Quick Booking',
      description: 'Book your ride in under 30 seconds with our intuitive interface',
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: 'Safe & Secure',
      description: 'All drivers are verified and vehicles are regularly inspected',
    },
    {
      icon: <CreditCard className="h-8 w-8" />,
      title: 'Multiple Payment Options',
      description: 'Pay with cash, card, or digital wallets - your choice',
    },
    {
      icon: <MapPin className="h-8 w-8" />,
      title: 'Real-time Tracking',
      description: 'Track your ride in real-time and share your trip with loved ones',
    },
  ]

  const vehicleTypes = [
    {
      name: 'Economy',
      description: 'Affordable rides for everyday travel',
      icon: '🚗',
      price: 'Starting ₹50',
      features: ['AC', 'Music', '4 Seats'],
    },
    {
      name: 'Premium',
      description: 'Comfortable rides with extra space',
      icon: '🚙',
      price: 'Starting ₹80',
      features: ['AC', 'Music', 'WiFi', '4 Seats'],
    },
    {
      name: 'Luxury',
      description: 'Premium experience with luxury vehicles',
      icon: '🏎️',
      price: 'Starting ₹150',
      features: ['AC', 'Music', 'WiFi', 'Leather Seats'],
    },
    {
      name: 'SUV',
      description: 'Spacious rides for groups and families',
      icon: '🚐',
      price: 'Starting ₹120',
      features: ['AC', 'Music', 'Extra Space', '6 Seats'],
    },
  ]

  const stats = [
    { number: 50000, label: 'Happy Customers', suffix: '+' },
    { number: 1000, label: 'Verified Drivers', suffix: '+' },
    { number: 25, label: 'Cities Covered', suffix: '+' },
    { number: 99, label: 'Customer Satisfaction', suffix: '%' },
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center gradient-bg overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-black/30 via-transparent to-black/20"></div>
        
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-32 h-32 bg-white rounded-full float-animation"></div>
          <div className="absolute top-40 right-20 w-24 h-24 bg-yellow-300 rounded-full float-animation" style={{animationDelay: '1s'}}></div>
          <div className="absolute bottom-20 left-1/4 w-16 h-16 bg-pink-300 rounded-full float-animation" style={{animationDelay: '2s'}}></div>
          <div className="absolute top-1/2 right-1/4 w-20 h-20 bg-blue-300 rounded-full float-animation" style={{animationDelay: '0.5s'}}></div>
        </div>
        
        {/* Gradient Orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-pink-400 to-purple-600 rounded-full blur-3xl opacity-30 animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-orange-400 to-yellow-600 rounded-full blur-3xl opacity-30 animate-pulse" style={{animationDelay: '1s'}}></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <h1 className="hero-title text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
                <span className="block">Your Ride,</span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400 glow-effect">On Demand</span>
              </h1>
              
              <p className="hero-subtitle text-xl md:text-2xl text-white/90 max-w-2xl leading-relaxed">
                Experience the future of transportation with our premium taxi booking service. 
                <span className="block mt-2 text-lg text-white/70">Safe • Fast • Reliable • Available 24/7</span>
              </p>
              
              <div className="hero-cta flex flex-col sm:flex-row gap-6 justify-center lg:justify-start">
                <Button
                  variant="primary"
                  size="lg"
                  icon={ArrowRight}
                  iconPosition="right"
                  onClick={handleBookRide}
                  animate={true}
                  haptic={true}
                  sound={true}
                  loadingText="Redirecting..."
                  className="text-lg px-10 py-4 shadow-2xl hover:shadow-orange-500/25"
                  rounded="full"
                >
                  Book Your Ride Now
                </Button>
                
                {!isAuthenticated && (
                  <Button
                    variant="glass"
                    size="lg"
                    icon={UserPlus}
                    iconPosition="right"
                    onClick={handleSignUp}
                    animate={true}
                    haptic={true}
                    loadingText="Redirecting..."
                    className="text-lg px-10 py-4 border-2 border-white/30 hover:border-white/50"
                    rounded="full"
                  >
                    Sign Up Free
                  </Button>
                )}
              </div>
            </div>
            
            <div className="hero-taxi relative">
              <div className="relative z-10 transform hover:scale-110 transition-transform duration-500">
                <div className="text-9xl float-animation filter drop-shadow-2xl">🚖</div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-500 rounded-full blur-3xl opacity-30 glow-effect"></div>
              <div className="absolute -inset-4 bg-gradient-to-r from-orange-400 to-pink-400 rounded-full blur-2xl opacity-20 animate-pulse"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section ref={featuresRef} className="py-24 bg-gradient-to-br from-white via-blue-50/30 to-purple-50/30 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-full h-full" style={{backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(0,0,0,0.15) 1px, transparent 0)', backgroundSize: '40px 40px'}}></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-20 fade-in-scroll">
            <h2 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="gradient-text">Why Choose</span>
              <span className="block text-gray-900">TaxiGo?</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Experience the future of transportation with cutting-edge technology and premium service
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group text-center p-8 card hover:scale-105 transform transition-all duration-500 scale-in-scroll relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-100 to-pink-100 text-orange-600 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-orange-600 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vehicle Types Section */}
      <section className="py-24 bg-gradient-to-br from-gray-50 via-white to-blue-50/50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20 fade-in-scroll">
            <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Choose Your <span className="gradient-text">Perfect Ride</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              From budget-friendly to luxury experiences, discover the perfect vehicle for every journey and occasion
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {vehicleTypes.map((vehicle, index) => (
              <div
                key={index}
                className="group card hover:scale-105 transform transition-all duration-500 slide-in-left relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-pink-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="text-center mb-6">
                    <div className="text-7xl mb-4 group-hover:scale-110 transition-transform duration-300 filter drop-shadow-lg">{vehicle.icon}</div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">
                      {vehicle.name}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {vehicle.description}
                    </p>
                  </div>
                
                  <div className="space-y-4">
                    <div className="text-center p-4 bg-gradient-to-r from-orange-50 to-pink-50 rounded-xl">
                      <span className="text-3xl font-bold gradient-text">
                        {vehicle.price}
                      </span>
                    </div>
                    
                    <ul className="space-y-2">
                      {vehicle.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-center text-gray-700 font-medium">
                          <CheckCircle className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section ref={statsRef} className="py-24 gradient-bg text-white relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-40 h-40 bg-yellow-400/20 rounded-full blur-2xl animate-pulse" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-pink-400/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-20 fade-in-scroll">
            <h2 className="text-5xl md:text-6xl font-bold mb-6">
              Trusted by <span className="text-yellow-400">Thousands</span>
            </h2>
            <p className="text-xl text-white/90 max-w-3xl mx-auto leading-relaxed">
              Join our rapidly growing community of satisfied customers worldwide
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center scale-in-scroll group">
                <div className="glass-card p-8 hover:bg-white/20 transition-all duration-300 group-hover:scale-105">
                  <div className="text-6xl md:text-7xl font-bold mb-4 text-yellow-400 group-hover:text-white transition-colors">
                    <span className="stat-number">{stat.number}</span>
                    <span>{stat.suffix}</span>
                  </div>
                  <p className="text-xl text-white/90 font-semibold">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8 fade-in-scroll">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Book your first ride today and experience the TaxiGo difference
          </p>
          
          <ButtonGroup spacing="spaced" className="justify-center">
            <Button
              variant="primary"
              size="lg"
              icon={Car}
              iconPosition="right"
              onClick={handleBookRide}
              animate={true}
              haptic={true}
              sound={true}
              loadingText="Redirecting..."
              className="text-lg px-8 py-4"
              rounded="full"
            >
              Book Now
            </Button>
            
            <Button
              variant="outline"
              size="lg"
              icon={BookOpen}
              iconPosition="right"
              onClick={handleLearnMore}
              animate={true}
              haptic={true}
              loadingText="Loading..."
              className="text-lg px-8 py-4"
              rounded="full"
            >
              Learn More
            </Button>
          </ButtonGroup>
        </div>
      </section>
    </div>
  )
}

export default HomePage
