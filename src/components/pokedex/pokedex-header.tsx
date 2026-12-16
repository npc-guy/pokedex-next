interface PokedexHeaderProps {
  total: number
  degraded: boolean
}

const HINTS = [
  { keys: ['←', '↑', '↓', '→'], label: 'MOVE' },
  { keys: ['↵'], label: 'OPEN' },
  { keys: ['ESC'], label: 'CLOSE' },
]

export function PokedexHeader({ total, degraded }: PokedexHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-border bg-primary px-4 py-3 text-primary-foreground shadow-[inset_0_-4px_0_var(--bevel-dark)]">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="size-8 rounded-full border-2 border-border bg-accent shadow-[inset_3px_3px_0_var(--bevel-light),inset_-3px_-3px_0_var(--bevel-dark)]"
        />
        <div className="flex flex-col gap-1.5">
          <p className="font-pixel text-sm leading-none">POKéDEX</p>
          <p className="font-pixel text-[8px] leading-none opacity-90">
            NATIONAL INDEX · {total} ENTRIES{degraded ? ' · LIMITED MODE' : ''}
          </p>
        </div>
      </div>

      <ul aria-label="Keyboard shortcuts" className="hidden items-center gap-4 md:flex">
        {HINTS.map((hint) => (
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
    </header>
  )
}
