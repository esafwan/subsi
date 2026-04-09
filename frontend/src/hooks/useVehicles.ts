import { useQuery } from '@tanstack/react-query'
import { call } from '@/lib/frappe-sdk'

export interface Vehicle {
  name: string
  plate_number: string
  make: string
  model: string
  year?: number
  color?: string
  vehicle_type?: string
  customer?: string
  customer_name?: string
  subscription?: {
    has_subscription: boolean
    plan?: string
    valid_until?: string
  }
}

export function useVehicles(limit: number = 100) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['subsi.api.get_all_vehicles', limit],
    queryFn: () => call.get<{ message: Vehicle[] }>('subsi.api.get_all_vehicles', { limit }),
    staleTime: 30000 // 30 second cache
  })

  return {
    vehicles: data?.message || [],
    isLoading,
    error,
    refresh: refetch
  }
}

export function useCustomerVehicles(customer: string | null) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['subsi.api.get_customer_vehicles', customer],
    queryFn: () => call.get<{ message: Vehicle[] }>('subsi.api.get_customer_vehicles', { customer }),
    enabled: !!customer,
    staleTime: 30000
  })

  return {
    vehicles: data?.message || [],
    isLoading,
    error,
    refresh: refetch
  }
}
