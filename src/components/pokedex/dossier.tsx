'use client'

import { ChevronRight } from 'lucide-react'
import { Fragment, type ReactNode } from 'react'
import { formatName, spriteUrl } from '@/lib/pokemon/constants'
import type { IndexEntry, Matchup, PokemonDetail } from '@/lib/pokemon/types'
import { cn } from '@/lib/utils'
import { ScanFrame } from './scan-frame'
import { StatBars } from './stat-bars'
import { TypeBadge } from './type-badge'

interface DossierProps {
  entry: IndexEntry
  detail: PokemonDetail | undefined
  error: Error | undefined
  hasStats: boolean
  onRetry: () => void
  onSelect: (id: number) => void
}

export function Dossier({ entry, detail, error, hasStats, onRetry, onSelect }: DossierProps) {
  const pending = (label: string, lines?: number) =>
    error ? <ErrorFrame message={error.message} onRetry={onRetry} /> : <ScanFrame label={label} lines={lines} />

  return (
    <div className="flex flex-col gap-3">
      <Section title="Base Stats">
        {hasStats ? (
          <StatBars stats={entry.stats} animationKey={entry.id} />
        ) : detail ? (
          <p className="text-sm text-muted-foreground">Stat feed offline.</p>
        ) : (
          pending('READING STATS', 6)
        )}
      </Section>

      <Section title="Pokédex Entry">
        {detail ? (
          detail.flavorText ? (
            <figure className="flex flex-col gap-2">
              <blockquote className="text-sm leading-relaxed text-pretty">{detail.flavorText}</blockquote>
              {detail.flavorVersion ? (
                <figcaption className="font-pixel text-[8px] text-muted-foreground">
                  — {detail.flavorVersion.toUpperCase()}
                </figcaption>
              ) : null}
            </figure>
          ) : (
            <Empty>No entry recorded.</Empty>
          )
        ) : (
          pending('DECODING ENTRY', 2)
        )}
      </Section>

      <Section title="Abilities">
        {detail ? (
          <ul className="flex flex-col gap-2">
            {detail.abilities.map((a) => (
              <li key={a.name} className="px-well flex flex-col gap-1 bg-card p-2">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold">{a.name}</span>
                  {a.hidden ? (
                    <span className="border-2 border-border bg-accent px-1.5 py-0.5 font-pixel text-[7px] text-accent-foreground">
                      HIDDEN
                    </span>
                  ) : null}
                </span>
                {a.effect ? <span className="text-sm leading-relaxed text-muted-foreground">{a.effect}</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          pending('READING ABILITIES', 3)
        )}
      </Section>

      <Section title="Physical Specs">
        {detail ? <Specs detail={detail} /> : pending('MEASURING', 3)}
      </Section>

      <Section title="Type Matchups">
        {detail ? (
          <div className="flex flex-col gap-3">
            <MatchupRow label="WEAK TO" items={detail.weaknesses} tone="text-primary" />
            <MatchupRow label="RESISTS" items={detail.resistances} tone="text-accent" />
            <MatchupRow label="IMMUNE" items={detail.immunities} tone="text-foreground" />
          </div>
        ) : (
          pending('CALCULATING', 3)
        )}
      </Section>

      <Section title="Evolution Line">
        {detail ? <EvolutionLine detail={detail} currentId={entry.id} onSelect={onSelect} /> : pending('TRACING LINE', 2)}
      </Section>

      <Section title={detail?.moveVersion ? `Key Moves · ${detail.moveVersion}` : 'Key Moves'}>
        {detail ? <MoveTable detail={detail} /> : pending('LOADING MOVES', 5)}
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="px-panel flex flex-col">
      <h3 className="border-b-2 border-border bg-foreground px-3 py-2 font-pixel text-[9px] uppercase text-card">
        {title}
      </h3>
      <div className="p-3">{children}</div>
    </section>
  )
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>
}

function ErrorFrame({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="px-well flex items-center justify-between gap-3 p-3">
      <p className="text-sm">
        <span className="font-pixel text-[9px] text-primary">LINK ERROR </span>
        {message}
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

function Specs({ detail }: { detail: PokemonDetail }) {
  const female = detail.genderRate < 0 ? null : (detail.genderRate / 8) * 100
  const rows: [string, string][] = [
    ['HEIGHT', `${(detail.height / 10).toFixed(1)} m`],
    ['WEIGHT', `${(detail.weight / 10).toFixed(1)} kg`],
    ['GENDER', female === null ? 'Genderless' : `${100 - female}% ♂ · ${female}% ♀`],
    ['CATCH', detail.captureRate !== null ? `${detail.captureRate} / 255` : '—'],
    ['BASE EXP', detail.baseExperience !== null ? String(detail.baseExperience) : '—'],
    ['EGG GRP', detail.eggGroups.join(', ') || '—'],
    ['HABITAT', detail.habitat ?? '—'],
  ]
  return (
    <dl className="grid grid-cols-1 gap-x-4 gap-y-2 @md:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-2 border-b-2 border-dotted border-border/25 pb-1">
          <dt className="font-pixel text-[8px] text-muted-foreground">{label}</dt>
          <dd className="text-right text-sm font-bold">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function formatMultiplier(m: number) {
  if (m === 0.25) return '¼'
  if (m === 0.5) return '½'
  return `${m}×`
}

function MatchupRow({ label, items, tone }: { label: string; items: Matchup[]; tone: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className={cn('font-pixel text-[8px]', tone)}>{label}</p>
      {items.length ? (
        <ul className="flex flex-wrap gap-1.5">
          {items.map((m) => (
            <li key={m.type}>
              <TypeBadge type={m.type} size="sm" suffix={m.multiplier === 0 ? undefined : formatMultiplier(m.multiplier)} />
            </li>
          ))}
        </ul>
      ) : (
        <Empty>None</Empty>
      )}
    </div>
  )
}

function EvolutionLine({
  detail,
  currentId,
  onSelect,
}: {
  detail: PokemonDetail
  currentId: number
  onSelect: (id: number) => void
}) {
  if (detail.evolution.length <= 1 && (detail.evolution[0]?.length ?? 0) <= 1) {
    return <Empty>This Pokémon does not evolve.</Empty>
  }
  return (
    <ol className="flex flex-wrap items-center gap-2">
      {detail.evolution.map((stage, i) => (
        <Fragment key={i}>
          {i > 0 ? <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" /> : null}
          <li className="flex flex-col gap-1.5">
            {stage.map((node) => {
              const active = node.id === currentId
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => onSelect(node.id)}
                  aria-current={active ? 'true' : undefined}
                  className={cn(
                    'px-well flex items-center gap-1 bg-card py-1 pl-1 pr-2 text-left hover:bg-muted',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                    active && 'border-primary',
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- pixel sprite */}
                  <img
                    src={spriteUrl(node.id) || '/placeholder.svg'}
                    alt=""
                    width={48}
                    height={48}
                    loading="lazy"
                    className="sprite size-12"
                  />
                  <span className="flex flex-col">
                    <span className={cn('text-sm font-bold', active && 'text-primary')}>{formatName(node.name)}</span>
                    {node.condition ? (
                      <span className="font-pixel text-[7px] leading-relaxed text-muted-foreground">{node.condition}</span>
                    ) : null}
                  </span>
                </button>
              )
            })}
          </li>
        </Fragment>
      ))}
    </ol>
  )
}

const CLASS_LABEL = { physical: 'PHY', special: 'SPC', status: 'STA' } as const

function MoveTable({ detail }: { detail: PokemonDetail }) {
  if (!detail.moves.length) return <Empty>No level-up moves recorded.</Empty>
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[22rem] border-collapse text-sm">
        <thead>
          <tr className="text-left font-pixel text-[8px] text-muted-foreground">
            <th scope="col" className="pb-2 pr-2 font-normal">LV</th>
            <th scope="col" className="pb-2 pr-2 font-normal">MOVE</th>
            <th scope="col" className="pb-2 pr-2 font-normal">TYPE</th>
            <th scope="col" className="pb-2 pr-2 font-normal">CAT</th>
            <th scope="col" className="pb-2 pr-2 text-right font-normal">PWR</th>
            <th scope="col" className="pb-2 text-right font-normal">ACC</th>
          </tr>
        </thead>
        <tbody>
          {detail.moves.map((m) => (
            <tr key={m.name} className="border-t-2 border-dotted border-border/25">
              <td className="py-1.5 pr-2 tabular-nums text-muted-foreground">{m.level || '—'}</td>
              <th scope="row" className="py-1.5 pr-2 text-left font-bold">{m.name}</th>
              <td className="py-1.5 pr-2">{m.type ? <TypeBadge type={m.type} size="sm" /> : '—'}</td>
              <td className="py-1.5 pr-2 font-pixel text-[8px]">{m.damageClass ? CLASS_LABEL[m.damageClass] : '—'}</td>
              <td className="py-1.5 pr-2 text-right tabular-nums">{m.power ?? '—'}</td>
              <td className="py-1.5 text-right tabular-nums">{m.accuracy ? `${m.accuracy}` : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
