import React, { useState, useEffect } from 'react'
import { Coins } from 'lucide-react'
import type { CommissionBarData } from '../../types/dashboard'
import { Card } from '../common/Card'

interface RevenueBarChartProps {
  data: CommissionBarData[]
}

export const RevenueBarChart: React.FC<RevenueBarChartProps> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let start: number | null = null
    const duration = 850
    let animId: number

    const step = (timestamp: number) => {
      if (!start) start = timestamp
      const elapsed = timestamp - start
      const factor = Math.min(elapsed / duration, 1)
      const ease = 1 - Math.pow(1 - factor, 3)
      setProgress(ease)
      if (factor < 1) {
        animId = requestAnimationFrame(step)
      }
    }

    animId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(animId)
  }, [])

  const maxTotal = Math.max(...data.map((d) => d.total)) * 1.15
  const chartHeight = 160

  return (
    <Card padding="lg" className="relative flex flex-col justify-between h-full">
      {/* Minimal Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-subtle">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary-50 border border-primary-200 text-primary">
            <Coins size={14} strokeWidth={2} />
          </div>
          <h3 className="text-sm font-semibold text-heading">
            Commission Breakdown
          </h3>
        </div>
        {/* Minimal dot legend */}
        <div className="flex items-center gap-3 text-xs font-normal text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-primary" />
            <span>Binary</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-primary-400" />
            <span>Direct</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-secondary" />
            <span>Level</span>
          </span>
        </div>
      </div>

      {/* Bar Chart Area */}
      <div className="relative mt-6 flex items-end justify-between gap-2 px-1">
        {data.map((item, idx) => {
          const isHovered = hoveredIdx === idx
          const totalHeight = (item.total / maxTotal) * chartHeight * progress
          const binaryH = (item.binaryMatching / item.total) * totalHeight
          const directH = (item.directBonus / item.total) * totalHeight
          const levelH = (item.levelIncome / item.total) * totalHeight

          return (
            <div
              key={item.label}
              className={`group relative flex flex-1 flex-col items-center cursor-pointer rounded-lg py-2 transition-colors duration-150 ${
                isHovered ? 'bg-surface-soft' : ''
              }`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {/* Floating Tooltip ONLY on Hover */}
              {isHovered && (
                <div className="pointer-events-none absolute -top-24 z-30 min-w-[135px] rounded-lg border border-border bg-surface p-2.5 shadow-dropdown text-xs">
                  <div className="font-semibold text-heading border-b border-border-subtle pb-1 mb-1.5 flex justify-between">
                    <span>{item.label}</span>
                    <span className="text-primary tabular-nums">₹{item.total}k</span>
                  </div>
                  <div className="space-y-1 text-[11px] font-normal text-muted">
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                        Binary Match
                      </span>
                      <span className="font-semibold text-heading tabular-nums">₹{item.binaryMatching}k</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary-400" />
                        Direct Bonus
                      </span>
                      <span className="font-semibold text-heading tabular-nums">₹{item.directBonus}k</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                        Level Income
                      </span>
                      <span className="font-semibold text-heading tabular-nums">₹{item.levelIncome}k</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Stacked Vertical Bar */}
              <div
                className="w-full max-w-[34px] flex flex-col justify-end overflow-hidden rounded-md transition-all duration-200"
                style={{
                  height: `${totalHeight}px`,
                  opacity: isHovered ? 1 : 0.88,
                  transform: isHovered ? 'scaleY(1.03)' : 'scaleY(1)',
                  transformOrigin: 'bottom',
                }}
              >
                <div
                  className="w-full bg-secondary transition-all duration-300"
                  style={{ height: `${levelH}px` }}
                />
                <div
                  className="w-full bg-primary-400 transition-all duration-300"
                  style={{ height: `${directH}px` }}
                />
                <div
                  className="w-full bg-primary transition-all duration-300"
                  style={{ height: `${binaryH}px` }}
                />
              </div>

              {/* Minimal Axis Label */}
              <span
                className={`mt-2 text-[11px] font-medium transition-colors ${
                  isHovered ? 'text-heading' : 'text-muted'
                }`}
              >
                {item.label}
              </span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
