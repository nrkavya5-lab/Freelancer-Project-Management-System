const statusConfig = {
  // task
  todo: { label: 'To Do', bg: '#FEF3C7', color: '#92400E', icon: '📋' },
  in_progress: { label: 'In Progress', bg: '#DBEAFE', color: '#1E40AF', icon: '🔄' },
  review: { label: 'Review', bg: '#E0E7FF', color: '#3730A3', icon: '👁️' },
  completed: { label: 'Completed', bg: '#D1FAE5', color: '#065F46', icon: '✅' },
  // project
  pending: { label: 'Pending', bg: '#FEF3C7', color: '#92400E', icon: '⏳' },
  on_hold: { label: 'On Hold', bg: '#FEE2E2', color: '#991B1B', icon: '⏸️' },
  // invoice
  paid: { label: 'Paid', bg: '#D1FAE5', color: '#065F46', icon: '💵' },
  unpaid: { label: 'Unpaid', bg: '#FEF3C7', color: '#92400E', icon: '💰' },
  partial: { label: 'Partial', bg: '#E0E7FF', color: '#3730A3', icon: '💳' },
  overdue: { label: 'Overdue', bg: '#FEE2E2', color: '#991B1B', icon: '🔴' },
  // client
  active: { label: 'Active', bg: '#D1FAE5', color: '#065F46', icon: '🟢' },
  inactive: { label: 'Inactive', bg: '#F3F4F6', color: '#4B5563', icon: '⚪' },
  // priority
  low: { label: 'Low', bg: '#D1FAE5', color: '#065F46', icon: '🟢' },
  medium: { label: 'Medium', bg: '#FEF3C7', color: '#92400E', icon: '🟡' },
  high: { label: 'High', bg: '#FEE2E2', color: '#991B1B', icon: '🔴' },
  urgent: { label: 'Urgent', bg: '#FCE7F3', color: '#9D174D', icon: '🚨' }
}

export default function StatusBadge({ status, type = 'task' }) {
  const key = status || ''
  let config = statusConfig[key]
  if (!config) {
    config = {
      label: key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      bg: '#F3F4F6',
      color: '#4B5563',
      icon: '🏷️'
    }
  }

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      padding: '4px 10px',
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 600,
      background: config.bg,
      color: config.color,
      whiteSpace: 'nowrap'
    }}>
      <span style={{ fontSize: 13 }}>{config.icon}</span>
      {config.label}
    </span>
  )
}
