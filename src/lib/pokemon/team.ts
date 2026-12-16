import { MAX_DEX, TYPE_NAMES, statTotal } from './constants'
import type { IndexEntry, Matchup, PokemonDetail, StatTuple, TypeName } from './types'

export const MAX_TEAM_SIZE = 6

export type AddTeamResult = 'added' | 'exists' | 'full' | 'invalid'

function isValidDexId(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= MAX_DEX
}

/** Parse a stored team payload, keeping valid unique dex numbers up to the team limit. */
export function parseTeamIds(raw: string | null): number[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const ids: number[] = []
    for (const value of parsed) {
      if (!isValidDexId(value) || ids.includes(value)) continue
      ids.push(value)
      if (ids.length === MAX_TEAM_SIZE) break
    }
    return ids
  } catch {
    return []
  }
}

export function serializeTeamIds(ids: readonly number[]): string {
  const unique: number[] = []
  for (const id of ids) {
    if (!isValidDexId(id) || unique.includes(id)) continue
    unique.push(id)
    if (unique.length === MAX_TEAM_SIZE) break
  }
  return JSON.stringify(unique)
}

export interface TeamUpdate {
  ids: number[]
  result: AddTeamResult
}

/** Append a Pokémon to the team if it is valid, unique and there is room. */
export function addTeamMember(ids: readonly number[], id: number): TeamUpdate {
  if (!isValidDexId(id)) return { ids: [...ids], result: 'invalid' }
  if (ids.includes(id)) return { ids: [...ids], result: 'exists' }
  if (ids.length >= MAX_TEAM_SIZE) return { ids: [...ids], result: 'full' }
  return { ids: [...ids, id], result: 'added' }
}

export function removeTeamMember(ids: readonly number[], id: number): number[] {
  return ids.filter((memberId) => memberId !== id)
}

export interface TeamStatsSummary {
  count: number
  total: number
  average: number
  statTotals: StatTuple
  statAverages: StatTuple
}

/** Base-stat totals and averages for the current team members. */
export function summarizeTeamStats(entries: readonly Pick<IndexEntry, 'stats'>[]): TeamStatsSummary {
  const statTotals: StatTuple = [0, 0, 0, 0, 0, 0]
  let total = 0
  for (const entry of entries) {
    total += statTotal(entry.stats)
    for (let i = 0; i < statTotals.length; i++) {
      statTotals[i] += entry.stats[i] ?? 0
    }
  }
  const count = entries.length
  const statAverages = statTotals.map((value) => (count ? value / count : 0)) as StatTuple
  return {
    count,
    total,
    average: count ? Math.round(total / count) : 0,
    statTotals,
    statAverages,
  }
}

export type TeamDefenseSource = Pick<PokemonDetail, 'weaknesses' | 'resistances' | 'immunities'>

/** Combine every member's type matchups into one 18-type team multiplier chart. */
export function computeTeamDefense(members: readonly TeamDefenseSource[]): Matchup[] {
  const multipliers = new Map<TypeName, number>(TYPE_NAMES.map((type) => [type, 1]))
  for (const member of members) {
    for (const matchup of [...member.weaknesses, ...member.resistances, ...member.immunities]) {
      multipliers.set(matchup.type, (multipliers.get(matchup.type) ?? 1) * matchup.multiplier)
    }
  }
  return TYPE_NAMES.map((type) => ({ type, multiplier: multipliers.get(type) ?? 1 }))
}

export type DefenseKind = 'weak' | 'resist' | 'immune' | 'neutral'

export function defenseKind(multiplier: number): DefenseKind {
  if (multiplier === 0) return 'immune'
  if (multiplier > 1) return 'weak'
  if (multiplier < 1) return 'resist'
  return 'neutral'
}

const FRACTION_LABELS: Record<number, string> = {
  0.5: '½',
  0.25: '¼',
  0.125: '⅛',
  0.0625: '1/16',
  0.03125: '1/32',
  0.015625: '1/64',
}

/** Format a combined multiplier, using common fractions for sub-1 values. */
export function formatTeamMultiplier(multiplier: number): string {
  if (multiplier === 0) return '0×'
  if (multiplier === 1) return '1×'
  const fraction = FRACTION_LABELS[multiplier]
  if (fraction) return `${fraction}×`
  return `${Number.isInteger(multiplier) ? multiplier : Number(multiplier.toFixed(2))}×`
}
