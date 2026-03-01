interface LoadingProps {
  size?: 'sm' | 'md' | 'lg'
  text?: string
  fullScreen?: boolean
}

const sizeClasses = {
  sm: 'w-8 h-8 border-2',
  md: 'w-16 h-16 border-4',
  lg: 'w-24 h-24 border-4',
}

export default function Loading({ 
  size = 'md', 
  text,
  fullScreen = false 
}: LoadingProps) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-4">
      {/* Cute Spinning Gear */}
      <div className="relative">
        <div 
          className={`
            ${sizeClasses[size]}
            border-pastel-yellow border-t-bright-yellow
            rounded-full animate-spin
          `}
        />
        <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-2xl">
          ⚙️
        </span>
      </div>

      {/* Loading Text */}
      {text && (
        <p className="text-text-secondary font-semibold animate-pulse">
          {text}
        </p>
      )}
    </div>
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
        {content}
      </div>
    )
  }

  return content
}

// Inline loader for buttons or small spaces
export function InlineLoader({ className = '' }: { className?: string }) {
  return (
    <div className={`inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin ${className}`} />
  )
}
