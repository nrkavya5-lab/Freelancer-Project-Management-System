import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from '../utils/axios'
import { formatCurrency, formatDate } from '../utils/helpers'
import Modal from '../components/common/Modal'
import StatusBadge from '../components/common/StatusBadge'
import ConfirmDialog from '../components/common/ConfirmDialog'
import Loader from '../components/common/Loader'
import { toast } from '../components/common/Toast'
import ProgressBar from '../components/projects/ProgressBar'

const tabs = ['Overview', 'Tasks', 'Files', 'Notes']

const priorityColors = {
  urgent: '#DC2626',
  high: '#F59E0B',
  medium: '#3B82F6',
  low: '#10B981'
}

const initialForm = {
  title: '', description: '', client: '', status: 'pending', priority: 'medium',
  budget: '', startDate: '', endDate: ''
}

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('Overview')
  const [editModal, setEditModal] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [submitting, setSubmitting] = useState(false)
  const [clients, setClients] = useState([])
  const [noteText, setNoteText] = useState('')
  const [notes, setNotes] = useState([])

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await axios.get(`/projects/${id}`)
      const p = data.data || data.project || data
      setProject(p)
      setTasks(p.tasks || data.tasks || [])
      setFiles(p.files || data.files || [])
      setNotes(p.notes ? (Array.isArray(p.notes) ? p.notes : []) : [])
    } catch (err) {
      toast.error('Failed to load project')
      navigate('/projects')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => { fetchData() }, [fetchData])

  const fetchClients = useCallback(async () => {
    try {
      const { data } = await axios.get('/clients', { params: { limit: 999 } })
      setClients(data.clients || data.data || data || [])
    } catch { /* ignore */ }
  }, [])

  const openEdit = async () => {
    if (!project) return
    await fetchClients()
    setForm({
      title: project.title || '',
      description: project.description || '',
      client: project.client?._id || project.client || '',
      status: project.status || 'pending',
      priority: project.priority || 'medium',
      budget: project.budget || '',
      startDate: project.startDate ? project.startDate.slice(0, 10) : '',
      endDate: project.endDate ? project.endDate.slice(0, 10) : ''
    })
    setEditModal(true)
  }

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) { toast.error('Title is required'); return }
    setSubmitting(true)
    try {
      const { data } = await axios.put(`/projects/${id}`, form)
      setProject(data.project || data)
      setEditModal(false)
      toast.success('✅ Project updated')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    try {
      await axios.delete(`/projects/${id}`)
      toast.success('🗑️ Project deleted')
      navigate('/projects')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete')
    }
  }

  const addNote = async () => {
    if (!noteText.trim()) return
    try {
      const { data } = await axios.post(`/projects/${id}/notes`, { text: noteText })
      setNotes(data.notes || data.data || [...notes, { text: noteText, createdAt: new Date().toISOString() }])
      setNoteText('')
      toast.success('📝 Note added')
    } catch (err) {
      toast.error('Failed to add note')
    }
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const formData = new FormData()
    formData.append('file', file)
    try {
      const { data } = await axios.post(`/projects/${id}/files`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setFiles(prev => [...prev, data.file || data])
      toast.success('📎 File uploaded')
    } catch (err) {
      toast.error('Failed to upload file')
    }
    e.target.value = ''
  }

  if (loading) return <Loader size="lg" fullPage />
  if (!project) return null

  const progress = project.progress ?? 0
  const priorityColor = priorityColors[project.priority] || '#6B7280'

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Overview':
        return (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
              <div className="card">
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: 'var(--text-primary, #111827)' }}>
                  ℹ️ Project Info
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { label: '👤 Client', value: project.client?.name || project.client || '—' },
                    { label: '📅 Start Date', value: formatDate(project.startDate) || '—' },
                    { label: '📅 End Date', value: formatDate(project.endDate) || '—' },
                    { label: '💰 Budget', value: formatCurrency(project.budget) }
                  ].map(item => (
                    <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border-color, #E5E7EB)' }}>
                      <span style={{ fontSize: 13, color: 'var(--text-muted, #9CA3AF)' }}>{item.label}</span>
                      <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary, #111827)' }}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card">
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: 'var(--text-primary, #111827)' }}>
                  📊 Progress
                </h3>
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                  <svg width="160" height="160" viewBox="0 0 160 160" style={{ margin: '0 auto 16px' }}>
                    <circle cx="80" cy="80" r="68" fill="none" stroke="var(--gray-200, #E5E7EB)" strokeWidth="10" />
                    <circle
                      cx="80" cy="80" r="68"
                      fill="none"
                      stroke={progress >= 70 ? '#10B981' : progress >= 30 ? '#F59E0B' : '#EF4444'}
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${(progress / 100) * 427.26} 427.26`}
                      transform="rotate(-90 80 80)"
                      style={{ transition: 'stroke-dasharray 1s ease' }}
                    />
                    <text x="80" y="80" textAnchor="middle" dominantBaseline="central" fontSize="32" fontWeight="700" fill="var(--text-primary, #111827)">
                      {Math.round(progress)}%
                    </text>
                  </svg>
                  <ProgressBar value={progress} size="lg" />
                </div>
              </div>
            </div>
            {project.description && (
              <div className="card">
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, color: 'var(--text-primary, #111827)' }}>
                  📄 Description
                </h3>
                <p style={{ fontSize: 14, color: 'var(--text-secondary, #6B7280)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                  {project.description}
                </p>
              </div>
            )}
          </div>
        )
      case 'Tasks':
        return (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
            {tasks.length === 0 ? (
              <div className="card text-center" style={{ padding: 48 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
                <div style={{ color: 'var(--text-muted, #9CA3AF)', marginBottom: 16 }}>No tasks for this project yet</div>
                <button className="btn btn-primary" onClick={() => navigate(`/tasks?project=${id}`)}>➕ Create Task</button>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
                  {tasks.map(task => (
                    <div key={task._id} className="card" style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px 20px',
                      gap: 16,
                      flexWrap: 'wrap',
                      transition: 'all 0.2s',
                      animation: 'fadeIn 0.3s ease'
                    }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary, #111827)', marginBottom: 4 }}>
                          {task.title}
                        </div>
                        <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-muted, #9CA3AF)' }}>
                          {task.assignedTo && <span>👤 {task.assignedTo.name || task.assignedTo}</span>}
                          {task.dueDate && <span>📅 {formatDate(task.dueDate)}</span>}
                        </div>
                      </div>
                      <StatusBadge status={task.status} type="task" />
                    </div>
                  ))}
                </div>
                <div style={{ textAlign: 'center' }}>
                  <button className="btn btn-outline" onClick={() => navigate(`/tasks?project=${id}`)}>
                    👁️ View All Tasks
                  </button>
                </div>
              </>
            )}
          </div>
        )
      case 'Files':
        return (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, color: 'var(--text-primary, #111827)' }}>
                📎 Upload File
              </h3>
              <input
                type="file"
                onChange={handleFileUpload}
                style={{
                  width: '100%',
                  padding: '40px 20px',
                  border: '2px dashed var(--border-color, #E5E7EB)',
                  borderRadius: 'var(--border-radius, 8px)',
                  background: 'var(--bg-secondary, #F9FAFB)',
                  cursor: 'pointer',
                  fontSize: 14,
                  color: 'var(--text-muted, #9CA3AF)',
                  textAlign: 'center'
                }}
                title="Click to upload a file"
              />
            </div>
            <div className="card">
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: 'var(--text-primary, #111827)' }}>
                📂 Attached Files ({files.length})
              </h3>
              {files.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted, #9CA3AF)' }}>
                  No files attached yet
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {files.map((file, i) => (
                    <div key={file._id || i} style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      background: 'var(--bg-secondary, #F9FAFB)',
                      borderRadius: 'var(--border-radius, 8px)',
                      transition: 'all 0.15s'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontSize: 20 }}>📄</span>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary, #111827)' }}>
                            {file.name || file.filename || `file-${i + 1}`}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted, #9CA3AF)' }}>
                            {file.size ? `${(file.size / 1024).toFixed(1)} KB` : ''} {file.createdAt ? `• ${formatDate(file.createdAt)}` : ''}
                          </div>
                        </div>
                      </div>
                      <a
                        href={file.url || file.path || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline"
                        style={{ textDecoration: 'none' }}
                      >
                        ⬇️ Download
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )
      case 'Notes':
        return (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, color: 'var(--text-primary, #111827)' }}>
                ✏️ Add Note
              </h3>
              <textarea
                className="form-textarea"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Write a note about this project..."
                rows={3}
                style={{ marginBottom: 12 }}
              />
              <button className="btn btn-primary" onClick={addNote} disabled={!noteText.trim()}>
                📝 Add Note
              </button>
            </div>
            <div className="card">
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: 'var(--text-primary, #111827)' }}>
                📋 Notes ({notes.length})
              </h3>
              {notes.length === 0 ? (
                <div style={{ color: 'var(--text-muted, #9CA3AF)', fontSize: 13, textAlign: 'center', padding: 24 }}>No notes yet</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {notes.map((note, i) => (
                    <div key={note._id || i} style={{
                      padding: 14,
                      background: 'var(--bg-secondary, #F9FAFB)',
                      borderRadius: 'var(--border-radius, 8px)',
                      borderLeft: '3px solid var(--primary, #4F46E5)'
                    }}>
                      <div style={{ fontSize: 14, color: 'var(--text-primary, #111827)', marginBottom: 6, whiteSpace: 'pre-wrap' }}>
                        {note.text || note}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted, #9CA3AF)' }}>
                        {formatDate(note.createdAt || note.date)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="page-container fade-in">
      <button
        className="btn btn-outline btn-sm"
        style={{ marginBottom: 16 }}
        onClick={() => navigate('/projects')}
      >
        ← Projects
      </button>

      <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: 24 }}>
        <div style={{ height: 6, background: `linear-gradient(90deg, ${priorityColor}, ${priorityColor}88)` }} />
        <div style={{ padding: 28 }}>
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary, #111827)', margin: 0 }}>
                  {project.title}
                </h1>
                <StatusBadge status={project.status} type="project" />
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 10px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 600,
                  background: `${priorityColor}18`,
                  color: priorityColor
                }}>
                  🔖 {project.priority ? project.priority.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()) : '—'}
                </span>
              </div>
              {project.client && (
                <div style={{ fontSize: 14, color: 'var(--text-secondary, #6B7280)' }}>
                  👤 Client: {project.client.name || project.client}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary btn-sm" onClick={openEdit}>✏️ Edit</button>
              <button className="btn btn-danger btn-sm" onClick={() => setConfirmOpen(true)}>🗑️ Delete</button>
            </div>
          </div>
        </div>
      </div>

      <div className="tabs">
        {tabs.map(tab => (
          <button
            key={tab}
            className={`tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'Overview' && '📊 '}
            {tab === 'Tasks' && '📋 '}
            {tab === 'Files' && '📎 '}
            {tab === 'Notes' && '📝 '}
            {tab}
          </button>
        ))}
      </div>

      {renderTabContent()}

      <Modal
        isOpen={editModal}
        onClose={() => setEditModal(false)}
        title="✏️ Edit Project"
        size="md"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setEditModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleUpdate} disabled={submitting}>
              {submitting ? '⏳ Saving...' : '💾 Save Changes'}
            </button>
          </>
        }
      >
        <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Title *</label>
            <input className="form-input" name="title" value={form.title} onChange={handleChange} />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Description</label>
            <textarea className="form-textarea" name="description" value={form.description} onChange={handleChange} rows={3} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Client</label>
              <select className="form-select" name="client" value={form.client} onChange={handleChange}>
                <option value="">Select client...</option>
                {clients.map(c => (
                  <option key={c._id} value={c._id}>{c.name}{c.company ? ` (${c.company})` : ''}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Status</label>
              <select className="form-select" name="status" value={form.status} onChange={handleChange}>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="on_hold">On Hold</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Priority</label>
              <select className="form-select" name="priority" value={form.priority} onChange={handleChange}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Budget</label>
              <input className="form-input" name="budget" value={form.budget} onChange={handleChange} type="number" min="0" step="0.01" />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Start Date</label>
              <input className="form-input" name="startDate" value={form.startDate} onChange={handleChange} type="date" />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">End Date</label>
              <input className="form-input" name="endDate" value={form.endDate} onChange={handleChange} type="date" />
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete Project"
        message="Are you sure you want to delete this project? This action cannot be undone."
        confirmText="🗑️ Delete"
        confirmClass="danger"
      />
    </div>
  )
}
