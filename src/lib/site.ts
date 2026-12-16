export const SITE_NAME = 'Pokédex'

export const SITE_DESCRIPTION =
  'A handheld-inspired Pokémon index powered by PokéAPI. Browse all 1,025 Pokémon with base stats, abilities, type matchups, evolutions and key moves.'

export const SITE_TITLE = {
  default: SITE_NAME,
  template: `%s · ${SITE_NAME}`,
}

function toUrl(value: string) {
  return new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
}

function resolveSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return toUrl(process.env.NEXT_PUBLIC_SITE_URL)
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return toUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL)
  }
  return new URL('http://localhost:3000')
}

export const SITE_URL = resolveSiteUrl()
