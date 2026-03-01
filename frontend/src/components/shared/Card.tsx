import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  title?: string
  className?: string
  hover?: boolean
  gradient?: boolean
}

export default function Card({ 
  children, 
  title, 
  className = '',
  hover = true,
  gradient = false
}: CardProps) {
  return (
    <div 
      className={`
        bg-white rounded-3xl p-6 shadow-soft
        border-t-4 border-bright-yellow
        transition-all duration-300
        ${hover ? 'hover:-translate-y-1 hover:shadow-medium hover:border-soft-orange' : ''}
        ${gradient ? 'bg-gradient-to-br from-white to-pastel-yellow/30' : ''}
        ${className}
      `}
    >
      {title && (
        <h3 className="font-fredoka text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
          {title}
        </h3>
      )}
      {children}
    </div>
  )
}
