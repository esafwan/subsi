import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { db } from '@/lib/frappe-sdk'
import { doctype } from '@/data/doctypes'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { 
  Car, 
  Users,
  ArrowLeft,
  Calendar,
  Gauge,
  Paintbrush,
  Loader2
} from 'lucide-react'

interface Vehicle {
  name: string
  plate_number: string
  customer: string
  customer_name?: string
  make?: string
  model?: string
  year?: number
  vehicle_type: string
  color?: string
  fuel_type?: string
}

export default function VehicleDetail() {
  const { name } = useParams<{ name: string }>()
  const { data: vehicle, isLoading, error } = useQuery<Vehicle>({
    queryKey: [doctype.Vehicle, name],
    queryFn: () => db.getDoc<Vehicle>(doctype.Vehicle, name || ''),
    enabled: !!name
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      </div>
    )
  }

  if (error || !vehicle) {
    return (
      <EmptyState
        icon={Car}
        title="Vehicle not found"
        description="The vehicle you're looking for doesn't exist or has been removed."
        action={
          <Link
            to="/vehicles"
            className="inline-flex items-center px-4 py-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Vehicles
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={vehicle.plate_number}
        subtitle={`${vehicle.make || ''} ${vehicle.model || ''} ${vehicle.year ? `(${vehicle.year})` : ''}`}
        icon={Car}
        breadcrumbs={[
          { label: 'Vehicles', href: '/vehicles' },
          { label: vehicle.plate_number }
        ]}
        actions={
          <button className="px-4 py-2 rounded-lg bg-cyan-500 text-white font-medium hover:bg-cyan-600 transition-colors">
            Edit Vehicle
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Vehicle Details</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-500">Make</p>
                <p className="text-white font-medium">{vehicle.make || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Model</p>
                <p className="text-white font-medium">{vehicle.model || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Year</p>
                <p className="text-white font-medium">{vehicle.year || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Vehicle Type</p>
                <p className="text-white font-medium capitalize">{vehicle.vehicle_type}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Color</p>
                <p className="text-white font-medium">{vehicle.color || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Fuel Type</p>
                <p className="text-white font-medium">{vehicle.fuel_type || 'Not specified'}</p>
              </div>
            </CardContent>
          </Card>

          {/* Wash History */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Wash History</CardTitle>
                <Link to="/sessions" className="text-sm text-cyan-400 hover:text-cyan-300">
                  View All →
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <EmptyState
                icon={Calendar}
                title="No wash history"
                description="This vehicle hasn't been washed yet."
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Owner</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-3">
                <div className="p-3 rounded-lg bg-cyan-500/10">
                  <Users className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <p className="font-medium text-white">{vehicle.customer_name || vehicle.customer}</p>
                  <Link 
                    to={`/customers/${vehicle.customer}`}
                    className="text-sm text-cyan-400 hover:text-cyan-300"
                  >
                    View Customer →
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-300">Total Washes</span>
                </div>
                <span className="font-medium text-white">0</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Gauge className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-300">Last Wash</span>
                </div>
                <span className="font-medium text-white">Never</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Paintbrush className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-300">Favorite Plan</span>
                </div>
                <span className="font-medium text-white">-</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
