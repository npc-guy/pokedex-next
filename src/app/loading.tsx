import { CardSkeleton } from '@/components/pokedex/scan-frame'

export default function Loading() {
  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center gap-3 border-b-2 border-border bg-primary px-4 py-3 text-primary-foreground shadow-[inset_0_-4px_0_var(--bevel-dark)]">
        <span aria-hidden="true" className="size-8 animate-pulse rounded-full border-2 border-border bg-accent" />
        <div className="flex flex-col gap-1.5">
          <p className="font-pixel text-sm leading-none">POKéDEX</p>
          <p className="font-pixel text-[8px] leading-none opacity-90">
            BOOTING<span className="animate-blink">_</span>
          </p>
        </div>
      </header>
      <div role="status" className="flex flex-1 flex-col gap-3 overflow-hidden p-3">
        <span className="sr-only">Loading the Pokédex</span>
        <div className="px-panel h-14" />
        <div className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3">
          {Array.from({ length: 24 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
