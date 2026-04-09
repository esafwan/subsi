import { useParams, Link } from 'react-router-dom'
import { useCustomer } from '@/hooks/useCustomers'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { 
  Users, 
  Phone, 
  Mail, 
  MapPin, 
  Car, 
  CreditCard,
  ArrowLeft,
  Loader2
} from 'lucide-react'

export default function CustomerDetail() {
  const { name } = useParams<{ name: string }>()
  const { customer, isLoading, error } = useCustomer(name || null)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      </div>
    )
  }

  if (error || !customer) {
    return (
      <EmptyState
        icon={Users}
        title="Customer not found"
        description="The customer you're looking for doesn't exist or has been removed."
        action={
          <Link
            to="/customers"
            className="inline-flex items-center px-4 py-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Customers
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={customer.customer_name}
        subtitle={customer.customer_type}
        icon={Users}
        breadcrumbs={[
          { label: 'Customers', href: '/customers' },
          { label: customer.customer_name }
        ]}
        actions={
          <button className="px-4 py-2 rounded-lg bg-cyan-500 text-white font-medium hover:bg-cyan-600 transition-colors">
            Edit Customer
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {customer.mobile_no && (
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-gray-800">
                    <Phone className="w-4 h-4 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="text-white">{customer.mobile_no}</p>
                  </div>
                </div>
              )}

              {customer.email_id && (
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-gray-800">
                    <Mail className="w-4 h-4 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="text-white">{customer.email_id}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-gray-800">
                  <MapPin className="w-4 h-4 text-gray-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Territory</p>
                  <p className="text-white">{customer.territory || 'Not specified'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Vehicles */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Vehicles</CardTitle>
                <button className="text-sm text-cyan-400 hover:text-cyan-300">
                  + Add Vehicle
                </button>
              </div>
            </CardHeader>
            <CardContent>
              {customer.vehicles && customer.vehicles.length > 0 ? (
                <div className="space-y-3">
                  {customer.vehicles.map((vehicle) => (
                    <div
                      key={vehicle.name}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-800/50 border border-gray-700"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="p-2 rounded-lg bg-cyan-500/10">
                          <Car className="w-4 h-4 text-cyan-400" />
                        </div>
                        <div>
                          <p className="font-medium text-white">{vehicle.plate_number}</p>
                          <p className="text-sm text-gray-500">
                            {vehicle.make} {vehicle.model}
                          </p>
                        </div>
                      </div>
                      <Link
                        to={`/vehicles/${vehicle.name}`}
                        className="text-sm text-cyan-400 hover:text-cyan-300"
                      >
                        View →
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Car}
                  title="No vehicles"
                  description="This customer has no registered vehicles."
                />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Subscription</CardTitle>
            </CardHeader>
            <CardContent>
              {customer.subscriptions && customer.subscriptions.length > 0 ? (
                <div className="space-y-3">
                  {customer.subscriptions.map((sub) => (
                    <div
                      key={sub.name}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-800/50"
                    >
                      <div className="flex items-center space-x-3">
                        <CreditCard className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-white">{sub.subscription_plan}</p>
                        </div>
                      </div>
                      <StatusBadge status={sub.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={CreditCard}
                  title="No subscriptions"
                  description="This customer has no active subscriptions."
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
