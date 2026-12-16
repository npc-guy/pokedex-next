'use client'

import type { Ref } from 'react'
import type { ChainPreview } from '@/lib/pokemon/evolution'
import type { IndexEntry } from '@/lib/pokemon/types'
import { PokemonCard } from './pokemon-card'

interface PokemonGridProps {
  ref: Ref<HTMLUListElement>
  entries: IndexEntry[]
  previews: Map<number, ChainPreview>
  selectedId: number | null
  favorites: ReadonlySet<number>
  hasStats: boolean
  onSelect: (id: number) => void
  onPrefetch: (id: number) => void
}

export function PokemonGrid({
  ref,
  entries,
  previews,
  selectedId,
  favorites,
  hasStats,
  onSelect,
  onPrefetch,
}: PokemonGridProps) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-2 pr-1 pt-1">
      {entries.length ? (
        <ul
          ref={ref}
          aria-label="Pokémon"
          className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3"
        >
          {entries.map((entry, index) => (
            <PokemonCard
              key={entry.id}
              entry={entry}
              index={index}
              preview={previews.get(entry.id)}
              selected={entry.id === selectedId}
              favorite={favorites.has(entry.id)}
              hasStats={hasStats}
              onSelect={onSelect}
              onPrefetch={onPrefetch}
            />
          ))}
        </ul>
      ) : (
        <div className="px-well px-scanlines flex h-60 flex-col items-center justify-center gap-3 text-center">
          <p className="font-pixel text-[10px]">NO SIGNAL</p>
          <p className="text-sm text-muted-foreground">No Pokémon match those filters.</p>
        </div>
      )}
    </div>
  )
}
