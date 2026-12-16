'use client'

import { useEffect, useState } from 'react'
import { STAT_LABELS, STAT_MAX, statTotal } from '@/lib/pokemon/constants'
import type { StatTuple } from '@/lib/pokemon/types'
import { cn } from '@/lib/utils'

interface StatBarsProps {
  stats: StatTuple
  /** Restart the fill animation whenever this changes. */
  animationKey: number
}

export function StatBars({ stats, animationKey }: StatBarsProps) {
  const [filled, setFilled] = useState(false)

  useEffect(() => {
    setFilled(false)
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setFilled(true)))
    return () => cancelAnimationFrame(frame)
  }, [animationKey])

  const peak = Math.max(...stats)
  const total = statTotal(stats)

  return (
    <dl className="flex flex-col gap-2">
      {stats.map((value, i) => (
        <div key={STAT_LABELS[i]} className="grid grid-cols-[3.5rem_1fr] items-center gap-2">
          <dt className="font-pixel text-[9px] text-muted-foreground">{STAT_LABELS[i]}</dt>
          <dd className="flex items-center gap-2">
          <span className="w-10 text-right font-mono text-sm font-bold tabular-nums">{value}</span>
          <div
            className="px-well h-4 flex-1 p-0.5"
            role="meter"
            aria-label={`${STAT_LABELS[i]} base stat`}
            aria-valuemin={0}
            aria-valuemax={STAT_MAX}
            aria-valuenow={value}
          >
            <div
              className={cn(
                'h-full transition-[width] duration-700 ease-out',
                value === peak ? 'bg-primary' : 'bg-accent',
              )}
              style={{
                width: filled ? `${Math.max(3, (value / STAT_MAX) * 100)}%` : '0%',
                transitionDelay: `${i * 60}ms`,
                backgroundImage:
                  'repeating-linear-gradient(90deg, transparent 0 6px, var(--bevel-dark) 6px 8px)',
              }}
            />
          </div>
          </dd>
        </div>
      ))}
      <div className="mt-1 grid grid-cols-[3.5rem_1fr] items-center gap-2 border-t-2 border-dashed border-border/40 pt-2">
        <dt className="font-pixel text-[9px]">TOTAL</dt>
        <dd className="flex items-center gap-2">
          <span className="w-10 text-right font-mono text-sm font-bold tabular-nums text-primary">{total}</span>
          <span className="font-pixel text-[8px] text-muted-foreground">BASE STAT TOTAL</span>
        </dd>
      </div>
    </dl>
  )
}
