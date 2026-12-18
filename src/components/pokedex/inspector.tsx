'use client'

import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { usePokemonDetail } from '@/hooks/use-pokemon-detail'
import { formatName } from '@/lib/pokemon/constants'
import type { IndexEntry } from '@/lib/pokemon/types'
import { cn } from '@/lib/utils'
import { Dossier } from './dossier'
import { FeaturedCard } from './featured-card'

interface InspectorProps {
  entry: IndexEntry
  docked: boolean
  hasStats: boolean
  onClose: () => void
  onStep: (delta: number) => void
  onSelect: (id: number) => void
}

export function Inspector({ entry, docked, hasStats, onClose, onStep, onSelect }: InspectorProps) {
  const { data, error, mutate } = usePokemonDetail(entry.id)
  const detail = data?.id === entry.id ? data : undefined
  const closeRef = useRef<HTMLButtonElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const name = formatName(entry.name)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [entry.id])

  useEffect(() => {
    if (docked) return
    closeRef.current?.focus()
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
    }
  }, [docked])

  return (
    <>
      {!docked ? (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="animate-in fade-in fixed inset-0 z-40 bg-foreground/50 duration-200"
        />
      ) : null}

      <aside
        role={docked ? 'complementary' : 'dialog'}
        aria-modal={docked ? undefined : true}
        aria-label={`${name} details`}
        className={cn(
          'px-panel flex flex-col overflow-hidden bg-background',
          docked
            ? 'animate-in fade-in slide-in-from-right-4 h-full w-[min(48vw,720px)] shrink-0 duration-200'
            : [
                'animate-in fixed z-50 duration-300',
                'inset-x-0 bottom-0 max-h-[90dvh] slide-in-from-bottom',
                'sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-[min(92vw,520px)] sm:slide-in-from-right sm:slide-in-from-bottom-0',
              ],
        )}
      >
        <header className="flex items-center gap-2 border-b-2 border-border bg-card px-2 py-1.5">
          <p className="flex flex-1 items-center gap-2 font-pixel text-[9px]">
            <span aria-hidden="true" className="size-2.5 animate-pulse border border-border bg-primary" />
            DEX DATA
          </p>
          <IconButton label="Previous Pokémon" onClick={() => onStep(-1)}>
            <ChevronLeft aria-hidden="true" className="size-4" />
          </IconButton>
          <IconButton label="Next Pokémon" onClick={() => onStep(1)}>
            <ChevronRight aria-hidden="true" className="size-4" />
          </IconButton>
          <a
            href={`/${entry.name}`}
            title="Open full page"
            aria-label={`Open ${name} full page`}
            className="px-panel flex size-8 items-center justify-center hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ExternalLink aria-hidden="true" className="size-4" />
          </a>
          <IconButton ref={closeRef} label="Close inspector (Esc)" onClick={onClose}>
            <X aria-hidden="true" className="size-4" />
          </IconButton>
        </header>

        <div ref={scrollRef} className="@container flex-1 overflow-y-auto overscroll-contain p-3">
          <div className="grid grid-cols-1 gap-3 @xl:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
            <div className="@xl:sticky @xl:top-0 @xl:self-start">
              <FeaturedCard key={entry.id} entry={entry} detail={detail} />
            </div>
            <Dossier
              entry={entry}
              detail={detail}
              error={detail ? undefined : error}
              hasStats={hasStats}
              onRetry={() => mutate()}
              onSelect={onSelect}
            />
          </div>
        </div>
      </aside>
    </>
  )
}

interface IconButtonProps {
  label: string
  onClick: () => void
  children: React.ReactNode
  ref?: React.Ref<HTMLButtonElement>
}

function IconButton({ label, onClick, children, ref }: IconButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      title={label}
      className="px-panel flex size-8 items-center justify-center hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {children}
      <span className="sr-only">{label}</span>
    </button>
  )
}
