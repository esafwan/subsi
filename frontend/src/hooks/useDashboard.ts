import { useQuery } from '@tanstack/react-query'
import { call } from '@/lib/frappe-sdk'

interface DashboardStats {
  today_sessions: number
  completed_today: number
  pending_sessions: number
  revenue_today: number
  active_subscriptions: number
  utilization_rate: number
  recent_sessions: Array<{
    name: string
    customer_name: string
    plate_number: string
    status: string
    scheduled_date: string
  }>
}

export function useDashboard() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['subsi.api.get_dashboard_stats'],
    queryFn: () => call.get<{ message: DashboardStats }>('subsi.api.get_dashboard_stats')
  })

  return {
    stats: data?.message,
    isLoading,
    error,
    refresh: refetch
  }
}
