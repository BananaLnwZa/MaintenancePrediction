import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  icon: string | LucideIcon
  value: string | number
  label: string
  trend?: {
    value: number
    isPositive: boolean
  }
  className?: string
  gradient?: 'yellow' | 'peach' | 'mint' | 'lavender' | 'pink' | 'blue'
}

const gradientClasses = {
  yellow: 'from-white to-pastel-yellow',
  peach: 'from-white to-pastel-peach',
  mint: 'from-white to-pastel-mint',
  lavender: 'from-white to-pastel-lavender',
  pink: 'from-white to-pastel-pink',
  blue: 'from-white to-pastel-blue',
}

export default function StatCard({ 
  icon, 
  value, 
  label, 
  trend,
  className = '',
  gradient = 'yellow'
}: StatCardProps) {
  const Icon = typeof icon === 'string' ? null : icon

  return (
    <div 
      className={`
        bg-gradient-to-br ${gradientClasses[gradient]}
        rounded-2xl p-6 
        border-2 border-bright-yellow
        shadow-soft
        transition-all duration-300
        hover:scale-105 hover:rotate-2 hover:shadow-medium
        text-center
        ${className}
      `}
    >
      {/* Icon */}
      <div className="mb-3">
        {typeof icon === 'string' ? (
          <span className="text-4xl inline-block">{icon}</span>
        ) : Icon ? (
          <Icon className="w-10 h-10 mx-auto text-soft-orange" />
        ) : null}
      </div>

      {/* Value */}
      <div className="font-fredoka text-3xl font-semibold text-text-primary mb-2">
        {value}
      </div>

      {/* Label */}
      <div className="text-text-secondary text-sm font-semibold">
        {label}
      </div>

      {/* Trend (Optional) */}
      {trend && (
        <div className={`
          mt-3 text-xs font-semibold flex items-center justify-center gap-1
          ${trend.isPositive ? 'text-green-600' : 'text-red-600'}
        `}>
          <span>{trend.isPositive ? '↑' : '↓'}</span>
          <span>{Math.abs(trend.value)}%</span>
        </div>
      )}
    </div>
  )
}
