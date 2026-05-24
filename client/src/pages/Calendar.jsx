import { useState, useEffect, useMemo, useCallback } from 'react'
import axios from '../utils/axios'
import { formatDate } from '../utils/helpers'
import Modal from '../components/common/Modal'
import Loader from '../components/common/Loader'
import EmptyState from '../components/common/EmptyState'
import { toast } from '../components/common/Toast'
import { Calendar as BigCalendar, dateFnsLocalizer, Views } from 'react-big-calendar'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { enUS } from 'date-fns/locale'

const locales = { 'en-US': enUS }

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales
})

const statusColors = {
  todo: { bg: '#DBEAFE', border: '#3B82F6', text: '#1E40AF' },
  in_progress: { bg: '#FEF3C7', border: '#F59E0B', text: '#92400E' },
  review: { bg: '#E0E7FF', border: '#8B5CF6', text: '#3730A3' },
  completed: { bg: '#D1FAE5', border: '#10B981', text: '#065F46' }
}

function eventStyleGetter(event) {
  const sc = statusColors[event.status] || statusColors.todo
  return {
    style: {
      background: sc.bg,
      borderLeft: `4px solid ${sc.border}`,
      color: sc.text,
      borderRadius: 6,
      padding: '2px 6px',
      fontSize: 12,
      fontWeight: 600,
      border: 'none',
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
    }
  }
}

export default function Calendar() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [view, setView] = useState(Views.MONTH)
  const [date, setDate] = useState(new Date())

  useEffect(() => {
    fetchTasks()
  }, [])

  async function fetchTasks() {
    setLoading(true)
    try {
      const { data } = await axios.get('/tasks')
      setTasks(Array.isArray(data) ? data : data.data || data.tasks || [])
    } catch {
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  const events = useMemo(() =>
    tasks
      .filter((t) => t.dueDate)
      .map((t) => ({
        title: t.name || t.title,
        start: new Date(t.dueDate),
        end: new Date(t.dueDate),
        allDay: true,
        resource: t,
        status: t.status
      })),
    [tasks]
  )

  const handleSelectEvent = useCallback((event) => {
    setSelectedEvent(event.resource)
  }, [])

  const upcomingDeadlines = useMemo(() => {
    const now = new Date()
    const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    return tasks
      .filter((t) => t.dueDate && t.status !== 'completed' && new Date(t.dueDate) >= now && new Date(t.dueDate) <= weekLater)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
  }, [tasks])

  return (
    <div style={{ padding: 24, maxWidth: 1400, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'flex', alignItems: 'center', gap: 10, margin: 0 }}>
          📅 Calendar
        </h1>
      </div>

      {loading ? (
        <Loader size="lg" fullPage />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="card" style={{ padding: 16, borderRadius: 'var(--border-radius-lg)', background: 'var(--bg-card)', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', border: '1px solid var(--border-color)' }}>
            <BigCalendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              style={{ height: 600 }}
              view={view}
              onView={setView}
              date={date}
              onNavigate={setDate}
              onSelectEvent={handleSelectEvent}
              eventPropGetter={eventStyleGetter}
              views={[Views.MONTH, Views.WEEK, Views.DAY]}
              popup
              selectable
              drilldownView={Views.DAY}
            />
          </div>

          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              📋 Upcoming Deadlines (Next 7 Days)
            </h2>
            {upcomingDeadlines.length === 0 ? (
              <EmptyState icon="🎉" title="No Upcoming Deadlines" message="All caught up! No tasks due in the next 7 days." />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {upcomingDeadlines.map((task) => {
                  const daysLeft = Math.ceil((new Date(task.dueDate) - new Date()) / (1000 * 60 * 60 * 24))
                  return (
                    <div
                      key={task._id}
                      onClick={() => setSelectedEvent(task)}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '12px 16px', borderRadius: 10, background: 'var(--gray-50, #F9FAFB)',
                        border: '1px solid var(--border-color)', cursor: 'pointer',
                        transition: 'all 0.2s', gap: 12, flexWrap: 'wrap'
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--gray-100, #F3F4F6)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)' }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--gray-50, #F9FAFB)'; e.currentTarget.style.boxShadow = 'none' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                        <span style={{ fontSize: 16 }}>{daysLeft === 0 ? '🔥' : daysLeft === 1 ? '⚠️' : '📌'}</span>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{task.name || task.title}</span>
                        <span style={{
                          fontSize: 11, fontWeight: 600, padding: '2px 10px', borderRadius: 999,
                          background: statusColors[task.status]?.bg || '#F3F4F6',
                          color: statusColors[task.status]?.text || '#6B7280'
                        }}>
                          {(task.status || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Due: {formatDate(task.dueDate)}</span>
                        <span style={{
                          fontSize: 12, fontWeight: 700, padding: '2px 10px', borderRadius: 999,
                          background: daysLeft === 0 ? '#FEE2E2' : daysLeft <= 2 ? '#FEF3C7' : '#D1FAE5',
                          color: daysLeft === 0 ? '#DC2626' : daysLeft <= 2 ? '#92400E' : '#065F46'
                        }}>
                          {daysLeft === 0 ? 'Today' : `${daysLeft}d left`}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <Modal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.name || selectedEvent?.title || 'Task Detail'}
        size="md"
      >
        {selectedEvent && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 180 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>STATUS</div>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 999,
                  fontSize: 13, fontWeight: 600,
                  background: statusColors[selectedEvent.status]?.bg || '#F3F4F6',
                  color: statusColors[selectedEvent.status]?.text || '#6B7280'
                }}>
                  {selectedEvent.status === 'completed' ? '✅' : selectedEvent.status === 'in_progress' ? '🔄' : selectedEvent.status === 'review' ? '👁️' : '📋'}
                  {(selectedEvent.status || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                </span>
              </div>
              <div style={{ flex: 1, minWidth: 180 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>DUE DATE</div>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{formatDate(selectedEvent.dueDate)}</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>DESCRIPTION</div>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{selectedEvent.description || 'No description provided.'}</p>
            </div>
            {selectedEvent.project && (
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>PROJECT</div>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{selectedEvent.project?.name || selectedEvent.project}</span>
              </div>
            )}
            {selectedEvent.assignee && (
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>ASSIGNEE</div>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{selectedEvent.assignee?.name || selectedEvent.assignee}</span>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
