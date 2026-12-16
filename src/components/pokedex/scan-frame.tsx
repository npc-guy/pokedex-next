import { cn } from '@/lib/utils'

interface ScanFrameProps {
  label?: string
  className?: string
  lines?: number
}

/** Handheld "scanning" placeholder: sunken LCD well with a moving scan beam. */
export function ScanFrame({ label = 'SCANNING', className, lines = 3 }: ScanFrameProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('px-well px-scanlines relative overflow-hidden p-3', className)}
    >
      <span className="sr-only">Loading {label.toLowerCase()}</span>
      <div
        aria-hidden="true"
        className="animate-scan pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-accent/15"
      />
      <p aria-hidden="true" className="font-pixel text-[9px] text-muted-foreground">
        {label}
        <span className="animate-blink">_</span>
      </p>
      <div aria-hidden="true" className="mt-3 flex flex-col gap-2">
        {Array.from({ length: lines }, (_, i) => (
          <div
            key={i}
            className="h-2.5 bg-foreground/10"
            style={{ width: `${88 - ((i * 23) % 45)}%` }}
          />
        ))}
      </div>
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div aria-hidden="true" className="px-panel flex h-44 flex-col gap-2 p-2">
      <div className="h-3 w-12 bg-foreground/10" />
      <div className="px-well px-scanlines relative flex-1 overflow-hidden">
        <div className="animate-scan absolute inset-x-0 top-0 h-1/4 bg-accent/15" />
      </div>
      <div className="h-3 w-20 bg-foreground/10" />
    </div>
  )
}
