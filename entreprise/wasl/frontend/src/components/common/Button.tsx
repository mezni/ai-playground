import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

const variants: Record<ButtonVariant, string> = {
  primary:
    'border border-[#0073ea] bg-[#0073ea] text-white hover:bg-[#0060b9]',
  secondary:
    'border border-[#d0d4e4] bg-white text-[#323338] hover:bg-[#f6f7fb]',
  danger:
    'border border-[#e2445c] bg-[#e2445c] text-white hover:bg-[#c9364d]',
  ghost:
    'border border-transparent bg-transparent text-[#676879] hover:bg-[#f0f2f5] hover:text-[#323338]',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-9 px-4 text-sm',
  lg: 'h-10 px-5 text-sm',
}

function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  disabled,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0073ea] disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <LoaderCircle size={15} className="animate-spin" />
      ) : (
        leftIcon
      )}

      {children}
      {!loading && rightIcon}
    </button>
  )
}

export default Button
