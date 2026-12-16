import type { Metadata } from 'next'
import { TeamBuilder } from '@/components/pokedex/team-builder'
import { getPokedexIndex } from '@/lib/pokemon/api'
import { SITE_NAME } from '@/lib/site'

const TITLE = 'Team Builder'
const DESCRIPTION =
  'Assemble a squad of up to six Pokémon and analyze its combined base stats and type matchups.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/team' },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
    url: '/team',
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: 'summary',
    title: TITLE,
    description: DESCRIPTION,
  },
}

export default async function TeamPage() {
  const index = await getPokedexIndex()
  return <TeamBuilder index={index} />
}
