import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { PokemonDetailView } from '@/components/pokedex/pokemon-detail-view'
import { getPokemonDetail, getPokedexIndex } from '@/lib/pokemon/api'
import { dexNumber, formatLabel, formatName } from '@/lib/pokemon/constants'
import { findIndexEntry, getEntryNeighbors } from '@/lib/pokemon/lookup'
import { SITE_NAME } from '@/lib/site'

interface PokemonPageProps {
  params: Promise<{ name: string }>
}

const loadEntry = cache(async (raw: string) => {
  const index = await getPokedexIndex()
  return { index, entry: findIndexEntry(index.entries, raw) }
})

export async function generateMetadata({ params }: PokemonPageProps): Promise<Metadata> {
  const { name } = await params
  const { entry } = await loadEntry(name)
  if (!entry) notFound()

  const displayName = formatName(entry.name)
  const types = entry.types.map(formatLabel).join('/')
  const description = `${displayName} ${dexNumber(entry.id)} — ${types ? `${types} ` : ''}Pokémon. Base stats, abilities, type matchups, evolutions and key moves.`
  return {
    title: displayName,
    description,
    alternates: { canonical: `/${entry.name}` },
    // The root layout's title templates append "· Pokédex" to these strings.
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_US',
      url: `/${entry.name}`,
      title: displayName,
      description,
    },
    twitter: {
      card: 'summary',
      title: displayName,
      description,
    },
  }
}

export default async function Page({ params }: PokemonPageProps) {
  const { name } = await params
  const { index, entry } = await loadEntry(name)
  if (!entry) notFound()

  const detail = await getPokemonDetail(entry.id)
  const { prev, next } = getEntryNeighbors(index.entries, entry.id)
  return (
    <PokemonDetailView
      entry={entry}
      detail={detail}
      prev={prev}
      next={next}
      hasStats={!index.degraded}
    />
  )
}
