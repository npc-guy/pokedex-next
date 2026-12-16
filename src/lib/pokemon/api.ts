import 'server-only'
import { MAX_DEX, STAT_KEYS, TYPE_NAMES, formatLabel, genFromId } from './constants'
import type {
  Ability,
  EvolutionNode,
  IndexEntry,
  KeyMove,
  Matchup,
  PokedexIndex,
  PokemonDetail,
  StatTuple,
  TypeName,
} from './types'

const REST = 'https://pokeapi.co/api/v2'
const GRAPHQL = 'https://graphql.pokeapi.co/v1beta2'
const DAY = 60 * 60 * 24

/** PokéAPI data is effectively static; cache aggressively in the Next.js data cache. */
async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, next: { revalidate: DAY * 7 } })
  if (!res.ok) throw new Error(`PokéAPI ${res.status} for ${url}`)
  return res.json() as Promise<T>
}

const idFromUrl = (url: string) => Number(url.split('/').filter(Boolean).pop())

/* ------------------------------------------------------------------ */
/* Index: one batched GraphQL query for every list + hover datapoint. */
/* ------------------------------------------------------------------ */

const INDEX_QUERY = `query PokedexIndex($max: Int!) {
  pokemon(where: { is_default: { _eq: true }, id: { _lte: $max } }, order_by: { id: asc }) {
    id
    pokemontypes(order_by: { slot: asc }) { type { name } }
    pokemonstats { base_stat stat { name } }
    pokemonspecy { name generation_id evolution_chain_id evolves_from_species_id }
  }
}`

interface GqlPokemon {
  id: number
  pokemontypes: { type: { name: string } }[]
  pokemonstats: { base_stat: number; stat: { name: string } }[]
  pokemonspecy: {
    name: string
    generation_id: number
    evolution_chain_id: number
    evolves_from_species_id: number | null
  }
}

async function getIndexFromGraphql(): Promise<IndexEntry[]> {
  const body = await getJson<{ data?: { pokemon: GqlPokemon[] }; errors?: unknown }>(GRAPHQL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query: INDEX_QUERY, variables: { max: MAX_DEX } }),
  })
  if (!body.data?.pokemon?.length) throw new Error('Empty GraphQL index')

  return body.data.pokemon.map((p) => {
    const statMap = new Map(p.pokemonstats.map((s) => [s.stat.name, s.base_stat]))
    return {
      id: p.id,
      name: p.pokemonspecy.name,
      types: p.pokemontypes.map((t) => t.type.name as TypeName),
      stats: STAT_KEYS.map((key) => statMap.get(key) ?? 0) as StatTuple,
      gen: p.pokemonspecy.generation_id,
      chain: p.pokemonspecy.evolution_chain_id,
      from: p.pokemonspecy.evolves_from_species_id,
    }
  })
}

/** REST fallback: names + types via 18 type requests. Stats/evolutions are unavailable here. */
async function getIndexFromRest(): Promise<IndexEntry[]> {
  const list = await getJson<{ results: { name: string; url: string }[] }>(
    `${REST}/pokemon-species?limit=${MAX_DEX}`,
  )
  const typeLists = await Promise.all(
    TYPE_NAMES.map((type) =>
      getJson<{ pokemon: { pokemon: { url: string }; slot: number }[] }>(`${REST}/type/${type}`)
        .then((res) => ({ type, members: res.pokemon }))
        .catch(() => ({ type, members: [] })),
    ),
  )
  const typesById = new Map<number, { type: TypeName; slot: number }[]>()
  for (const { type, members } of typeLists) {
    for (const m of members) {
      const id = idFromUrl(m.pokemon.url)
      if (id > MAX_DEX) continue
      const bucket = typesById.get(id) ?? []
      bucket.push({ type, slot: m.slot })
      typesById.set(id, bucket)
    }
  }
  return list.results.map((r) => {
    const id = idFromUrl(r.url)
    return {
      id,
      name: r.name,
      types: (typesById.get(id) ?? []).sort((a, b) => a.slot - b.slot).map((t) => t.type),
      stats: [0, 0, 0, 0, 0, 0],
      gen: genFromId(id),
      chain: -id,
      from: null,
    }
  })
}

export async function getPokedexIndex(): Promise<PokedexIndex> {
  try {
    return { entries: await getIndexFromGraphql(), degraded: false }
  } catch (error) {
    console.error('[pokedex] GraphQL index failed, using REST fallback', error)
    return { entries: await getIndexFromRest(), degraded: true }
  }
}

/* ------------------------------------------------------------------ */
/* Detail: lazy-loaded dossier assembled from parallel REST calls.    */
/* ------------------------------------------------------------------ */

interface NamedRef {
  name: string
  url: string
}

