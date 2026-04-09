import { cn } from '@/lib/utils'

interface StatusBadgeProps {
  status: string
  size?: 'sm' | 'md'
  className?: string
}

const statusConfig: Record<string, { bg: string; text: string; border: string; dot?: string }> = {
  // Session statuses
  'Scheduled': { 
    bg: 'bg-blue-500/10', 
    text: 'text-blue-400', 
    border: 'border-blue-500/20',
    dot: 'bg-blue-400'
  },
  'Checked In': { 
    bg: 'bg-yellow-500/10', 
    text: 'text-yellow-400', 
    border: 'border-yellow-500/20',
    dot: 'bg-yellow-400'
  },
  'In Progress': { 
    bg: 'bg-orange-500/10', 
    text: 'text-orange-400', 
    border: 'border-orange-500/20',
    dot: 'bg-orange-400'
  },
  'Quality Check': { 
    bg: 'bg-purple-500/10', 
    text: 'text-purple-400', 
    border: 'border-purple-500/20',
    dot: 'bg-purple-400'
  },
  'Completed': { 
    bg: 'bg-green-500/10', 
    text: 'text-green-400', 
    border: 'border-green-500/20',
    dot: 'bg-green-400'
  },
  'Cancelled': { 
    bg: 'bg-red-500/10', 
    text: 'text-red-400', 
    border: 'border-red-500/20',
    dot: 'bg-red-400'
  },
  'No Show': { 
    bg: 'bg-gray-500/10', 
    text: 'text-gray-400', 
    border: 'border-gray-500/20',
    dot: 'bg-gray-400'
  },
  // Bay statuses
  'Available': { 
    bg: 'bg-green-500/10', 
    text: 'text-green-400', 
    border: 'border-green-500/20',
    dot: 'bg-green-400'
  },
  'In Use': { 
    bg: 'bg-orange-500/10', 
    text: 'text-orange-400', 
    border: 'border-orange-500/20',
    dot: 'bg-orange-400'
  },
  'Maintenance': { 
    bg: 'bg-yellow-500/10', 
    text: 'text-yellow-400', 
    border: 'border-yellow-500/20',
    dot: 'bg-yellow-400'
  },
  'Out of Order': { 
    bg: 'bg-red-500/10', 
    text: 'text-red-400', 
    border: 'border-red-500/20',
    dot: 'bg-red-400'
  },
  // Payment statuses
  'Pending': { 
    bg: 'bg-yellow-500/10', 
    text: 'text-yellow-400', 
    border: 'border-yellow-500/20',
    dot: 'bg-yellow-400'
  },
  'Paid': { 
    bg: 'bg-green-500/10', 
    text: 'text-green-400', 
    border: 'border-green-500/20',
    dot: 'bg-green-400'
  },
  'Waived': { 
    bg: 'bg-blue-500/10', 
    text: 'text-blue-400', 
    border: 'border-blue-500/20',
    dot: 'bg-blue-400'
  },
  'Failed': { 
    bg: 'bg-red-500/10', 
    text: 'text-red-400', 
    border: 'border-red-500/20',
    dot: 'bg-red-400'
  },
  // Subscription statuses
  'Active': { 
    bg: 'bg-green-500/10', 
    text: 'text-green-400', 
    border: 'border-green-500/20',
    dot: 'bg-green-400'
  },
  'Expired': { 
    bg: 'bg-gray-500/10', 
    text: 'text-gray-400', 
    border: 'border-gray-500/20',
    dot: 'bg-gray-400'
  },
  'Unpaid': { 
    bg: 'bg-red-500/10', 
    text: 'text-red-400', 
    border: 'border-red-500/20',
    dot: 'bg-red-400'
  },
}

export function StatusBadge({ status, size = 'md', className }: StatusBadgeProps) {
  const config = statusConfig[status] || { 
    bg: 'bg-gray-500/10', 
    text: 'text-gray-400', 
    border: 'border-gray-500/20',
    dot: 'bg-gray-400'
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs',
        config.bg,
        config.text,
        config.border,
        className
      )}
    >
      {config.dot && (
        <span className={cn("mr-1.5 rounded-full", config.dot, size === 'sm' ? 'w-1 h-1' : 'w-1.5 h-1.5')} />
      )}
      {status}
    </span>
  )
}
