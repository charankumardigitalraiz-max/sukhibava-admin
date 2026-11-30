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
      card: 'bg-primary-50/60 border-primary-200/80',
      icon: 'bg-primary text-white shadow-xs',
    },
    emerald: {
      card: 'bg-emerald-50/70 border-emerald-200/80',
      icon: 'bg-emerald-600 text-white shadow-xs',
    },
    sky: {
      card: 'bg-sky-50/80 border-sky-200/80',
      icon: 'bg-sky-600 text-white shadow-xs',
    },
    amber: {
      card: 'bg-amber-50/70 border-amber-200/80',
      icon: 'bg-secondary text-white shadow-xs',
    },
    rose: {
      card: 'bg-rose-50/80 border-rose-200/80',
      icon: 'bg-rose-600 text-white shadow-xs',
    },
    purple: {
      card: 'bg-purple-50/70 border-purple-200/80',
      icon: 'bg-purple-600 text-white shadow-xs',
    },
  }

  const theme = colorMap[color] || colorMap.primary
  const cardSurface = tinted ? theme.card : 'border-border bg-surface'

  return (
    <div
      className={`relative flex flex-col justify-between rounded-md border p-5 shadow-card transition-all duration-150 hover:shadow-md ${cardSurface}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted truncate">
          {title}
        </p>
        {Icon && (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${theme.icon}`}
          >
            <Icon size={17} strokeWidth={1.85} />
          </div>
        )}
      </div>

      <div className="mt-3">
        <p className="text-[26px] font-medium tracking-tight text-heading tabular-nums leading-none">
          {value}
        </p>
        {(subtitle || change) && (
          <div className="mt-2 flex items-center justify-between gap-2 text-xs">
            {subtitle && (
              <span className="text-muted font-normal truncate">
                {subtitle}
              </span>
            )}
            {change && (
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-2xs font-semibold border ${isPositive
                  ? 'bg-primary-50 text-primary-700 border-primary-200'
                  : 'bg-rose-50 text-rose-700 border-rose-100'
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
        )}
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
