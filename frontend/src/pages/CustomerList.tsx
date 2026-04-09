import { useCustomers, useSearchCustomers } from '@/hooks/useCustomers'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card, CardContent } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Search, Users, Plus, Phone, Mail } from 'lucide-react'

export default function CustomerList() {
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  
  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery])
  
  // Use search API when query is 2+ chars, otherwise fetch all
  const { customers: allCustomers, isLoading: isLoadingAll } = useCustomers()
  const { customers: searchResults, isLoading: isSearching } = useSearchCustomers(debouncedQuery)
  
  const customers = debouncedQuery.length >= 2 ? searchResults : allCustomers
  const isLoading = debouncedQuery.length >= 2 ? isSearching : isLoadingAll

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        subtitle={`${customers?.length || 0} customers`}
        icon={Users}
        actions={
          <button className="flex items-center px-4 py-2 rounded-lg bg-cyan-500 text-white font-medium hover:bg-cyan-600 transition-colors">
            <Plus className="w-4 h-4 mr-2" />
            Add Customer
          </button>
        }
      />

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          placeholder="Search by name, phone, or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
        />
      </div>

      {/* Customer Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 rounded-xl bg-gray-800/50 animate-pulse" />
          ))
        ) : (customers?.length || 0) > 0 ? (
          customers.map((customer) => (
            <Link key={customer.name} to={`/customers/${customer.name}`}>
              <Card className="h-full hover:border-cyan-500/30 transition-all group">
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                      <Users className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white truncate group-hover:text-cyan-400 transition-colors">
                        {customer.customer_name}
                      </p>
                      <p className="text-sm text-gray-500">{customer.customer_type}</p>
                      
                      {(customer.mobile_no || customer.email_id) && (
                        <div className="mt-3 space-y-1">
                          {customer.mobile_no && (
                            <div className="flex items-center space-x-2 text-sm text-gray-400">
                              <Phone className="w-3 h-3" />
                              <span>{customer.mobile_no}</span>
                            </div>
                          )}
                          {customer.email_id && (
                            <div className="flex items-center space-x-2 text-sm text-gray-400">
                              <Mail className="w-3 h-3" />
                              <span className="truncate">{customer.email_id}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        ) : (
          <div className="col-span-full">
            <EmptyState
              icon={Users}
              title="No customers found"
              description={searchQuery ? "Try adjusting your search terms" : "Get started by adding your first customer"}
              action={
                !searchQuery && (
                  <button className="px-4 py-2 rounded-lg bg-cyan-500 text-white font-medium hover:bg-cyan-600 transition-colors">
                    Add Customer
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
