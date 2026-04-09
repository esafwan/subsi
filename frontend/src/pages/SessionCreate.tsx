import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCustomers } from '@/hooks/useCustomers'
import { useCustomerVehicles } from '@/hooks/useVehicles'
import { useCreateSession } from '@/hooks/useSessions'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { 
  Calendar, 
  Car, 
  Users,
  Search,
  ChevronRight,
  Check,
  Loader2
} from 'lucide-react'
import { cn } from '@/lib/utils'

const STEPS = [
  { id: 'customer', title: 'Select Customer', icon: Users },
  { id: 'vehicle', title: 'Select Vehicle', icon: Car },
  { id: 'details', title: 'Session Details', icon: Calendar },
  { id: 'confirm', title: 'Confirm', icon: Check },
]

export default function SessionCreate() {
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null)
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null)

  // Form data
  const [formData, setFormData] = useState({
    scheduled_date: new Date().toISOString().split('T')[0],
    scheduled_time: '09:00',
    wash_plan: '',
    wash_bay: '',
    notes: ''
  })

  const { customers } = useCustomers()
  const { vehicles, isLoading: isLoadingVehicles } = useCustomerVehicles(selectedCustomer)
  const { createSession, isLoading: isSubmitting } = useCreateSession()

  const filteredCustomers = customers.filter((customer) =>
    customer.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.mobile_no?.includes(searchQuery)
  )

  const selectedCustomerData = customers.find(c => c.name === selectedCustomer)
  const selectedVehicleData = vehicles.find(v => v.name === selectedVehicle)

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    if (!selectedCustomer || !selectedVehicle) return

    try {
      await createSession({
        customer: selectedCustomer,
        vehicle: selectedVehicle,
        scheduled_date: formData.scheduled_date,
        scheduled_time: formData.scheduled_time,
        wash_plan: formData.wash_plan || undefined,
        wash_bay: formData.wash_bay || undefined,
        notes: formData.notes || undefined
      })
      navigate('/sessions')
    } catch (error) {
      // Error is handled by the hook with toast
    }
  }

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return !!selectedCustomer
      case 1:
        return !!selectedVehicle
      case 2:
        return !!formData.scheduled_date
      default:
        return true
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Create Wash Session"
        subtitle="Schedule a new car wash session"
        icon={Calendar}
      />

      {/* Steps */}
      <div className="flex items-center justify-between mb-8">
        {STEPS.map((step, index) => {
          const Icon = step.icon
          const isActive = index === currentStep
          const isCompleted = index < currentStep

          return (
            <div key={step.id} className="flex items-center">
              <div
                className={cn(
                  'flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors',
                  isActive && 'bg-cyan-500/10 text-cyan-400',
                  isCompleted && 'text-green-400',
                  !isActive && !isCompleted && 'text-gray-500'
                )}
              >
                <div className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center',
                  isActive && 'bg-cyan-500 text-white',
                  isCompleted && 'bg-green-500/20 text-green-400',
                  !isActive && !isCompleted && 'bg-gray-800 text-gray-500'
                )}>
                  {isCompleted ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </div>
                <span className="hidden sm:block text-sm font-medium">{step.title}</span>
              </div>
              {index < STEPS.length - 1 && (
                <ChevronRight className="w-5 h-5 text-gray-600 mx-2" />
              )}
            </div>
          )
        })}
      </div>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle>{STEPS[currentStep].title}</CardTitle>
        </CardHeader>
        <CardContent>
          {currentStep === 0 && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search customers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto">
                {filteredCustomers.map((customer) => (
                  <button
                    key={customer.name}
                    onClick={() => {
                      setSelectedCustomer(customer.name)
                      handleNext()
                    }}
                    className={cn(
                      'flex items-center space-x-3 p-4 rounded-lg border text-left transition-all',
                      selectedCustomer === customer.name
                        ? 'bg-cyan-500/10 border-cyan-500/50'
                        : 'bg-gray-800/50 border-gray-700 hover:border-gray-600'
                    )}
                  >
                    <div className="p-2 rounded-lg bg-gray-700">
                      <Users className="w-5 h-5 text-gray-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white truncate">{customer.customer_name}</p>
                      <p className="text-sm text-gray-500">{customer.mobile_no || customer.email_id || 'No contact info'}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-4">
              {isLoadingVehicles ? (
                <div className="flex items-center justify-center h-32">
                  <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
                </div>
              ) : vehicles.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {vehicles.map((vehicle) => (
                    <button
                      key={vehicle.name}
                      onClick={() => {
                        setSelectedVehicle(vehicle.name)
                        handleNext()
                      }}
                      className={cn(
                        'flex items-center space-x-3 p-4 rounded-lg border text-left transition-all',
                        selectedVehicle === vehicle.name
                          ? 'bg-cyan-500/10 border-cyan-500/50'
                          : 'bg-gray-800/50 border-gray-700 hover:border-gray-600'
                      )}
                    >
                      <div className="p-2 rounded-lg bg-gray-700">
                        <Car className="w-5 h-5 text-gray-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-white truncate">{vehicle.plate_number}</p>
                        <p className="text-sm text-gray-500">{vehicle.make} {vehicle.model}</p>
                        {vehicle.subscription?.has_subscription && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-green-500/20 text-green-400 mt-1">
                            Has Subscription
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Car}
                  title="No vehicles found"
                  description="This customer has no registered vehicles."
                />
              )}
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Date *</label>
                  <input
                    type="date"
                    value={formData.scheduled_date}
                    onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Time</label>
                  <input
                    type="time"
                    value={formData.scheduled_time}
                    onChange={(e) => setFormData({ ...formData, scheduled_time: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Wash Plan</label>
                <select
                  value={formData.wash_plan}
                  onChange={(e) => setFormData({ ...formData, wash_plan: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                >
                  <option value="">Select a plan (optional)</option>
                  <option value="basic">Basic Wash</option>
                  <option value="premium">Premium Wash</option>
                  <option value="deluxe">Deluxe Detail</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Wash Bay</label>
                <select
                  value={formData.wash_bay}
                  onChange={(e) => setFormData({ ...formData, wash_bay: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                >
                  <option value="">Select a bay (optional)</option>
                  <option value="bay1">Bay 1</option>
                  <option value="bay2">Bay 2</option>
                  <option value="bay3">Bay 3</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Notes</label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Any special requests..."
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                />
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="p-4 rounded-lg bg-gray-800/50 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Customer</span>
                  <span className="text-white">{selectedCustomerData?.customer_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Vehicle</span>
                  <span className="text-white">{selectedVehicleData?.plate_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Date</span>
                  <span className="text-white">{formData.scheduled_date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Time</span>
                  <span className="text-white">{formData.scheduled_time}</span>
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full py-3 bg-cyan-500 text-white rounded-lg font-medium hover:bg-cyan-600 transition-colors disabled:opacity-50 flex items-center justify-center"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating Session...
                  </>
                ) : (
                  'Confirm Booking'
                )}
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={handleBack}
          disabled={currentStep === 0}
          className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Back
        </button>
        {currentStep < STEPS.length - 1 && currentStep !== 0 && (
          <button
            onClick={handleNext}
            disabled={!canProceed()}
            className="px-4 py-2 rounded-lg bg-cyan-500 text-white hover:bg-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Continue
          </button>
        )}
      </div>
    </div>
  )
}
