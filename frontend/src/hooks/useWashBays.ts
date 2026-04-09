import { useQuery } from '@tanstack/react-query'
import { call } from '@/lib/frappe-sdk'

export interface WashBay {
  name: string
  bay_name: string
  bay_code: string
  status: 'Available' | 'In Use' | 'Maintenance' | 'Out of Order'
  bay_type: string
  location?: string
  today_sessions: number
  current_session?: string
  current_session_details?: {
    customer_name: string
    plate_number: string
    status: string
  }
  next_session?: {
    customer_name: string
    scheduled_date: string
    scheduled_time: string
  }
}

export function useWashBays() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['subsi.api.get_wash_bay_status'],
    queryFn: () => call.get<{ message: WashBay[] }>('subsi.api.get_wash_bay_status')
  })

  return {
    bays: data?.message || [],
    isLoading,
    error,
    refresh: refetch
  }
}
