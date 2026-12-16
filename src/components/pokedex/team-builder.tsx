'use client'

import { Plus, Search, Trash2, X } from 'lucide-react'
import Link from 'next/link'
import { useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { usePokemonDetail } from '@/hooks/use-pokemon-detail'
import { useTeam } from '@/hooks/use-team'
import { STAT_LABELS, STAT_MAX, dexNumber, formatName, spriteUrl } from '@/lib/pokemon/constants'
import { matchesEntryQuery } from '@/lib/pokemon/lookup'
import {
  MAX_TEAM_SIZE,
  computeTeamDefense,
  defenseKind,
  formatTeamMultiplier,
  summarizeTeamStats,
} from '@/lib/pokemon/team'
import type { IndexEntry, PokedexIndex } from '@/lib/pokemon/types'
import { cn } from '@/lib/utils'
import { DexHeader } from './dex-header'
import { ScanFrame } from './scan-frame'
import { TypeBadge } from './type-badge'

const MAX_SUGGESTIONS = 8
const TEAM_FULL_MESSAGE = 'TEAM FULL · REMOVE ONE FIRST'

export function TeamBuilder({ index }: { index: PokedexIndex }) {
  const { entries, degraded } = index
  const { ids, add, remove, clear } = useTeam()
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const byId = useMemo(() => new Map(entries.map((entry) => [entry.id, entry])), [entries])
  const slots = Array.from({ length: MAX_TEAM_SIZE }, (_, position) => {
    const id = ids[position]
    return id === undefined ? undefined : byId.get(id)
  })
  const teamEntries = useMemo(
    () => ids.map((id) => byId.get(id)).filter((entry): entry is IndexEntry => Boolean(entry)),
    [ids, byId],
  )
  const full = ids.length >= MAX_TEAM_SIZE

  const matches = useMemo(() => {
    const value = query.trim()
    return value ? entries.filter((entry) => matchesEntryQuery(entry, value)) : []
  }, [entries, query])
  const addable = useMemo(
    () => matches.filter((entry) => !ids.includes(entry.id)),
    [matches, ids],
  )
  const suggestions = addable.slice(0, MAX_SUGGESTIONS)

  const stats = useMemo(() => summarizeTeamStats(teamEntries), [teamEntries])

  const memberResults = useMemberDetails(ids)
  const details = ids.flatMap((id, position) => {
    const result = memberResults[position]
    return result?.data?.id === id ? [result.data] : []
  })
  const loading = ids.some((id, position) => {
    const result = memberResults[position]
    if (!result) return false
    const data = result.data?.id === id ? result.data : undefined
    return !data && !result.error
  })
  const failed = ids.some((id, position) => {
    const result = memberResults[position]
    if (!result) return false
    const data = result.data?.id === id ? result.data : undefined
    return !data && Boolean(result.error)
  })
  const defense = computeTeamDefense(details)

  const statusMessage = notice ?? (full ? TEAM_FULL_MESSAGE : null)

  const addMember = (id: number) => {
    const result = add(id)
    if (result === 'full') {
      setNotice(TEAM_FULL_MESSAGE)
      return false
    }
    if (result === 'added') {
      setNotice(null)
      return true
    }
    if (result === 'exists') {
      setNotice('ALREADY ON YOUR TEAM')
    }
    return false
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const first = suggestions[0]
    if (!first) return
    if (addMember(first.id)) setQuery('')
  }

  const addSuggestion = (entry: IndexEntry) => {
    if (!addMember(entry.id)) return
    setQuery('')
    searchRef.current?.focus()
  }

  const handleRemove = (id: number) => {
    remove(id)
    setNotice(null)
  }

  const handleClear = () => {
    clear()
    setNotice(null)
  }

  const retryFailed = () => {
    memberResults.forEach((result, position) => {
      if (position < ids.length && result.error) void result.mutate()
    })
  }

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
        status={`TEAM BUILDER · ${ids.length}/${MAX_TEAM_SIZE}`}
      />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 p-3">
        <section className="px-panel flex flex-wrap items-center justify-between gap-3 px-3 py-2.5">
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1 className="font-pixel text-sm leading-relaxed">Team Builder</h1>
            <p className="text-sm text-muted-foreground">
              Pick up to {MAX_TEAM_SIZE} Pokémon and check your squad&apos;s base stats and combined type
              matchups.
            </p>
          </div>
          {ids.length ? (
            <button
              type="button"
              onClick={handleClear}
              className="px-panel flex h-10 shrink-0 items-center gap-2 px-3 font-pixel text-[9px] uppercase hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Trash2 aria-hidden="true" className="size-4" />
              Clear team
            </button>
          ) : null}
        </section>

        <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <Panel
            title="Your Team"
            action={
              <span className="font-pixel text-[8px] text-card opacity-80">
                {ids.length}/{MAX_TEAM_SIZE}
              </span>
            }
          >
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {slots.map((entry, position) => (
                <TeamSlot
                  key={entry ? entry.id : `empty-${position}`}
                  entry={entry}
                  position={position}
                  onRemove={handleRemove}
                />
              ))}
            </ul>
          </Panel>

          <div className="flex flex-col gap-3">
            <Panel title="Quick Add">
              <form role="search" onSubmit={handleSubmit} className="flex flex-col gap-2">
                <label className="relative flex items-center">
                  <span className="sr-only">Search Pokémon to add to your team</span>
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground"
                  />
                  <input
                    ref={searchRef}
                    type="search"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value)
                      setNotice(null)
                    }}
                    placeholder="Name or #number"
                    autoComplete="off"
                    spellCheck={false}
                    className="px-well h-10 w-full bg-card pl-8 pr-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  />
                </label>

                {statusMessage ? (
                  <p
                    role="status"
                    aria-live="polite"
                    className="border-2 border-primary bg-primary/10 px-2 py-1.5 font-pixel text-[8px] leading-relaxed text-primary"
                  >
                    {statusMessage}
                  </p>
                ) : null}

                {query.trim() ? (
                  suggestions.length ? (
                    <>
                      <ul className="flex flex-col gap-1.5">
                        {suggestions.map((entry) => {
                          const name = formatName(entry.name)
                          return (
                            <li key={entry.id}>
                              <button
                                type="button"
                                onClick={() => addSuggestion(entry)}
                                aria-label={`Add ${name} to team`}
                                className="px-well flex w-full items-center gap-2 bg-card p-1.5 text-left hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element -- pixel sprite must render unresampled */}
                                <img
                                  src={spriteUrl(entry.id) || '/placeholder.svg'}
                                  alt=""
                                  width={40}
                                  height={40}
                                  loading="lazy"
                                  className="sprite size-10 shrink-0"
                                />
                                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                  <span className="truncate text-sm font-bold">{name}</span>
                                  <span className="font-pixel text-[7px] text-muted-foreground">
                                    {dexNumber(entry.id)}
                                  </span>
                                </span>
                                <Plus aria-hidden="true" className="size-4 shrink-0" />
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                      {addable.length > MAX_SUGGESTIONS ? (
                        <p className="font-pixel text-[7px] leading-relaxed text-muted-foreground">
                          SHOWING {MAX_SUGGESTIONS} OF {addable.length} MATCHES — KEEP TYPING TO NARROW
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <p className="px-well bg-card p-2 text-sm text-muted-foreground">
                      {matches.length ? 'Already on your team.' : 'No Pokémon found.'}
                    </p>
                  )
                ) : (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Search by name or dex number, then press Enter or tap a result to add it.
                  </p>
                )}
              </form>
            </Panel>

            <Panel title="Team Stats">
              {teamEntries.length === 0 ? (
                <p className="text-sm text-muted-foreground">Add Pokémon to read team base stats.</p>
              ) : degraded ? (
                <p className="text-sm text-muted-foreground">Stat feed offline.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  <dl className="grid grid-cols-2 gap-2">
                    <div className="px-well bg-card p-2">
                      <dt className="font-pixel text-[8px] text-muted-foreground">TOTAL</dt>
                      <dd className="mt-1.5 font-mono text-xl font-bold tabular-nums text-primary">
                        {stats.total.toLocaleString('en-US')}
                      </dd>
                      <dd className="font-pixel text-[7px] text-muted-foreground">BASE STATS</dd>
                    </div>
                    <div className="px-well bg-card p-2">
                      <dt className="font-pixel text-[8px] text-muted-foreground">AVERAGE</dt>
                      <dd className="mt-1.5 font-mono text-xl font-bold tabular-nums">
                        {stats.average.toLocaleString('en-US')}
                      </dd>
                      <dd className="font-pixel text-[7px] text-muted-foreground">PER MEMBER</dd>
                    </div>
                  </dl>

                  <dl className="flex flex-col gap-2">
                    {STAT_LABELS.map((label, position) => {
                      const value = stats.statAverages[position]
                      const width = Math.max(3, Math.min(100, (value / STAT_MAX) * 100))
                      return (
                        <div key={label} className="grid grid-cols-[3.5rem_1fr] items-center gap-2">
                          <dt className="font-pixel text-[9px] text-muted-foreground">{label}</dt>
                          <dd className="flex items-center gap-2">
                            <span className="w-9 text-right font-mono text-sm font-bold tabular-nums">
                              {Math.round(value)}
                            </span>
                            <div className="px-well h-3 flex-1 p-0.5">
                              <div
                                className="h-full bg-accent"
                                style={{
                                  width: `${width}%`,
                                  backgroundImage:
                                    'repeating-linear-gradient(90deg, transparent 0 6px, var(--bevel-dark) 6px 8px)',
                                }}
                              />
                            </div>
                          </dd>
                        </div>
                      )
                    })}
                  </dl>
                  <p className="font-pixel text-[7px] leading-relaxed text-muted-foreground">
                    AVERAGE BASE STAT PER TEAM MEMBER
                  </p>
                </div>
              )}
            </Panel>

            <Panel title="Team Defense">
              {ids.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Add Pokémon to calculate combined type matchups.
                </p>
              ) : loading ? (
                <ScanFrame label={`ANALYZING TEAM ${details.length}/${ids.length}`} lines={5} />
              ) : details.length === 0 ? (
                <TeamDefenseError onRetry={retryFailed} />
              ) : (
                <div className="flex flex-col gap-3">
                  <ul className="grid grid-cols-2 gap-1.5">
                    {defense.map((matchup) => {
                      const kind = defenseKind(matchup.multiplier)
                      return (
                        <li
                          key={matchup.type}
                          className={cn(
                            'px-well flex items-center justify-between gap-1.5 p-1.5',
                            kind === 'weak' && 'bg-primary/10',
                            kind === 'resist' && 'bg-accent/10',
                            kind === 'immune' && 'bg-muted',
                            kind === 'neutral' && 'bg-card',
                          )}
                        >
                          <TypeBadge type={matchup.type} size="sm" />
                          <span
                            className={cn(
                              'font-pixel text-[9px] tabular-nums',
                              kind === 'weak' && 'text-primary',
                              kind === 'resist' && 'text-accent',
                              kind === 'immune' && 'text-muted-foreground',
                              kind === 'neutral' && 'text-muted-foreground/70',
                            )}
                          >
                            {formatTeamMultiplier(matchup.multiplier)}
                          </span>
                        </li>
                      )
                    })}
                  </ul>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-pixel text-[7px]">
                    <span className="text-primary">WEAK &gt;1×</span>
                    <span className="text-accent">RESIST &lt;1×</span>
                    <span className="text-muted-foreground">IMMUNE 0×</span>
                    <span className="text-muted-foreground/70">NEUTRAL 1×</span>
                  </div>

                  {failed ? (
                    <div role="alert" className="px-well flex items-center justify-between gap-2 bg-card p-2">
                      <p className="text-sm">
                        <span className="font-pixel text-[8px] text-primary">PARTIAL DATA </span>
                        Some members could not be analyzed.
                      </p>
                      <button
                        type="button"
                        onClick={retryFailed}
                        className="px-panel shrink-0 px-2 py-1.5 font-pixel text-[8px] hover:bg-muted focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        RETRY
                      </button>
                    </div>
                  ) : null}

                  <p className="text-sm text-muted-foreground">
                    Combined multiplier across every team member.
                  </p>
                </div>
              )}
            </Panel>
          </div>
        </div>
      </main>
    </div>
  )
}

function useMemberDetails(ids: readonly number[]) {
  const first = usePokemonDetail(ids[0] ?? null)
  const second = usePokemonDetail(ids[1] ?? null)
  const third = usePokemonDetail(ids[2] ?? null)
  const fourth = usePokemonDetail(ids[3] ?? null)
  const fifth = usePokemonDetail(ids[4] ?? null)
  const sixth = usePokemonDetail(ids[5] ?? null)
  return [first, second, third, fourth, fifth, sixth].slice(0, ids.length)
}

function Panel({
  title,
  action,
  children,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="px-panel flex flex-col">
      <div className="flex items-center justify-between gap-2 border-b-2 border-border bg-foreground px-3 py-2">
        <h2 className="font-pixel text-[9px] uppercase text-card">{title}</h2>
        {action}
      </div>
      <div className="p-3">{children}</div>
    </section>
  )
}

function TeamSlot({
  entry,
  position,
  onRemove,
}: {
  entry: IndexEntry | undefined
  position: number
  onRemove: (id: number) => void
}) {
  const slotLabel = `SLOT ${String(position + 1).padStart(2, '0')}`

  if (!entry) {
    return (
      <li className="px-well flex min-h-28 flex-col items-center justify-center gap-1.5 p-3 text-muted-foreground">
        <span className="font-pixel text-[8px]">{slotLabel}</span>
        <span className="font-pixel text-[9px]">EMPTY</span>
      </li>
    )
  }

  const name = formatName(entry.name)

  return (
    <li className="px-panel flex flex-col">
      <header className="flex items-center justify-between gap-2 border-b-2 border-border bg-foreground px-2.5 py-1.5 font-pixel text-[8px] text-card">
        <span>{slotLabel}</span>
        <span>{dexNumber(entry.id)}</span>
      </header>
      <div className="flex flex-1 items-center gap-2.5 p-2.5">
        <div className="px-well flex size-16 shrink-0 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- pixel sprite must render unresampled */}
          <img
            src={spriteUrl(entry.id) || '/placeholder.svg'}
            alt={`${name} sprite`}
            width={64}
            height={64}
            loading="lazy"
            className="sprite size-14"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <Link
            href={`/${entry.name}`}
            className="truncate font-pixel text-[10px] leading-relaxed hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {name}
          </Link>
          <div className="flex flex-wrap gap-1">
            {entry.types.map((type) => (
              <TypeBadge key={type} type={type} size="sm" />
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onRemove(entry.id)}
          aria-label={`Remove ${name} from team`}
          title="Remove from team"
          className="px-panel flex size-8 shrink-0 items-center justify-center hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
    </li>
  )
}

function TeamDefenseError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="px-well flex items-center justify-between gap-3 p-3">
      <p className="text-sm">
        <span className="font-pixel text-[9px] text-primary">LINK ERROR </span>
        Could not load type data.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="px-panel shrink-0 px-2 py-1.5 font-pixel text-[8px] hover:bg-muted focus-visible:outline-2 focus-visible:outline-accent"
      >
        RETRY
      </button>
    </div>
  )
}
