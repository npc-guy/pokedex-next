import { formatName } from './constants'
import type { IndexEntry } from './types'

/** Build a loose lookup key that tolerates case, punctuation, spaces and accents. */
function lookupKey(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/♀/g, '-f')
    .replace(/♂/g, '-m')
    .toLowerCase()
    .replace(/['’.]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Resolve a URL segment to an index entry. Accepts dex numbers ("6", "#006")
 * and Pokémon names in any casing or punctuation ("Charizard", "Mr. Mime").
 */
export function findIndexEntry(entries: IndexEntry[], raw: string): IndexEntry | undefined {
  const value = raw.trim()
  if (!value) return undefined

  if (/^#?\d+$/.test(value)) {
    const id = Number(value.replace(/^#/, ''))
    return entries.find((entry) => entry.id === id)
  }

  const key = lookupKey(value)
  if (!key) return undefined

  return entries.find(
    (entry) =>
      lookupKey(entry.name) === key || lookupKey(formatName(entry.name)) === key,
  )
}

/**
 * Resolve a single-segment URL pathname ("/charizard", "/6") to an index entry,
 * ignoring trailing slashes and percent-encoding. Multi-segment paths are ignored.
 */
export function findIndexEntryFromPath(entries: IndexEntry[], pathname: string): IndexEntry | undefined {
  const segment = pathname.replace(/^\/+|\/+$/g, '')
  if (!segment || segment.includes('/')) return undefined

  try {
    return findIndexEntry(entries, decodeURIComponent(segment))
  } catch {
    return undefined
  }
}

/**
 * Search match for the index grid. Accepts a dex number ("6", "#006") or a
 * name fragment tolerant of case, punctuation, spacing and accents
 * ("Mr Mime", "Nidoran♀", "farfetch", "Flabebe").
 */
export function matchesEntryQuery(entry: IndexEntry, query: string): boolean {
  const value = query.trim()
  if (!value) return true

  const numeric = value.replace(/^#/, '')
  if (/^\d+$/.test(numeric)) {
    const digits = numeric.replace(/^0+(?=\d)/, '')
    // "#006" and "006" target one dex number; plain "6" also matches #0060–#0069, #0600–#0699.
    if (value.startsWith('#') || digits !== numeric) return entry.id === Number(digits)
    return String(entry.id).startsWith(digits)
  }

  const key = lookupKey(value)
  if (!key) return false
  return lookupKey(entry.name).includes(key) || lookupKey(formatName(entry.name)).includes(key)
}

export interface EntryNeighbors {
  prev: IndexEntry | null
  next: IndexEntry | null
}

/** National-dex neighbours for a species id (entries are ordered by dex number). */
export function getEntryNeighbors(entries: IndexEntry[], id: number): EntryNeighbors {
  const position = entries.findIndex((entry) => entry.id === id)
  return {
    prev: position > 0 ? entries[position - 1] : null,
    next: position >= 0 && position < entries.length - 1 ? entries[position + 1] : null,
  }
}
