'use client'

import { forwardRef, type ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
type Size = 'sm' | 'md' | 'lg' | 'icon'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

const variantStyles: Record<Variant, string> = {
  // DESIGN 1: birincil dugme murekkep rengi, alan rengi degil; ikincil acik ton.
  primary:   'bg-ink text-on-ink hover:bg-ink/90',
  secondary: 'bg-tint-neutral text-primary hover:bg-border',
  ghost:     'text-secondary hover:bg-tint-neutral hover:text-primary',
  danger:    'bg-danger text-on-fill hover:bg-danger/90',
  outline:   'border border-border text-primary hover:bg-tint-neutral',
}

const sizeStyles: Record<Size, string> = {
  // DESIGN 3: dokunma alani 44px; sm fareyle 36px, dokunmatikte 44px.
  sm:   'min-h-9 coarse:min-h-11 px-3 text-sm rounded-xl gap-1.5',
  md:   'min-h-11 px-4 text-sm rounded-xl gap-2',
  lg:   'min-h-12 px-6 text-base rounded-xl gap-2',
  icon: 'h-11 w-11 rounded-xl',
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', loading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`inline-flex items-center justify-center font-semibold transition-all duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-50 ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        {...props}
      >
        {loading && (
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        )}
        {children}
      </button>
    )
  },
)

Button.displayName = 'Button'
export { Button }
export type { ButtonProps }
