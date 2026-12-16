import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface DexHeaderProps {
  /** Small status line below the wordmark. */
  status: ReactNode
  /** Optional content placed before the indicator light (e.g. a back link). */
  leading?: ReactNode
  /** Optional content aligned to the right (e.g. keyboard hints). */
  trailing?: ReactNode
  /** Pulse the indicator light while data is loading. */
  busy?: boolean
}

/** Handheld console chrome shared by every page in the app. */
export function DexHeader({ status, leading, trailing, busy }: DexHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-border bg-primary px-4 py-3 text-primary-foreground shadow-[inset_0_-4px_0_var(--bevel-dark)]">
      <div className="flex items-center gap-3">
        {leading}
        <span
          aria-hidden="true"
          className={cn(
            'size-8 rounded-full border-2 border-border bg-accent shadow-[inset_3px_3px_0_var(--bevel-light),inset_-3px_-3px_0_var(--bevel-dark)]',
            busy && 'animate-pulse',
          )}
        />
        <div className="flex flex-col gap-1.5">
          <p className="font-pixel text-sm leading-none">POKéDEX</p>
          <p className="font-pixel text-[8px] leading-none opacity-90">{status}</p>
        </div>
      </div>
      {trailing}
    </header>
  )
}

export interface ShortcutHint {
  keys: string[]
  label: string
}

export function ShortcutHints({ hints }: { hints: ShortcutHint[] }) {
  return (
    <ul aria-label="Keyboard shortcuts" className="hidden items-center gap-4 md:flex">
      {hints.map((hint) => (
        <li key={hint.label} className="flex items-center gap-1.5">
          {hint.keys.map((k) => (
            <kbd
              key={k}
              className="min-w-6 border-2 border-border bg-card px-1 py-1 text-center font-pixel text-[8px] leading-none text-foreground"
            >
              {k}
            </kbd>
          ))}
          <span className="font-pixel text-[8px]">{hint.label}</span>
        </li>
      ))}
    </ul>
  )
}
