import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string): string {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export function formatCurrency(amount: number, currency: string = 'AED'): string {
  if (amount === null || amount === undefined) return '-'
  return `${currency} ${amount.toFixed(2)}`
}

export const statusColors: Record<string, string> = {
  // Session statuses
  'Scheduled': 'bg-blue-100 text-blue-800',
  'Checked In': 'bg-yellow-100 text-yellow-800',
  'In Progress': 'bg-orange-100 text-orange-800',
  'Quality Check': 'bg-purple-100 text-purple-800',
  'Completed': 'bg-green-100 text-green-800',
  'Cancelled': 'bg-red-100 text-red-800',
  'No Show': 'bg-gray-100 text-gray-800',
  // Bay statuses
  'Available': 'bg-green-100 text-green-800',
  'In Use': 'bg-orange-100 text-orange-800',
  'Maintenance': 'bg-yellow-100 text-yellow-800',
  'Out of Order': 'bg-red-100 text-red-800',
  // Payment statuses
  'Pending': 'bg-yellow-100 text-yellow-800',
  'Paid': 'bg-green-100 text-green-800',
  'Waived': 'bg-blue-100 text-blue-800',
  'Failed': 'bg-red-100 text-red-800',
}
