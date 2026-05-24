const btnBase = {
  padding: '8px 14px',
  border: '1px solid var(--border-color, #E5E7EB)',
  background: 'var(--bg-card, #fff)',
  borderRadius: 'var(--border-radius, 8px)',
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 500,
  color: 'var(--text-primary, #111827)',
  transition: 'all 0.15s ease',
  minWidth: 36,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center'
}

export default function Pagination({ page, totalPages, totalItems, onPageChange }) {
  if (totalPages <= 1) return null

  const from = (page - 1) * 10 + 1
  const to = Math.min(page * 10, totalItems)

  const getPages = () => {
    const pages = []
    const maxVisible = 5
    let start = Math.max(1, page - Math.floor(maxVisible / 2))
    let end = Math.min(totalPages, start + maxVisible - 1)
    if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1)
    if (start > 1) { pages.push(1); if (start > 2) pages.push('...') }
    for (let i = start; i <= end; i++) pages.push(i)
    if (end < totalPages) { if (end < totalPages - 1) pages.push('...'); pages.push(totalPages) }
    return pages
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 12,
      padding: '16px 0',
      fontSize: 13,
      color: 'var(--text-secondary, #6B7280)'
    }}>
      <span>
        Showing <strong>{from}</strong>–<strong>{to}</strong> of <strong>{totalItems}</strong> results
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          style={{
            ...btnBase,
            opacity: page <= 1 ? 0.4 : 1,
            cursor: page <= 1 ? 'not-allowed' : 'pointer'
          }}
        >← Prev</button>
        {getPages().map((p, i) =>
          p === '...' ? (
            <span key={`e${i}`} style={{ padding: '0 4px', color: 'var(--text-muted, #9CA3AF)' }}>…</span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              style={{
                ...btnBase,
                background: p === page ? 'var(--primary, #4F46E5)' : 'var(--bg-card, #fff)',
                color: p === page ? '#fff' : 'var(--text-primary, #111827)',
                borderColor: p === page ? 'var(--primary, #4F46E5)' : 'var(--border-color, #E5E7EB)',
                fontWeight: p === page ? 700 : 500
              }}
            >{p}</button>
          )
        )}
        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          style={{
            ...btnBase,
            opacity: page >= totalPages ? 0.4 : 1,
            cursor: page >= totalPages ? 'not-allowed' : 'pointer'
          }}
        >Next →</button>
      </div>
    </div>
  )
}
