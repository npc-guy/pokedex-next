import { TYPE_COLORS } from '@/lib/pokemon/constants'
import type { TypeName } from '@/lib/pokemon/types'
import { cn } from '@/lib/utils'

interface TypeBadgeProps {
  type: TypeName
  size?: 'sm' | 'md'
  suffix?: string
  className?: string
}

export function TypeBadge({ type, size = 'md', suffix, className }: TypeBadgeProps) {
  const color = TYPE_COLORS[type]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 border-2 border-border font-pixel uppercase leading-none',
        'shadow-[inset_-2px_-2px_0_var(--bevel-dark),inset_2px_2px_0_var(--bevel-light)]',
        size === 'sm' ? 'px-1.5 py-1 text-[8px]' : 'px-2 py-1.5 text-[9px]',
        className,
      )}
      style={{ backgroundColor: color.bg, color: color.fg }}
    >
      {type}
      {suffix ? <span className="opacity-80">{suffix}</span> : null}
    </span>
  )
}
