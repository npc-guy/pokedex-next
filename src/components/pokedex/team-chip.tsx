'use client'

import { Users } from 'lucide-react'
import Link from 'next/link'
import { useTeam } from '@/hooks/use-team'
import { MAX_TEAM_SIZE } from '@/lib/pokemon/team'

export function TeamChip() {
  const { ids } = useTeam()
  return (
    <Link
      href="/team"
      aria-label={`Team Builder — ${ids.length} of ${MAX_TEAM_SIZE} Pokémon selected`}
      className="px-panel flex h-9 shrink-0 items-center gap-2 px-2.5 font-pixel text-[8px] uppercase text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Users aria-hidden="true" className="size-3.5" />
      <span>
        TEAM {ids.length}/{MAX_TEAM_SIZE}
      </span>
    </Link>
  )
}
