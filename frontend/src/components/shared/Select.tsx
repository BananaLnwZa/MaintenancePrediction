import { SelectHTMLAttributes } from 'react'

interface SelectOption {
  value: string
  label: string
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: SelectOption[]
  error?: string
  helperText?: string
}

export default function Select({
  label,
  options,
  error,
  helperText,
  className = '',
  ...props
}: SelectProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block font-semibold text-text-primary mb-2">
          {label}
        </label>
      )}

      <select
        className={`
          w-full px-4 py-3
          bg-white
          border-2 border-pastel-yellow
          rounded-xl
          font-quicksand text-text-primary
          transition-all duration-300
          focus:outline-none focus:border-bright-yellow focus:ring-4 focus:ring-bright-yellow/20
          hover:border-bright-yellow
          disabled:opacity-50 disabled:cursor-not-allowed
          ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}
          ${className}
        `}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <p className="mt-2 text-sm text-red-600 font-semibold">
          {error}
        </p>
      )}

      {helperText && !error && (
        <p className="mt-2 text-sm text-text-secondary">
          {helperText}
        </p>
      )}
    </div>
  )
}
