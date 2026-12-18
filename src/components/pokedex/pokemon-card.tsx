'use client'

import { Star } from 'lucide-react'
import { memo, useRef } from 'react'
import { TYPE_COLORS, dexNumber, formatName, spriteUrl, statTotal } from '@/lib/pokemon/constants'
import type { ChainPreview } from '@/lib/pokemon/evolution'
import type { IndexEntry } from '@/lib/pokemon/types'
import { cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'

interface PokemonCardProps {
  entry: IndexEntry
  index: number
  preview: ChainPreview | undefined
  selected: boolean
  favorite: boolean
  hasStats: boolean
  onSelect: (id: number) => void
  onPrefetch: (id: number) => void
}

const HOVER_STATS = [
  { label: 'HP', index: 0 },
  { label: 'ATK', index: 1 },
  { label: 'DEF', index: 2 },
  { label: 'SPD', index: 5 },
] as const

const PREFETCH_DELAY = 220
const MAX_CHAIN_SPRITES = 4

function PokemonCardImpl({
  entry,
  index,
  preview,
  selected,
  favorite,
  hasStats,
  onSelect,
  onPrefetch,
}: PokemonCardProps) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const name = formatName(entry.name)
  const members = preview?.members ?? []
  const shown = members.slice(0, MAX_CHAIN_SPRITES)
  const overflow = members.length - shown.length

  const schedulePrefetch = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => onPrefetch(entry.id), PREFETCH_DELAY)
  }
  const cancelPrefetch = () => {
    if (timer.current) clearTimeout(timer.current)
  }

  const router = useRouter();

  const handleHardClick = () => {
    onSelect(entry.id);
    router.push(`/${entry.name}`);
  }

  return (
    <li className="card-cv" data-dex-id={entry.id}>
      <button
        type="button"
        data-dex-index={index}
        onClick={handleHardClick}
        onMouseEnter={schedulePrefetch}
        onMouseLeave={cancelPrefetch}
        onFocus={schedulePrefetch}
        aria-pressed={selected}
        aria-label={`${name}, ${dexNumber(entry.id)}, ${entry.types.join(' and ')} type`}
        className={cn(
          'group px-panel relative flex h-44 w-full flex-col gap-1.5 p-2 text-left outline-none',
          'transition-[translate,box-shadow] duration-150 ease-out',
          'hover:-translate-y-1 hover:px-raised focus-visible:-translate-y-1 focus-visible:px-raised',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          selected && 'border-primary bg-primary/5 px-raised -translate-y-1',
        )}
      >
        <span className="flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <span className={cn('font-pixel text-[9px]', selected ? 'text-primary' : 'text-muted-foreground')}>
              {dexNumber(entry.id)}
            </span>
            {favorite ? (
              <Star aria-hidden="true" className="size-3 fill-accent text-accent" />
            ) : null}
          </span>
          <span className="flex gap-1" aria-hidden="true">
            {entry.types.map((t) => (
              <span
                key={t}
                className="size-2.5 border border-border"
                style={{ backgroundColor: TYPE_COLORS[t].bg }}
              />
            ))}
          </span>
        </span>

        <span className="px-well px-scanlines relative flex flex-1 items-center justify-center overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- pixel sprites must not be resampled */}
          <img
            src={spriteUrl(entry.id) || '/placeholder.svg'}
            alt=""
            width={96}
            height={96}
            loading="lazy"
            decoding="async"
            className={cn(
              'sprite size-24 transition-[opacity,scale] duration-150',
              hasStats && 'group-hover:scale-75 group-hover:opacity-0 group-focus-visible:scale-75 group-focus-visible:opacity-0',
            )}
          />

          {hasStats ? (
            <span
              aria-hidden="true"
              className={cn(
                'absolute inset-0 flex flex-col justify-between bg-card/95 p-1.5 opacity-0',
                'transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100',
              )}
            >
              <span className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                {HOVER_STATS.map((s) => (
                  <span key={s.label} className="flex items-baseline justify-between">
                    <span className="font-pixel text-[7px] text-muted-foreground">{s.label}</span>
                    <span className="font-mono text-xs font-bold tabular-nums">{entry.stats[s.index]}</span>
                  </span>
                ))}
              </span>
              <span className="flex items-baseline justify-between border-y-2 border-dashed border-border/30 py-0.5">
                <span className="font-pixel text-[7px] text-primary">BST</span>
                <span className="font-mono text-xs font-bold tabular-nums text-primary">{statTotal(entry.stats)}</span>
              </span>
              <span className="flex items-center justify-between gap-1">
                <span className="font-pixel text-[7px] text-muted-foreground">
                  {preview && preview.stageCount > 1 ? `STG ${preview.stage}/${preview.stageCount}` : 'NO EVO'}
                </span>
                <span className="flex items-center">
                  {shown.map((m) => (
                    // eslint-disable-next-line @next/next/no-img-element -- tiny pixel sprite
                    <img
                      key={m.id}
                      src={spriteUrl(m.id) || '/placeholder.svg'}
                      alt=""
                      width={28}
                      height={28}
                      loading="lazy"
                      className={cn('sprite size-7', m.id !== entry.id && 'opacity-50 grayscale')}
                    />
                  ))}
                  {overflow > 0 ? (
                    <span className="font-pixel text-[7px] text-muted-foreground">+{overflow}</span>
                  ) : null}
                </span>
              </span>
            </span>
          ) : null}
        </span>

        <span className="truncate text-sm font-bold leading-tight">{name}</span>
      </button>
    </li>
  )
}

export const PokemonCard = memo(PokemonCardImpl)
