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
