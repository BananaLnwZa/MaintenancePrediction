import { AlertCircle, AlertTriangle, CheckCircle } from 'lucide-react'
import { PriorityBadge } from './Badge'

interface AlertCardProps {
  severity: 'critical' | 'warning' | 'normal'
  machine: string
  message: string
  priority: 'high' | 'medium' | 'low'
  compact?: boolean
}

const severityConfig = {
  critical: {
    icon: AlertCircle,
    bgGradient: 'from-white to-red-50',
    borderColor: 'border-l-red-500',
    iconColor: 'text-red-500',
    dotColor: 'bg-red-500',
  },
  warning: {
    icon: AlertTriangle,
    bgGradient: 'from-white to-yellow-50',
    borderColor: 'border-l-yellow-500',
    iconColor: 'text-yellow-600',
    dotColor: 'bg-yellow-500',
  },
  normal: {
    icon: CheckCircle,
    bgGradient: 'from-white to-green-50',
    borderColor: 'border-l-green-500',
    iconColor: 'text-green-600',
    dotColor: 'bg-green-500',
  },
}

export default function AlertCard({
  severity,
  machine,
  message,
  priority,
  compact = false,
}: AlertCardProps) {
  const config = severityConfig[severity]
  const Icon = config.icon

  if (compact) {
    return (
      <div
        className={`
          flex items-center gap-3 p-3 rounded-xl
          bg-gradient-to-r ${config.bgGradient}
          transition-all duration-300
          hover:translate-x-2 cursor-pointer
        `}
      >
        <span className={`w-2.5 h-2.5 rounded-full ${config.dotColor} animate-pulse flex-shrink-0`} />
        <span className="text-sm text-text-primary flex-1 truncate">
          <strong>{machine}</strong>: {message}
        </span>
      </div>
    )
  }

  return (
    <div
      className={`
        flex items-center gap-4 p-4 rounded-2xl
        bg-gradient-to-r ${config.bgGradient}
        border-l-4 ${config.borderColor}
        shadow-soft
        transition-all duration-300
        hover:translate-x-2 hover:shadow-medium
        cursor-pointer
      `}
    >
      {/* Icon */}
      <div className="flex-shrink-0">
        <Icon className={`w-6 h-6 ${config.iconColor}`} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-text-primary mb-1">
          {machine}
        </div>
        <div className="text-sm text-text-secondary">
          {message}
        </div>
      </div>

      {/* Priority Badge */}
      <div className="flex-shrink-0">
        <PriorityBadge priority={priority} />
      </div>
    </div>
  )
}
