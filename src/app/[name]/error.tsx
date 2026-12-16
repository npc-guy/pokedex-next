'use client'

import Link from 'next/link'
import { useEffect } from 'react'

interface DetailErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function DetailError({ error, reset }: DetailErrorProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center gap-3 border-b-2 border-border bg-primary px-4 py-3 text-primary-foreground shadow-[inset_0_-4px_0_var(--bevel-dark)]">
        <span
          aria-hidden="true"
          className="size-8 rounded-full border-2 border-border bg-accent shadow-[inset_3px_3px_0_var(--bevel-light),inset_-3px_-3px_0_var(--bevel-dark)]"
        />
        <div className="flex flex-col gap-1.5">
          <p className="font-pixel text-sm leading-none">POKéDEX</p>
          <p className="font-pixel text-[8px] leading-none opacity-90">
            SIGNAL LOST<span className="animate-blink">_</span>
          </p>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center p-3">
        <section className="px-panel px-raised flex w-full max-w-md flex-col">
          <div className="border-b-2 border-border bg-foreground px-3 py-2 font-pixel text-[9px] text-card">
            LINK ERROR
          </div>
          <div className="flex flex-col items-start gap-2 p-4">
            <p className="font-pixel text-lg text-primary">Connection failed</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              PokéAPI is unavailable right now. This entry couldn&apos;t be loaded.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={reset}
                className="px-panel inline-flex h-10 items-center justify-center px-3 font-pixel text-[9px] uppercase hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Retry
              </button>
              <Link
                href="/"
                className="px-panel inline-flex h-10 items-center justify-center gap-2 px-3 font-pixel text-[9px] uppercase hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span aria-hidden="true">←</span> Index
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