interface RestPokemon {
  id: number
  height: number
  weight: number
  base_experience: number | null
  types: { slot: number; type: NamedRef }[]
  abilities: { ability: NamedRef; is_hidden: boolean; slot: number }[]
  moves: {
    move: NamedRef
    version_group_details: {
      level_learned_at: number
      move_learn_method: NamedRef
      version_group: NamedRef
    }[]
  }[]
  cries?: { latest: string | null; legacy: string | null }
  species: NamedRef
}

interface RestSpecies {
  name: string
  capture_rate: number
  gender_rate: number
  egg_groups: NamedRef[]
  habitat: NamedRef | null
  genera: { genus: string; language: NamedRef }[]
  flavor_text_entries: { flavor_text: string; language: NamedRef; version: NamedRef }[]
  evolution_chain: { url: string } | null
}

interface RestType {
  damage_relations: Record<
    'double_damage_from' | 'half_damage_from' | 'no_damage_from',
    NamedRef[]
  >
}

interface RestAbility {
  effect_entries: { short_effect: string; language: NamedRef }[]
  flavor_text_entries: { flavor_text: string; language: NamedRef }[]
}

interface RestMove {
  name: string
  power: number | null
  accuracy: number | null
  type: NamedRef
  damage_class: NamedRef | null
  names: { name: string; language: NamedRef }[]
}

interface ChainLink {
  species: NamedRef
  evolution_details: {
    trigger: NamedRef
    min_level: number | null
    item: NamedRef | null
    held_item: NamedRef | null
    min_happiness: number | null
    time_of_day: string
    known_move: NamedRef | null
    location: NamedRef | null
    trade_species: NamedRef | null
  }[]
  evolves_to: ChainLink[]
}

const cleanText = (text: string) => text.replace(/[\f\n\r\u00ad]+/g, ' ').replace(/\s+/g, ' ').trim()

function computeMatchups(defending: RestType[]) {
  const multipliers = new Map<TypeName, number>(TYPE_NAMES.map((t) => [t, 1]))
  for (const { damage_relations: rel } of defending) {
    for (const t of rel.double_damage_from) multipliers.set(t.name as TypeName, (multipliers.get(t.name as TypeName) ?? 1) * 2)
    for (const t of rel.half_damage_from) multipliers.set(t.name as TypeName, (multipliers.get(t.name as TypeName) ?? 1) * 0.5)
    for (const t of rel.no_damage_from) multipliers.set(t.name as TypeName, 0)
  }
  const all: Matchup[] = [...multipliers].map(([type, multiplier]) => ({ type, multiplier }))
  return {
    weaknesses: all.filter((m) => m.multiplier > 1).sort((a, b) => b.multiplier - a.multiplier),
    resistances: all.filter((m) => m.multiplier > 0 && m.multiplier < 1).sort((a, b) => a.multiplier - b.multiplier),
    immunities: all.filter((m) => m.multiplier === 0),
  }
}

function describeEvolution(details: ChainLink['evolution_details']): string | null {
  const d = details[0]
  if (!d) return null
  const parts: string[] = []
  if (d.trigger.name === 'level-up') {
    if (d.min_level) parts.push(`Lv. ${d.min_level}`)
    else if (d.min_happiness) parts.push('Friendship')
    else if (d.known_move) parts.push(`Knows ${formatLabel(d.known_move.name)}`)
    else if (d.location) parts.push('Special place')
    else parts.push('Level up')
    if (d.time_of_day) parts.push(d.time_of_day === 'day' ? 'Day' : 'Night')
  } else if (d.trigger.name === 'use-item' && d.item) {
    parts.push(formatLabel(d.item.name))
  } else if (d.trigger.name === 'trade') {
    parts.push(d.held_item ? `Trade + ${formatLabel(d.held_item.name)}` : 'Trade')
  } else {
    parts.push(formatLabel(d.trigger.name))
  }
  return parts.join(' · ')
}

function flattenChain(root: ChainLink): EvolutionNode[][] {
  const stages: EvolutionNode[][] = []
  const walk = (link: ChainLink, depth: number) => {
    stages[depth] ??= []
    stages[depth].push({
      id: idFromUrl(link.species.url),
      name: link.species.name,
      condition: depth === 0 ? null : describeEvolution(link.evolution_details),
    })
    for (const next of link.evolves_to) walk(next, depth + 1)
  }
  walk(root, 0)
  return stages.map((stage) => stage.filter((node) => node.id <= MAX_DEX)).filter((s) => s.length)
}

const MAX_KEY_MOVES = 12

