import { useState, useEffect, useCallback, useRef } from 'react'
import axios from '../utils/axios'
import { formatDate } from '../utils/helpers'
import DataTable from '../components/common/DataTable'
import Pagination from '../components/common/Pagination'
import Loader from '../components/common/Loader'
import EmptyState from '../components/common/EmptyState'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { toast } from '../components/common/Toast'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

function formatDuration(minutes) {
  if (!minutes || minutes <= 0) return '0m'
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

function elapsedMinutes(startTime) {
  if (!startTime) return 0
  const start = new Date(startTime).getTime()
  const now = Date.now()
  return Math.floor((now - start) / 60000)
}

export default function TimeTracking() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTimer, setActiveTimer] = useState(null)
  const [projects, setProjects] = useState([])
  const [tasks, setTasks] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [reportPeriod, setReportPeriod] = useState('daily')
  const [reportData, setReportData] = useState([])
  const [reportTotal, setReportTotal] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const timerRef = useRef(null)

  const [startForm, setStartForm] = useState({
    project: '',
    task: '',
    description: ''
  })

  const [manualForm, setManualForm] = useState({
    project: '',
    task: '',
    description: '',
    date: new Date().toISOString().slice(0, 10),
    startTime: '',
    endTime: '',
    duration: ''
  })

  const fetchEntries = useCallback(async () => {
    setLoading(true)
    try {
      const res = await axios.get('/time', { params: { page, limit: 15 } })
      const data = res.data.timeEntries || res.data.entries || res.data.data || res.data.results || res.data || []
      setEntries(data)
      setTotalPages(res.data.totalPages || res.data.pages || 1)
      setTotalItems(res.data.total || res.data.totalItems || 0)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load time entries')
    } finally {
      setLoading(false)
    }
  }, [page])

  const fetchActiveTimer = useCallback(async () => {
    try {
      const res = await axios.get('/time/active')
      const timer = res.data.timeEntry || res.data.entry || res.data.data || res.data
      if (timer && timer._id) {
        setActiveTimer(timer)
        setElapsed(elapsedMinutes(timer.startTime))
      } else {
        setActiveTimer(null)
        setElapsed(0)
      }
    } catch {
      setActiveTimer(null)
      setElapsed(0)
    }
  }, [])

  const fetchProjects = useCallback(async () => {
    try {
      const res = await axios.get('/projects', { params: { limit: 200 } })
      setProjects(res.data.projects || res.data.data || res.data.results || res.data || [])
    } catch {}
  }, [])

  const fetchTasks = useCallback(async (projectId) => {
    if (!projectId) { setTasks([]); return }
    try {
      const res = await axios.get('/tasks', { params: { project: projectId, limit: 200 } })
      setTasks(res.data.tasks || res.data.data || res.data.results || res.data || [])
    } catch {}
  }, [])

  const fetchReport = useCallback(async () => {
    try {
      const res = await axios.get('/time/report', { params: { period: reportPeriod } })
      const data = res.data.report || res.data.data || res.data || []
      setReportData(data)
      const total = data.reduce((s, d) => s + (d.hours || d.minutes || 0), 0)
      setReportTotal(total)
    } catch {}
  }, [reportPeriod])

  useEffect(() => { fetchEntries(); fetchActiveTimer(); fetchProjects(); fetchReport() }, [fetchEntries, fetchActiveTimer, fetchProjects, fetchReport])

  useEffect(() => {
    if (activeTimer) {
      timerRef.current = setInterval(() => {
        setElapsed(elapsedMinutes(activeTimer.startTime))
      }, 1000)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [activeTimer])

  const handleStartTimer = async () => {
    if (!startForm.project) { toast.warning('Please select a project'); return }
    try {
      await axios.post('/time/start', startForm)
      toast.success('Timer started ⏱️')
      setStartForm({ project: '', task: '', description: '' })
      fetchActiveTimer()
      fetchEntries()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start timer')
    }
  }

  const handleStopTimer = async () => {
    if (!activeTimer) return
    try {
      await axios.put(`/time/stop/${activeTimer._id}`)
      toast.success('Timer stopped ⏹️')
      setActiveTimer(null)
      setElapsed(0)
      fetchEntries()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to stop timer')
    }
  }

  const handleAddManual = async () => {
    if (!manualForm.project) { toast.warning('Please select a project'); return }
    if (!manualForm.description) { toast.warning('Please enter a description'); return }
    if (!manualForm.startTime || !manualForm.endTime) { toast.warning('Please enter start and end time'); return }
    try {
      await axios.post('/time/manual', manualForm)
      toast.success('Time entry added 📝')
      setManualForm({
        project: '', task: '', description: '', date: new Date().toISOString().slice(0, 10),
        startTime: '', endTime: '', duration: ''
      })
      fetchEntries()
      fetchReport()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add time entry')
    }
  }

  const handleDeleteEntry = async () => {
    if (!deleteTarget) return
    try {
      await axios.delete(`/time/${deleteTarget._id}`)
      toast.success('Time entry deleted 🗑️')
      setDeleteTarget(null)
      fetchEntries()
      fetchReport()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete time entry')
    }
  }

  const handleProjectChange = (value, isStart = true) => {
    if (isStart) {
      setStartForm(prev => ({ ...prev, project: value, task: '' }))
    } else {
      setManualForm(prev => ({ ...prev, project: value, task: '' }))
    }
    fetchTasks(value)
  }

  const formatChartLabel = (item) => {
    if (reportPeriod === 'daily') {
      const d = new Date(item.date || item.name || item.label)
      return isNaN(d.getTime()) ? (item.label || item.name || '') : formatDate(d)
    }
    if (reportPeriod === 'weekly') return item.label || item.name || `Week ${item.week || ''}`
    return item.label || item.name || ''
  }

  const columns = [
    {
      key: 'date',
      label: 'Date',
      sortable: true,
      render: (val, row) => (
        <span style={{ fontWeight: 500, color: 'var(--text-primary, #111827)' }}>
          {formatDate(val || row.createdAt || row.startTime) || '—'}
        </span>
      )
    },
    {
      key: 'project',
      label: 'Project',
      sortable: true,
      render: (val) => (
        <span style={{ color: 'var(--text-secondary, #6B7280)' }}>
          {val?.title || val || '—'}
        </span>
      )
    },
    {
      key: 'task',
      label: 'Task',
      sortable: true,
      render: (val) => (
        <span style={{ color: 'var(--text-secondary, #6B7280)' }}>
          {val?.title || val || '—'}
        </span>
      )
    },
    {
      key: 'description',
      label: 'Description',
      sortable: false,
      render: (val) => (
        <span style={{ color: 'var(--text-primary, #111827)', maxWidth: 200, display: 'inline-block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {val || '—'}
        </span>
      )
    },
    {
      key: 'duration',
      label: 'Duration',
      sortable: true,
      render: (val, row) => (
        <span style={{
          fontWeight: 700,
          fontFamily: 'monospace',
          fontSize: 14,
          color: val || row.minutes || row.durationMinutes ? 'var(--primary, #4F46E5)' : 'var(--text-muted, #9CA3AF)'
        }}>
          {formatDuration(val || row.minutes || row.durationMinutes || 0)}
        </span>
      )
    },
    {
      key: 'billable',
      label: 'Billable',
      sortable: true,
      render: (val) => (
        <span style={{ fontSize: 18 }}>
          {val ? '✅' : '❌'}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={(e) => { e.stopPropagation(); setDeleteTarget(row) }} title="Delete"
            style={{
              width: 32, height: 32, border: 'none', background: 'transparent',
              borderRadius: 8, cursor: 'pointer', fontSize: 16, color: '#EF4444',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.15s'
            }}
          >🗑️</button>
        </div>
      )
    }
  ]

  const reportColumns = [
    { key: 'label', label: reportPeriod === 'daily' ? 'Date' : reportPeriod === 'weekly' ? 'Week' : 'Month', sortable: true },
    { key: 'hours', label: 'Hours', sortable: true },
    { key: 'entries', label: 'Entries', sortable: true }
  ]

  return (
    <div>
      <div style={{
        background: 'linear-gradient(135deg, #6D28D9, #8B5CF6)',
        borderRadius: 'var(--border-radius-lg, 16px)',
        padding: '28px 32px',
        marginBottom: 28,
        boxShadow: '0 8px 32px rgba(109,40,217,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
            ⏱️ Time Tracking
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: 'rgba(255,255,255,0.75)' }}>
            Track time spent on projects and tasks
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 24, gridTemplateColumns: '1fr 1fr', marginBottom: 28 }}>
        <div style={{
          background: 'linear-gradient(135deg, #ECFDF5, #D1FAE5)',
          borderRadius: 'var(--border-radius-lg, 14px)',
          padding: 24,
          border: '1px solid #A7F3D0',
          boxShadow: '0 4px 16px rgba(5,150,105,0.1)'
        }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 700, color: '#065F46', display: 'flex', alignItems: 'center', gap: 8 }}>
            {activeTimer ? '⏳ Active Timer' : '▶️ Start Timer'}
          </h3>
          {activeTimer ? (
            <div>
              <div style={{
                textAlign: 'center',
                padding: '16px',
                background: 'rgba(255,255,255,0.7)',
                borderRadius: 'var(--border-radius, 10px)',
                marginBottom: 16
              }}>
                <div style={{
                  fontSize: 48,
                  fontWeight: 900,
                  fontFamily: 'monospace',
                  background: 'linear-gradient(135deg, #059669, #10B981)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  letterSpacing: '0.05em',
                  lineHeight: 1.2
                }}>
                  {String(Math.floor(elapsed / 60)).padStart(2, '0')}h {String(elapsed % 60).padStart(2, '0')}m
                </div>
                <div style={{
                  display: 'inline-block',
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  background: '#059669',
                  marginRight: 8,
                  animation: 'pulse-dot 1.5s ease-in-out infinite'
                }} />
                <span style={{ fontSize: 14, color: '#065F46', fontWeight: 500 }}>Running</span>
              </div>
              <div style={{ fontSize: 14, color: '#065F46', marginBottom: 16, textAlign: 'center' }}>
                <div style={{ fontWeight: 600 }}>{activeTimer.project?.name || 'Project'}</div>
                {activeTimer.description && <div style={{ color: '#047857', marginTop: 2 }}>📝 {activeTimer.description}</div>}
              </div>
              <button onClick={handleStopTimer}
                style={{
                  width: '100%',
                  padding: '14px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #DC2626, #EF4444)',
                  borderRadius: 'var(--border-radius, 10px)',
                  cursor: 'pointer',
                  fontSize: 16,
                  fontWeight: 700,
                  color: '#fff',
                  transition: 'all 0.2s',
                  boxShadow: '0 4px 14px rgba(220,38,38,0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(220,38,38,0.45)' }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(220,38,38,0.35)' }}
              >⏹️ Stop Timer</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#047857', marginBottom: 4 }}>
                  📋 Project <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <select value={startForm.project} onChange={(e) => handleProjectChange(e.target.value, true)}
                  style={{
                    width: '100%', padding: '10px 14px', border: '1px solid #A7F3D0',
                    borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: '#fff',
                    color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
                  }}
                >
                  <option value="">Select project...</option>
                  {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#047857', marginBottom: 4 }}>
                  🎯 Task (optional)
                </label>
                <select value={startForm.task} onChange={(e) => setStartForm(prev => ({ ...prev, task: e.target.value }))}
                  style={{
                    width: '100%', padding: '10px 14px', border: '1px solid #A7F3D0',
                    borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: '#fff',
                    color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
                  }}
                >
                  <option value="">No task</option>
                  {tasks.map(t => <option key={t._id} value={t._id}>{t.title}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#047857', marginBottom: 4 }}>
                  📝 Description
                </label>
                <input type="text" value={startForm.description} onChange={(e) => setStartForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="What are you working on?"
                  style={{
                    width: '100%', padding: '10px 14px', border: '1px solid #A7F3D0',
                    borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: '#fff',
                    color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
                  }}
                />
              </div>
              <button onClick={handleStartTimer}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #059669, #10B981)',
                  borderRadius: 'var(--border-radius, 10px)',
                  cursor: 'pointer',
                  fontSize: 15,
                  fontWeight: 700,
                  color: '#fff',
                  transition: 'all 0.2s',
                  boxShadow: '0 4px 14px rgba(5,150,105,0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  marginTop: 4
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(5,150,105,0.45)' }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(5,150,105,0.35)' }}
              >▶️ Start Timer</button>
            </div>
          )}
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #EEF2FF, #E0E7FF)',
          borderRadius: 'var(--border-radius-lg, 14px)',
          padding: 24,
          border: '1px solid #C7D2FE',
          boxShadow: '0 4px 16px rgba(79,70,229,0.1)'
        }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 700, color: '#3730A3', display: 'flex', alignItems: 'center', gap: 8 }}>
            📝 Manual Entry
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#4338CA', marginBottom: 4 }}>
                📋 Project <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <select value={manualForm.project} onChange={(e) => handleProjectChange(e.target.value, false)}
                style={{
                  width: '100%', padding: '10px 14px', border: '1px solid #C7D2FE',
                  borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: '#fff',
                  color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
                }}
              >
                <option value="">Select project...</option>
                {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#4338CA', marginBottom: 4 }}>
                🎯 Task (optional)
              </label>
              <select value={manualForm.task} onChange={(e) => setManualForm(prev => ({ ...prev, task: e.target.value }))}
                style={{
                  width: '100%', padding: '10px 14px', border: '1px solid #C7D2FE',
                  borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: '#fff',
                  color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
                }}
              >
                <option value="">No task</option>
                {tasks.map(t => <option key={t._id} value={t._id}>{t.title}</option>)}
              </select>
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#4338CA', marginBottom: 4 }}>
                📝 Description <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input type="text" value={manualForm.description} onChange={(e) => setManualForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="What did you work on?"
                style={{
                  width: '100%', padding: '10px 14px', border: '1px solid #C7D2FE',
                  borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: '#fff',
                  color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#4338CA', marginBottom: 4 }}>
                📅 Date
              </label>
              <input type="date" value={manualForm.date} onChange={(e) => setManualForm(prev => ({ ...prev, date: e.target.value }))}
                style={{
                  width: '100%', padding: '10px 14px', border: '1px solid #C7D2FE',
                  borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: '#fff',
                  color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#4338CA', marginBottom: 4 }}>▶️ Start Time</label>
              <input type="time" value={manualForm.startTime} onChange={(e) => setManualForm(prev => ({ ...prev, startTime: e.target.value }))}
                style={{
                  width: '100%', padding: '10px 14px', border: '1px solid #C7D2FE',
                  borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: '#fff',
                  color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#4338CA', marginBottom: 4 }}>⏹️ End Time</label>
              <input type="time" value={manualForm.endTime} onChange={(e) => setManualForm(prev => ({ ...prev, endTime: e.target.value }))}
                style={{
                  width: '100%', padding: '10px 14px', border: '1px solid #C7D2FE',
                  borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: '#fff',
                  color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
                }}
              />
            </div>
          </div>
          <button onClick={handleAddManual}
            style={{
              width: '100%',
              padding: '12px',
              border: 'none',
              background: 'linear-gradient(135deg, #4F46E5, #3730A3)',
              borderRadius: 'var(--border-radius, 10px)',
              cursor: 'pointer',
              fontSize: 15,
              fontWeight: 700,
              color: '#fff',
              transition: 'all 0.2s',
              boxShadow: '0 4px 14px rgba(79,70,229,0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              marginTop: 16
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(79,70,229,0.45)' }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(79,70,229,0.35)' }}
          >➕ Add Entry</button>
        </div>
      </div>

      <div style={{
        background: 'var(--bg-card, #fff)',
        borderRadius: 'var(--border-radius-lg, 14px)',
        padding: 24,
        boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
        border: '1px solid var(--border-color, #E5E7EB)',
        marginBottom: 28
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--text-primary, #111827)', display: 'flex', alignItems: 'center', gap: 8 }}>
            📊 Time Report
          </h3>
          <div style={{ display: 'flex', gap: 8 }}>
            {['daily', 'weekly', 'monthly'].map(p => (
              <button key={p} onClick={() => setReportPeriod(p)}
                style={{
                  padding: '6px 18px',
                  border: 'none',
                  borderRadius: 999,
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: reportPeriod === p ? 700 : 500,
                  background: reportPeriod === p
                    ? 'linear-gradient(135deg, #6D28D9, #8B5CF6)'
                    : 'var(--gray-100, #F3F4F6)',
                  color: reportPeriod === p ? '#fff' : 'var(--text-secondary, #6B7280)',
                  transition: 'all 0.2s',
                  boxShadow: reportPeriod === p ? '0 4px 12px rgba(109,40,217,0.35)' : 'none'
                }}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {reportData.length > 0 ? (
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reportData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color, #E5E7EB)" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--text-muted, #9CA3AF)' }} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--text-muted, #9CA3AF)' }} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-card, #fff)',
                    border: '1px solid var(--border-color, #E5E7EB)',
                    borderRadius: 8,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                  formatter={(val) => [`${Number(val).toFixed(1)}h`, 'Hours']}
                />
                <Bar dataKey="hours" name="Hours"
                  fill="url(#timeGradient)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={40}
                />
                <defs>
                  <linearGradient id="timeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#6D28D9" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted, #9CA3AF)' }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>📊</div>
            <p style={{ margin: 0, fontSize: 14 }}>No report data available yet. Start tracking time!</p>
          </div>
        )}

        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 32,
          marginTop: 16,
          padding: '12px 20px',
          background: 'var(--gray-50, #F9FAFB)',
          borderRadius: 'var(--border-radius, 10px)'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted, #9CA3AF)', fontWeight: 500 }}>Total Hours</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#6D28D9' }}>{reportTotal.toFixed(1)}h</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted, #9CA3AF)', fontWeight: 500 }}>Entries</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#6D28D9' }}>{reportData.length}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted, #9CA3AF)', fontWeight: 500 }}>Period</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#6D28D9' }}>{reportPeriod}</div>
          </div>
        </div>
      </div>

      <div style={{
        background: 'var(--bg-card, #fff)',
        borderRadius: 'var(--border-radius-lg, 14px)',
        padding: 24,
        boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
        border: '1px solid var(--border-color, #E5E7EB)'
      }}>
        <h3 style={{ margin: '0 0 20px', fontSize: 18, fontWeight: 700, color: 'var(--text-primary, #111827)', display: 'flex', alignItems: 'center', gap: 8 }}>
          📋 Time Log
        </h3>
        <DataTable
          columns={columns}
          data={entries}
          loading={loading}
          emptyMessage="No time entries yet. Start tracking or add a manual entry! ⏱️"
        />
        <Pagination page={page} totalPages={totalPages} totalItems={totalItems} onPageChange={setPage} />
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteEntry}
        title="Delete Time Entry?"
        message="Are you sure you want to delete this time entry? This action cannot be undone."
        confirmText="🗑️ Delete"
        confirmClass="danger"
      />

      <style>{`
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1) }
          50% { opacity: 0.5; transform: scale(0.8) }
        }
      `}</style>
    </div>
  )
}
