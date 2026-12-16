'use client'

import { useSyncExternalStore } from 'react'
import { parseFavoriteIds, serializeFavoriteIds } from '@/lib/favorites'

const STORAGE_KEY = 'pokedex:favorites'
const EMPTY: ReadonlySet<number> = new Set()

let snapshot: ReadonlySet<number> | null = null
const listeners = new Set<() => void>()
let storageBound = false

function readFromStorage(): ReadonlySet<number> {
  try {
    return parseFavoriteIds(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    return EMPTY
  }
}

function getSnapshot(): ReadonlySet<number> {
  snapshot ??= readFromStorage()
  return snapshot
}

function getServerSnapshot(): ReadonlySet<number> {
  return EMPTY
}

function emit() {
  for (const listener of listeners) listener()
}

function handleStorage(event: StorageEvent) {
  if (event.key !== null && event.key !== STORAGE_KEY) return
  snapshot = readFromStorage()
  emit()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!storageBound) {
    window.addEventListener('storage', handleStorage)
    storageBound = true
  }
  return () => {
    listeners.delete(listener)
    if (!listeners.size && storageBound) {
      window.removeEventListener('storage', handleStorage)
      storageBound = false
    }
  }
}

/** Add or remove a Pokémon from the favorites list (also syncs other tabs). */
export function toggleFavorite(id: number) {
  const next = new Set(getSnapshot())
  if (next.has(id)) next.delete(id)
  else next.add(id)

  snapshot = next
  try {
    window.localStorage.setItem(STORAGE_KEY, serializeFavoriteIds(next))
  } catch {
    // Storage can be unavailable (private mode / quota); keep in-memory state for this session.
  }
  emit()
}

export function useFavorites() {
  const favorites = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  return { favorites, toggle: toggleFavorite }
}
