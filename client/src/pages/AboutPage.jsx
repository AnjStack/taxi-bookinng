import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { 
  MapPin, 
  Users, 
  Award, 
  Shield, 
  Clock, 
  Star,
  CheckCircle,
  Heart,
  Globe,
  Zap
} from 'lucide-react'
import Button from '../components/ui/Button'

gsap.registerPlugin(ScrollTrigger)

const AboutPage = () => {
  const heroRef = useRef(null)
  const statsRef = useRef(null)
  const teamRef = useRef(null)

  useEffect(() => {
    // Hero animation
    gsap.fromTo(
      '.about-hero',
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }
    )

    // Stats animation
    gsap.fromTo(
      '.stat-card',
      { opacity: 0, y: 30, scale: 0.9 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.6,
        stagger: 0.1,
        ease: 'back.out(1.7)',
        scrollTrigger: {
          trigger: statsRef.current,
          start: 'top 80%',
        }
      }
    )

    // Team cards animation
    gsap.fromTo(
      '.team-card',
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: teamRef.current,
          start: 'top 80%',
        }
      }
    )
  }, [])

  const stats = [
    { icon: Users, number: '50K+', label: 'Happy Customers', color: 'text-blue-500' },
    { icon: MapPin, number: '25+', label: 'Cities Covered', color: 'text-green-500' },
    { icon: Clock, number: '24/7', label: 'Service Available', color: 'text-orange-500' },
    { icon: Award, number: '99%', label: 'Customer Satisfaction', color: 'text-purple-500' }
  ]

  const values = [
    {
      icon: Shield,
      title: 'Safety First',
      description: 'Your safety is our top priority. All drivers are verified and vehicles are regularly inspected.',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Heart,
      title: 'Customer Care',
      description: 'We care about every customer and strive to provide exceptional service every time.',
      color: 'from-pink-500 to-rose-500'
    },
    {
      icon: Zap,
      title: 'Innovation',
      description: 'We continuously innovate to bring you the latest technology and best user experience.',
      color: 'from-yellow-500 to-orange-500'
    },
    {
      icon: Globe,
      title: 'Accessibility',
      description: 'Making transportation accessible to everyone, everywhere, at any time.',
      color: 'from-green-500 to-emerald-500'
    }
  ]

  const team = [
    {
      name: 'Sarah Johnson',
      role: 'CEO & Founder',
      image: '👩‍💼',
      description: 'Visionary leader with 15+ years in transportation technology.'
    },
    {
      name: 'Michael Chen',
      role: 'CTO',
      image: '👨‍💻',
      description: 'Tech innovator passionate about creating seamless user experiences.'
    },
    {
      name: 'Emily Rodriguez',
      role: 'Head of Operations',
      image: '👩‍🔧',
      description: 'Operations expert ensuring smooth rides across all cities.'
    },
    {
      name: 'David Kim',
      role: 'Head of Safety',
      image: '👨‍🛡️',
      description: 'Safety specialist committed to protecting every passenger.'
    }
  ]

  return (
    <div className="min-h-screen pt-16">
      {/* Hero Section */}
      <section ref={heroRef} className="py-20 bg-gradient-to-br from-orange-400 via-pink-500 to-purple-600 text-white relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-40 h-40 bg-yellow-400/20 rounded-full blur-2xl animate-pulse" style={{animationDelay: '1s'}}></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="about-hero text-center max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Revolutionizing <span className="text-yellow-400">Transportation</span>
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8 leading-relaxed">
              We're on a mission to make transportation accessible, safe, and convenient for everyone. 
              Join millions of satisfied customers who trust TaxiGo for their daily commute.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                variant="glass"
                size="lg"
                className="border-2 border-white/30 hover:border-white/50"
                rounded="full"
                animate={true}
              >
                Our Story
              </Button>
              <Button
                variant="primary"
                size="lg"
                className="bg-white text-gray-900 hover:bg-gray-100"
                rounded="full"
                animate={true}
              >
                Join Our Team
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section ref={statsRef} className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Trusted by <span className="gradient-text">Millions</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our numbers speak for themselves. We're proud to serve customers across multiple cities.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="stat-card text-center p-8 card hover:scale-105 transition-transform duration-300">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 bg-gradient-to-br from-gray-100 to-gray-200 ${stat.color}`}>
                  <stat.icon className="h-8 w-8" />
                </div>
                <div className="text-4xl font-bold text-gray-900 mb-2">{stat.number}</div>
                <p className="text-gray-600 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Our <span className="gradient-text">Values</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              These core values guide everything we do and shape the experience we deliver.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {values.map((value, index) => (
              <div key={index} className="group p-8 card hover:scale-105 transition-all duration-300 relative overflow-hidden">
                <div className={`absolute inset-0 bg-gradient-to-br ${value.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
                <div className="relative z-10">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 bg-gradient-to-br ${value.color} text-white shadow-lg`}>
                    <value.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">{value.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{value.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section ref={teamRef} className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Meet Our <span className="gradient-text">Team</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              The passionate individuals behind TaxiGo, working tirelessly to improve your transportation experience.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <div key={index} className="team-card text-center p-6 card hover:scale-105 transition-all duration-300 group">
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  {member.image}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{member.name}</h3>
                <p className="text-orange-600 font-semibold mb-4">{member.role}</p>
                <p className="text-gray-600 text-sm leading-relaxed">{member.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 gradient-bg text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Join the Revolution?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Experience the future of transportation with TaxiGo today.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              variant="glass"
              size="lg"
              className="border-2 border-white/30 hover:border-white/50"
              rounded="full"
              animate={true}
            >
              Download App
            </Button>
            <Button
              variant="primary"
              size="lg"
              className="bg-white text-gray-900 hover:bg-gray-100"
              rounded="full"
              animate={true}
            >
              Book Your First Ride
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default AboutPage
