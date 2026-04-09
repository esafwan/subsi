import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { db } from '@/lib/frappe-sdk'
import { doctype } from '@/data/doctypes'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { formatCurrency } from '@/lib/utils'
import { FileText, Search, Download, Filter } from 'lucide-react'

interface Invoice {
  name: string
  customer: string
  customer_name?: string
  posting_date: string
  due_date?: string
  grand_total: number
  outstanding_amount: number
  status: 'Draft' | 'Submitted' | 'Paid' | 'Overdue' | 'Cancelled'
}

export default function InvoiceList() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const { data: invoices, isLoading } = useQuery<Invoice[]>({
    queryKey: [doctype.SalesInvoice],
    queryFn: () => db.getDocList<Invoice>(doctype.SalesInvoice, {
      fields: ['name', 'customer', 'customer_name', 'posting_date', 'due_date', 'grand_total', 'outstanding_amount', 'status'],
      limit: 100
    })
  })

  const filteredInvoices = invoices?.filter((invoice) => {
    const matchesSearch = 
      invoice.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.name?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = !statusFilter || invoice.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const statusOptions = ['Draft', 'Submitted', 'Paid', 'Overdue', 'Cancelled']

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        subtitle="Manage billing and payments"
        icon={FileText}
        actions={
          <>
            <button className="flex items-center px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-800 transition-colors">
              <Download className="w-4 h-4 mr-2" />
              Export
            </button>
            <button className="px-4 py-2 rounded-lg bg-cyan-500 text-white font-medium hover:bg-cyan-600 transition-colors">
              Create Invoice
            </button>
          </>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search invoices..."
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
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
          >
            <option value="">All Status</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="rounded-xl bg-[#111827] border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-800/50">
              <tr>
                <th className="px-6 py-3 font-medium">Invoice</th>
                <th className="px-6 py-3 font-medium">Customer</th>
                <th className="px-6 py-3 font-medium">Date</th>
                <th className="px-6 py-3 font-medium">Due Date</th>
                <th className="px-6 py-3 font-medium">Amount</th>
                <th className="px-6 py-3 font-medium">Outstanding</th>
                <th className="px-6 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    Loading invoices...
                  </td>
                </tr>
              ) : (filteredInvoices?.length || 0) > 0 ? (
                filteredInvoices?.map((invoice) => (
                  <tr key={invoice.name} className="hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-white">{invoice.name}</td>
                    <td className="px-6 py-4 text-gray-300">{invoice.customer_name || invoice.customer}</td>
                    <td className="px-6 py-4 text-gray-400">{invoice.posting_date}</td>
                    <td className="px-6 py-4 text-gray-400">{invoice.due_date || '-'}</td>
                    <td className="px-6 py-4 text-white">{formatCurrency(invoice.grand_total)}</td>
                    <td className="px-6 py-4 text-white">{formatCurrency(invoice.outstanding_amount)}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={invoice.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No invoices found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#111827] border border-gray-800">
          <p className="text-sm text-gray-500">Total Outstanding</p>
          <p className="text-2xl font-bold text-white mt-1">{formatCurrency(0)}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#111827] border border-gray-800">
          <p className="text-sm text-gray-500">Overdue Amount</p>
          <p className="text-2xl font-bold text-red-400 mt-1">{formatCurrency(0)}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#111827] border border-gray-800">
          <p className="text-sm text-gray-500">This Month</p>
          <p className="text-2xl font-bold text-green-400 mt-1">{formatCurrency(0)}</p>
        </div>
      </div>
    </div>
  )
}
