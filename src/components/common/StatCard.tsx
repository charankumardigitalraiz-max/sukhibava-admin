import React from 'react'
import type { LucideIcon } from 'lucide-react'
import { TrendingUp, TrendingDown } from 'lucide-react'

export interface StatItem {
  id: string
  title: string
  value: string | number
  subtitle?: string
  change?: string
  isPositive?: boolean
  icon?: LucideIcon
  color?: 'primary' | 'emerald' | 'sky' | 'amber' | 'rose' | 'purple'
  tinted?: boolean
}

interface StatCardGridProps {
  stats: StatItem[]
  columns?: 2 | 3 | 4
  className?: string
}

export const StatCard: React.FC<StatItem> = ({
  title,
  value,
  subtitle,
  change,
  isPositive = true,
  icon: Icon,
  color = 'primary',
  tinted = false,
}) => {
  const colorMap = {
    primary: {
      card: 'bg-gradient-to-br from-primary-200 via-primary-100 to-primary-50 border-primary-300',
      tintedIcon: 'bg-gradient-to-br from-primary-300/80 to-primary-200/90 text-primary-900 border border-primary-300 shadow-xs',
      icon: 'bg-primary-50 text-primary-700 border border-primary-200/70',
    },
    emerald: {
      card: 'bg-gradient-to-br from-emerald-200 via-emerald-100 to-emerald-50 border-emerald-300',
      tintedIcon: 'bg-gradient-to-br from-emerald-300/80 to-emerald-200/90 text-emerald-900 border border-emerald-300 shadow-xs',
      icon: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
    },
    sky: {
      card: 'bg-gradient-to-br from-sky-200 via-sky-100 to-sky-50 border-sky-300',
      tintedIcon: 'bg-gradient-to-br from-sky-300/80 to-sky-200/90 text-sky-900 border border-sky-300 shadow-xs',
      icon: 'bg-sky-50 text-sky-700 border border-sky-200/70',
    },
    amber: {
      card: 'bg-gradient-to-br from-secondary-200 via-secondary-100 to-secondary-50 border-secondary-300',
      tintedIcon: 'bg-gradient-to-br from-secondary-300/80 to-secondary-200/90 text-secondary-900 border border-secondary-300 shadow-xs',
      icon: 'bg-secondary-50 text-secondary-700 border border-secondary-200/70',
    },
    rose: {
      card: 'bg-gradient-to-br from-rose-200 via-rose-100 to-rose-50 border-rose-300',
      tintedIcon: 'bg-gradient-to-br from-rose-300/80 to-rose-200/90 text-rose-900 border border-rose-300 shadow-xs',
      icon: 'bg-rose-50 text-rose-600 border border-rose-200/70',
    },
    purple: {
      card: 'bg-gradient-to-br from-purple-200 via-purple-100 to-purple-50 border-purple-300',
      tintedIcon: 'bg-gradient-to-br from-purple-300/80 to-purple-200/90 text-purple-900 border border-purple-300 shadow-xs',
      icon: 'bg-purple-50 text-purple-700 border border-purple-200/70',
    },
  }

  const theme = colorMap[color] || colorMap.primary
  const cardSurface = tinted ? theme.card : 'border-border bg-surface'
  const iconSurface = tinted ? theme.tintedIcon : theme.icon

  return (
    <div
      className={`relative flex flex-col justify-between rounded-md border p-5 shadow-card transition-all duration-150 hover:shadow-md ${cardSurface}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted truncate">
          {title}
        </p>
        {Icon && (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconSurface}`}
          >
            <Icon size={17} strokeWidth={1.85} />
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-[26px] font-medium tracking-tight text-heading tabular-nums leading-none">
            {value}
          </p>
          {change && (
            <span
              className={`inline-flex shrink-0 items-center gap-1 text-2xs font-semibold ${isPositive ? 'text-primary-700' : 'text-rose-600'
                }`}
            >
              {change.startsWith('+') ? (
                <TrendingUp size={11} strokeWidth={2} />
              ) : change.startsWith('-') ? (
                <TrendingDown size={11} strokeWidth={2} />
              ) : null}
              <span>{change}</span>
            </span>
          )}
        </div>
        {/* {subtitle && (
          <div className="mt-2 text-xs text-muted font-normal truncate">
            {subtitle}
          </div>
        )} */}
      </div>
    </div>
  )
}

export const StatCardGrid: React.FC<StatCardGridProps> = ({
  stats,
  columns = 4,
  className = '',
}) => {
  const colClass =
    columns === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : columns === 3
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        : 'grid-cols-1 sm:grid-cols-2'

  return (
    <div className={`grid gap-4 ${colClass} animate-fade-up ${className}`}>
      {stats.map((item) => (
        <StatCard key={item.id} {...item} />
      ))}
    </div>
  )
}
