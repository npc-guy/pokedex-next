'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { isTypingTarget } from '@/lib/keyboard'
import { dexNumber, formatName } from '@/lib/pokemon/constants'
import type { IndexEntry, PokemonDetail } from '@/lib/pokemon/types'
import { cn } from '@/lib/utils'
import { DexHeader, ShortcutHints, type ShortcutHint } from './dex-header'
import { Dossier } from './dossier'
import { FeaturedCard } from './featured-card'
import { TeamChip } from './team-chip'

type Neighbor = Pick<IndexEntry, 'id' | 'name'>

interface PokemonDetailViewProps {
  entry: IndexEntry
  detail: PokemonDetail
  prev: Neighbor | null
  next: Neighbor | null
  hasStats: boolean
}

const HINTS: ShortcutHint[] = [
  { keys: ['←', '→'], label: 'PREV / NEXT' },
  { keys: ['ESC'], label: 'INDEX' },
]

export function PokemonDetailView({ entry, detail, prev, next, hasStats }: PokemonDetailViewProps) {
  const router = useRouter()
  const name = formatName(entry.name)
  const prevName = prev?.name
  const nextName = next?.name

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return
      if (e.key === 'ArrowLeft' && prevName) {
        e.preventDefault()
        router.push(`/${prevName}`)
      } else if (e.key === 'ArrowRight' && nextName) {
        e.preventDefault()
        router.push(`/${nextName}`)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        router.push('/')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [prevName, nextName, router])

  return (
    <div className="flex min-h-dvh flex-col">
      <DexHeader
        leading={
          <Link
            href="/"
            className="px-panel flex h-9 items-center gap-2 px-3 font-pixel text-[8px] uppercase text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span aria-hidden="true">←</span> Index
          </Link>
        }
        status={
          <>
            {dexNumber(entry.id)} · {name.toUpperCase()}
          </>
        }
        trailing={
          <div className="flex items-center gap-3">
            <TeamChip />
            <ShortcutHints hints={HINTS} />
          </div>
        }
      />

      <main className="@container mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 p-3">
        <h1 className="sr-only">
          {name} — Pokédex entry {dexNumber(entry.id)}
        </h1>
        <div className="grid grid-cols-1 gap-3 @xl:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
          <div className="@xl:sticky @xl:top-3 @xl:self-start">
            <FeaturedCard key={entry.id} entry={entry} detail={detail} />
          </div>
          <Dossier
            entry={entry}
            detail={detail}
            error={undefined}
            hasStats={hasStats}
            onRetry={() => undefined}
            onSelect={(id) => router.push(`/${id}`)}
          />
        </div>

        <nav aria-label="Adjacent Pokémon" className="flex items-stretch gap-3">
          <NeighborLink neighbor={prev} direction="prev" />
          <NeighborLink neighbor={next} direction="next" />
        </nav>
      </main>
    </div>
  )
}

function NeighborLink({ neighbor, direction }: { neighbor: Neighbor | null; direction: 'prev' | 'next' }) {
  if (!neighbor) {
    return <span aria-hidden="true" className="px-panel invisible flex-1" />
  }

  const isNext = direction === 'next'
  const label = formatName(neighbor.name)

  return (
    <Link
      href={`/${neighbor.name}`}
      className={cn(
        'px-panel flex min-w-0 flex-1 flex-col gap-1 p-2 hover:bg-muted',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        isNext ? 'items-end text-right' : 'items-start text-left',
      )}
    >
      <span className="font-pixel text-[8px] text-muted-foreground">{dexNumber(neighbor.id)}</span>
      <span className="max-w-full truncate font-pixel text-[10px]">
        {isNext ? `${label} →` : `← ${label}`}
      </span>
    </Link>
  )
}
