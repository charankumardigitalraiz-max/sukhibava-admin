import React from 'react'
import { Leaf } from 'lucide-react'

export interface PageLoaderProps {
  title?: string
  subtitle?: string
  variant?: 'spinner' | 'compact' | 'skeleton'
  className?: string
}

export const PageLoader: React.FC<PageLoaderProps> = ({
  title = 'Loading content',
  subtitle = 'Please wait while we fetch the latest data',
  variant = 'spinner',
  className = '',
}) => {
  if (variant === 'skeleton') {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label={title}
        className={`space-y-6 animate-fade-up ${className}`}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="h-6 w-48 rounded-md animate-loader-shimmer" />
            <div className="h-3.5 w-72 rounded-md animate-loader-shimmer" />
          </div>
          <div className="h-9 w-32 rounded-lg animate-loader-shimmer" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-border bg-surface p-5 shadow-card space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="h-3 w-24 rounded animate-loader-shimmer" />
                <div className="h-9 w-9 rounded-lg animate-loader-shimmer" />
              </div>
              <div className="h-7 w-28 rounded-md animate-loader-shimmer" />
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-border bg-surface p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
            <div className="h-4 w-40 rounded animate-loader-shimmer" />
            <div className="h-8 w-52 rounded-lg animate-loader-shimmer" />
          </div>
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="grid grid-cols-4 gap-4 py-2">
              <div className="h-4 rounded animate-loader-shimmer" />
              <div className="h-4 rounded animate-loader-shimmer" />
              <div className="h-4 rounded animate-loader-shimmer" />
              <div className="h-4 rounded animate-loader-shimmer" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  const isCompact = variant === 'compact'

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={title}
      className={`flex flex-col items-center justify-center rounded-xl border border-border bg-surface shadow-card text-center ${
        isCompact ? 'px-5 py-10' : 'min-h-[54vh] px-6 py-16'
      } ${className}`}
    >
      {/* Animated Orbital Brand Spinner */}
      <div className={`relative flex items-center justify-center ${isCompact ? 'h-14 w-14' : 'h-20 w-20'}`}>
        <span className="absolute inset-0 rounded-full bg-primary-100/70 animate-loader-halo" />

        {/* Outer Primary Ring */}
        <span
          className={`absolute inset-0 rounded-full border-[3px] border-primary-100 border-t-primary-600 border-r-primary-500 animate-loader-spin`}
        />

        {/* Inner Secondary Counter-Rotating Ring */}
        <span
          className={`absolute ${
            isCompact ? 'inset-2' : 'inset-2.5'
          } rounded-full border-[2.5px] border-secondary-100 border-b-secondary-500 border-l-secondary-400 animate-loader-spin-reverse`}
        />

        {/* Center Brand Icon */}
        <span
          className={`relative flex items-center justify-center rounded-full bg-primary-50 border border-primary-100 text-primary-700 shadow-xs ${
            isCompact ? 'h-7 w-7' : 'h-9 w-9'
          }`}
        >
          <Leaf size={isCompact ? 14 : 17} strokeWidth={2} />
        </span>
      </div>

      {/* Text + Animated Bouncing Dots */}
      <div className={isCompact ? 'mt-4' : 'mt-6'}>
        <div className="inline-flex items-center gap-1.5">
          <h3 className={`font-semibold text-heading ${isCompact ? 'text-sm' : 'text-base'}`}>
            {title}
          </h3>
          <span className="inline-flex items-center gap-1 pt-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-primary-600 animate-loader-dot-1" />
            <span className="h-1.5 w-1.5 rounded-full bg-secondary-500 animate-loader-dot-2" />
            <span className="h-1.5 w-1.5 rounded-full bg-primary-600 animate-loader-dot-3" />
          </span>
        </div>
        {subtitle && (
          <p className={`text-muted mt-1 ${isCompact ? 'text-xs' : 'text-xs sm:text-sm'}`}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  )
}

export const ContentTopLoader: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null

  return (
    <div
      aria-hidden="true"
      className="sticky top-0 z-30 h-0.5 w-full overflow-hidden bg-primary-100/70"
    >
      <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-primary-600 via-secondary-500 to-primary-600 animate-loader-bar" />
    </div>
  )
}
