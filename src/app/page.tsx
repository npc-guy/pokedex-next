import { PokedexApp } from '@/components/pokedex/pokedex-app'
import { getPokedexIndex } from '@/lib/pokemon/api'

export default async function Page() {
  const index = await getPokedexIndex()
  return <PokedexApp index={index} />
}
