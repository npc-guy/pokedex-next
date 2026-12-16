'use client'

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { prefetchPokemonDetail } from '@/hooks/use-pokemon-detail'
import { useMediaQuery } from '@/hooks/use-media-query'
import { buildChainPreviews } from '@/lib/pokemon/evolution'
import type { PokedexIndex } from '@/lib/pokemon/types'
import { FilterBar, type Filters } from './filter-bar'
import { Inspector } from './inspector'
import { PokedexHeader } from './pokedex-header'
import { PokemonGrid } from './pokemon-grid'

const ARROW_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'])

function isTypingTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  )
}

export function PokedexApp({ index }: { index: PokedexIndex }) {
  const { entries, degraded } = index
  const [filters, setFilters] = useState<Filters>({ query: '', type: 'all', gen: 'all' })
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const gridRef = useRef<HTMLUListElement>(null)
  const docked = useMediaQuery('(min-width: 1024px)', true)

  const previews = useMemo(() => buildChainPreviews(entries), [entries])
  const byId = useMemo(() => new Map(entries.map((e) => [e.id, e])), [entries])

  const deferredFilters = useDeferredValue(filters)
  const visible = useMemo(() => {
    const q = deferredFilters.query.trim().toLowerCase().replace(/^#0*/, '')
    return entries.filter((e) => {
      if (deferredFilters.type !== 'all' && !e.types.includes(deferredFilters.type)) return false
      if (deferredFilters.gen !== 'all' && e.gen !== deferredFilters.gen) return false
      if (!q) return true
      return /^\d+$/.test(q) ? String(e.id).startsWith(q) : e.name.includes(q.replace(/\s+/g, '-'))
    })
  }, [entries, deferredFilters])

  const selected = selectedId ? byId.get(selectedId) : undefined

  const focusCard = useCallback((id: number) => {
    const card = gridRef.current?.querySelector<HTMLButtonElement>(`[data-dex-id="${id}"] button`)
    card?.focus({ preventScroll: true })
    card?.scrollIntoView({ block: 'nearest' })
  }, [])

  const close = useCallback(() => {
    const id = selectedId
    setSelectedId(null)
    if (id) requestAnimationFrame(() => focusCard(id))
  }, [selectedId, focusCard])

  const step = useCallback(
    (delta: number) => {
      const list = visible.length ? visible : entries
      const current = list.findIndex((e) => e.id === selectedId)
      const next = list[Math.min(list.length - 1, Math.max(0, (current === -1 ? 0 : current) + delta))]
      if (!next) return
      setSelectedId(next.id)
      if (docked) focusCard(next.id)
    },
    [visible, entries, selectedId, docked, focusCard],
  )

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape' && selectedId) {
        if (isTypingTarget(e.target)) return
        e.preventDefault()
        close()
        return
      }
      if (!ARROW_KEYS.has(e.key) || isTypingTarget(e.target) || !visible.length) return

      const grid = gridRef.current
      if (!grid) return
      const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length || 1
      const focused = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('[data-dex-index]')
      const fromFocus = focused && grid.contains(focused) ? Number(focused.dataset.dexIndex) : -1
      const fromSelection = visible.findIndex((v) => v.id === selectedId)
      const current = fromFocus !== -1 ? fromFocus : fromSelection

      const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[e.key] ?? 0
      const nextIndex = current === -1 ? 0 : Math.min(visible.length - 1, Math.max(0, current + delta))
      const next = visible[nextIndex]
      if (!next) return
      e.preventDefault()

      if (selectedId) setSelectedId(next.id)
      if (docked || !selectedId) focusCard(next.id)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [visible, selectedId, docked, close, focusCard])

  const handleSelect = useCallback((id: number) => setSelectedId(id), [])

  return (
    <div className="flex h-dvh flex-col">
      <PokedexHeader total={entries.length} degraded={degraded} />

      <div className="flex min-h-0 flex-1 gap-3 p-3">
        <main className="flex min-w-0 flex-1 flex-col gap-3">
          <h1 className="sr-only">Pokémon Index</h1>
          <FilterBar filters={filters} onChange={setFilters} resultCount={visible.length} total={entries.length} />
          <PokemonGrid
            ref={gridRef}
            entries={visible}
            previews={previews}
            selectedId={selectedId}
            hasStats={!degraded}
            onSelect={handleSelect}
            onPrefetch={prefetchPokemonDetail}
          />
        </main>

        {selected ? (
          <Inspector
            entry={selected}
            docked={docked}
            hasStats={!degraded}
            onClose={close}
            onStep={step}
            onSelect={handleSelect}
          />
        ) : null}
      </div>
    </div>
  )
}
