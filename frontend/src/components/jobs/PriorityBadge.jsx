import { cn } from '../../lib/utils'
import { TIERS } from '../../constants/roles'

export default function PriorityBadge({ tier }) {
  const config = TIERS[tier]
  if (!config) return null
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap',
        config.tailwind.badge
      )}
    >
      {config.emoji} {config.label}
    </span>
  )
}
