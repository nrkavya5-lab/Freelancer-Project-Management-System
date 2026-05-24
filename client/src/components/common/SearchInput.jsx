export default function SearchInput({ value = '', onChange, placeholder = 'Search...' }) {
  return (
    <div style={{
      position: 'relative',
      width: '100%',
      maxWidth: 360
    }}>
      <span style={{
        position: 'absolute',
        left: 12,
        top: '50%',
        transform: 'translateY(-50%)',
        color: 'var(--text-muted, #9CA3AF)',
        fontSize: 16,
        pointerEvents: 'none'
      }}>🔍</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: '100%',
          padding: '10px 36px 10px 38px',
          border: '1px solid var(--border-color, #E5E7EB)',
          borderRadius: 'var(--border-radius, 8px)',
          fontSize: 14,
          background: 'var(--bg-card, #fff)',
          color: 'var(--text-primary, #111827)',
          outline: 'none',
          transition: 'all 0.2s ease',
          boxSizing: 'border-box'
        }}
        onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--primary, #4F46E5)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(79,70,229,0.15)' }}
        onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border-color, #E5E7EB)'; e.currentTarget.style.boxShadow = 'none' }}
      />
      {value && (
        <button
          onClick={() => onChange('')}
          style={{
            position: 'absolute',
            right: 10,
            top: '50%',
            transform: 'translateY(-50%)',
            border: 'none',
            background: 'var(--gray-200, #E5E7EB)',
            borderRadius: '50%',
            width: 20,
            height: 20,
            fontSize: 12,
            lineHeight: 1,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-secondary, #6B7280)',
            padding: 0
          }}
        >×</button>
      )}
    </div>
  )
}
