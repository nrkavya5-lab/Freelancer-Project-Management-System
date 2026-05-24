import { useState, useEffect, useCallback } from 'react'
import axios from '../utils/axios'
import { formatDate, getInitials, truncate } from '../utils/helpers'
import Modal from '../components/common/Modal'
import StatusBadge from '../components/common/StatusBadge'
import ConfirmDialog from '../components/common/ConfirmDialog'
import Loader from '../components/common/Loader'
import { toast } from '../components/common/Toast'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import SearchInput from '../components/common/SearchInput'

const COLUMNS = [
  { id: 'todo', label: 'To Do', icon: '📋', gradient: 'linear-gradient(135deg, #6366F1, #4F46E5)' },
  { id: 'in_progress', label: 'In Progress', icon: '🔄', gradient: 'linear-gradient(135deg, #F59E0B, #D97706)' },
  { id: 'review', label: 'Review', icon: '👀', gradient: 'linear-gradient(135deg, #8B5CF6, #7C3AED)' },
  { id: 'completed', label: 'Completed', icon: '✅', gradient: 'linear-gradient(135deg, #10B981, #059669)' }
]

const PRIORITY_STYLES = {
  low: { color: '#065F46', bg: '#D1FAE5', icon: '🟢' },
  medium: { color: '#92400E', bg: '#FEF3C7', icon: '🟡' },
  high: { color: '#991B1B', bg: '#FEE2E2', icon: '🔴' },
  urgent: { color: '#9D174D', bg: '#FCE7F3', icon: '🚨' }
}

const initialForm = {
  title: '',
  description: '',
  project: '',
  assignedTo: '',
  priority: 'medium',
  dueDate: '',
  status: 'todo'
}

