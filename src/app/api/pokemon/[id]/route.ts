import { NextResponse } from 'next/server'
import { getPokemonDetail } from '@/lib/pokemon/api'
import { MAX_DEX } from '@/lib/pokemon/constants'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: raw } = await params
  const id = Number(raw)
  if (!Number.isInteger(id) || id < 1 || id > MAX_DEX) {
    return NextResponse.json({ error: 'Invalid Pokédex number' }, { status: 400 })
  }

  try {
    const detail = await getPokemonDetail(id)
    return NextResponse.json(detail, {
      headers: { 'Cache-Control': 'public, s-maxage=604800, stale-while-revalidate=86400' },
    })
  } catch (error) {
    console.error(`[pokedex] detail ${id} failed`, error)
    return NextResponse.json({ error: 'PokéAPI is unavailable right now' }, { status: 502 })
  }
}
