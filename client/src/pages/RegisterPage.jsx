import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { gsap } from 'gsap'
import { 
  User,
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Phone,
  ArrowRight,
  MapPin,
  CheckCircle,
  AlertCircle,
  Shield
} from 'lucide-react'
import Button from '../components/ui/Button'
import CustomGoogleButton from '../components/auth/CustomGoogleButton'
import toast from 'react-hot-toast'

const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [step, setStep] = useState(1)
  const formRef = useRef(null)
  const navigate = useNavigate()

  const { register, handleSubmit, formState: { errors }, watch, trigger } = useForm()
  const watchPassword = watch('password')

  useEffect(() => {
    // Animate form entrance
    gsap.fromTo(
      '.register-form',
      { opacity: 0, y: 30, scale: 0.95 },
      { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'back.out(1.7)' }
    )

    // Animate background elements
    gsap.fromTo(
      '.bg-element',
      { opacity: 0, scale: 0 },
      { 
        opacity: 1, 
        scale: 1, 
        duration: 1.2, 
        stagger: 0.2, 
        ease: 'elastic.out(1, 0.5)',
        delay: 0.3
      }
    )
  }, [])

  const onSubmit = async (data) => {
    setIsLoading(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2500))
      
      // Mock successful registration
      toast.success('Account created successfully! Welcome to TaxiGo!')
      navigate('/login')
    } catch (error) {
      toast.error('Registration failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleNextStep = async () => {
    const isValid = await trigger(['firstName', 'lastName', 'email', 'phone'])
    if (isValid) {
      setStep(2)
      // Animate step transition
      gsap.fromTo(
        '.step-2',
        { opacity: 0, x: 50 },
        { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' }
      )
    }
  }

  const handlePrevStep = () => {
    setStep(1)
    gsap.fromTo(
      '.step-1',
      { opacity: 0, x: -50 },
      { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' }
    )
  }

  const handleSocialRegister = (provider) => {
    toast.success(`${provider} registration coming soon!`)
  }

  const passwordStrength = (password) => {
    if (!password) return { score: 0, label: '', color: '' }
    
    let score = 0
    if (password.length >= 8) score++
    if (/[A-Z]/.test(password)) score++
    if (/[a-z]/.test(password)) score++
    if (/[0-9]/.test(password)) score++
    if (/[^A-Za-z0-9]/.test(password)) score++

    const levels = [
      { score: 0, label: 'Very Weak', color: 'bg-red-500' },
      { score: 1, label: 'Weak', color: 'bg-red-400' },
      { score: 2, label: 'Fair', color: 'bg-yellow-500' },
      { score: 3, label: 'Good', color: 'bg-blue-500' },
      { score: 4, label: 'Strong', color: 'bg-green-500' },
      { score: 5, label: 'Very Strong', color: 'bg-green-600' }
    ]

    return levels[score] || levels[0]
  }

  const strength = passwordStrength(watchPassword)

  return (
    <div className="min-h-screen pt-16 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="bg-element absolute top-20 left-10 w-32 h-32 bg-orange-200/30 rounded-full blur-3xl"></div>
        <div className="bg-element absolute top-40 right-20 w-40 h-40 bg-pink-200/30 rounded-full blur-3xl"></div>
        <div className="bg-element absolute bottom-20 left-1/4 w-24 h-24 bg-purple-200/30 rounded-full blur-3xl"></div>
        <div className="bg-element absolute bottom-40 right-1/3 w-36 h-36 bg-blue-200/30 rounded-full blur-3xl"></div>
      </div>

      <div className="flex items-center justify-center min-h-screen py-12 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-md w-full space-y-8">
          {/* Header */}
          <div className="register-form text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="relative">
                <MapPin className="h-12 w-12 text-orange-500" />
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full blur-lg opacity-30"></div>
              </div>
              <span className="ml-3 text-3xl font-bold gradient-text">TaxiGo</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Join TaxiGo Today!
            </h2>
            <p className="text-gray-600">
              Create your account and start your journey with us
            </p>
          </div>

          {/* Progress Indicator */}
          <div className="register-form">
            <div className="flex items-center justify-center mb-8">
              <div className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= 1 ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  1
                </div>
                <div className={`w-16 h-1 mx-2 ${step >= 2 ? 'bg-orange-500' : 'bg-gray-200'}`}></div>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= 2 ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  2
                </div>
              </div>
            </div>
          </div>

          {/* Registration Form */}
          <div className="register-form card p-8">
            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
              {/* Step 1: Personal Information */}
              {step === 1 && (
                <div className="step-1 space-y-6">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-semibold text-gray-900">Personal Information</h3>
                    <p className="text-gray-600 text-sm">Tell us about yourself</p>
                  </div>

                  {/* Name Fields */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        First Name
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <User className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          {...register('firstName', {
                            required: 'First name is required',
                            minLength: {
                              value: 2,
                              message: 'First name must be at least 2 characters'
                            }
                          })}
                          type="text"
                          className={`input-field pl-10 ${errors.firstName ? 'border-red-500' : ''}`}
                          placeholder="John"
                        />
                      </div>
                      {errors.firstName && (
                        <div className="mt-1 flex items-center text-red-600 text-sm">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.firstName.message}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Last Name
                      </label>
                      <input
                        {...register('lastName', {
                          required: 'Last name is required',
                          minLength: {
                            value: 2,
                            message: 'Last name must be at least 2 characters'
                          }
                        })}
                        type="text"
                        className={`input-field ${errors.lastName ? 'border-red-500' : ''}`}
                        placeholder="Doe"
                      />
                      {errors.lastName && (
                        <div className="mt-1 flex items-center text-red-600 text-sm">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.lastName.message}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Email Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        {...register('email', {
                          required: 'Email is required',
                          pattern: {
                            value: /^\S+@\S+$/i,
                            message: 'Invalid email address'
                          }
                        })}
                        type="email"
                        className={`input-field pl-10 ${errors.email ? 'border-red-500' : ''}`}
                        placeholder="john.doe@example.com"
                      />
                    </div>
                    {errors.email && (
                      <div className="mt-1 flex items-center text-red-600 text-sm">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        {errors.email.message}
                      </div>
                    )}
                  </div>

                  {/* Phone Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Phone className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        {...register('phone', {
                          required: 'Phone number is required',
                          pattern: {
                            value: /^[+]?[\d\s\-\(\)]{10,}$/,
                            message: 'Invalid phone number'
                          }
                        })}
                        type="tel"
                        className={`input-field pl-10 ${errors.phone ? 'border-red-500' : ''}`}
                        placeholder="+91 98765 43210"
                      />
                    </div>
                    {errors.phone && (
                      <div className="mt-1 flex items-center text-red-600 text-sm">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        {errors.phone.message}
                      </div>
                    )}
                  </div>

                  {/* Next Button */}
                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    fullWidth={true}
                    icon={ArrowRight}
                    iconPosition="right"
                    onClick={handleNextStep}
                    animate={true}
                    haptic={true}
                  >
                    Continue
                  </Button>
                </div>
              )}

              {/* Step 2: Security */}
              {step === 2 && (
                <div className="step-2 space-y-6">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-semibold text-gray-900">Security Setup</h3>
                    <p className="text-gray-600 text-sm">Create a secure password</p>
                  </div>

                  {/* Password Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        {...register('password', {
                          required: 'Password is required',
                          minLength: {
                            value: 8,
                            message: 'Password must be at least 8 characters'
                          }
                        })}
                        type={showPassword ? 'text' : 'password'}
                        className={`input-field pl-10 pr-10 ${errors.password ? 'border-red-500' : ''}`}
                        placeholder="Create a strong password"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        ) : (
                          <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        )}
                      </button>
                    </div>
                    
                    {/* Password Strength Indicator */}
                    {watchPassword && (
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-gray-600">Password Strength:</span>
                          <span className={`font-medium ${
                            strength.score >= 3 ? 'text-green-600' : 
                            strength.score >= 2 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {strength.label}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-300 ${strength.color}`}
                            style={{ width: `${(strength.score / 5) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                    
                    {errors.password && (
                      <div className="mt-1 flex items-center text-red-600 text-sm">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        {errors.password.message}
                      </div>
                    )}
                  </div>

                  {/* Confirm Password Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Shield className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        {...register('confirmPassword', {
                          required: 'Please confirm your password',
                          validate: value => value === watchPassword || 'Passwords do not match'
                        })}
                        type={showConfirmPassword ? 'text' : 'password'}
                        className={`input-field pl-10 pr-10 ${errors.confirmPassword ? 'border-red-500' : ''}`}
                        placeholder="Confirm your password"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        ) : (
                          <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <div className="mt-1 flex items-center text-red-600 text-sm">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        {errors.confirmPassword.message}
                      </div>
                    )}
                  </div>

                  {/* Terms and Conditions */}
                  <div className="flex items-start">
                    <input
                      {...register('terms', {
                        required: 'You must accept the terms and conditions'
                      })}
                      type="checkbox"
                      className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded mt-1"
                    />
                    <label className="ml-2 block text-sm text-gray-700">
                      I agree to the{' '}
                      <Link to="/terms" className="text-orange-600 hover:text-orange-500 font-medium">
                        Terms of Service
                      </Link>{' '}
                      and{' '}
                      <Link to="/privacy" className="text-orange-600 hover:text-orange-500 font-medium">
                        Privacy Policy
                      </Link>
                    </label>
                  </div>
                  {errors.terms && (
                    <div className="flex items-center text-red-600 text-sm">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.terms.message}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex space-x-4">
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={handlePrevStep}
                      animate={true}
                      className="flex-1"
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      icon={ArrowRight}
                      iconPosition="right"
                      loading={isLoading}
                      disabled={isLoading}
                      animate={true}
                      haptic={true}
                      sound={true}
                      loadingText="Creating Account..."
                      successText="Account Created!"
                      className="flex-1"
                    >
                      Create Account
                    </Button>
                  </div>
                </div>
              )}
            </form>

            {/* Social Registration - Only show on step 1 */}
            {step === 1 && (
              <>
                <div className="mt-6">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">Or register with</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <CustomGoogleButton
                    variant="outline"
                    size="md"
                    fullWidth={true}
                    text="Google"
                    onSuccess={(result) => {
                      console.log('Google registration successful:', result)
                      navigate('/', { replace: true })
                    }}
                    onError={(error) => {
                      console.error('Google registration failed:', error)
                    }}
                  />
                  <Button
                    variant="outline"
                    size="md"
                    fullWidth={true}
                    onClick={() => handleSocialRegister('Facebook')}
                    animate={true}
                    className="text-gray-700"
                  >
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                    Facebook
                  </Button>
                </div>
              </>
            )}
          </div>

          {/* Sign In Link */}
          <div className="register-form text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-orange-600 hover:text-orange-500 transition-colors"
              >
                Sign in here
              </Link>
            </p>
          </div>

          {/* Security Features */}
          <div className="register-form grid grid-cols-3 gap-4 text-center">
            <div className="p-4">
              <Shield className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <p className="text-xs text-gray-600">Secure Registration</p>
            </div>
            <div className="p-4">
              <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <p className="text-xs text-gray-600">Instant Verification</p>
            </div>
            <div className="p-4">
              <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <p className="text-xs text-gray-600">Free to Join</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
