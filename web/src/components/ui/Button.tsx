import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'ghost'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  icon?: ReactNode
}

const variantClass: Record<Variant, string> = {
  primary: 'bg-primary text-primary-text hover:brightness-110',
  ghost: 'bg-transparent text-text hover:bg-surface-raised',
}

export function Button({ variant = 'ghost', icon, className = '', children, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex items-center gap-2 rounded-[10px] px-3 py-2 text-sm font-medium transition disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-primary ${variantClass[variant]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}
