'use client'

import { Dices, Search, X } from 'lucide-react'
import { GENERATIONS, TYPE_NAMES } from '@/lib/pokemon/constants'
import type { Filters } from '@/lib/pokemon/filters'

interface FilterBarProps {
  filters: Filters
  onChange: (next: Filters) => void
  onRandom: () => void
  resultCount: number
  total: number
}

const selectClass =
  'px-well h-10 appearance-none bg-card pl-2 pr-7 font-pixel text-[9px] uppercase outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

export function FilterBar({ filters, onChange, onRandom, resultCount, total }: FilterBarProps) {
  const isFiltered = filters.query !== '' || filters.type !== 'all' || filters.gen !== 'all'

  return (
    <div className="px-panel flex flex-col gap-2 p-2 sm:flex-row sm:items-center">
      <label className="relative flex flex-1 items-center">
        <span className="sr-only">Search Pokémon by name or number</span>
        <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground" />
        <input
          type="search"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          placeholder="Name or #number"
          autoComplete="off"
          spellCheck={false}
          className="px-well h-10 w-full bg-card pl-8 pr-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        />
      </label>

      <div className="flex items-center gap-2">
        <label className="relative flex-1 sm:flex-none">
          <span className="sr-only">Filter by type</span>
          <select
            value={filters.type}
            onChange={(e) => onChange({ ...filters, type: e.target.value as Filters['type'] })}
            className={`${selectClass} w-full sm:w-32`}
          >
            <option value="all">All types</option>
            {TYPE_NAMES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <Chevron />
        </label>

        <label className="relative flex-1 sm:flex-none">
          <span className="sr-only">Filter by generation</span>
          <select
            value={filters.gen}
            onChange={(e) =>
              onChange({ ...filters, gen: e.target.value === 'all' ? 'all' : Number(e.target.value) })
            }
            className={`${selectClass} w-full sm:w-36`}
          >
            <option value="all">All gens</option>
            {GENERATIONS.map((g) => (
              <option key={g.id} value={g.id}>
                Gen {g.label} {g.region}
              </option>
            ))}
          </select>
          <Chevron />
        </label>

        <button
          type="button"
          onClick={onRandom}
          disabled={resultCount === 0}
          aria-label="Pick a random Pokémon"
          title="Random Pokémon"
          className="px-panel flex h-10 w-10 shrink-0 items-center justify-center gap-2 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:px-3"
        >
          <Dices aria-hidden="true" className="size-4" />
          <span className="hidden font-pixel text-[9px] uppercase sm:inline">Random</span>
        </button>

        {isFiltered ? (
          <button
            type="button"
            onClick={() => onChange({ query: '', type: 'all', gen: 'all' })}
            className="px-panel flex size-10 shrink-0 items-center justify-center hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X aria-hidden="true" className="size-4" />
            <span className="sr-only">Clear filters</span>
          </button>
        ) : null}
      </div>

      <p aria-live="polite" className="shrink-0 font-pixel text-[9px] text-muted-foreground sm:w-24 sm:text-right">
        {resultCount}/{total}
      </p>
    </div>
  )
}

function Chevron() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-pixel text-[8px]"
    >
      ▼
    </span>
  )
}
