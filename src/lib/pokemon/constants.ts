import type { StatTuple, TypeName } from './types'

export const MAX_DEX = 1025

export const TYPE_NAMES: TypeName[] = [
  'normal',
  'fire',
  'water',
  'electric',
  'grass',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
]

/** Canonical in-game type swatches. These encode data, so they live outside the UI palette. */
export const TYPE_COLORS: Record<TypeName, { bg: string; fg: string }> = {
  normal: { bg: '#A8A77A', fg: '#1B1F2A' },
  fire: { bg: '#EE8130', fg: '#1B1F2A' },
  water: { bg: '#6390F0', fg: '#1B1F2A' },
  electric: { bg: '#F7D02C', fg: '#1B1F2A' },
  grass: { bg: '#7AC74C', fg: '#1B1F2A' },
  ice: { bg: '#96D9D6', fg: '#1B1F2A' },
  fighting: { bg: '#C22E28', fg: '#FFFFFF' },
  poison: { bg: '#A33EA1', fg: '#FFFFFF' },
  ground: { bg: '#E2BF65', fg: '#1B1F2A' },
  flying: { bg: '#A98FF3', fg: '#1B1F2A' },
  psychic: { bg: '#F95587', fg: '#1B1F2A' },
  bug: { bg: '#A6B91A', fg: '#1B1F2A' },
  rock: { bg: '#B6A136', fg: '#1B1F2A' },
  ghost: { bg: '#735797', fg: '#FFFFFF' },
  dragon: { bg: '#6F35FC', fg: '#FFFFFF' },
  dark: { bg: '#705746', fg: '#FFFFFF' },
  steel: { bg: '#B7B7CE', fg: '#1B1F2A' },
  fairy: { bg: '#D685AD', fg: '#1B1F2A' },
}

export const GENERATIONS = [
  { id: 1, label: 'I', region: 'Kanto', end: 151 },
  { id: 2, label: 'II', region: 'Johto', end: 251 },
  { id: 3, label: 'III', region: 'Hoenn', end: 386 },
  { id: 4, label: 'IV', region: 'Sinnoh', end: 493 },
  { id: 5, label: 'V', region: 'Unova', end: 649 },
  { id: 6, label: 'VI', region: 'Kalos', end: 721 },
  { id: 7, label: 'VII', region: 'Alola', end: 809 },
  { id: 8, label: 'VIII', region: 'Galar', end: 905 },
  { id: 9, label: 'IX', region: 'Paldea', end: 1025 },
] as const

export const STAT_LABELS = ['HP', 'ATK', 'DEF', 'SP.A', 'SP.D', 'SPD'] as const

export const STAT_KEYS = [
  'hp',
  'attack',
  'defense',
  'special-attack',
  'special-defense',
  'speed',
] as const

export const STAT_MAX = 255

const SPRITE_BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon'

export function spriteUrl(id: number, shiny = false) {
  return `${SPRITE_BASE}/${shiny ? 'shiny/' : ''}${id}.png`
}

export function dexNumber(id: number) {
  return `#${String(id).padStart(4, '0')}`
}

export function genFromId(id: number) {
  return GENERATIONS.find((g) => id <= g.end)?.id ?? 9
}

export function statTotal(stats: StatTuple) {
  return stats.reduce((sum, value) => sum + value, 0)
}

const NAME_OVERRIDES: Record<string, string> = {
  'mr-mime': 'Mr. Mime',
  'mime-jr': 'Mime Jr.',
  'mr-rime': 'Mr. Rime',
  'farfetchd': "Farfetch'd",
  'sirfetchd': "Sirfetch'd",
  'nidoran-f': 'Nidoran♀',
  'nidoran-m': 'Nidoran♂',
  'type-null': 'Type: Null',
  'ho-oh': 'Ho-Oh',
  'porygon-z': 'Porygon-Z',
  'jangmo-o': 'Jangmo-o',
  'hakamo-o': 'Hakamo-o',
  'kommo-o': 'Kommo-o',
  'flabebe': 'Flabébé',
}

const FORM_SUFFIXES = [
  '-normal',
  '-plant',
  '-altered',
  '-land',
  '-red-striped',
  '-standard',
  '-incarnate',
  '-ordinary',
  '-aria',
  '-male',
  '-female',
  '-shield',
  '-average',
  '-50',
  '-baile',
  '-midday',
  '-solo',
  '-red-meteor',
  '-disguised',
  '-amped',
  '-full-belly',
  '-single-strike',
  '-ice',
  '-zero',
  '-green-plumage',
  '-family-of-four',
  '-curly',
  '-two-segment',
]

export function formatName(slug: string) {
  if (NAME_OVERRIDES[slug]) return NAME_OVERRIDES[slug]
  let base = slug
  for (const suffix of FORM_SUFFIXES) {
    if (base.endsWith(suffix) && !base.startsWith('tapu')) {
      base = base.slice(0, -suffix.length)
      break
    }
  }
  if (NAME_OVERRIDES[base]) return NAME_OVERRIDES[base]
  return base
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function formatLabel(slug: string) {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}
