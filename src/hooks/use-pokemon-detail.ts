'use client'

import useSWR, { preload } from 'swr'
import type { PokemonDetail } from '@/lib/pokemon/types'

const detailKey = (id: number) => `/api/pokemon/${id}`

async function fetchDetail(url: string): Promise<PokemonDetail> {
  const res = await fetch(url)
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error ?? `Request failed (${res.status})`)
  }
  return res.json()
}

export function usePokemonDetail(id: number | null) {
  return useSWR(id ? detailKey(id) : null, fetchDetail, {
    revalidateOnFocus: false,
    revalidateIfStale: false,
    dedupingInterval: 60 * 60 * 1000,
    errorRetryCount: 2,
  })
}

/** Warm the SWR cache on hover so the inspector usually opens with data ready. */
export function prefetchPokemonDetail(id: number) {
  preload(detailKey(id), fetchDetail).catch(() => {})
}
