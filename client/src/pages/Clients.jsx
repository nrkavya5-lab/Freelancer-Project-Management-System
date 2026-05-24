import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../utils/axios'
import { formatCurrency, formatDate } from '../utils/helpers'
import Modal from '../components/common/Modal'
import DataTable from '../components/common/DataTable'
import Pagination from '../components/common/Pagination'
import SearchInput from '../components/common/SearchInput'
import StatusBadge from '../components/common/StatusBadge'
import ConfirmDialog from '../components/common/ConfirmDialog'
import Loader from '../components/common/Loader'
import EmptyState from '../components/common/EmptyState'
import { toast } from '../components/common/Toast'
import ClientCard from '../components/clients/ClientCard'

const initialForm = {
  name: '', email: '', phone: '', company: '', address: '', website: '', notes: '', status: 'active'
}

export default function Clients() {
  const navigate = useNavigate()
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [submitting, setSubmitting] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleteId, setDeleteId] = useState(null)

  const fetchClients = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 12 }
      if (search) params.search = search
      if (statusFilter) params.status = statusFilter
      const { data } = await axios.get('/clients', { params })
      setClients(data.clients || data.data || data)
      setTotalPages(data.totalPages || 1)
      setTotalItems(data.total || data.count || data.totalItems || 0)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load clients')
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter, page])

  useEffect(() => { fetchClients() }, [fetchClients])

  useEffect(() => { setPage(1) }, [search, statusFilter])

  const openCreate = () => {
    setEditing(null)
    setForm(initialForm)
    setModalOpen(true)
  }

  const openEdit = (client) => {
    setEditing(client)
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
    setModalOpen(true)
  }

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { toast.error('Name is required'); return }
    setSubmitting(true)
    try {
      if (editing) {
        await axios.put(`/clients/${editing._id}`, form)
        toast.success('✅ Client updated successfully')
      } else {
        await axios.post('/clients', form)
        toast.success('✅ Client created successfully')
      }
      setModalOpen(false)
      fetchClients()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save client')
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
      await axios.delete(`/clients/${deleteId}`)
      toast.success('🗑️ Client deleted')
      fetchClients()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete client')
    }
  }

  return (
    <div className="page-container fade-in">
      <div className="flex-between" style={{ marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <h1 className="page-title" style={{ margin: 0 }}>👥 Clients</h1>
        <button className="btn btn-primary" onClick={openCreate}>
          ➕ Add Client
        </button>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search clients..." />
          <select
            className="form-select"
            style={{ width: 160 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Loader size="lg" />
      ) : clients.length === 0 ? (
        <EmptyState
          icon="👥"
          title="No clients found"
          message={search || statusFilter ? 'Try adjusting your filters' : 'Get started by adding your first client'}
          action={!search && !statusFilter ? { label: '➕ Add Client', onClick: openCreate } : undefined}
        />
      ) : (
        <>
          <div className="grid grid-3" style={{ animation: 'fadeIn 0.4s ease' }}>
            {clients.map(client => (
              <ClientCard
                key={client._id}
                client={client}
                onClick={() => navigate(`/clients/${client._id}`)}
                onEdit={() => openEdit(client)}
                onDelete={() => confirmDelete(client._id)}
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
        title={editing ? '✏️ Edit Client' : '➕ New Client'}
        size="md"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting} style={{ opacity: submitting ? 0.7 : 1 }}>
              {submitting ? '⏳ Saving...' : editing ? '💾 Update Client' : '✅ Create Client'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Name *</label>
            <input className="form-input" name="name" value={form.name} onChange={handleChange} placeholder="Client name" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Email</label>
              <input className="form-input" name="email" value={form.email} onChange={handleChange} placeholder="email@example.com" type="email" />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Phone</label>
              <input className="form-input" name="phone" value={form.phone} onChange={handleChange} placeholder="+1 (555) 000-0000" />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Company</label>
              <input className="form-input" name="company" value={form.company} onChange={handleChange} placeholder="Company name" />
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
            <input className="form-input" name="address" value={form.address} onChange={handleChange} placeholder="Street, city, zip" />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Website</label>
            <input className="form-input" name="website" value={form.website} onChange={handleChange} placeholder="https://example.com" />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" name="notes" value={form.notes} onChange={handleChange} placeholder="Additional notes..." rows={3} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete Client"
        message="Are you sure you want to delete this client? This action cannot be undone."
        confirmText="🗑️ Delete"
        confirmClass="danger"
      />
    </div>
  )
}
