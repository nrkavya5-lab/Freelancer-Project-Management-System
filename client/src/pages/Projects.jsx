import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../utils/axios'
import { formatCurrency, formatDate } from '../utils/helpers'
import Modal from '../components/common/Modal'
import Pagination from '../components/common/Pagination'
import SearchInput from '../components/common/SearchInput'
import StatusBadge from '../components/common/StatusBadge'
import ConfirmDialog from '../components/common/ConfirmDialog'
import Loader from '../components/common/Loader'
import EmptyState from '../components/common/EmptyState'
import { toast } from '../components/common/Toast'
import ProjectCard from '../components/projects/ProjectCard'

const initialForm = {
  title: '', description: '', client: '', status: 'pending', priority: 'medium',
  budget: '', startDate: '', endDate: ''
}

export default function Projects() {
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [submitting, setSubmitting] = useState(false)
  const [clients, setClients] = useState([])
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleteId, setDeleteId] = useState(null)

  const fetchProjects = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 12 }
      if (search) params.search = search
      if (statusFilter) params.status = statusFilter
      if (priorityFilter) params.priority = priorityFilter
      const { data } = await axios.get('/projects', { params })
      setProjects(data.projects || data.data || data)
      setTotalPages(data.totalPages || 1)
      setTotalItems(data.total || data.count || data.totalItems || 0)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load projects')
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter, priorityFilter, page])

  useEffect(() => { fetchProjects() }, [fetchProjects])
  useEffect(() => { setPage(1) }, [search, statusFilter, priorityFilter])

  const fetchClients = useCallback(async () => {
    try {
      const { data } = await axios.get('/clients', { params: { limit: 999 } })
      setClients(data.clients || data.data || data || [])
    } catch { /* ignore */ }
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(initialForm)
    fetchClients()
    setModalOpen(true)
  }

  const openEdit = async (project) => {
    setEditing(project)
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
    setModalOpen(true)
  }

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) { toast.error('Title is required'); return }
    setSubmitting(true)
    try {
      if (editing) {
        await axios.put(`/projects/${editing._id}`, form)
        toast.success('✅ Project updated successfully')
      } else {
        await axios.post('/projects', form)
        toast.success('✅ Project created successfully')
      }
      setModalOpen(false)
      fetchProjects()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save project')
    } finally {
      setSubmitting(false)
    }
  }

  const confirmDelete = (id) => {
    setDeleteId(id)
    setConfirmOpen(true)
  }

  const handleDelete = async () => {
    try {
      await axios.delete(`/projects/${deleteId}`)
      toast.success('🗑️ Project deleted')
      fetchProjects()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete project')
    }
  }

  return (
    <div className="page-container fade-in">
      <div className="flex-between" style={{ marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <h1 className="page-title" style={{ margin: 0 }}>📁 Projects</h1>
        <button className="btn btn-primary" onClick={openCreate}>
          ➕ New Project
        </button>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search projects..." />
          <select
            className="form-select"
            style={{ width: 150 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="on_hold">On Hold</option>
          </select>
          <select
            className="form-select"
            style={{ width: 150 }}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Loader size="lg" />
      ) : projects.length === 0 ? (
        <EmptyState
          icon="📁"
          title="No projects found"
          message={search || statusFilter || priorityFilter ? 'Try adjusting your filters' : 'Create your first project to get started'}
          action={!search && !statusFilter && !priorityFilter ? { label: '➕ New Project', onClick: openCreate } : undefined}
        />
      ) : (
        <>
          <div className="grid grid-3" style={{ animation: 'fadeIn 0.4s ease' }}>
            {projects.map(project => (
              <ProjectCard
                key={project._id}
                project={project}
                onClick={() => navigate(`/projects/${project._id}`)}
                onEdit={() => openEdit(project)}
                onDelete={() => confirmDelete(project._id)}
              />
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={totalItems}
            onPageChange={setPage}
          />
        </>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? '✏️ Edit Project' : '➕ New Project'}
        size="md"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting} style={{ opacity: submitting ? 0.7 : 1 }}>
              {submitting ? '⏳ Saving...' : editing ? '💾 Update Project' : '✅ Create Project'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Title *</label>
            <input className="form-input" name="title" value={form.title} onChange={handleChange} placeholder="Project title" />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Description</label>
            <textarea className="form-textarea" name="description" value={form.description} onChange={handleChange} placeholder="Project description..." rows={3} />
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
              <input className="form-input" name="budget" value={form.budget} onChange={handleChange} type="number" min="0" step="0.01" placeholder="0.00" />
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
