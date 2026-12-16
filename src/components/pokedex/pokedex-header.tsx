import { DexHeader, ShortcutHints, type ShortcutHint } from './dex-header'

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
      trailing={<ShortcutHints hints={HINTS} />}
    />
  )
}