/** Version-group IDs are not chronological (e.g. blue-japan is newer than scarlet-violet), so rank explicitly. */
const VERSION_GROUP_PRIORITY = [
  'scarlet-violet',
  'sword-shield',
  'brilliant-diamond-shining-pearl',
  'legends-arceus',
  'ultra-sun-ultra-moon',
  'sun-moon',
  'lets-go-pikachu-lets-go-eevee',
  'omega-ruby-alpha-sapphire',
  'x-y',
  'black-2-white-2',
  'black-white',
  'heartgold-soulsilver',
  'platinum',
  'diamond-pearl',
  'emerald',
  'firered-leafgreen',
  'ruby-sapphire',
  'crystal',
  'gold-silver',
  'yellow',
  'red-blue',
]

async function getKeyMoves(pokemon: RestPokemon): Promise<{ moves: KeyMove[]; version: string | null }> {
  const levelUp = pokemon.moves.flatMap((m) =>
    m.version_group_details
      .filter((d) => d.move_learn_method.name === 'level-up')
      .map((d) => ({ move: m.move, level: d.level_learned_at, vg: idFromUrl(d.version_group.url), vgName: d.version_group.name })),
  )
  if (!levelUp.length) return { moves: [], version: null }

  const available = new Set(levelUp.map((m) => m.vgName))
  const preferred = VERSION_GROUP_PRIORITY.find((vg) => available.has(vg))
  const latestId = Math.max(...levelUp.map((m) => m.vg))
  const fromLatest = levelUp.filter((m) => (preferred ? m.vgName === preferred : m.vg === latestId))
  const unique = [...new Map(fromLatest.map((m) => [m.move.name, m])).values()]
    .sort((a, b) => a.level - b.level)
    .slice(-MAX_KEY_MOVES)

  const moves = await Promise.all(
    unique.map(async ({ move, level }): Promise<KeyMove> => {
      try {
        const data = await getJson<RestMove>(move.url)
        return {
          name: data.names.find((n) => n.language.name === 'en')?.name ?? formatLabel(data.name),
          level,
          type: data.type.name as TypeName,
          power: data.power,
          accuracy: data.accuracy,
          damageClass: (data.damage_class?.name as KeyMove['damageClass']) ?? null,
        }
      } catch {
        return { name: formatLabel(move.name), level, type: null, power: null, accuracy: null, damageClass: null }
      }
    }),
  )
  return { moves, version: formatLabel(fromLatest[0].vgName) }
}

async function getAbilities(pokemon: RestPokemon): Promise<Ability[]> {
  return Promise.all(
    [...pokemon.abilities]
      .sort((a, b) => a.slot - b.slot)
      .map(async ({ ability, is_hidden }) => {
        let effect: string | null = null
        try {
          const data = await getJson<RestAbility>(ability.url)
          const short = data.effect_entries.find((e) => e.language.name === 'en')?.short_effect
          const flavor = data.flavor_text_entries.findLast((e) => e.language.name === 'en')?.flavor_text
          effect = cleanText(short ?? flavor ?? '') || null
        } catch {
          effect = null
        }
        return { name: formatLabel(ability.name), hidden: is_hidden, effect }
      }),
  )
}

export async function getPokemonDetail(id: number): Promise<PokemonDetail> {
  const [pokemon, species] = await Promise.all([
    getJson<RestPokemon>(`${REST}/pokemon/${id}`),
    getJson<RestSpecies>(`${REST}/pokemon-species/${id}`),
  ])

  const [typeData, chain, abilities, keyMoves] = await Promise.all([
    Promise.all(pokemon.types.map((t) => getJson<RestType>(t.type.url))),
    species.evolution_chain
      ? getJson<{ chain: ChainLink }>(species.evolution_chain.url).catch(() => null)
      : Promise.resolve(null),
    getAbilities(pokemon),
    getKeyMoves(pokemon),
  ])

  const flavor = species.flavor_text_entries.findLast((e) => e.language.name === 'en')
  const genus = species.genera.find((g) => g.language.name === 'en')?.genus ?? null

  return {
    id: pokemon.id,
    name: species.name,
    genus,
    height: pokemon.height,
    weight: pokemon.weight,
    baseExperience: pokemon.base_experience,
    captureRate: species.capture_rate,
    genderRate: species.gender_rate,
    eggGroups: species.egg_groups.map((g) => formatLabel(g.name)),
    habitat: species.habitat ? formatLabel(species.habitat.name) : null,
    flavorText: flavor ? cleanText(flavor.flavor_text) : null,
    flavorVersion: flavor ? formatLabel(flavor.version.name) : null,
    abilities,
    ...computeMatchups(typeData),
    evolution: chain ? flattenChain(chain.chain) : [],
    moves: keyMoves.moves,
    moveVersion: keyMoves.version,
    cry: pokemon.cries?.latest ?? pokemon.cries?.legacy ?? null,
  }
}
