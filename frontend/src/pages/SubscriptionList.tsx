import { useQuery } from '@tanstack/react-query'
import { call } from '@/lib/frappe-sdk'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { CreditCard, Calendar, Car, ChevronRight } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface Subscription {
  name: string
  party: string
  party_type: string
  subscription_plan: string
  start_date: string
  end_date?: string
  status: string
  vehicles?: Array<{
    vehicle: string
    vehicle_name?: string
  }>
  wash_plan?: {
    name: string
    plan_name: string
  }
}

export default function SubscriptionList() {
  const { data, isLoading, error } = useQuery<{ message: Subscription[] }>({
    queryKey: ['subsi.api.get_active_subscriptions'],
    queryFn: () => call.get('subsi.api.get_active_subscriptions')
  })

  const subscriptions = data?.message || []

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title="Subscriptions" icon={CreditCard} />
        <div className="p-6 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          Failed to load subscriptions. Please try again.
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscriptions"
        subtitle={`${subscriptions.length} active`}
        icon={CreditCard}
        actions={
          <button className="px-4 py-2 rounded-lg bg-cyan-500 text-white font-medium hover:bg-cyan-600 transition-colors">
            New Subscription
          </button>
        }
      />

      {/* Subscriptions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 rounded-xl bg-gray-800/50 animate-pulse" />
          ))
        ) : subscriptions.length > 0 ? (
          subscriptions.map((sub) => (
            <Card key={sub.name} className="hover:border-cyan-500/30 transition-all group">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20">
                      <CreditCard className="w-5 h-5 text-purple-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white truncate">{sub.party}</h3>
                      <p className="text-sm text-gray-500 truncate">
                        {sub.wash_plan?.plan_name || sub.subscription_plan}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={sub.status} />
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-sm">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-400">Started:</span>
                    <span className="text-gray-300">{formatDate(sub.start_date)}</span>
                  </div>
                  
                  {sub.end_date && (
                    <div className="flex items-center space-x-2 text-sm">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-400">Ends:</span>
                      <span className="text-gray-300">{formatDate(sub.end_date)}</span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-gray-800">
                  <div className="flex items-center space-x-2 mb-3">
                    <Car className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-300">Linked Vehicles</span>
                    {sub.vehicles && (
                      <span className="text-xs text-gray-500">({sub.vehicles.length})</span>
                    )}
                  </div>
                  
                  {sub.vehicles && sub.vehicles.length > 0 ? (
                    <div className="space-y-1">
                      {sub.vehicles.slice(0, 3).map((v) => (
                        <div key={v.vehicle} className="flex items-center space-x-2 text-sm text-gray-400">
                          <div className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                          <span>{v.vehicle_name || v.vehicle}</span>
                        </div>
                      ))}
                      {sub.vehicles.length > 3 && (
                        <p className="text-xs text-gray-500 pl-3">+{sub.vehicles.length - 3} more</p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No vehicles linked</p>
                  )}
                </div>

                <button className="w-full flex items-center justify-center space-x-2 py-2 rounded-lg bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors">
                  <span className="text-sm">View Details</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full">
            <EmptyState
              icon={CreditCard}
              title="No active subscriptions"
              description="Create a subscription to get started"
              action={
                <button className="px-4 py-2 rounded-lg bg-cyan-500 text-white font-medium hover:bg-cyan-600 transition-colors">
                  Create Subscription
                </button>
              }
            />
          </div>
        )}
      </div>
    </div>
  )
}
