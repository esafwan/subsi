import { useQuery } from '@tanstack/react-query'
import { db, call } from '@/lib/frappe-sdk'
import { doctype } from '@/data/doctypes'

export interface Customer {
  name: string
  customer_name: string
  customer_type: string
  mobile_no: string
  email_id: string
  customer_group?: string
  territory?: string
}

export interface CustomerDetail extends Customer {
  address?: string
  vehicles?: Array<{
    name: string
    plate_number: string
    make: string
    model: string
  }>
  subscriptions?: Array<{
    name: string
    subscription_plan: string
    status: string
  }>
}

export function useCustomers() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['subsi.api.search_customers'],
    queryFn: () => call.get<{ message: Customer[] }>('subsi.api.search_customers'),
    staleTime: 60000 // 60 second cache
  })

  return {
    customers: data?.message || [],
    isLoading,
    error,
    refresh: refetch
  }
}

export function useSearchCustomers(query: string) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['subsi.api.search_customers', query],
    queryFn: () => call.get<{ message: Customer[] }>('subsi.api.search_customers', { query }),
    enabled: query.length >= 2,
    staleTime: 30000
  })

  return {
    customers: data?.message || [],
    isLoading,
    error
  }
}

export function useCustomer(name: string | null) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [doctype.Customer, name],
    queryFn: () => db.getDoc<CustomerDetail>(doctype.Customer, name!),
    enabled: !!name,
    staleTime: 60000
  })

  return {
    customer: data,
    isLoading,
    error,
    refresh: refetch
  }
}
