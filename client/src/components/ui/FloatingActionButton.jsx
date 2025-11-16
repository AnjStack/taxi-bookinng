import { useState, useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Plus, X } from 'lucide-react'
import Button from './Button'

const FloatingActionButton = ({
  icon: Icon = Plus,
  actions = [],
  position = 'bottom-right',
  size = 'lg',
  variant = 'primary',
  tooltip = 'Actions',
  className = '',
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const fabRef = useRef(null)
  const actionsRef = useRef([])

  const positions = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4'
  }

  const toggleActions = () => {
    setIsOpen(!isOpen)
  }

  useEffect(() => {
    if (isOpen) {
      // Animate actions in
      actionsRef.current.forEach((action, index) => {
        if (action) {
          gsap.fromTo(action, 
            { 
              scale: 0,
              opacity: 0,
              y: position.includes('bottom') ? 20 : -20
            },
            {
              scale: 1,
              opacity: 1,
              y: 0,
              duration: 0.2,
              delay: index * 0.05,
              ease: 'back.out(1.7)'
            }
          )
        }
      })
    } else {
      // Animate actions out
      actionsRef.current.forEach((action, index) => {
        if (action) {
          gsap.to(action, {
            scale: 0,
            opacity: 0,
            y: position.includes('bottom') ? 20 : -20,
            duration: 0.15,
            delay: (actionsRef.current.length - index - 1) * 0.03,
            ease: 'power2.in'
          })
        }
      })
    }
  }, [isOpen, position])

  // Animate FAB rotation
  useEffect(() => {
    if (fabRef.current) {
      gsap.to(fabRef.current.querySelector('svg'), {
        rotation: isOpen ? 45 : 0,
        duration: 0.3,
        ease: 'power2.out'
      })
    }
  }, [isOpen])

  return (
    <div className={`fixed ${positions[position]} z-50 ${className}`}>
      {/* Action Items */}
      {actions.length > 0 && (
        <div className={`
          absolute ${position.includes('bottom') ? 'bottom-16' : 'top-16'}
          ${position.includes('right') ? 'right-0' : 'left-0'}
          flex flex-col ${position.includes('bottom') ? 'space-y-3' : 'space-y-3 flex-col-reverse'}
        `}>
          {actions.map((action, index) => (
            <div
              key={index}
              ref={el => actionsRef.current[index] = el}
              className="opacity-0"
            >
              <Button
                variant="glass"
                size="md"
                rounded="full"
                icon={action.icon}
                tooltip={action.label}
                onClick={(e) => {
                  setIsOpen(false)
                  if (action.onClick) action.onClick(e)
                }}
                className="shadow-2xl backdrop-blur-md"
                animate={true}
                haptic={true}
              >
                {action.label}
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Main FAB */}
      <Button
        ref={fabRef}
        variant={variant}
        size={size}
        rounded="full"
        icon={isOpen ? X : Icon}
        tooltip={tooltip}
        onClick={actions.length > 0 ? toggleActions : props.onClick}
        className="shadow-2xl hover:shadow-orange-500/25"
        animate={true}
        haptic={true}
        {...props}
      />

      {/* Backdrop */}
      {isOpen && actions.length > 0 && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm -z-10"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  )
}

export default FloatingActionButton
