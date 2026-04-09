import { useWashBays } from '@/hooks/useWashBays'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Store, Calendar, Clock, Users, ChevronRight, Wrench } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function BayManagement() {
  const { bays, isLoading, error, refresh } = useWashBays()

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title="Wash Bay Management" icon={Store} />
        <div className="p-6 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          Failed to load bay status. <button onClick={() => refresh()} className="underline">Retry</button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wash Bay Management"
        subtitle={`${bays.length} active bays`}
        icon={Store}
      />

      {/* Status Legend */}
      <div className="flex flex-wrap gap-3 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-gray-400">Available</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-orange-500" />
          <span className="text-gray-400">In Use</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <span className="text-gray-400">Maintenance</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-gray-400">Out of Order</span>
        </div>
      </div>

      {/* Bays Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 rounded-xl bg-gray-800/50 animate-pulse" />
          ))
        ) : bays.length > 0 ? (
          bays.map((bay) => (
            <Card key={bay.name} className={cn(
              "overflow-hidden transition-all hover:border-cyan-500/30",
              bay.status === 'Available' && "border-green-500/20",
              bay.status === 'In Use' && "border-orange-500/20",
              bay.status === 'Maintenance' && "border-yellow-500/20",
              bay.status === 'Out of Order' && "border-red-500/20"
            )}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={cn(
                      "p-2.5 rounded-xl",
                      bay.status === 'Available' && "bg-green-500/10 border border-green-500/20",
                      bay.status === 'In Use' && "bg-orange-500/10 border border-orange-500/20",
                      bay.status === 'Maintenance' && "bg-yellow-500/10 border border-yellow-500/20",
                      bay.status === 'Out of Order' && "bg-red-500/10 border border-red-500/20"
                    )}>
                      <Store className={cn(
                        "w-5 h-5",
                        bay.status === 'Available' && "text-green-400",
                        bay.status === 'In Use' && "text-orange-400",
                        bay.status === 'Maintenance' && "text-yellow-400",
                        bay.status === 'Out of Order' && "text-red-400"
                      )} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{bay.bay_name}</h3>
                      <p className="text-sm text-gray-500">{bay.bay_code}</p>
                    </div>
                  </div>
                  <StatusBadge status={bay.status} />
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Type</span>
                  <span className="font-medium text-gray-300 capitalize">{bay.bay_type}</span>
                </div>
                
                {bay.location && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Location</span>
                    <span className="font-medium text-gray-300">{bay.location}</span>
                  </div>
                )}
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Today's Sessions</span>
                  <span className="font-medium text-cyan-400">{bay.today_sessions}</span>
                </div>
                
                {bay.current_session_details && (
                  <div className="mt-3 p-3 rounded-lg bg-gray-800/50 border border-gray-700">
                    <p className="text-xs font-medium text-gray-500 uppercase mb-2">Current Session</p>
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-cyan-400" />
                      <span className="text-sm font-medium text-white">{bay.current_session_details.customer_name}</span>
                    </div>
                    <p className="text-sm text-gray-400 mt-1">{bay.current_session_details.plate_number}</p>
                    <div className="mt-2">
                      <StatusBadge status={bay.current_session_details.status} />
                    </div>
                  </div>
                )}
                
                {bay.next_session && (
                  <div className="mt-2 p-3 rounded-lg bg-gray-800/30 border border-gray-700/50">
                    <p className="text-xs font-medium text-gray-500 uppercase mb-2">Next Session</p>
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-3 h-3 text-gray-400" />
                      <span className="text-sm text-gray-300">{bay.next_session.scheduled_date}</span>
                      <Clock className="w-3 h-3 text-gray-400 ml-2" />
                      <span className="text-sm text-gray-300">{bay.next_session.scheduled_time}</span>
                    </div>
                    <p className="text-sm text-gray-400 mt-1">{bay.next_session.customer_name}</p>
                  </div>
                )}

                <button className="w-full mt-2 flex items-center justify-center space-x-2 py-2 rounded-lg bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors">
                  <span className="text-sm">View Details</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full">
            <EmptyState
              icon={Store}
              title="No wash bays found"
              description="Configure your wash bays to get started"
              action={
                <button className="flex items-center px-4 py-2 rounded-lg bg-cyan-500 text-white font-medium hover:bg-cyan-600 transition-colors">
                  <Wrench className="w-4 h-4 mr-2" />
                  Configure Bays
                </button>
              }
            />
          </div>
        )}
      </div>
    </div>
  )
}
