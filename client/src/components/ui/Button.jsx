import { useState, useRef, useEffect, forwardRef } from 'react'
import { gsap } from 'gsap'
import { 
  Loader2, 
  Check, 
  X, 
  AlertTriangle,
  ChevronDown,
  ExternalLink
} from 'lucide-react'
import LoadingSpinner from './LoadingSpinner'

const Button = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  success = false,
  error = false,
  icon: Icon,
  iconPosition = 'left',
  fullWidth = false,
  rounded = 'lg',
  shadow = true,
  animate = true,
  haptic = true,
  sound = false,
  confirmAction = false,
  confirmMessage = 'Are you sure?',
  loadingText = 'Loading...',
  successText = 'Success!',
  errorText = 'Error!',
  onClick,
  onSuccess,
  onError,
  className = '',
  type = 'button',
  ariaLabel,
  tooltip,
  external = false,
  dropdown = false,
  ...props
}, ref) => {
  const [isPressed, setIsPressed] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [buttonState, setButtonState] = useState('idle') // idle, loading, success, error
  const [ripples, setRipples] = useState([])
  const buttonRef = useRef(null)
  const timeoutRef = useRef(null)

  // Combine refs
  const combinedRef = ref || buttonRef

  // Haptic feedback
  const triggerHaptic = () => {
    if (haptic && 'vibrate' in navigator) {
      navigator.vibrate(50)
    }
  }

  // Sound feedback
  const playSound = (type = 'click') => {
    if (sound && 'AudioContext' in window) {
      const audioContext = new AudioContext()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      oscillator.frequency.setValueAtTime(
        type === 'success' ? 800 : type === 'error' ? 300 : 600, 
        audioContext.currentTime
      )
      oscillator.type = 'sine'
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)
      
      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.1)
    }
  }

  // Ripple effect
  const createRipple = (event) => {
    const button = combinedRef.current
    if (!button) return

    const rect = button.getBoundingClientRect()
    const size = Math.max(rect.width, rect.height)
    const x = event.clientX - rect.left - size / 2
    const y = event.clientY - rect.top - size / 2

    const newRipple = {
      x,
      y,
      size,
      id: Date.now()
    }

    setRipples(prev => [...prev, newRipple])

    setTimeout(() => {
      setRipples(prev => prev.filter(ripple => ripple.id !== newRipple.id))
    }, 600)
  }

  // Handle click with all features
  const handleClick = async (event) => {
    if (disabled || loading || buttonState === 'loading') return

    // Create ripple effect
    if (animate) createRipple(event)
    
    // Haptic feedback
    triggerHaptic()
    
    // Sound feedback
    playSound('click')

    // Confirmation dialog
    if (confirmAction && !showConfirm) {
      setShowConfirm(true)
      return
    }

    // Reset confirmation
    setShowConfirm(false)

    // Set loading state
    setButtonState('loading')

    try {
      // Execute onClick
      if (onClick) {
        const result = await onClick(event)
        
        // Handle success
        setButtonState('success')
        playSound('success')
        if (onSuccess) onSuccess(result)
        
        // Reset after delay
        timeoutRef.current = setTimeout(() => {
          setButtonState('idle')
        }, 2000)
      }
    } catch (error) {
      // Handle error
      setButtonState('error')
      playSound('error')
      if (onError) onError(error)
      
      // Reset after delay
      timeoutRef.current = setTimeout(() => {
        setButtonState('idle')
      }, 3000)
    }
  }

  // Cleanup timeout
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  // Animation effects
  useEffect(() => {
    if (!animate || !combinedRef.current) return

    const button = combinedRef.current

    // Hover animations
    const handleMouseEnter = () => {
      gsap.to(button, {
        scale: 1.05,
        duration: 0.2,
        ease: 'power2.out'
      })
    }

    const handleMouseLeave = () => {
      gsap.to(button, {
        scale: 1,
        duration: 0.2,
        ease: 'power2.out'
      })
    }

    button.addEventListener('mouseenter', handleMouseEnter)
    button.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      button.removeEventListener('mouseenter', handleMouseEnter)
      button.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [animate])

  // Variants
  const variants = {
    primary: 'bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white border-transparent',
    secondary: 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white border-transparent',
    outline: 'border-2 border-orange-500 text-orange-500 hover:bg-gradient-to-r hover:from-orange-500 hover:to-pink-500 hover:text-white hover:border-transparent bg-transparent',
    ghost: 'text-gray-700 hover:text-orange-600 hover:bg-orange-50 border-transparent bg-transparent',
    danger: 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white border-transparent',
    success: 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white border-transparent',
    warning: 'bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white border-transparent',
    glass: 'bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20'
  }

  // Sizes
  const sizes = {
    xs: 'px-2 py-1 text-xs',
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3 text-base',
    lg: 'px-6 py-4 text-lg',
    xl: 'px-8 py-5 text-xl'
  }

  // Rounded variants
  const roundedVariants = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-xl',
    xl: 'rounded-2xl',
    full: 'rounded-full'
  }

  // Get current state content
  const getCurrentContent = () => {
    if (buttonState === 'loading' || loading) {
      return (
        <div className="flex items-center justify-center">
          <LoadingSpinner size="sm" color="white" variant="spin" />
          <span className="ml-2">{loadingText}</span>
        </div>
      )
    }

    if (buttonState === 'success' && success !== false) {
      return (
        <div className="flex items-center justify-center">
          <Check className="h-4 w-4 mr-2" />
          <span>{successText}</span>
        </div>
      )
    }

    if (buttonState === 'error' && error !== false) {
      return (
        <div className="flex items-center justify-center">
          <X className="h-4 w-4 mr-2" />
          <span>{errorText}</span>
        </div>
      )
    }

    return (
      <div className="flex items-center justify-center">
        {Icon && iconPosition === 'left' && <Icon className="h-4 w-4 mr-2" />}
        <span>{children}</span>
        {Icon && iconPosition === 'right' && <Icon className="h-4 w-4 ml-2" />}
        {external && <ExternalLink className="h-4 w-4 ml-2" />}
        {dropdown && <ChevronDown className="h-4 w-4 ml-2" />}
      </div>
    )
  }

  // Base classes
  const baseClasses = `
    relative inline-flex items-center justify-center font-semibold
    transition-all duration-300 transform
    focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
    overflow-hidden
    ${variants[variant]}
    ${sizes[size]}
    ${roundedVariants[rounded]}
    ${fullWidth ? 'w-full' : ''}
    ${shadow ? 'shadow-lg hover:shadow-xl' : ''}
    ${isPressed ? 'scale-95' : ''}
    ${className}
  `

  return (
    <>
      <button
        ref={combinedRef}
        type={type}
        className={baseClasses}
        onClick={handleClick}
        onMouseDown={() => setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        onMouseLeave={() => setIsPressed(false)}
        disabled={disabled || buttonState === 'loading'}
        aria-label={ariaLabel || (typeof children === 'string' ? children : undefined)}
        title={tooltip}
        {...props}
      >
        {/* Shimmer effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-1000" />
        
        {/* Ripple effects */}
        {ripples.map(ripple => (
          <span
            key={ripple.id}
            className="absolute bg-white/30 rounded-full animate-ping"
            style={{
              left: ripple.x,
              top: ripple.y,
              width: ripple.size,
              height: ripple.size,
            }}
          />
        ))}

        {/* Content */}
        <span className="relative z-10">
          {getCurrentContent()}
        </span>
      </button>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm mx-4 shadow-2xl">
            <div className="flex items-center mb-4">
              <AlertTriangle className="h-6 w-6 text-orange-500 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">Confirm Action</h3>
            </div>
            <p className="text-gray-600 mb-6">{confirmMessage}</p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleClick}
                className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
})

Button.displayName = 'Button'

export default Button
