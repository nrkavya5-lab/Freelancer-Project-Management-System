import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from '../utils/axios'
import { formatCurrency, formatDate, getInitials } from '../utils/helpers'
import Modal from '../components/common/Modal'
import DataTable from '../components/common/DataTable'
import StatusBadge from '../components/common/StatusBadge'
import ConfirmDialog from '../components/common/ConfirmDialog'
import Loader from '../components/common/Loader'
import { toast } from '../components/common/Toast'
import ProgressBar from '../components/projects/ProgressBar'

const tabs = ['Overview', 'Projects', 'Payments', 'Notes']

const statusGradients = {
  active: 'linear-gradient(135deg, #10B981, #059669)',
  inactive: 'linear-gradient(135deg, #9CA3AF, #6B7280)'
}

const initialForm = {
  name: '', email: '', phone: '', company: '', address: '', website: '', notes: '', status: 'active'
}

export default function ClientDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [client, setClient] = useState(null)
  const [projects, setProjects] = useState([])
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('Overview')
  const [editModal, setEditModal] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [submitting, setSubmitting] = useState(false)
  const [noteText, setNoteText] = useState('')
  const [notes, setNotes] = useState([])

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [clientRes, projectRes, paymentRes] = await Promise.all([
        axios.get(`/clients/${id}`),
        axios.get(`/clients/${id}/projects`),
        axios.get(`/clients/${id}/payments`)
      ])
      const c = clientRes.data.client || clientRes.data
      setClient(c)
      setProjects(projectRes.data.projects || projectRes.data.data || projectRes.data || [])
      setPayments(paymentRes.data.payments || paymentRes.data.data || paymentRes.data || [])
      setNotes(c.notes ? (Array.isArray(c.notes) ? c.notes : []) : [])
    } catch (err) {
      toast.error('Failed to load client details')
      navigate('/clients')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => { fetchData() }, [fetchData])

  const openEdit = () => {
    if (!client) return
    setForm({
      name: client.name || '',
      email: client.email || '',
      phone: client.phone || '',
      company: client.company || '',
      address: client.address || '',
      website: client.website || '',
      notes: client.notes || '',
      status: client.status || 'active'
    })
    setEditModal(true)
  }

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { toast.error('Name is required'); return }
    setSubmitting(true)
    try {
      const { data } = await axios.put(`/clients/${id}`, form)
      setClient(data.client || data)
      setEditModal(false)
      toast.success('✅ Client updated')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    try {
      await axios.delete(`/clients/${id}`)
      toast.success('🗑️ Client deleted')
      navigate('/clients')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete')
    }
  }

  const addNote = async () => {
    if (!noteText.trim()) return
    try {
      const { data } = await axios.post(`/clients/${id}/notes`, { text: noteText })
      setNotes(data.notes || data.data || [...notes, { text: noteText, createdAt: new Date().toISOString() }])
      setNoteText('')
      toast.success('📝 Note added')
    } catch (err) {
      toast.error('Failed to add note')
    }
  }

  if (loading) return <Loader size="lg" fullPage />

  if (!client) return null

  const grad = statusGradients[client.status] || statusGradients.inactive

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Overview':
        return (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: 'var(--text-primary, #111827)' }}>
                ℹ️ Client Information
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {[
                  { label: '📧 Email', value: client.email },
                  { label: '📞 Phone', value: client.phone },
                  { label: '🏢 Company', value: client.company || '—' },
                  { label: '📍 Address', value: client.address || '—' },
                  { label: '🌐 Website', value: client.website || '—' },
                  { label: '📅 Created', value: formatDate(client.createdAt) }
                ].map(item => (
                  <div key={item.label}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted, #9CA3AF)', marginBottom: 4 }}>{item.label}</div>
                    <div style={{ fontSize: 14, color: 'var(--text-primary, #111827)', fontWeight: 500 }}>{item.value}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: 'var(--text-primary, #111827)' }}>
                📊 Quick Stats
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                {[
                  { label: '📁 Projects', value: projects.length, color: '#4F46E5' },
                  { label: '🧾 Invoices', value: payments.length, color: '#0D9488' },
                  { label: '💰 Total Paid', value: formatCurrency(payments.reduce((sum, p) => sum + (p.amount || 0), 0)), color: '#10B981' }
                ].map(stat => (
                  <div key={stat.label} style={{ textAlign: 'center', padding: 16, background: 'var(--bg-secondary, #F9FAFB)', borderRadius: 'var(--border-radius, 8px)' }}>
                    <div style={{ fontSize: 28, fontWeight: 700, color: stat.color, marginBottom: 4 }}>{stat.value}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted, #9CA3AF)' }}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
      case 'Projects':
        return (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
            {projects.length === 0 ? (
              <div className="card text-center" style={{ padding: 48 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📁</div>
                <div style={{ color: 'var(--text-muted, #9CA3AF)' }}>No projects for this client yet</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {projects.map(project => (
                  <div
                    key={project._id}
                    className="card"
                    style={{
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      animation: 'fadeIn 0.3s ease'
                    }}
                    onClick={() => navigate(`/projects/${project._id}`)}
                    onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateX(4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md, 0 4px 6px rgba(0,0,0,0.1))' }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateX(0)'; e.currentTarget.style.boxShadow = 'var(--shadow, 0 1px 3px rgba(0,0,0,0.1))' }}
                  >
                    <div className="flex-between" style={{ marginBottom: 8 }}>
                      <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary, #111827)' }}>{project.title}</div>
                      <StatusBadge status={project.status} type="project" />
                    </div>
                    <div style={{ marginBottom: 8 }}>
                      <ProgressBar value={project.progress ?? 0} size="sm" />
                    </div>
                    <div style={{ display: 'flex', gap: 24, fontSize: 13, color: 'var(--text-secondary, #6B7280)' }}>
                      <span>💰 {formatCurrency(project.budget)}</span>
                      <span>📅 {formatDate(project.startDate)} – {formatDate(project.endDate)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      case 'Payments':
        return (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
            {payments.length === 0 ? (
              <div className="card text-center" style={{ padding: 48 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🧾</div>
                <div style={{ color: 'var(--text-muted, #9CA3AF)' }}>No payment records found</div>
              </div>
            ) : (
              <DataTable
                columns={[
                  { key: 'invoiceNumber', label: 'Invoice', sortable: true },
                  { key: 'amount', label: 'Amount', sortable: true, render: (val) => <span style={{ fontWeight: 600 }}>{formatCurrency(val)}</span> },
                  { key: 'status', label: 'Status', sortable: true, render: (val) => <StatusBadge status={val} type="invoice" /> },
                  { key: 'date', label: 'Date', sortable: true, render: (val) => formatDate(val) },
                  { key: 'method', label: 'Method', render: (val) => val || '—' }
                ]}
                data={payments}
                emptyMessage="No payments recorded"
              />
            )}
            <div className="card" style={{ marginTop: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: 'var(--text-primary, #111827)' }}>
                💳 Payment History
              </h3>
              {payments.length === 0 ? (
                <div style={{ color: 'var(--text-muted, #9CA3AF)', fontSize: 13 }}>No history yet</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {payments.slice(0, 10).map((p, i) => (
                    <div key={p._id || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border-color, #E5E7EB)' }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary, #111827)' }}>{p.invoiceNumber || `Payment #${i + 1}`}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted, #9CA3AF)' }}>{formatDate(p.createdAt || p.date)}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <StatusBadge status={p.status} type="invoice" />
                        <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary, #111827)' }}>{formatCurrency(p.amount)}</span>
                      </div>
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
                placeholder="Write a note about this client..."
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
        onClick={() => navigate('/clients')}
      >
        ← Clients
      </button>

      <div className="card" style={{ marginBottom: 24, padding: 0, overflow: 'hidden' }}>
        <div style={{ height: 8, background: grad }} />
        <div style={{ padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <div style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: grad,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: 28,
              fontWeight: 700,
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
              flexShrink: 0
            }}>
              {getInitials(client.name)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 4 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary, #111827)', margin: 0 }}>
                  {client.name}
                </h1>
                <StatusBadge status={client.status} type="client" />
              </div>
              {client.company && (
                <div style={{ fontSize: 15, color: 'var(--text-secondary, #6B7280)' }}>
                  🏢 {client.company}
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
            {tab === 'Projects' && '📁 '}
            {tab === 'Payments' && '🧾 '}
            {tab === 'Notes' && '📝 '}
            {tab}
          </button>
        ))}
      </div>

      {renderTabContent()}

      <Modal
        isOpen={editModal}
        onClose={() => setEditModal(false)}
        title="✏️ Edit Client"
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
            <label className="form-label">Name *</label>
            <input className="form-input" name="name" value={form.name} onChange={handleChange} placeholder="Client name" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Email</label>
              <input className="form-input" name="email" value={form.email} onChange={handleChange} type="email" />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Phone</label>
              <input className="form-input" name="phone" value={form.phone} onChange={handleChange} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Company</label>
              <input className="form-input" name="company" value={form.company} onChange={handleChange} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Status</label>
              <select className="form-select" name="status" value={form.status} onChange={handleChange}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Address</label>
            <input className="form-input" name="address" value={form.address} onChange={handleChange} />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Website</label>
            <input className="form-input" name="website" value={form.website} onChange={handleChange} />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" name="notes" value={form.notes} onChange={handleChange} rows={3} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete Client"
        message="Are you sure you want to delete this client? All associated data will be lost."
        confirmText="🗑️ Delete"
        confirmClass="danger"
      />
    </div>
  )
}
