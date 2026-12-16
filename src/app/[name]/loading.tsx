export default function Loading() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center gap-3 border-b-2 border-border bg-primary px-4 py-3 text-primary-foreground shadow-[inset_0_-4px_0_var(--bevel-dark)]">
        <span
          aria-hidden="true"
          className="size-8 animate-pulse rounded-full border-2 border-border bg-accent shadow-[inset_3px_3px_0_var(--bevel-light),inset_-3px_-3px_0_var(--bevel-dark)]"
        />
        <div className="flex flex-col gap-1.5">
          <p className="font-pixel text-sm leading-none">POKéDEX</p>
          <p className="font-pixel text-[8px] leading-none opacity-90">
            LOADING ENTRY<span className="animate-blink">_</span>
          </p>
        </div>
      </header>

      <div role="status" className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 p-3">
        <span className="sr-only">Loading Pokémon details</span>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
          <div className="px-panel flex flex-col gap-3 p-3">
            <div className="px-well px-scanlines relative aspect-square overflow-hidden">
              <div className="animate-scan absolute inset-x-0 top-0 h-1/4 bg-accent/15" />
            </div>
            <div className="h-4 w-2/3 bg-foreground/10" />
            <div className="h-3 w-1/2 bg-foreground/10" />
            <div className="flex gap-2">
              <div className="h-6 w-16 bg-foreground/10" />
              <div className="h-6 w-16 bg-foreground/10" />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="px-panel flex flex-col">
                <div className="h-8 border-b-2 border-border bg-foreground/80" />
                <div className="px-well px-scanlines relative overflow-hidden p-3">
                  <div className="animate-scan absolute inset-x-0 top-0 h-1/4 bg-accent/15" />
                  <div className="flex flex-col gap-2">
                    {Array.from({ length: i === 0 ? 5 : 3 }, (_, j) => (
                      <div
                        key={j}
                        className="h-2.5 bg-foreground/10"
                        style={{ width: `${88 - ((j * 23) % 45)}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