export default function Tasks() {
  const [tasks, setTasks] = useState([])
  const [columns, setColumns] = useState({ todo: [], in_progress: [], review: [], completed: [] })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState('')
  const [projects, setProjects] = useState([])
  const [users, setUsers] = useState([])
  const [selectedTask, setSelectedTask] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [formData, setFormData] = useState(initialForm)
  const [formLoading, setFormLoading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [newChecklistItem, setNewChecklistItem] = useState('')

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (search) params.search = search
      if (projectFilter) params.project = projectFilter
      const [tasksRes, projectsRes, usersRes] = await Promise.all([
        axios.get('/tasks', { params }),
        axios.get('/projects'),
        axios.get('/users')
      ])
      setTasks(tasksRes.data)
      setProjects(projectsRes.data)
      setUsers(usersRes.data)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [search, projectFilter])

  useEffect(() => { fetchData() }, [fetchData])

  useEffect(() => {
    const cols = { todo: [], in_progress: [], review: [], completed: [] }
    const filtered = tasks.filter(t => {
      const matchSearch = !search || t.title?.toLowerCase().includes(search.toLowerCase())
      const matchProject = !projectFilter || t.project?._id === projectFilter || t.project === projectFilter
      return matchSearch && matchProject
    })
    filtered.forEach(t => {
      const status = t.status || 'todo'
      if (cols[status]) cols[status].push(t)
    })
    Object.keys(cols).forEach(k => {
      cols[k].sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
    })
    setColumns(cols)
  }, [tasks, search, projectFilter])

  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result
    if (!destination) return
    if (source.droppableId === destination.droppableId && source.index === destination.index) return

    const sourceCol = source.droppableId
    const destCol = destination.droppableId
    const newColumns = JSON.parse(JSON.stringify(columns))

    const [movedTask] = newColumns[sourceCol].splice(source.index, 1)
    movedTask.status = destCol
    newColumns[destCol].splice(destination.index, 0, movedTask)

    setColumns(newColumns)

    const updates = newColumns[destCol].map((t, i) => ({
      _id: t._id,
      status: destCol,
      order: i
    }))
    if (sourceCol !== destCol) {
      newColumns[sourceCol].forEach((t, i) => {
        updates.push({ _id: t._id, status: sourceCol, order: i })
      })
    }

    try {
      await axios.put('/tasks/reorder', { tasks: updates })
      toast.success('Task moved!')
    } catch (err) {
      toast.error('Failed to reorder tasks')
      fetchData()
    }
  }

  const openCreateForm = () => {
    setEditingTask(null)
    setFormData(initialForm)
    setShowForm(true)
  }

  const openEditForm = (task) => {
    setEditingTask(task)
    setFormData({
      title: task.title || '',
      description: task.description || '',
      project: task.project?._id || task.project || '',
      assignedTo: task.assignedTo?._id || task.assignedTo || '',
      priority: task.priority || 'medium',
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      status: task.status || 'todo'
    })
    setShowForm(true)
  }

  const handleFormChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    setFormLoading(true)
    try {
      if (editingTask) {
        await axios.put(`/tasks/${editingTask._id}`, formData)
        toast.success('Task updated')
      } else {
        await axios.post('/tasks', formData)
        toast.success('Task created')
      }
      handleCloseModal()
      fetchTasks()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save task')
    }
  }

  const handleDelete = async () => {
    try {
      await axios.delete(`/tasks/${confirmDelete._id}`)
      toast.success('Task deleted!')
      setConfirmDelete(null)
      setSelectedTask(null)
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete task')
    }
  }

  const toggleChecklistItem = async (taskId, itemId) => {
    try {
      const res = await axios.put(`/tasks/${taskId}/checklist/${itemId}`)
      setSelectedTask(res.data)
      setTasks(prev => prev.map(t => t._id === taskId ? res.data : t))
    } catch (err) {
      toast.error('Failed to update checklist item')
    }
  }

  const addChecklistItem = async () => {
    if (!newChecklistItem.trim() || !selectedTask) return
    try {
      const res = await axios.post(`/tasks/${selectedTask._id}/checklist`, { text: newChecklistItem.trim() })
      setSelectedTask(res.data)
      setTasks(prev => prev.map(t => t._id === selectedTask._id ? res.data : t))
      setNewChecklistItem('')
      toast.success('Checklist item added!')
    } catch (err) {
      toast.error('Failed to add checklist item')
    }
  }

  const openDetail = (task) => {
    setSelectedTask(task)
  }

  if (loading) return <Loader size="lg" fullPage />

  return (
    <div style={{ padding: '24px 32px', maxWidth: 1600, margin: '0 auto' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 28,
        flexWrap: 'wrap',
        gap: 16
      }}>
        <h1 style={{
          fontSize: 28,
          fontWeight: 800,
          color: 'var(--text-primary)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          margin: 0
        }}>
          <span style={{
            background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontSize: 32
          }}>✅</span>
          <span style={{
            background: 'linear-gradient(135deg, var(--text-primary), var(--primary-light))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>Task Board</span>
        </h1>
        <button
          onClick={openCreateForm}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '12px 24px',
            border: 'none',
            borderRadius: 12,
            background: 'linear-gradient(135deg, #4F46E5, #3730A3)',
            color: '#fff',
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(79,70,229,0.4)',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(79,70,229,0.5)' }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(79,70,229,0.4)' }}
        >
          <span style={{ fontSize: 18 }}>➕</span>
          New Task
        </button>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        marginBottom: 28,
        flexWrap: 'wrap'
      }}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search tasks..." />
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          style={{
            padding: '10px 16px',
            border: '1px solid var(--border-color)',
            borderRadius: 8,
            fontSize: 14,
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            outline: 'none',
            minWidth: 180,
            cursor: 'pointer'
          }}
        >
          <option value="">All Projects</option>
          {projects.map(p => (
            <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 20,
          overflowX: 'auto',
          paddingBottom: 8,
          minHeight: 'calc(100vh - 260px)'
        }}>
          {COLUMNS.map(col => (
            <div
              key={col.id}
              style={{
                background: 'var(--bg-secondary)',
                borderRadius: 16,
                border: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                minWidth: 280,
                maxHeight: 'calc(100vh - 260px)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
              }}
            >
              {/* Column Header */}
              <div style={{
                padding: '16px 18px 14px',
                borderBottom: '1px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    background: col.gradient,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 16,
                    boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
                  }}>{col.icon}</span>
                  <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>{col.label}</span>
                </div>
                <span style={{
                  background: 'var(--gray-100)',
                  color: 'var(--text-secondary)',
                  borderRadius: 20,
                  padding: '2px 10px',
                  fontSize: 12,
                  fontWeight: 700,
                  minWidth: 24,
                  textAlign: 'center'
                }}>{columns[col.id]?.length || 0}</span>
              </div>

              {/* Droppable Area */}
              <Droppable droppableId={col.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    style={{
                      padding: '8px 10px',
                      flex: 1,
                      overflowY: 'auto',
                      minHeight: 120,
                      background: snapshot.isDraggingOver ? 'rgba(79,70,229,0.04)' : 'transparent',
                      transition: 'background 0.2s ease',
                      borderRadius: '0 0 16px 16px'
                    }}
                  >
                    {columns[col.id]?.length === 0 && !snapshot.isDraggingOver && (
                      <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '40px 16px',
                        color: 'var(--text-muted)',
                        fontSize: 13,
                        gap: 8,
                        textAlign: 'center'
                      }}>
                        <span style={{ fontSize: 32, opacity: 0.5 }}>{col.icon}</span>
                        <span>No tasks yet</span>
                      </div>
                    )}
                    {columns[col.id]?.map((task, index) => (
                      <Draggable key={task._id} draggableId={task._id} index={index}>
                        {(provided, snapshot) => (
                          <TaskCard
                            task={task}
                            provided={provided}
                            snapshot={snapshot}
                            onClick={() => openDetail(task)}
                          />
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      {/* Task Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingTask(null) }}
        title={editingTask ? '✏️ Edit Task' : '➕ New Task'}
        size="lg"
        footer={
          <div style={{ display: 'flex', gap: 12, width: '100%', justifyContent: 'flex-end' }}>
            <button
              onClick={() => { setShowForm(false); setEditingTask(null) }}
              style={{
                padding: '10px 20px',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-card)',
                borderRadius: 8,
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 500,
                color: 'var(--text-primary)',
                transition: 'all 0.15s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--gray-50)' }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--bg-card)' }}
            >Cancel</button>
            <button
              onClick={handleFormSubmit}
              disabled={formLoading || !formData.title.trim()}
              style={{
                padding: '10px 24px',
                border: 'none',
                background: formLoading || !formData.title.trim()
                  ? 'var(--gray-400)'
                  : 'linear-gradient(135deg, #4F46E5, #3730A3)',
                borderRadius: 8,
                cursor: formLoading || !formData.title.trim() ? 'not-allowed' : 'pointer',
                fontSize: 14,
                fontWeight: 600,
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                transition: 'all 0.15s'
              }}
            >
              {formLoading ? (
                <span style={{
                  width: 16, height: 16,
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTop: '2px solid #fff',
                  borderRadius: '50%',
                  display: 'inline-block',
                  animation: 'spin 0.6s linear infinite'
                }} />
              ) : editingTask ? '✏️ Update' : '✅ Create'}
            </button>
          </div>
        }
      >
        <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
              Title <span style={{ color: '#EF4444' }}>*</span>
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleFormChange}
              placeholder="Enter task title"
              required
              style={{
                width: '100%',
                padding: '10px 14px',
                border: '1px solid var(--border-color)',
                borderRadius: 8,
                fontSize: 14,
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                outline: 'none',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = '#4F46E5'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(79,70,229,0.1)' }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.boxShadow = 'none' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleFormChange}
              placeholder="Enter task description"
              rows={3}
              style={{
                width: '100%',
                padding: '10px 14px',
                border: '1px solid var(--border-color)',
                borderRadius: 8,
                fontSize: 14,
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                outline: 'none',
                resize: 'vertical',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = '#4F46E5'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(79,70,229,0.1)' }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.boxShadow = 'none' }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Project</label>
              <select
                name="project"
                value={formData.project}
                onChange={handleFormChange}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  fontSize: 14,
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  cursor: 'pointer',
                  boxSizing: 'border-box'
                }}
              >
                <option value="">Select project</option>
                {projects.map(p => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Assigned To</label>
              <select
                name="assignedTo"
                value={formData.assignedTo}
                onChange={handleFormChange}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  fontSize: 14,
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  cursor: 'pointer',
                  boxSizing: 'border-box'
                }}
              >
                <option value="">Unassigned</option>
                {users.filter(u => u.role !== 'client').map(u => (
                  <option key={u._id} value={u._id}>{u.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Priority</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleFormChange}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  fontSize: 14,
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  cursor: 'pointer',
                  boxSizing: 'border-box'
                }}
              >
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
                <option value="urgent">🚨 Urgent</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Due Date</label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleFormChange}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  fontSize: 14,
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#4F46E5'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(79,70,229,0.1)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.boxShadow = 'none' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleFormChange}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  fontSize: 14,
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  cursor: 'pointer',
                  boxSizing: 'border-box'
                }}
              >
                <option value="todo">📋 To Do</option>
                <option value="in_progress">🔄 In Progress</option>
                <option value="review">👀 Review</option>
                <option value="completed">✅ Completed</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      {/* Task Detail Modal */}
      <Modal
        isOpen={!!selectedTask && !showForm}
        onClose={() => setSelectedTask(null)}
        title={selectedTask?.title ? truncate(selectedTask.title, 50) : ''}
        size="lg"
        footer={
          selectedTask ? (
            <div style={{ display: 'flex', gap: 12, width: '100%', justifyContent: 'space-between' }}>
              <button
                onClick={() => { setConfirmDelete(selectedTask) }}
                style={{
                  padding: '10px 20px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #EF4444, #DC2626)',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  transition: 'all 0.15s'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(239,68,68,0.4)' }}
                onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'none' }}
              >🗑️ Delete</button>
              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  onClick={() => { const t = selectedTask; setSelectedTask(null); openEditForm(t) }}
                  style={{
                    padding: '10px 20px',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-card)',
                    borderRadius: 8,
                    cursor: 'pointer',
                    fontSize: 14,
                    fontWeight: 500,
                    color: 'var(--text-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    transition: 'all 0.15s'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--gray-50)' }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--bg-card)' }}
                >✏️ Edit</button>
                <button
                  onClick={() => setSelectedTask(null)}
                  style={{
                    padding: '10px 24px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #4F46E5, #3730A3)',
                    borderRadius: 8,
                    cursor: 'pointer',
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#fff',
                    transition: 'all 0.15s'
                  }}
                >Close</button>
              </div>
            </div>
          ) : null
        }
      >
        {selectedTask && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Task Info Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 16,
              background: 'var(--gray-50)',
              borderRadius: 12,
              padding: 16
            }}>
              <div>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</span>
                <div style={{ marginTop: 4 }}><StatusBadge status={selectedTask.status} /></div>
              </div>
              <div>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Priority</span>
                <div style={{ marginTop: 4 }}>
                  {renderPriority(selectedTask.priority)}
                </div>
              </div>
              <div>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Project</span>
                <p style={{ margin: '4px 0 0', fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>
                  {selectedTask.project?.name || '—'}
                </p>
              </div>
              <div>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Assigned To</span>
                <p style={{ margin: '4px 0 0', fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  {selectedTask.assignedTo ? (
                    <>
                      <span style={{
                        width: 26, height: 26, borderRadius: '50%',
                        background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
                        color: '#fff', fontSize: 11, fontWeight: 700,
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center'
                      }}>{getInitials(selectedTask.assignedTo.name)}</span>
                      {selectedTask.assignedTo.name}
                    </>
                  ) : '—'}
                </p>
              </div>
              <div>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Due Date</span>
                <p style={{ margin: '4px 0 0', fontSize: 14, fontWeight: 500, color: selectedTask.dueDate && new Date(selectedTask.dueDate) < new Date() && selectedTask.status !== 'completed' ? '#EF4444' : 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>📅</span>
                  {selectedTask.dueDate ? formatDate(selectedTask.dueDate) : '—'}
                  {selectedTask.dueDate && new Date(selectedTask.dueDate) < new Date() && selectedTask.status !== 'completed' && (
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#EF4444' }}>OVERDUE</span>
                  )}
                </p>
              </div>
              <div>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Created</span>
                <p style={{ margin: '4px 0 0', fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>📆</span>
                  {formatDate(selectedTask.createdAt)}
                </p>
              </div>
            </div>

            {/* Description */}
            {selectedTask.description && (
              <div>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>📝</span> Description
                </h4>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                  {selectedTask.description}
                </p>
              </div>
            )}

            {/* Checklist */}
            <div>
              <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>✅</span> Checklist
                {selectedTask.checklist?.length > 0 && (
                  <span style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                    marginLeft: 4
                  }}>
                    ({selectedTask.checklist.filter(i => i.completed).length}/{selectedTask.checklist.length})
                  </span>
                )}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {selectedTask.checklist?.map((item, idx) => (
                  <div
                    key={item._id || idx}
                    onClick={() => toggleChecklistItem(selectedTask._id, item._id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 12px',
                      borderRadius: 8,
                      cursor: 'pointer',
                      background: item.completed ? 'rgba(16,185,129,0.08)' : 'var(--gray-50)',
                      transition: 'all 0.15s',
                      border: '1px solid',
                      borderColor: item.completed ? 'rgba(16,185,129,0.2)' : 'transparent'
                    }}
                    onMouseEnter={(e) => { if (!item.completed) e.currentTarget.style.background = 'var(--gray-100)' }}
                    onMouseLeave={(e) => { if (!item.completed) e.currentTarget.style.background = 'var(--gray-50)' }}
                  >
                    <span style={{
                      width: 20, height: 20,
                      borderRadius: 4,
                      border: `2px solid ${item.completed ? '#10B981' : 'var(--gray-300)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12,
                      background: item.completed ? '#10B981' : 'transparent',
                      color: '#fff',
                      flexShrink: 0,
                      transition: 'all 0.15s'
                    }}>
                      {item.completed ? '✓' : ''}
                    </span>
                    <span style={{
                      flex: 1,
                      fontSize: 14,
                      color: item.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                      textDecoration: item.completed ? 'line-through' : 'none',
                      transition: 'all 0.15s'
                    }}>{item.text}</span>
                  </div>
                ))}
                {(!selectedTask.checklist || selectedTask.checklist.length === 0) && (
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>No checklist items yet</p>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <input
                  type="text"
                  value={newChecklistItem}
                  onChange={(e) => setNewChecklistItem(e.target.value)}
                  placeholder="Add checklist item..."
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addChecklistItem() } }}
                  style={{
                    flex: 1,
                    padding: '10px 14px',
                    border: '1px solid var(--border-color)',
                    borderRadius: 8,
                    fontSize: 14,
                    background: 'var(--bg-secondary)',
                    color: 'var(--text-primary)',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#4F46E5'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(79,70,229,0.1)' }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.boxShadow = 'none' }}
                />
                <button
                  onClick={addChecklistItem}
                  disabled={!newChecklistItem.trim()}
                  style={{
                    padding: '10px 16px',
                    border: 'none',
                    background: newChecklistItem.trim()
                      ? 'linear-gradient(135deg, #4F46E5, #3730A3)'
                      : 'var(--gray-300)',
                    borderRadius: 8,
                    cursor: newChecklistItem.trim() ? 'pointer' : 'not-allowed',
                    color: '#fff',
                    fontWeight: 600,
                    fontSize: 14,
                    transition: 'all 0.15s',
                    whiteSpace: 'nowrap'
                  }}
                >Add</button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm Delete */}
      <ConfirmDialog
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${confirmDelete?.title}"? This action cannot be undone.`}
        confirmText="🗑️ Delete"
        confirmClass="danger"
      />
    </div>
  )
}

function TaskCard({ task, provided, snapshot, onClick }) {
  const priorityStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium
  const total = task.checklist?.length || 0
  const done = task.checklist?.filter(i => i.completed).length || 0
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed'

  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      onClick={onClick}
      style={{
        padding: '14px 16px',
        marginBottom: 8,
        background: snapshot.isDragging
          ? 'linear-gradient(135deg, #EEF2FF, #E0E7FF)'
          : 'var(--bg-card)',
        borderRadius: 12,
        border: '1px solid',
        borderColor: snapshot.isDragging ? 'var(--primary)' : 'var(--border-color)',
        boxShadow: snapshot.isDragging
          ? '0 8px 24px rgba(79,70,229,0.25)'
          : '0 1px 3px rgba(0,0,0,0.06)',
        cursor: 'grab',
        transition: 'all 0.2s ease',
        position: 'relative',
        overflow: 'hidden'
      }}
      onMouseEnter={(e) => {
        if (!snapshot.isDragging) {
          e.currentTarget.style.transform = 'translateY(-2px)'
          e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.1)'
          e.currentTarget.style.borderColor = 'var(--primary-light)'
        }
      }}
      onMouseLeave={(e) => {
        if (!snapshot.isDragging) {
          e.currentTarget.style.transform = 'translateY(0)'
          e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)'
          e.currentTarget.style.borderColor = 'var(--border-color)'
        }
      }}
    >
      {/* Priority bar */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: 4,
        height: '100%',
        background: priorityStyle.color,
        borderRadius: '12px 0 0 12px'
      }} />

      <div style={{ paddingLeft: 8 }}>
        {/* Title */}
        <h4 style={{
          margin: '0 0 10px',
          fontSize: 14,
          fontWeight: 700,
          color: 'var(--text-primary)',
          lineHeight: 1.4,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden'
        }}>{task.title}</h4>

        {/* Priority + Due Date */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '2px 8px',
            borderRadius: 6,
            fontSize: 11,
            fontWeight: 600,
            background: priorityStyle.bg,
            color: priorityStyle.color
          }}>
            {priorityStyle.icon} {task.priority?.charAt(0).toUpperCase() + task.priority?.slice(1)}
          </span>
          {task.dueDate && (
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 11,
              fontWeight: 500,
              color: isOverdue ? '#EF4444' : 'var(--text-muted)'
            }}>
              <span>📅</span>
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>

        {/* Footer: Assignee + Checklist */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {task.assignedTo ? (
            <span style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
              color: '#fff',
              fontSize: 11,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 4px rgba(79,70,229,0.25)',
              flexShrink: 0
            }} title={task.assignedTo.name}>
              {getInitials(task.assignedTo.name)}
            </span>
          ) : (
            <span style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              background: 'var(--gray-200)',
              color: 'var(--text-muted)',
              fontSize: 11,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>?</span>
          )}
          {total > 0 && (
            <span style={{
              fontSize: 11,
              fontWeight: 600,
              color: done === total ? '#059669' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: 4
            }}>
              {done}/{total} ✅
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

function renderPriority(priority) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.medium
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      padding: '4px 10px',
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 600,
      background: style.bg,
      color: style.color
    }}>
      {style.icon} {priority?.charAt(0).toUpperCase() + priority?.slice(1)}
    </span>
  )
}
