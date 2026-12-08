import { cn } from '@/utils/cn'
import { forwardRef } from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  isLoading?: boolean
}

const variantClasses = {
  primary:   'bg-primary-500 hover:bg-primary-600 text-white shadow-lg shadow-primary-200',
  secondary: 'bg-secondary-400 hover:bg-secondary-500 text-white shadow-lg shadow-secondary-200',
  accent:    'bg-accent-yellow hover:bg-yellow-400 text-gray-800 shadow-lg shadow-yellow-200',
  ghost:     'bg-white hover:bg-gray-50 text-gray-700 border-2 border-gray-200',
  danger:    'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-200',
}

const sizeClasses = {
  sm:  'px-4 py-2 text-sm rounded-2xl',
  md:  'px-6 py-3 text-base rounded-2xl',
  lg:  'px-8 py-4 text-lg rounded-3xl',
  xl:  'px-10 py-5 text-xl rounded-3xl',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || isLoading}
      className={cn(
        'font-bold transition-all duration-150 bubble-btn',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'focus:outline-none',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2 justify-center">
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          加载中...
        </span>
      ) : children}
    </button>
  )
)
Button.displayName = 'Button'
