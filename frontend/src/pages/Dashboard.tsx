import { useDashboard } from '@/hooks/useDashboard'
import { StatCard } from '@/components/ui/StatCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { formatCurrency } from '@/lib/utils'
import { Car, DollarSign, Users, Calendar, TrendingUp, RefreshCw, Plus, Store } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

export default function Dashboard() {
  const { stats, isLoading, error, refresh } = useDashboard()

  const handleRefresh = async () => {
    await refresh()
    toast.success('Dashboard refreshed')
  }

  if (error) {
    return (
      <div className="p-6 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
        Failed to load dashboard data. 
        <button onClick={() => refresh()} className="underline ml-2">Retry</button>
      </div>
    )
  }

  const statCards = [
    {
      title: "Today's Sessions",
      value: stats?.today_sessions ?? 0,
      icon: Calendar,
      subtitle: `${stats?.completed_today ?? 0} completed`
    },
    {
      title: 'Revenue Today',
      value: formatCurrency(stats?.revenue_today ?? 0),
      icon: DollarSign,
      subtitle: 'AED'
    },
    {
      title: 'Active Subscriptions',
      value: stats?.active_subscriptions ?? 0,
      icon: Users,
      subtitle: 'customers'
    },
    {
      title: 'Bay Utilization',
      value: `${stats?.utilization_rate ?? 0}%`,
      icon: Car,
      subtitle: 'in use'
    }
  ]

  const recentSessions = stats?.recent_sessions || []

  return (
    <div className="space-y-8">
      {/* Header with Refresh */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 mt-1">Overview of your car wash operations</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isLoading}
          className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={isLoading ? '-' : stat.value}
            icon={stat.icon}
            subtitle={stat.subtitle}
          />
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          to="/sessions/new"
          className="flex items-center p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20 hover:bg-cyan-500/20 transition-colors"
        >
          <div className="p-3 rounded-lg bg-cyan-500/20">
            <Plus className="w-6 h-6 text-cyan-400" />
          </div>
          <div className="ml-4">
            <p className="font-semibold text-white">New Session</p>
            <p className="text-sm text-gray-400">Create a new wash session</p>
          </div>
        </Link>

        <Link
          to="/bays"
          className="flex items-center p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 hover:bg-purple-500/20 transition-colors"
        >
          <div className="p-3 rounded-lg bg-purple-500/20">
            <Store className="w-6 h-6 text-purple-400" />
          </div>
          <div className="ml-4">
            <p className="font-semibold text-white">View Bays</p>
            <p className="text-sm text-gray-400">Check bay availability</p>
          </div>
        </Link>
      </div>

      {/* Recent Sessions */}
      <div className="rounded-xl bg-[#111827] border border-gray-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Recent Sessions</h3>
          <Link to="/sessions" className="text-sm text-cyan-400 hover:text-cyan-300">View All</Link>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-800/50">
              <tr>
                <th className="px-6 py-3 font-medium">Session</th>
                <th className="px-6 py-3 font-medium">Customer</th>
                <th className="px-6 py-3 font-medium">Vehicle</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    Loading sessions...
                  </td>
                </tr>
              ) : recentSessions.length > 0 ? (
                recentSessions.map((session) => (
                  <tr key={session.name} className="hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-white">{session.name}</td>
                    <td className="px-6 py-4 text-gray-300">{session.customer_name}</td>
                    <td className="px-6 py-4 text-gray-300">{session.plate_number}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={session.status} />
                    </td>
                    <td className="px-6 py-4 text-gray-400">{session.scheduled_date}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No recent sessions
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 rounded-xl bg-gradient-to-br from-cyan-500/10 to-blue-500/5 border border-cyan-500/20">
          <div className="flex items-center space-x-3 mb-3">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            <span className="text-sm font-medium text-gray-300">Performance</span>
          </div>
          <p className="text-2xl font-bold text-white">98.5%</p>
          <p className="text-sm text-gray-500 mt-1">Customer satisfaction rate</p>
        </div>

        <div className="p-6 rounded-xl bg-[#111827] border border-gray-800">
          <div className="flex items-center space-x-3 mb-3">
            <Calendar className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-300">Upcoming</span>
          </div>
          <p className="text-2xl font-bold text-white">{stats?.pending_sessions ?? 0}</p>
          <p className="text-sm text-gray-500 mt-1">Sessions scheduled</p>
        </div>

        <div className="p-6 rounded-xl bg-[#111827] border border-gray-800">
          <div className="flex items-center space-x-3 mb-3">
            <DollarSign className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-300">Monthly Revenue</span>
          </div>
          <p className="text-2xl font-bold text-white">{formatCurrency(45230)}</p>
          <p className="text-sm text-gray-500 mt-1">+12% from last month</p>
        </div>
      </div>
    </div>
  )
}
