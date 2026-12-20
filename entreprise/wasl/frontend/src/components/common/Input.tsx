import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label?: string
  error?: string
  hint?: string
}

function Input({
  label,
  error,
  hint,
  id,
  className = '',
  ...props
}: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-[#323338]"
        >
          {label}
          {props.required && (
            <span className="ml-1 text-[#e2445c]">*</span>
          )}
        </label>
      )}

      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${id}-error` : hint ? `${id}-hint` : undefined
        }
        className={`h-9 w-full rounded-md border bg-white px-3 text-sm outline-none transition-colors placeholder:text-[#9699a6] focus:border-[#0073ea] focus:ring-2 focus:ring-[#0073ea]/10 ${
          error ? 'border-[#e2445c]' : 'border-[#d0d4e4]'
        } ${className}`}
        {...props}
      />

      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-[#e2445c]">
          {error}
        </p>
      )}

      {!error && hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-[#9699a6]">
          {hint}
        </p>
      )}
    </div>
  )
}

export default Input
