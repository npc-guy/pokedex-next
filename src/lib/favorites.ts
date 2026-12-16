import { MAX_DEX } from './pokemon/constants'

/** Parse a stored favorites payload, keeping only valid dex numbers. */
export function parseFavoriteIds(raw: string | null): Set<number> {
  if (!raw) return new Set()
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return new Set()
    return new Set(
      parsed.filter(
        (id): id is number => Number.isInteger(id) && id >= 1 && id <= MAX_DEX,
      ),
    )
  } catch {
    return new Set()
  }
}

export function serializeFavoriteIds(ids: ReadonlySet<number>): string {
  return JSON.stringify([...ids])
}
