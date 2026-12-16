import { GENERATIONS, TYPE_NAMES } from './constants'
import type { TypeName } from './types'

export interface Filters {
  query: string
  type: TypeName | 'all'
  gen: number | 'all'
}

export const EMPTY_FILTERS: Filters = { query: '', type: 'all', gen: 'all' }

/** Read filters from URL search params, ignoring unknown or invalid values. */
export function parseFilters(params: URLSearchParams): Filters {
  const rawType = params.get('type')
  const type: Filters['type'] = TYPE_NAMES.find((name) => name === rawType) ?? 'all'
  const rawGen = Number(params.get('gen'))
  const gen = GENERATIONS.find((g) => g.id === rawGen)?.id ?? 'all'
  return {
    query: params.get('q') ?? '',
    type,
    gen,
  }
}

/** Serialise only non-default filters so pristine URLs stay clean. */
export function serializeFilters(filters: Filters): string {
  const params = new URLSearchParams()
  if (filters.query) params.set('q', filters.query)
  if (filters.type !== 'all') params.set('type', filters.type)
  if (filters.gen !== 'all') params.set('gen', String(filters.gen))
  return params.toString()
}

export function filtersEqual(a: Filters, b: Filters) {
  return a.query === b.query && a.type === b.type && a.gen === b.gen
}
