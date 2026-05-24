import { formatDate } from '../../utils/helpers'
import StatusBadge from '../common/StatusBadge'

const statusBarColor = {
  pending: { bg: '#FEF3C7', fill: '#F59E0B' },
  in_progress: { bg: '#DBEAFE', fill: '#3B82F6' },
  completed: { bg: '#D1FAE5', fill: '#10B981' },
  on_hold: { bg: '#FEE2E2', fill: '#EF4444' }
}

function getProgress(project) {
  if (!project.totalTasks || project.totalTasks === 0) return 0
  return Math.round((project.completedTasks || 0) / project.totalTasks * 100)
}

export default function ProjectView({ project }) {
  const progress = getProgress(project)
  const sc = statusBarColor[project.status] || { bg: '#F3F4F6', fill: '#6B7280' }

  return (
    <div
      key={project._id}
      style={{
        padding: 20, borderRadius: 12,
        background: 'var(--gray-50, #F9FAFB)',
        border: '1px solid var(--border-color)',
        transition: 'all 0.2s'
      }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)' }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{project.name}</h3>
        <StatusBadge status={project.status} type="project" />
      </div>

      {project.description && (
        <p style={{
          margin: '0 0 12px', fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'
        }}>
          {project.description}
        </p>
      )}

      <div style={{ marginBottom: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
          <span style={{ color: 'var(--text-muted)' }}>Progress</span>
          <span style={{ color: sc.fill }}>{progress}%</span>
        </div>
        <div style={{ height: 8, background: sc.bg, borderRadius: 999, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress}%`, background: sc.fill, borderRadius: 999, transition: 'width 0.5s ease' }} />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)' }}>
        <span>📅 {formatDate(project.startDate)}</span>
        {project.endDate && <span>🏁 {formatDate(project.endDate)}</span>}
      </div>
    </div>
  )
}
