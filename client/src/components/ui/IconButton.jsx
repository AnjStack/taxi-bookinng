import { forwardRef } from 'react'
import Button from './Button'

const IconButton = forwardRef(({
  icon: Icon,
  size = 'md',
  variant = 'ghost',
  tooltip,
  ariaLabel,
  className = '',
  ...props
}, ref) => {
  const sizeClasses = {
    xs: 'p-1',
    sm: 'p-2',
    md: 'p-3',
    lg: 'p-4',
    xl: 'p-5'
  }

  const iconSizes = {
    xs: 'h-3 w-3',
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
    xl: 'h-7 w-7'
  }

  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      rounded="full"
      tooltip={tooltip}
      ariaLabel={ariaLabel || tooltip}
      className={`${sizeClasses[size]} ${className}`}
      {...props}
    >
      {Icon && <Icon className={iconSizes[size]} />}
    </Button>
  )
})

IconButton.displayName = 'IconButton'

export default IconButton
