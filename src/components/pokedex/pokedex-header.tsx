import { DexHeader, ShortcutHints, type ShortcutHint } from './dex-header'
import { TeamChip } from './team-chip'

interface PokedexHeaderProps {
  total: number
  degraded: boolean
}

const HINTS: ShortcutHint[] = [
  { keys: ['←', '↑', '↓', '→'], label: 'MOVE' },
  { keys: ['↵'], label: 'OPEN' },
  { keys: ['ESC'], label: 'CLOSE' },
]

export function PokedexHeader({ total, degraded }: PokedexHeaderProps) {
  return (
    <DexHeader
      status={`NATIONAL INDEX · ${total} ENTRIES${degraded ? ' · LIMITED MODE' : ''}`}
      trailing={
        <div className="flex items-center gap-3">
          <TeamChip />
          <ShortcutHints hints={HINTS} />
        </div>
      }
    />
  )
}
