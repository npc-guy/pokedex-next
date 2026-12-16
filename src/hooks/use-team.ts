'use client'

import { useSyncExternalStore } from 'react'
import {
  addTeamMember,
  parseTeamIds,
  removeTeamMember,
  serializeTeamIds,
  type AddTeamResult,
} from '@/lib/pokemon/team'

const STORAGE_KEY = 'pokedex:team'
const EMPTY: readonly number[] = []

let snapshot: readonly number[] | null = null
const listeners = new Set<() => void>()
let storageBound = false

function readFromStorage(): readonly number[] {
  try {
    return parseTeamIds(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    return EMPTY
  }
}

function getSnapshot(): readonly number[] {
  snapshot ??= readFromStorage()
  return snapshot
}

function getServerSnapshot(): readonly number[] {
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

function commit(next: readonly number[]) {
  snapshot = next
  try {
    window.localStorage.setItem(STORAGE_KEY, serializeTeamIds(next))
  } catch {
    // Storage can be unavailable (private mode / quota); keep in-memory state for this session.
  }
  emit()
}

/** Add a Pokémon to the end of the team (max 6), returning why it was accepted or rejected. */
export function addToTeam(id: number): AddTeamResult {
  const { ids, result } = addTeamMember(getSnapshot(), id)
  if (result === 'added') commit(ids)
  return result
}

export function removeFromTeam(id: number) {
  const current = getSnapshot()
  if (!current.includes(id)) return
  commit(removeTeamMember(current, id))
}

export function clearTeam() {
  if (!getSnapshot().length) return
  commit([])
}

export function useTeam() {
  const ids = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  return {
    ids,
    add: addToTeam,
    remove: removeFromTeam,
    clear: clearTeam,
  }
}
