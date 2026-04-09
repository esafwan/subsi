import { cn } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  subtitle?: string
  trend?: {
    value: number
    label: string
    positive?: boolean
  }
  className?: string
}

export function StatCard({ title, value, icon: Icon, subtitle, trend, className }: StatCardProps) {
  return (
    <div className={cn(
      "relative overflow-hidden rounded-xl bg-[#111827] border border-gray-800 p-6",
      className
    )}>
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-transparent pointer-events-none" />
      
      <div className="relative">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400">{title}</p>
            <p className="mt-2 text-3xl font-bold text-white">{value}</p>
            {subtitle && (
              <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
            )}
            {trend && (
              <div className="mt-2 flex items-center space-x-2">
                <span className={cn(
                  "text-xs font-medium px-2 py-0.5 rounded-full",
                  trend.positive ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
                )}>
                  {trend.positive ? '+' : ''}{trend.value}%
                </span>
                <span className="text-xs text-gray-500">{trend.label}</span>
              </div>
            )}
          </div>
          <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
            <Icon className="w-5 h-5 text-cyan-400" />
          </div>
        </div>
      </div>
    </div>
  )
}
