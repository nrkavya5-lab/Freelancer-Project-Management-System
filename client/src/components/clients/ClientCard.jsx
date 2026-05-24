import { getInitials } from '../../utils/helpers'
import StatusBadge from '../common/StatusBadge'

const statusColors = {
  active: 'linear-gradient(135deg, #10B981, #059669)',
  inactive: 'linear-gradient(135deg, #9CA3AF, #6B7280)'
}

export default function ClientCard({ client, onClick }) {
  const gradient = statusColors[client.status] || statusColors.inactive

  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--bg-card, #fff)',
        borderRadius: 'var(--border-radius-lg, 12px)',
        border: '1px solid var(--border-color, #E5E7EB)',
        boxShadow: 'var(--shadow, 0 1px 3px rgba(0,0,0,0.1))',
        cursor: 'pointer',
        overflow: 'hidden',
        transition: 'all 0.25s ease',
        animation: 'fadeIn 0.4s ease'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)'
        e.currentTarget.style.boxShadow = 'var(--shadow-lg, 0 10px 15px rgba(0,0,0,0.1))'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'var(--shadow, 0 1px 3px rgba(0,0,0,0.1))'
      }}
    >
      <div style={{ height: 6, background: gradient }} />
      <div style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: gradient,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: 18,
              fontWeight: 700,
              flexShrink: 0,
              boxShadow: '0 3px 8px rgba(0,0,0,0.15)'
            }}
          >
            {getInitials(client.name)}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary, #111827)', marginBottom: 2 }}>
              {client.name}
            </div>
            {client.company && (
              <div style={{ fontSize: 13, color: 'var(--text-secondary, #6B7280)' }}>
                {client.company}
              </div>
            )}
          </div>
          <StatusBadge status={client.status} type="client" />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {client.email && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary, #6B7280)' }}>
              <span style={{ fontSize: 14 }}>📧</span>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{client.email}</span>
            </div>
          )}
          {client.phone && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary, #6B7280)' }}>
              <span style={{ fontSize: 14 }}>📞</span>
              <span>{client.phone}</span>
            </div>
          )}
        </div>

        <div style={{
          marginTop: 14,
          paddingTop: 14,
          borderTop: '1px solid var(--border-color, #E5E7EB)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 13,
          color: 'var(--text-muted, #9CA3AF)'
        }}>
          <span>
            📁 {client.projectCount ?? 0} projects
          </span>
          <span style={{ fontSize: 16 }}>→</span>
        </div>
      </div>
    </div>
  )
}
