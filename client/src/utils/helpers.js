import { format } from 'date-fns'

export function formatDate(date) {
  if (!date) return ''
  const d = new Date(date)
  if (isNaN(d.getTime())) return ''
  return format(d, 'MMM dd, yyyy')
}

export function formatCurrency(amount) {
  const num = Number(amount)
  if (isNaN(num)) return '$0.00'
  return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function getStatusColor(status) {
  const map = {
    pending: '#D97706',
    todo: '#D97706',
    unpaid: '#D97706',
    in_progress: '#2563EB',
    review: '#2563EB',
    partial: '#2563EB',
    completed: '#059669',
    paid: '#059669',
    active: '#059669',
    on_hold: '#DC2626',
    overdue: '#DC2626',
    inactive: '#6B7280',
    low: '#059669',
    medium: '#D97706',
    high: '#DC2626',
    urgent: '#991B1B'
  }
  return map[status] || '#6B7280'
}

export function getInitials(name) {
  if (!name) return ''
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

export function truncate(str, len = 50) {
  if (!str) return ''
  if (str.length <= len) return str
  return str.slice(0, len) + '…'
}

export function classNames(...args) {
  return args.filter(Boolean).join(' ')
}
