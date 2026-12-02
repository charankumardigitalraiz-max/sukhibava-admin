import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'optional' | 'ghost' | 'soft'
  size?: 'sm' | 'md'
  icon?: React.ReactNode
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'secondary',
  size = 'md',
  icon,
  className = '',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'

  const sizeStyles = {
    sm: 'text-xs px-3 py-1.5 h-8',
    md: 'text-sm px-3.5 py-2 h-9',
  }

  const variantStyles = {
    primary:
      'bg-primary-700 hover:bg-primary-800 text-white shadow-card',
    secondary:
      'bg-surface hover:bg-surface-soft text-text border border-border shadow-card',
    optional:
      'bg-secondary hover:bg-secondary-600 text-white shadow-card',
    ghost:
      'bg-transparent hover:bg-surface-soft text-muted hover:text-heading',
    soft:
      'bg-primary-50 hover:bg-primary-100/70 text-primary-700 border border-primary-100/60',
  }

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </button>
  )
}

