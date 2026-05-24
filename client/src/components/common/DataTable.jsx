import { useState } from 'react'

const thStyle = {
  padding: '12px 16px',
  textAlign: 'left',
  fontSize: 12,
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: 'var(--text-muted, #9CA3AF)',
  borderBottom: '2px solid var(--border-color, #E5E7EB)',
  cursor: 'default',
  userSelect: 'none',
  whiteSpace: 'nowrap'
}

const tdStyle = {
  padding: '12px 16px',
  fontSize: 14,
  color: 'var(--text-primary, #111827)',
  borderBottom: '1px solid var(--border-color, #E5E7EB)',
  whiteSpace: 'nowrap'
}

function SortIcon({ dir }) {
  return (
    <span style={{ marginLeft: 4, fontSize: 10, opacity: dir ? 1 : 0.3 }}>
      {dir === 'asc' ? '▲' : dir === 'desc' ? '▼' : '▼'}
    </span>
  )
}

function SkeletonRow({ cols }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} style={tdStyle}>
          <div style={{
            height: 14,
            width: `${40 + Math.random() * 40}%`,
            background: 'var(--gray-200, #E5E7EB)',
            borderRadius: 4,
            animation: 'shimmer 1.2s ease-in-out infinite'
          }} />
        </td>
      ))}
    </tr>
  )
}

export default function DataTable({ columns = [], data = [], loading, emptyMessage, onRowClick }) {
  const [sortKey, setSortKey] = useState(null)
  const [sortDir, setSortDir] = useState(null)

  const handleSort = (col) => {
    if (!col.sortable) return
    if (sortKey === col.key) {
      if (sortDir === 'asc') { setSortDir('desc'); return }
      if (sortDir === 'desc') { setSortKey(null); setSortDir(null); return }
    }
    setSortKey(col.key)
    setSortDir('asc')
  }

  let sorted = [...data]
  if (sortKey && sortDir) {
    sorted.sort((a, b) => {
      const av = a[sortKey] ?? ''
      const bv = b[sortKey] ?? ''
      const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv))
      return sortDir === 'asc' ? cmp : -cmp
    })
  }

  return (
    <div style={{
      overflowX: 'auto',
      borderRadius: 'var(--border-radius-lg, 12px)',
      border: '1px solid var(--border-color, #E5E7EB)',
      background: 'var(--bg-card, #fff)',
      boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))'
    }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => handleSort(col)}
                style={{
                  ...thStyle,
                  cursor: col.sortable ? 'pointer' : 'default',
                  transition: 'color 0.15s'
                }}
              >
                {col.label}
                {col.sortable && <SortIcon dir={sortKey === col.key ? sortDir : null} />}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={columns.length} />)
          ) : sorted.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ textAlign: 'center', padding: '48px 16px' }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>📭</div>
                <div style={{ color: 'var(--text-muted, #9CA3AF)', fontSize: 14 }}>
                  {emptyMessage || 'No data found'}
                </div>
              </td>
            </tr>
          ) : (
            sorted.map((row, idx) => (
              <tr
                key={row._id || row.id || idx}
                onClick={() => onRowClick?.(row)}
                style={{
                  background: idx % 2 === 0 ? 'transparent' : 'var(--gray-50, #F9FAFB)',
                  cursor: onRowClick ? 'pointer' : 'default',
                  transition: 'background 0.15s'
                }}
                onMouseEnter={(e) => { if (onRowClick) e.currentTarget.style.background = 'var(--gray-100, #F3F4F6)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = idx % 2 === 0 ? 'transparent' : 'var(--gray-50, #F9FAFB)' }}
              >
                {columns.map((col) => (
                  <td key={col.key} style={tdStyle}>
                    {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
      <style>{`
        @keyframes shimmer {
          0%, 100% { opacity: 0.5 }
          50% { opacity: 1 }
        }
      `}</style>
    </div>
  )
}
