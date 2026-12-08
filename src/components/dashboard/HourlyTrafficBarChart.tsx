import React, { useState, useEffect } from 'react'
import { Activity } from 'lucide-react'
import type { HourlyTrafficData } from '../../types/dashboard'
import { Card } from '../common/Card'

interface HourlyTrafficBarChartProps {
  data: HourlyTrafficData[]
}

export const HourlyTrafficBarChart: React.FC<HourlyTrafficBarChartProps> = ({
  data,
}) => {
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

  const maxCount = Math.max(1, ...data.map((d) => d.capacity))
  const chartHeight = 150

  return (
    <Card padding="lg" className="relative flex flex-col justify-between h-full">
      <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-secondary-50 border border-secondary-200 text-secondary">
            <Activity size={14} strokeWidth={2} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-heading leading-tight">
              New Users Joined
            </h3>
            {/* <p className="text-[11px] text-muted leading-tight">
              New member registrations
            </p> */}
          </div>
        </div>
        <span className="rounded-md bg-surface-soft border border-border px-2 py-0.5 text-[11px] font-medium text-muted">
          Today
        </span>
      </div>

      <div className="relative mt-6 flex items-end justify-between gap-1.5 px-1">
        {data.map((item, idx) => {
          const isHovered = hoveredIdx === idx
          const barHeight = (item.count / maxCount) * chartHeight * progress
          const capacityHeight = (item.capacity / maxCount) * chartHeight * progress
          const utilizationPct = Math.round((item.count / item.capacity) * 100)

          return (
            <div
              key={item.hour}
              className={`group relative flex flex-1 flex-col items-center cursor-pointer rounded-lg py-2 transition-colors duration-150 ${isHovered ? 'bg-surface-soft' : ''
                }`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {/* Tooltip ONLY on Hover */}
              {isHovered && (
                <div className="pointer-events-none absolute -top-20 z-30 min-w-[125px] rounded-lg border border-border bg-surface p-2.5 shadow-dropdown text-xs">
                  <div className="font-semibold text-heading border-b border-border-subtle pb-1 mb-1 flex justify-between">
                    <span>{item.hour}</span>
                    <span className="text-secondary font-semibold">{utilizationPct}%</span>
                  </div>
                  <div className="space-y-0.5 text-[11px] font-normal text-muted">
                    <div className="flex justify-between">
                      <span>New Users:</span>
                      <span className="font-semibold text-heading tabular-nums">{item.count}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Target:</span>
                      <span className="text-subtle tabular-nums">{item.capacity}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Bar Container with Background Track */}
              <div
                className="relative w-full max-w-[28px] rounded-md bg-surface-soft overflow-hidden"
                style={{ height: `${capacityHeight}px` }}
              >
                <div
                  className={`absolute bottom-0 w-full rounded-md transition-all duration-200 ${isHovered ? 'bg-secondary' : 'bg-primary'
                    }`}
                  style={{
                    height: `${barHeight}px`,
                    opacity: isHovered ? 1 : 0.88,
                  }}
                />
              </div>

              {/* Minimal Axis Label */}
              <span
                className={`mt-2 text-[10px] font-medium transition-colors ${isHovered ? 'text-heading' : 'text-muted'
                  }`}
              >
                {item.hour}
              </span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
