import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { db, call } from '@/lib/frappe-sdk'
import { doctype } from '@/data/doctypes'
import { toast } from 'sonner'

export interface WashSession {
  name: string
  customer: string
  customer_name: string
  vehicle: string
  plate_number: string
  wash_plan?: string
  wash_bay?: string
  scheduled_date: string
  scheduled_time?: string
  status: 'Scheduled' | 'Checked In' | 'In Progress' | 'Quality Check' | 'Completed' | 'Cancelled' | 'No Show'
  payment_status: 'Pending' | 'Paid' | 'Waived' | 'Failed'
  amount?: number
  notes?: string
}

export interface WashSessionDetail extends WashSession {
  checklist_items?: Array<{
    item: string
    completed: boolean
  }>
  photos?: Array<{
    file_url: string
    description?: string
  }>
}

export interface SessionFilters {
  status?: string
  date_from?: string
  date_to?: string
  wash_bay?: string
  [key: string]: string | undefined
}

export interface CreateSessionData {
  customer: string
  vehicle: string
  wash_plan?: string
  subscription?: string
  wash_bay?: string
  scheduled_date: string
  scheduled_time?: string
  notes?: string
}

export function useSessions(filters?: SessionFilters) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['subsi.api.get_wash_session_summary', filters],
    queryFn: () => {
      const params: Record<string, any> = {}
      if (filters && Object.keys(filters).length > 0) {
        params.filters = filters  // Send as object, not stringified
      }
      return call.get<{
        message: {
          sessions: WashSession[]
          total_count: number
        }
      }>('subsi.api.get_wash_session_summary', params)
    }
  })

  return {
    sessions: data?.message?.sessions || [],
    totalCount: data?.message?.total_count || 0,
    isLoading,
    error,
    refresh: refetch
  }
}

export function useSession(name: string | null) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [doctype.WashSession, name],
    queryFn: () => db.getDoc<WashSessionDetail>(doctype.WashSession, name!),
    enabled: !!name
  })

  return {
    session: data,
    isLoading,
    error,
    refresh: refetch
  }
}

interface ApiError extends Error {
  message: string
}

export function useUpdateSessionStatus() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: ({ session, status, notes }: { session: string; status: string; notes?: string }) =>
      call.post('subsi.api.update_session_status', { session, status, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [doctype.WashSession] })
    }
  })

  const updateStatus = async (session: string, status: string, notes?: string) => {
    try {
      const result = await mutation.mutateAsync({ session, status, notes })
      toast.success(`Session updated to ${status}`)
      return result
    } catch (error) {
      const apiError = error as ApiError
      toast.error(apiError?.message || 'Failed to update session status')
      throw error
    }
  }

  return { updateStatus, isLoading: mutation.isPending }
}

export function useCreateSession() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (data: CreateSessionData) =>
      call.post<{ message: { name: string; message: string } }>('subsi.api.create_wash_session', { data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [doctype.WashSession] })
    }
  })

  const createSession = async (data: CreateSessionData) => {
    try {
      const result = await mutation.mutateAsync(data)
      toast.success(result.message?.message || 'Session created successfully')
      return result
    } catch (error) {
      const apiError = error as ApiError
      toast.error(apiError?.message || 'Failed to create session')
      throw error
    }
  }

  return { createSession, isLoading: mutation.isPending }
}
