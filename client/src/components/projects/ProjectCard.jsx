import { formatCurrency, formatDate } from '../../utils/helpers'
import StatusBadge from '../common/StatusBadge'
import ProgressBar from './ProgressBar'

const priorityBorders = {
  urgent: '#DC2626',
  high: '#F59E0B',
  medium: '#3B82F6',
  low: '#10B981'
}

export default function ProjectCard({ project, onClick }) {
  const borderColor = priorityBorders[project.priority] || '#E5E7EB'

  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--bg-card, #fff)',
        borderRadius: 'var(--border-radius-lg, 12px)',
        border: '1px solid var(--border-color, #E5E7EB)',
        borderLeft: `4px solid ${borderColor}`,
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
      <div style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary, #111827)', marginBottom: 4 }}>
              {project.title}
            </div>
            {project.client && (
              <div style={{ fontSize: 13, color: 'var(--text-secondary, #6B7280)' }}>
                👤 {project.client.name || project.client}
              </div>
            )}
          </div>
          <StatusBadge status={project.status} type="project" />
        </div>

        <div style={{ marginBottom: 12 }}>
          <ProgressBar value={project.progress ?? 0} size="sm" />
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 12,
          fontSize: 13,
          color: 'var(--text-secondary, #6B7280)'
        }}>
          <span>💰 {formatCurrency(project.budget)}</span>
          <span>
            📅 {formatDate(project.startDate)} – {formatDate(project.endDate)}
          </span>
        </div>

        <div style={{
          marginTop: 12,
          paddingTop: 12,
          borderTop: '1px solid var(--border-color, #E5E7EB)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 12,
          color: 'var(--text-muted, #9CA3AF)'
        }}>
          <span>
            🔖 {project.priority ? project.priority.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()) : '—'}
          </span>
          <span style={{ fontSize: 16 }}>→</span>
        </div>
      </div>
    </div>
  )
}
