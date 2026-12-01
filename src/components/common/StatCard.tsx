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
      card: 'bg-primary-100 border-primary-300',
      tintedIcon: 'bg-primary-200/70 text-primary-800 border border-primary-300',
      icon: 'bg-primary-50 text-primary-700 border border-primary-200/70',
    },
    emerald: {
      card: 'bg-emerald-100 border-emerald-300',
      tintedIcon: 'bg-emerald-200/70 text-emerald-800 border border-emerald-300',
      icon: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
    },
    sky: {
      card: 'bg-sky-100 border-sky-300',
      tintedIcon: 'bg-sky-200/70 text-sky-800 border border-sky-300',
      icon: 'bg-sky-50 text-sky-700 border border-sky-200/70',
    },
    amber: {
      card: 'bg-secondary-100 border-secondary-300',
      tintedIcon: 'bg-secondary-200/70 text-secondary-800 border border-secondary-300',
      icon: 'bg-secondary-50 text-secondary-700 border border-secondary-200/70',
    },
    rose: {
      card: 'bg-rose-100 border-rose-300',
      tintedIcon: 'bg-rose-200/70 text-rose-800 border border-rose-300',
      icon: 'bg-rose-50 text-rose-600 border border-rose-200/70',
    },
    purple: {
      card: 'bg-purple-100 border-purple-300',
      tintedIcon: 'bg-purple-200/70 text-purple-800 border border-purple-300',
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
        <p className="text-xs font-semibold uppercase tracking-wider text-muted truncate">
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
