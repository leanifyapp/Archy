import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple'
  className?: string
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
        {
          'bg-slate-700 text-slate-300': variant === 'default',
          'bg-emerald-400/10 text-emerald-400 ring-1 ring-emerald-400/20': variant === 'success',
          'bg-amber-400/10 text-amber-400 ring-1 ring-amber-400/20': variant === 'warning',
          'bg-rose-400/10 text-rose-400 ring-1 ring-rose-400/20': variant === 'danger',
          'bg-blue-400/10 text-blue-400 ring-1 ring-blue-400/20': variant === 'info',
          'bg-purple-400/10 text-purple-400 ring-1 ring-purple-400/20': variant === 'purple',
        },
        className
      )}
    >
      {children}
    </span>
  )
}

export function statusBadge(status: string) {
  const map: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'default'> = {
    active: 'success', completed: 'success', approved: 'success', implemented: 'success',
    won: 'success', resolved: 'success',
    planning: 'info', 'in-progress': 'info', evaluating: 'info', responding: 'info',
    review: 'warning', 'on-hold': 'warning', submitted: 'warning', draft: 'warning',
    lost: 'danger', rejected: 'danger',
    open: 'default', identified: 'default',
  }
  return map[status] ?? 'default'
}

export function priorityBadge(priority: string) {
  const map: Record<string, 'danger' | 'warning' | 'info' | 'default'> = {
    critical: 'danger', must: 'danger',
    high: 'warning', should: 'warning',
    medium: 'info', could: 'info',
    low: 'default', wont: 'default',
  }
  return map[priority] ?? 'default'
}
