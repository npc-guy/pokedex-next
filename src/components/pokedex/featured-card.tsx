'use client'

import { Sparkles, Star, Users, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useFavorites } from '@/hooks/use-favorites'
import { useTeam } from '@/hooks/use-team'
import { GENERATIONS, dexNumber, formatName, spriteUrl } from '@/lib/pokemon/constants'
import type { IndexEntry, PokemonDetail } from '@/lib/pokemon/types'
import { cn } from '@/lib/utils'
import { TypeBadge } from './type-badge'

interface FeaturedCardProps {
  entry: IndexEntry
  detail: PokemonDetail | undefined
}

export function FeaturedCard({ entry, detail }: FeaturedCardProps) {
  const [shiny, setShiny] = useState(false)
  const [teamNotice, setTeamNotice] = useState<string | null>(null)
  const { favorites, toggle } = useFavorites()
  const { ids: teamIds, add: addToTeam, remove: removeFromTeam } = useTeam()
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const name = formatName(entry.name)
  const gen = GENERATIONS.find((g) => g.id === entry.gen)
  const favorite = favorites.has(entry.id)
  const inTeam = teamIds.includes(entry.id)

  useEffect(() => {
    if (!teamNotice) return
    const timer = setTimeout(() => setTeamNotice(null), 3000)
    return () => clearTimeout(timer)
  }, [teamNotice])

  const toggleTeam = () => {
    if (inTeam) {
      removeFromTeam(entry.id)
      setTeamNotice(null)
      return
    }
    const result = addToTeam(entry.id)
    if (result === 'full') {
      setTeamNotice('TEAM FULL · REMOVE ONE FIRST')
    } else if (result === 'added') {
      setTeamNotice(null)
    }
  }

  const playCry = () => {
    if (!detail?.cry) return
    audioRef.current ??= new Audio()
    audioRef.current.src = detail.cry
    audioRef.current.volume = 0.4
    audioRef.current.play().catch(() => {})
  }

  return (
    <article aria-labelledby="featured-name" className="px-panel px-raised flex flex-col">
      <header className="flex items-center justify-between gap-2 border-b-2 border-border bg-primary px-3 py-2 text-primary-foreground">
        <span className="font-pixel text-[10px]">{dexNumber(entry.id)}</span>
        {gen ? <span className="font-pixel text-[8px] opacity-90">GEN {gen.label} · {gen.region.toUpperCase()}</span> : null}
      </header>

      <div className="flex flex-col gap-3 p-3">
        <div className="px-well px-scanlines relative flex aspect-square items-center justify-center overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- pixel sprite must render unresampled */}
          <img
            key={`${entry.id}-${shiny}`}
            src={spriteUrl(entry.id, shiny) || '/placeholder.svg'}
            alt={`${shiny ? 'Shiny ' : ''}${name} sprite`}
            width={96}
            height={96}
            className="sprite animate-boot size-[78%] max-w-56"
          />
          {shiny ? (
            <span className="absolute left-2 top-2 border-2 border-border bg-card px-1.5 py-1 font-pixel text-[8px] text-primary">
              ★ SHINY
            </span>
          ) : null}
        </div>

        <div className="flex flex-col gap-1">
          <h2 id="featured-name" className="font-pixel text-sm leading-relaxed text-balance">
            {name}
          </h2>
          <p className="min-h-5 text-sm text-muted-foreground">
            {detail?.genus ?? (detail ? '' : 'Reading species data…')}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {entry.types.map((t) => (
            <TypeBadge key={t} type={t} />
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShiny((s) => !s)}
            aria-pressed={shiny}
            className={cn(
              'px-panel flex h-10 flex-1 items-center justify-center gap-2 font-pixel text-[9px] uppercase',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
              shiny ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
            )}
          >
            <Sparkles aria-hidden="true" className="size-4" />
            {shiny ? 'Shiny on' : 'Shiny'}
          </button>
          <button
            type="button"
            onClick={() => toggle(entry.id)}
            aria-pressed={favorite}
            title={favorite ? 'Remove from favorites' : 'Add to favorites'}
            className={cn(
              'px-panel flex size-10 items-center justify-center hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
              favorite && 'bg-accent text-accent-foreground hover:bg-accent/90',
            )}
          >
            <Star aria-hidden="true" className={cn('size-4', favorite && 'fill-current')} />
            <span className="sr-only">
              {favorite ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
            </span>
          </button>
          <button
            type="button"
            onClick={toggleTeam}
            aria-pressed={inTeam}
            title={inTeam ? 'Remove from team' : 'Add to team'}
            className={cn(
              'px-panel flex size-10 items-center justify-center hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
              inTeam && 'bg-accent text-accent-foreground hover:bg-accent/90',
            )}
          >
            <Users aria-hidden="true" className="size-4" />
            <span className="sr-only">
              {inTeam ? `Remove ${name} from team` : `Add ${name} to team`}
            </span>
          </button>
          <button
            type="button"
            onClick={playCry}
            disabled={!detail?.cry}
            className="px-panel flex size-10 items-center justify-center hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-40"
          >
            <Volume2 aria-hidden="true" className="size-4" />
            <span className="sr-only">Play {name}&apos;s cry</span>
          </button>
        </div>

        {teamNotice ? (
          <p
            role="status"
            aria-live="polite"
            className="border-2 border-primary bg-primary/10 p-2 font-pixel text-[8px] leading-relaxed text-primary"
          >
            {teamNotice}
          </p>
        ) : null}
      </div>
    </article>
  )
}
