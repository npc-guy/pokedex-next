'use client'

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useFavorites } from '@/hooks/use-favorites'
import { prefetchPokemonDetail } from '@/hooks/use-pokemon-detail'
import { useMediaQuery } from '@/hooks/use-media-query'
import { isTypingTarget } from '@/lib/keyboard'
import { buildChainPreviews } from '@/lib/pokemon/evolution'
import {
  EMPTY_FILTERS,
  filtersEqual,
  parseFilters,
  serializeFilters,
  type Filters,
} from '@/lib/pokemon/filters'
import { findIndexEntryFromPath, matchesEntryQuery } from '@/lib/pokemon/lookup'
import type { PokedexIndex } from '@/lib/pokemon/types'
import { FilterBar } from './filter-bar'
import { Inspector } from './inspector'
import { PokedexHeader } from './pokedex-header'
import { PokemonGrid } from './pokemon-grid'

const ARROW_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'])
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

type HistoryMode = 'push' | 'replace'

/** Canonical query string for the filters currently encoded in the URL. */
function currentFiltersQuery() {
  const qs = serializeFilters(parseFilters(new URLSearchParams(window.location.search)))
  return qs ? `?${qs}` : ''
}

export function PokedexApp({ index }: { index: PokedexIndex }) {
  const { entries, degraded } = index
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const gridRef = useRef<HTMLUListElement>(null)
  const docked = useMediaQuery('(min-width: 1024px)', true)
  const { favorites } = useFavorites()

  // Adopt filters and any inspector selection encoded in the URL on first paint
  // (deep links, reloads, back/forward, or returning from another route).
  useIsomorphicLayoutEffect(() => {
    const fromUrl = parseFilters(new URLSearchParams(window.location.search))
    setFilters((current) => (filtersEqual(current, fromUrl) ? current : fromUrl))
    const fromPath = findIndexEntryFromPath(entries, window.location.pathname)
    if (fromPath) setSelectedId(fromPath.id)
  }, [entries])

  // Back/Forward between pushed inspector URLs (and filter changes).
  useEffect(() => {
    const onPopState = () => {
      const fromUrl = parseFilters(new URLSearchParams(window.location.search))
      setFilters((current) => (filtersEqual(current, fromUrl) ? current : fromUrl))
      const fromPath = findIndexEntryFromPath(entries, window.location.pathname)
      setSelectedId(fromPath ? fromPath.id : null)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [entries])

  const handleFiltersChange = useCallback((next: Filters) => {
    setFilters(next)
    const qs = serializeFilters(next)
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`,
    )
  }, [])

  const previews = useMemo(() => buildChainPreviews(entries), [entries])
  const byId = useMemo(() => new Map(entries.map((e) => [e.id, e])), [entries])

  const deferredFilters = useDeferredValue(filters)
  const visible = useMemo(() => {
    return entries.filter((e) => {
      if (deferredFilters.type !== 'all' && !e.types.includes(deferredFilters.type)) return false
      if (deferredFilters.gen !== 'all' && e.gen !== deferredFilters.gen) return false
      return matchesEntryQuery(e, deferredFilters.query)
    })
  }, [entries, deferredFilters])

  const selected = selectedId ? byId.get(selectedId) : undefined

  /** Update the inspector selection and mirror it in the URL without leaving the home route. */
  const selectEntry = useCallback(
    (id: number, mode: HistoryMode = 'push') => {
      const entry = byId.get(id)
      if (!entry) return
      setSelectedId(id)

      const path = `/${entry.name}`
      if (mode === 'push' && window.location.pathname === path) return
      const url = `${path}${currentFiltersQuery()}${window.location.hash}`
      if (mode === 'push') window.history.pushState(null, '', url)
      else window.history.replaceState(null, '', url)
    },
    [byId],
  )

  const focusCard = useCallback((id: number) => {
    const card = gridRef.current?.querySelector<HTMLButtonElement>(`[data-dex-id="${id}"] button`)
    card?.focus({ preventScroll: true })
    card?.scrollIntoView({ block: 'nearest' })
  }, [])

  const close = useCallback(() => {
    const id = selectedId
    setSelectedId(null)
    window.history.replaceState(null, '', `/${currentFiltersQuery()}${window.location.hash}`)
    if (id) requestAnimationFrame(() => focusCard(id))
  }, [selectedId, focusCard])

  const step = useCallback(
    (delta: number) => {
      const list = visible.length ? visible : entries
      const current = list.findIndex((e) => e.id === selectedId)
      const next = list[Math.min(list.length - 1, Math.max(0, (current === -1 ? 0 : current) + delta))]
      if (!next) return
      selectEntry(next.id, 'replace')
      if (docked) focusCard(next.id)
    },
    [visible, entries, selectedId, docked, focusCard, selectEntry],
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

      if (selectedId) selectEntry(next.id, 'replace')
      if (docked || !selectedId) focusCard(next.id)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [visible, selectedId, docked, close, focusCard, selectEntry])

  const handleSelect = useCallback((id: number) => selectEntry(id, 'push'), [selectEntry])

  const handleRandom = useCallback(() => {
    if (!visible.length) return
    const pool = visible.length > 1 ? visible.filter((entry) => entry.id !== selectedId) : visible
    const pick = pool[Math.floor(Math.random() * pool.length)]
    if (!pick) return
    selectEntry(pick.id, 'push')
    if (docked) focusCard(pick.id)
  }, [visible, selectedId, docked, focusCard, selectEntry])

  return (
    <div className="flex h-dvh flex-col">
      <PokedexHeader total={entries.length} degraded={degraded} />

      <div className="flex min-h-0 flex-1 gap-3 p-3">
        <main className="flex min-w-0 flex-1 flex-col gap-3">
          <h1 className="sr-only">Pokémon Index</h1>
          <FilterBar
            filters={filters}
            onChange={handleFiltersChange}
            onRandom={handleRandom}
            resultCount={visible.length}
            total={entries.length}
          />
          <PokemonGrid
            ref={gridRef}
            entries={visible}
            previews={previews}
            selectedId={selectedId}
            favorites={favorites}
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
