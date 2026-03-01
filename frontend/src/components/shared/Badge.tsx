import { ReactNode } from 'react'

interface BadgeProps {
  children: ReactNode
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'default'
  size?: 'sm' | 'md' | 'lg'
  dot?: boolean
  className?: string
}

const variantClasses = {
  success: 'bg-green-100 text-green-700 border-green-300',
  warning: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  danger: 'bg-red-100 text-red-700 border-red-300',
  info: 'bg-blue-100 text-blue-700 border-blue-300',
  default: 'bg-pastel-yellow text-text-primary border-bright-yellow',
}

const sizeClasses = {
  sm: 'px-2 py-1 text-xs',
  md: 'px-3 py-1.5 text-sm',
  lg: 'px-4 py-2 text-base',
}

const dotColors = {
  success: 'bg-green-500',
  warning: 'bg-yellow-500',
  danger: 'bg-red-500',
  info: 'bg-blue-500',
  default: 'bg-bright-yellow',
}

export default function Badge({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        inline-flex items-center gap-2
        rounded-full
        font-semibold
        border-2
        whitespace-nowrap
        ${className}
      `}
    >
      {dot && (
        <span 
          className={`
            w-2 h-2 rounded-full
            ${dotColors[variant]}
            animate-pulse
          `}
        />
      )}
      {children}
    </span>
  )
}

// Predefined priority badges
export function PriorityBadge({ priority }: { priority: 'high' | 'medium' | 'low' }) {
  const variants = {
    high: 'danger' as const,
    medium: 'warning' as const,
    low: 'success' as const,
  }

  const labels = {
    high: 'HIGH',
    medium: 'MEDIUM',
    low: 'LOW',
  }

  return (
    <Badge variant={variants[priority]} size="sm" dot>
      {labels[priority]}
    </Badge>
  )
}
