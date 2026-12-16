import type { Metadata } from 'next'
import Link from 'next/link'
import { DexHeader } from '@/components/pokedex/dex-header'
import { dexNumber, spriteUrl } from '@/lib/pokemon/constants'

export const metadata: Metadata = {
  title: 'Not Found',
}

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <DexHeader
        status={
          <>
            SIGNAL LOST<span className="animate-blink">_</span>
          </>
        }
      />

      <main className="flex flex-1 items-center justify-center p-3">
        <section className="px-panel px-raised flex w-full max-w-xl flex-col">
          <div className="flex items-center justify-between gap-2 border-b-2 border-border bg-foreground px-3 py-2 text-card">
            <span className="font-pixel text-[9px]">ERROR 404</span>
            <span className="font-pixel text-[8px] text-card/70">NOT FOUND</span>
          </div>

          <div className="flex flex-col items-center gap-4 p-4 sm:flex-row sm:items-start">
            <div className="px-well px-scanlines relative flex aspect-square w-44 shrink-0 items-center justify-center overflow-hidden sm:w-48">
              <span
                aria-hidden="true"
                className="animate-scan pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-accent/15"
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- pixel sprite must render unresampled */}
              <img
                src={spriteUrl(54)}
                alt="A confused Psyduck"
                width={96}
                height={96}
                className="sprite animate-boot size-[72%]"
              />
              <span className="absolute left-2 top-2 border-2 border-border bg-card px-1.5 py-1 font-pixel text-[8px] text-foreground">
                {dexNumber(54)}
              </span>
            </div>

            <div className="flex min-w-0 flex-col items-start gap-2">
              <p className="font-pixel text-4xl leading-none text-primary sm:text-5xl">404</p>
              <h1 className="font-pixel text-sm leading-relaxed">Page not found</h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Psyduck scanned every entry and came up empty — this page isn&apos;t in the
                Pokédex.
              </p>
              <Link
                href="/"
                className="px-panel mt-2 inline-flex h-10 items-center justify-center gap-2 px-3 font-pixel text-[9px] uppercase hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span aria-hidden="true">←</span> Back to the Pokédex
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
