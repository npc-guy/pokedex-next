import type { IndexEntry } from './types'

export interface ChainMember {
  id: number
  name: string
  stage: number
}

export interface ChainPreview {
  members: ChainMember[]
  stage: number
  stageCount: number
}

/**
 * Derives every evolution line from the index alone (species → evolves_from + chain id),
 * so hover previews need zero extra network requests.
 */
export function buildChainPreviews(entries: IndexEntry[]): Map<number, ChainPreview> {
  const byId = new Map(entries.map((e) => [e.id, e]))
  const stageCache = new Map<number, number>()

  const stageOf = (entry: IndexEntry): number => {
    const cached = stageCache.get(entry.id)
    if (cached !== undefined) return cached
    const parent = entry.from ? byId.get(entry.from) : undefined
    const stage = parent && parent.chain === entry.chain ? stageOf(parent) + 1 : 1
    stageCache.set(entry.id, stage)
    return stage
  }

  const chains = new Map<number, ChainMember[]>()
  for (const entry of entries) {
    const members = chains.get(entry.chain) ?? []
    members.push({ id: entry.id, name: entry.name, stage: stageOf(entry) })
    chains.set(entry.chain, members)
  }
  for (const members of chains.values()) {
    members.sort((a, b) => a.stage - b.stage || a.id - b.id)
  }

  const previews = new Map<number, ChainPreview>()
  for (const entry of entries) {
    const members = chains.get(entry.chain) ?? []
    previews.set(entry.id, {
      members,
      stage: stageOf(entry),
      stageCount: Math.max(...members.map((m) => m.stage), 1),
    })
  }
  return previews
}
