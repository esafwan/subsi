import { useSessions, useUpdateSessionStatus } from '@/hooks/useSessions'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatCurrency } from '@/lib/utils'
import { Calendar, Search, Filter, Plus, Clock, Play, CheckCircle, XCircle, LogIn } from 'lucide-react'

const STATUS_OPTIONS = ['Scheduled', 'Checked In', 'In Progress', 'Quality Check', 'Completed', 'Cancelled']

// Valid status transitions for action buttons
const getAvailableActions = (currentStatus: string) => {
  const transitions: Record<string, string[]> = {
    'Scheduled': ['Checked In', 'Cancelled'],
    'Checked In': ['In Progress', 'Cancelled'],
    'In Progress': ['Quality Check', 'Completed', 'Cancelled'],
    'Quality Check': ['Completed', 'In Progress'],
    'Completed': [],
    'Cancelled': ['Scheduled'],
    'No Show': ['Scheduled']
  }
  return transitions[currentStatus] || []
}

const ActionButton = ({ 
  action, 
  onClick, 
  isLoading 
}: { 
  action: string
  onClick: () => void
  isLoading: boolean
}) => {
  const icons: Record<string, React.ReactNode> = {
    'Checked In': <LogIn className="w-3 h-3" />,
    'In Progress': <Play className="w-3 h-3" />,
    'Quality Check': <CheckCircle className="w-3 h-3" />,
    'Completed': <CheckCircle className="w-3 h-3" />,
    'Cancelled': <XCircle className="w-3 h-3" />,
    'Scheduled': <Calendar className="w-3 h-3" />
  }

  const colors: Record<string, string> = {
    'Checked In': 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30',
    'In Progress': 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30',
    'Quality Check': 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30',
    'Completed': 'bg-green-500/20 text-green-400 hover:bg-green-500/30',
    'Cancelled': 'bg-red-500/20 text-red-400 hover:bg-red-500/30',
    'Scheduled': 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30'
  }

  return (
    <button
      onClick={onClick}
      disabled={isLoading}
      className={`flex items-center space-x-1 px-2 py-1 rounded text-xs font-medium transition-colors ${colors[action] || 'bg-gray-700 text-gray-300'}`}
    >
      {icons[action]}
      <span>{action}</span>
    </button>
  )
}

export default function SessionList() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [bayFilter] = useState('')
  
  const { sessions, totalCount, isLoading, refresh } = useSessions({
    ...(statusFilter && { status: statusFilter }),
    ...(dateFrom && { date_from: dateFrom }),
    ...(dateTo && { date_to: dateTo }),
    ...(bayFilter && { wash_bay: bayFilter })
  })
  
  const { updateStatus, isLoading: isUpdating } = useUpdateSessionStatus()

  const handleStatusChange = async (sessionName: string, newStatus: string) => {
    try {
      await updateStatus(sessionName, newStatus)
      refresh()
    } catch (error) {
      // Error is already handled by the hook with toast
    }
  }

  const filteredSessions = sessions.filter((session) =>
    session.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    session.plate_number?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wash Sessions"
        subtitle={`${totalCount} total sessions`}
        icon={Calendar}
        actions={
          <Link
            to="/sessions/new"
            className="flex items-center px-4 py-2 rounded-lg bg-cyan-500 text-white font-medium hover:bg-cyan-600 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Session
          </Link>
        }
      />

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search by customer or plate..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
          />
        </div>
        
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
          >
            <option value="">All Status</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <input
          type="date"
          placeholder="From Date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
        />

        <input
          type="date"
          placeholder="To Date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
        />
      </div>

      {/* Sessions Table */}
      <div className="rounded-xl bg-[#111827] border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-800/50">
              <tr>
                <th className="px-4 py-3 font-medium">Session</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Vehicle</th>
                <th className="px-4 py-3 font-medium">Bay</th>
                <th className="px-4 py-3 font-medium">Date & Time</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={9} className="px-4 py-4">
                      <div className="h-4 bg-gray-800/50 rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : filteredSessions.length > 0 ? (
                filteredSessions.map((session) => (
                  <tr key={session.name} className="hover:bg-gray-800/30 transition-colors">
                    <td className="px-4 py-4 font-medium text-white">{session.name}</td>
                    <td className="px-4 py-4 text-gray-300">{session.customer_name}</td>
                    <td className="px-4 py-4 text-gray-300">{session.plate_number}</td>
                    <td className="px-4 py-4 text-gray-400">{session.wash_bay || '-'}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-3 h-3 text-gray-500" />
                        <span className="text-gray-300">{session.scheduled_date}</span>
                        {session.scheduled_time && (
                          <span className="text-gray-500">{session.scheduled_time}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={session.status} />
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={session.payment_status} />
                    </td>
                    <td className="px-4 py-4 text-white">
                      {session.amount ? formatCurrency(session.amount) : '-'}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1">
                        {getAvailableActions(session.status).map((action) => (
                          <ActionButton
                            key={action}
                            action={action}
                            onClick={() => handleStatusChange(session.name, action)}
                            isLoading={isUpdating}
                          />
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="px-4 py-8">
                    <EmptyState
                      icon={Calendar}
                      title="No sessions found"
                      description={searchQuery || statusFilter ? "Try adjusting your filters" : "Create your first wash session"}
                      action={
                        !searchQuery && !statusFilter && (
                          <Link
                            to="/sessions/new"
                            className="inline-flex items-center px-4 py-2 rounded-lg bg-cyan-500 text-white font-medium hover:bg-cyan-600 transition-colors"
                          >
                            Create Session
                          </Link>
                        )
                      }
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
