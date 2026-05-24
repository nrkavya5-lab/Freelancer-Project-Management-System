export default function EmptyState({ icon = '📂', title, message, action }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '64px 24px',
      textAlign: 'center'
    }}>
      <div style={{
        fontSize: 64,
        lineHeight: 1,
        marginBottom: 16,
        animation: 'float 3s ease-in-out infinite'
      }}>
        {icon}
      </div>
      {title && (
        <h3 style={{
          margin: '0 0 8px',
          fontSize: 20,
          fontWeight: 700,
          color: 'var(--text-primary, #111827)'
        }}>{title}</h3>
      )}
      {message && (
        <p style={{
          margin: '0 0 24px',
          fontSize: 14,
          color: 'var(--text-muted, #9CA3AF)',
          maxWidth: 400,
          lineHeight: 1.6
        }}>{message}</p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          style={{
            padding: '12px 28px',
            border: 'none',
            background: 'linear-gradient(135deg, var(--primary, #4F46E5), var(--primary-dark, #3730A3))',
            borderRadius: 'var(--border-radius, 8px)',
            cursor: 'pointer',
            fontSize: 14,
            fontWeight: 600,
            color: '#fff',
            boxShadow: '0 4px 14px rgba(79,70,229,0.35)',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(79,70,229,0.45)' }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(79,70,229,0.35)' }}
        >{action.label}</button>
      )}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) }
          50% { transform: translateY(-8px) }
        }
      `}</style>
    </div>
  )
}
