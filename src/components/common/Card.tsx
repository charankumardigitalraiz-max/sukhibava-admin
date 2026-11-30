import React from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  padding = 'md',
}) => {
  const paddingStyles = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  }

  return (
    <div
      className={`rounded-xl border border-border bg-surface shadow-card transition-all duration-150 hover:shadow-md ${paddingStyles[padding]} ${className}`}
    >
      {children}
    </div>
  )
}
