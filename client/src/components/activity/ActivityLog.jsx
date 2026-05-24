import { useState, useEffect } from 'react'
import axios from '../../utils/axios'
import { formatDate } from '../../utils/helpers'
import Loader from '../common/Loader'
import Pagination from '../common/Pagination'
import EmptyState from '../common/EmptyState'

const actionEmoji = { create: '📝', update: '✏️', delete: '🗑️' }
const actionColor = { create: '#10B981', update: '#F59E0B', delete: '#EF4444' }

export default function ActivityLog({ limit = 20 }) {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [resourceFilter, setResourceFilter] = useState('')

  useEffect(() => {
    setLoading(true)
    const params = { page, limit }
    if (resourceFilter) params.resource = resourceFilter
    axios.get('/api/activities', { params })
      .then(res => {
        const d = res.data.data || res.data
        setActivities(Array.isArray(d) ? d : d?.data || [])
        setTotal(d?.pagination?.total || (Array.isArray(d) ? d.length : 0))
      })
      .catch(() => setActivities([]))
      .finally(() => setLoading(false))
  }, [page, resourceFilter])

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          📋 Activity Log
        </h3>
        <select
          value={resourceFilter}
          onChange={e => { setResourceFilter(e.target.value); setPage(1) }}
          style={{ padding: '6px 12px', borderRadius: 'var(--border-radius)', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: 13 }}
        >
          <option value="">All Resources</option>
          <option value="User">Users</option>
          <option value="Client">Clients</option>
          <option value="Project">Projects</option>
          <option value="Task">Tasks</option>
          <option value="Invoice">Invoices</option>
          <option value="Payment">Payments</option>
          <option value="TimeEntry">Time Entries</option>
        </select>
      </div>

      {loading ? (
        <div style={{ padding: 60 }}><Loader /></div>
      ) : activities.length === 0 ? (
        <EmptyState icon="📭" title="No Activity" message="No activities recorded yet." />
      ) : (
        <div style={{ padding: 0 }}>
          {activities.map((a, i) => {
            const emoji = actionEmoji[a.action] || '📌'
            const color = actionColor[a.action] || '#6B7280'
            const user = a.user?.name || 'System'
            return (
              <div key={a._id || i} style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '14px 24px',
                borderBottom: i < activities.length - 1 ? '1px solid var(--border-color)' : 'none',
                transition: 'background 0.15s'
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0
                }}>
                  {emoji}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{user}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {a.action}d <strong>{a.resource}</strong>
                    {a.details?.name ? ` — "${a.details.name}"` : ''}
                  </div>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap', flexShrink: 0 }}>
                  {formatDate(a.createdAt)}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {total > limit && (
        <div style={{ padding: '12px 24px', borderTop: '1px solid var(--border-color)' }}>
          <Pagination
            page={page}
            totalPages={Math.ceil(total / limit)}
            totalItems={total}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  )
}
