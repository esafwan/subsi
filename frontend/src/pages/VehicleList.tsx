import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useVehicles } from '@/hooks/useVehicles'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card, CardContent } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Search, Car, Plus } from 'lucide-react'

export default function VehicleList() {
  const [searchQuery, setSearchQuery] = useState('')
  
  const { vehicles, isLoading } = useVehicles(100)

  const filteredVehicles = vehicles?.filter((vehicle) =>
    vehicle.plate_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vehicle.make?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vehicle.model?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vehicle.customer_name?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || []

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vehicles"
        subtitle={`${vehicles?.length || 0} total vehicles`}
        icon={Car}
        actions={
          <button className="flex items-center px-4 py-2 rounded-lg bg-cyan-500 text-white font-medium hover:bg-cyan-600 transition-colors">
            <Plus className="w-4 h-4 mr-2" />
            Add Vehicle
          </button>
        }
      />

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          placeholder="Search by plate, make, model, or customer..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
        />
      </div>

      {/* Vehicle Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-gray-800/50 animate-pulse" />
          ))
        ) : filteredVehicles.length > 0 ? (
          filteredVehicles.map((vehicle) => (
            <Link key={vehicle.name} to={`/vehicles/${vehicle.name}`}>
              <Card className="h-full hover:border-cyan-500/30 transition-all group">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/10 border border-cyan-500/20">
                      <Car className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-lg text-white group-hover:text-cyan-400 transition-colors truncate">
                        {vehicle.plate_number}
                      </p>
                      <p className="text-sm text-gray-400">
                        {vehicle.make} {vehicle.model}
                      </p>
                      <p className="text-xs text-gray-500 mt-1 capitalize truncate">
                        {vehicle.vehicle_type}
                        {vehicle.year && ` • ${vehicle.year}`}
                        {vehicle.color && ` • ${vehicle.color}`}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        ) : (
          <div className="col-span-full">
            <EmptyState
              icon={Car}
              title="No vehicles found"
              description={searchQuery ? "Try adjusting your search terms" : "Get started by adding your first vehicle"}
              action={
                !searchQuery && (
                  <button className="px-4 py-2 rounded-lg bg-cyan-500 text-white font-medium hover:bg-cyan-600 transition-colors">
                    Add Vehicle
                  </button>
                )
              }
            />
          </div>
        )}
      </div>
    </div>
  )
}
