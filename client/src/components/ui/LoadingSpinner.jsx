import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

const LoadingSpinner = ({ size = 'md', color = 'primary', className = '', variant = 'spin' }) => {
  const spinnerRef = useRef(null)

  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  }

  const colorClasses = {
    primary: 'border-orange-500',
    secondary: 'border-blue-500',
    white: 'border-white',
    gray: 'border-gray-500',
  }

  useEffect(() => {
    if (spinnerRef.current && variant === 'spin') {
      gsap.to(spinnerRef.current, {
        rotation: 360,
        duration: 1,
        ease: 'none',
        repeat: -1,
      })
    } else if (spinnerRef.current && variant === 'pulse') {
      gsap.to(spinnerRef.current, {
        scale: 1.2,
        duration: 0.8,
        ease: 'power2.inOut',
        repeat: -1,
        yoyo: true,
      })
    }
  }, [variant])

  if (variant === 'dots') {
    return (
      <div className={`flex space-x-1 ${className}`}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`${sizeClasses[size]} ${colorClasses[color]} rounded-full animate-pulse`}
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </div>
    )
  }

  if (variant === 'gradient') {
    return (
      <div
        ref={spinnerRef}
        className={`
          ${sizeClasses[size]}
          bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500
          rounded-full animate-spin
          ${className}
        `}
        style={{
          background: 'conic-gradient(from 0deg, #f97316, #ec4899, #8b5cf6, #f97316)',
        }}
      />
    )
  }

  return (
    <div
      ref={spinnerRef}
      className={`
        ${sizeClasses[size]}
        ${colorClasses[color]}
        border-3 border-t-transparent rounded-full shadow-lg
        ${variant === 'pulse' ? 'animate-pulse' : ''}
        ${className}
      `}
    />
  )
}

// Enhanced loading component with multiple variants
export const LoadingOverlay = ({ isLoading, children, message = 'Loading...' }) => {
  if (!isLoading) return children

  return (
    <div className="relative">
      {children}
      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="text-center space-y-4">
          <LoadingSpinner size="lg" variant="gradient" />
          <p className="text-gray-600 font-medium">{message}</p>
        </div>
      </div>
    </div>
  )
}

export default LoadingSpinner
