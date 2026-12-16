'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { dexNumber, formatName } from '@/lib/pokemon/constants'
import type { IndexEntry, PokemonDetail } from '@/lib/pokemon/types'
import { Dossier } from './dossier'
import { FeaturedCard } from './featured-card'

interface PokemonDetailViewProps {
  entry: IndexEntry
  detail: PokemonDetail
  hasStats: boolean
}

export function PokemonDetailView({ entry, detail, hasStats }: PokemonDetailViewProps) {
  const router = useRouter()
  const name = formatName(entry.name)

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-border bg-primary px-4 py-3 text-primary-foreground shadow-[inset_0_-4px_0_var(--bevel-dark)]">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="px-panel flex h-9 items-center gap-2 px-3 font-pixel text-[8px] uppercase text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span aria-hidden="true">←</span> Index
          </Link>
          <span
            aria-hidden="true"
            className="size-8 rounded-full border-2 border-border bg-accent shadow-[inset_3px_3px_0_var(--bevel-light),inset_-3px_-3px_0_var(--bevel-dark)]"
          />
          <div className="flex flex-col gap-1.5">
            <p className="font-pixel text-sm leading-none">POKéDEX</p>
            <p className="font-pixel text-[8px] leading-none opacity-90">
              {dexNumber(entry.id)} · {name.toUpperCase()}
            </p>
          </div>
        </div>
      </header>

      <main className="@container mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 p-3">
        <h1 className="sr-only">
          {name} — Pokédex entry {dexNumber(entry.id)}
        </h1>
        <div className="grid grid-cols-1 gap-3 @xl:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
          <div className="@xl:sticky @xl:top-3 @xl:self-start">
            <FeaturedCard entry={entry} detail={detail} />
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
      </main>
    </div>
  )
}
