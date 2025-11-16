import { Children, cloneElement } from 'react'

const ButtonGroup = ({ 
  children, 
  orientation = 'horizontal',
  size = 'md',
  variant = 'primary',
  fullWidth = false,
  spacing = 'connected',
  className = ''
}) => {
  const childrenArray = Children.toArray(children)

  const orientationClasses = {
    horizontal: 'flex-row',
    vertical: 'flex-col'
  }

  const spacingClasses = {
    connected: orientation === 'horizontal' ? 'space-x-0' : 'space-y-0',
    spaced: orientation === 'horizontal' ? 'space-x-2' : 'space-y-2',
    loose: orientation === 'horizontal' ? 'space-x-4' : 'space-y-4'
  }

  const getButtonClasses = (index, isFirst, isLast) => {
    if (spacing !== 'connected') return ''

    const baseClasses = 'border-r-0 focus:z-10'
    
    if (orientation === 'horizontal') {
      if (isFirst && isLast) return 'rounded-xl'
      if (isFirst) return 'rounded-l-xl rounded-r-none border-r-0'
      if (isLast) return 'rounded-r-xl rounded-l-none border-l border-l-white/20'
      return 'rounded-none border-l border-l-white/20 border-r-0'
    } else {
      if (isFirst && isLast) return 'rounded-xl'
      if (isFirst) return 'rounded-t-xl rounded-b-none border-b-0'
      if (isLast) return 'rounded-b-xl rounded-t-none border-t border-t-white/20'
      return 'rounded-none border-t border-t-white/20 border-b-0'
    }
  }

  return (
    <div 
      className={`
        inline-flex ${orientationClasses[orientation]} ${spacingClasses[spacing]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      role="group"
    >
      {childrenArray.map((child, index) => {
        const isFirst = index === 0
        const isLast = index === childrenArray.length - 1
        const additionalClasses = getButtonClasses(index, isFirst, isLast)

        return cloneElement(child, {
          key: index,
          size: child.props.size || size,
          variant: child.props.variant || variant,
          fullWidth: fullWidth && orientation === 'vertical',
          className: `${child.props.className || ''} ${additionalClasses}`.trim(),
          rounded: spacing === 'connected' ? 'none' : child.props.rounded
        })
      })}
    </div>
  )
}

export default ButtonGroup
