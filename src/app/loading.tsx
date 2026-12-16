import { DexHeader } from '@/components/pokedex/dex-header'
import { CardSkeleton } from '@/components/pokedex/scan-frame'

export default function Loading() {
  return (
    <div className="flex h-dvh flex-col">
      <DexHeader
        busy
        status={
          <>
            BOOTING<span className="animate-blink">_</span>
          </>
        }
      />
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
