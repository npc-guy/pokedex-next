export type TypeName =
  | 'normal'
  | 'fire'
  | 'water'
  | 'electric'
  | 'grass'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy'

/** [hp, attack, defense, special-attack, special-defense, speed] */
export type StatTuple = [number, number, number, number, number, number]

/** Lightweight entry shipped once for the whole index: grid, filters and hover previews. */
export interface IndexEntry {
  id: number
  name: string
  types: TypeName[]
  stats: StatTuple
  gen: number
  chain: number
  from: number | null
}

export interface PokedexIndex {
  entries: IndexEntry[]
  degraded: boolean
}

export interface Ability {
  name: string
  hidden: boolean
  effect: string | null
}

export interface Matchup {
  type: TypeName
  multiplier: number
}

export interface EvolutionNode {
  id: number
  name: string
  condition: string | null
}

export interface KeyMove {
  name: string
  level: number
  type: TypeName | null
  power: number | null
  accuracy: number | null
  damageClass: 'physical' | 'special' | 'status' | null
}

/** Heavy dossier payload, lazy-loaded on selection. */
export interface PokemonDetail {
  id: number
  name: string
  genus: string | null
  height: number
  weight: number
  baseExperience: number | null
  captureRate: number | null
  genderRate: number
  eggGroups: string[]
  habitat: string | null
  flavorText: string | null
  flavorVersion: string | null
  abilities: Ability[]
  weaknesses: Matchup[]
  resistances: Matchup[]
  immunities: Matchup[]
  evolution: EvolutionNode[][]
  moves: KeyMove[]
  moveVersion: string | null
  cry: string | null
}
