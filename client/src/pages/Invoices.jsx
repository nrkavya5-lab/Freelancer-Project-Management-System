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

const statusOptions = ['All', 'paid', 'unpaid', 'partial', 'overdue']

const statusGradients = {
  paid: 'linear-gradient(135deg, #059669, #10B981)',
  unpaid: 'linear-gradient(135deg, #D97706, #F59E0B)',
  partial: 'linear-gradient(135deg, #2563EB, #3B82F6)',
  overdue: 'linear-gradient(135deg, #DC2626, #EF4444)'
}

export default function Invoices() {
  const navigate = useNavigate()
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [editingInvoice, setEditingInvoice] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [showPayment, setShowPayment] = useState(null)
  const [clients, setClients] = useState([])
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    client: '',
    items: [{ description: '', quantity: 1, rate: 0 }],
    taxRate: 0,
    dueDate: '',
    notes: ''
  })
  const [paymentData, setPaymentData] = useState({
    amount: '', method: 'cash', date: '', transactionId: '', notes: ''
  })

  const fetchInvoices = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 10 }
      if (search) params.search = search
      if (statusFilter !== 'All') params.status = statusFilter
      const res = await axios.get('/invoices', { params })
      setInvoices(res.data.invoices || res.data.data || res.data.results || res.data || [])
      setTotalPages(res.data.totalPages || res.data.pages || 1)
      setTotalItems(res.data.total || res.data.totalItems || 0)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load invoices')
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter, page])

  useEffect(() => { fetchInvoices() }, [fetchInvoices])

  useEffect(() => {
    axios.get('/clients', { params: { limit: 200 } })
      .then(res => setClients(res.data.clients || res.data.data || res.data.results || res.data || []))
      .catch(() => {})
  }, [])

  const openForm = (invoice = null) => {
    if (invoice) {
      setEditingInvoice(invoice)
      setFormData({
        client: invoice.client?._id || invoice.client || '',
        items: invoice.items?.length ? invoice.items : [{ description: '', quantity: 1, rate: 0 }],
        taxRate: invoice.taxRate || 0,
        dueDate: invoice.dueDate ? invoice.dueDate.slice(0, 10) : '',
        notes: invoice.notes || ''
      })
    } else {
      setEditingInvoice(null)
      setFormData({ client: '', items: [{ description: '', quantity: 1, rate: 0 }], taxRate: 0, dueDate: '', notes: '' })
    }
    setShowForm(true)
  }

  const handleSubmitForm = async (e) => {
    e.preventDefault()
    if (!formData.client) { toast.warning('Please select a client'); return }
    if (!formData.items.length || formData.items.some(i => !i.description)) { toast.warning('Please add at least one item with a description'); return }
    setFormSubmitting(true)
    try {
      if (editingInvoice) {
        await axios.put(`/invoices/${editingInvoice._id}`, formData)
        toast.success('Invoice updated ✨')
      } else {
        await axios.post('/invoices', formData)
        toast.success('Invoice created 🎉')
      }
      setShowForm(false)
      fetchInvoices()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save invoice')
    } finally {
      setFormSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await axios.delete(`/invoices/${deleteTarget._id}`)
      toast.success('Invoice deleted 🗑️')
      setDeleteTarget(null)
      fetchInvoices()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete invoice')
    }
  }

  const handleMarkPaid = async (id) => {
    try {
      await axios.put(`/invoices/${id}`, { status: 'paid' })
      toast.success('Invoice marked as paid 💵')
      fetchInvoices()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update invoice')
    }
  }

  const handleDownloadPdf = async (id) => {
    try {
      const res = await axios.get(`/invoices/${id}/pdf`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `invoice-${id}.pdf`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast.success('PDF downloaded 📄')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to download PDF')
    }
  }

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { description: '', quantity: 1, rate: 0 }]
    }))
  }

  const removeItem = (idx) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx)
    }))
  }

  const updateItem = (idx, field, value) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => i === idx ? { ...item, [field]: value } : item)
    }))
  }

  const calcSubtotal = () => formData.items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0), 0)
  const calcTax = () => calcSubtotal() * (Number(formData.taxRate) || 0) / 100
  const calcTotal = () => calcSubtotal() + calcTax()

  const handleSavePayment = async () => {
    try {
      await axios.post(`/invoices/${showPayment._id}/payment`, paymentData)
      toast.success('Payment recorded 💳')
      setShowPayment(null)
      setPaymentData({ amount: '', method: 'cash', date: '', transactionId: '', notes: '' })
      fetchInvoices()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record payment')
    }
  }

  const columns = [
    {
      key: 'invoiceNumber',
      label: 'Invoice #',
      sortable: true,
      render: (val, row) => (
        <span style={{ fontWeight: 700, color: 'var(--text-primary, #111827)', fontFamily: 'monospace', fontSize: 13 }}>
          {val || row._id?.slice(-6).toUpperCase() || '—'}
        </span>
      )
    },
    {
      key: 'client',
      label: 'Client',
      sortable: true,
      render: (val, row) => {
        const name = val?.name || row.clientName || ''
        const email = val?.email || ''
        return (
          <div>
            <div style={{ fontWeight: 500, color: 'var(--text-primary, #111827)' }}>{name || '—'}</div>
            {email && <div style={{ fontSize: 12, color: 'var(--text-muted, #9CA3AF)' }}>{email}</div>}
          </div>
        )
      }
    },
    {
      key: 'total',
      label: 'Amount',
      sortable: true,
      render: (val) => (
        <span style={{ fontWeight: 700, color: 'var(--text-primary, #111827)', fontSize: 15 }}>
          {formatCurrency(val)}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (val) => (
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: '3px 12px',
          borderRadius: 999,
          fontSize: 12,
          fontWeight: 600,
          color: '#fff',
          background: statusGradients[val] || 'linear-gradient(135deg, #6B7280, #9CA3AF)',
          boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
        }}>
          {val === 'paid' ? '💵' : val === 'partial' ? '💳' : val === 'overdue' ? '🔴' : '💰'}
          {' '}{val ? val.charAt(0).toUpperCase() + val.slice(1) : '—'}
        </span>
      )
    },
    {
      key: 'dueDate',
      label: 'Due Date',
      sortable: true,
      render: (val) => {
        const overdue = val && new Date(val) < new Date()
        return (
          <span style={{ color: overdue ? '#DC2626' : 'var(--text-secondary, #6B7280)', fontWeight: overdue ? 600 : 400 }}>
            {formatDate(val) || '—'}
            {overdue && ' ⏰'}
          </span>
        )
      }
    },
    {
      key: 'paidDate',
      label: 'Paid Date',
      sortable: true,
      render: (val) => <span style={{ color: val ? '#059669' : 'var(--text-muted, #9CA3AF)' }}>{formatDate(val) || '—'}</span>
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <button onClick={(e) => { e.stopPropagation(); navigate(`/invoices/${row._id}`) }} title="View"
            style={btnIconStyle}>👁️</button>
          <button onClick={(e) => { e.stopPropagation(); handleDownloadPdf(row._id) }} title="Download PDF"
            style={btnIconStyle}>📄</button>
          {row.status !== 'paid' && (
            <button onClick={(e) => { e.stopPropagation(); setShowPayment(row); setPaymentData(prev => ({ ...prev, amount: row.remainingAmount || row.total || 0 })) }} title="Record Payment"
              style={btnIconStyle}>💳</button>
          )}
          {row.status === 'unpaid' && (
            <button onClick={(e) => { e.stopPropagation(); handleMarkPaid(row._id) }} title="Mark Paid"
              style={btnIconStyle}>✅</button>
          )}
          <button onClick={(e) => { e.stopPropagation(); setDeleteTarget(row) }} title="Delete"
            style={{ ...btnIconStyle, color: '#EF4444' }}>🗑️</button>
        </div>
      )
    }
  ]

  return (
    <div>
      <div style={{
        background: 'linear-gradient(135deg, #312E81, #4F46E5)',
        borderRadius: 'var(--border-radius-lg, 16px)',
        padding: '28px 32px',
        marginBottom: 28,
        boxShadow: '0 8px 32px rgba(79,70,229,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
            💰 Invoices
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: 'rgba(255,255,255,0.75)' }}>
            Manage your invoices and payments
          </p>
        </div>
        <button onClick={() => openForm()}
          style={{
            padding: '12px 28px',
            border: 'none',
            background: 'rgba(255,255,255,0.15)',
            backdropFilter: 'blur(10px)',
            borderRadius: 'var(--border-radius, 10px)',
            cursor: 'pointer',
            fontSize: 15,
            fontWeight: 700,
            color: '#fff',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 4px 14px rgba(0,0,0,0.1)'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.25)' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)' }}
        >➕ New Invoice</button>
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        marginBottom: 24,
        flexWrap: 'wrap'
      }}>
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search invoices..." />
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 14, pointerEvents: 'none' }}>📊</span>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            style={{
              padding: '10px 14px 10px 38px',
              border: '1px solid var(--border-color, #E5E7EB)',
              borderRadius: 'var(--border-radius, 8px)',
              fontSize: 14,
              background: 'var(--bg-card, #fff)',
              color: 'var(--text-primary, #111827)',
              outline: 'none',
              cursor: 'pointer',
              minWidth: 150,
              appearance: 'none'
            }}>
            {statusOptions.map(s => (
              <option key={s} value={s}>{s === 'All' ? 'All Status' : s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={invoices}
        loading={loading}
        emptyMessage="No invoices found. Create your first invoice! 💰"
        onRowClick={(row) => navigate(`/invoices/${row._id}`)}
      />

      <Pagination page={page} totalPages={totalPages} totalItems={totalItems} onPageChange={setPage} />

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editingInvoice ? '✏️ Edit Invoice' : '➕ New Invoice'} size="lg"
        footer={
          <>
            <button onClick={() => setShowForm(false)}
              style={{
                padding: '10px 20px',
                border: '1px solid var(--border-color, #E5E7EB)',
                background: 'var(--bg-card, #fff)',
                borderRadius: 'var(--border-radius, 8px)',
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 500,
                color: 'var(--text-primary, #111827)',
                transition: 'all 0.15s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--gray-50, #F9FAFB)' }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--bg-card, #fff)' }}
            >Cancel</button>
            <button onClick={handleSubmitForm} disabled={formSubmitting}
              style={{
                padding: '10px 28px',
                border: 'none',
                background: 'linear-gradient(135deg, #4F46E5, #3730A3)',
                borderRadius: 'var(--border-radius, 8px)',
                cursor: formSubmitting ? 'not-allowed' : 'pointer',
                fontSize: 14,
                fontWeight: 600,
                color: '#fff',
                opacity: formSubmitting ? 0.7 : 1,
                transition: 'all 0.15s',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              {formSubmitting ? '⏳ Saving...' : (editingInvoice ? '✏️ Update Invoice' : '💾 Create Invoice')}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmitForm} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary, #6B7280)', marginBottom: 6 }}>
              👤 Client <span style={{ color: '#EF4444' }}>*</span>
            </label>
            <select value={formData.client} onChange={(e) => setFormData(prev => ({ ...prev, client: e.target.value }))}
              style={{
                width: '100%', padding: '10px 14px', border: '1px solid var(--border-color, #E5E7EB)',
                borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: 'var(--bg-card, #fff)',
                color: 'var(--text-primary, #111827)', outline: 'none'
              }}
              required
            >
              <option value="">Select a client...</option>
              {clients.map(c => <option key={c._id} value={c._id}>{c.name} ({c.email})</option>)}
            </select>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary, #6B7280)' }}>
                📋 Invoice Items <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <button type="button" onClick={addItem}
                style={{
                  padding: '6px 14px', border: '1px dashed var(--primary, #4F46E5)',
                  background: 'rgba(79,70,229,0.08)', borderRadius: 'var(--border-radius, 8px)',
                  cursor: 'pointer', fontSize: 12, fontWeight: 600, color: 'var(--primary, #4F46E5)',
                  transition: 'all 0.15s'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(79,70,229,0.15)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(79,70,229,0.08)' }}
              >➕ Add Item</button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-color, #E5E7EB)' }}>
                    <th style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted, #9CA3AF)' }}>Description</th>
                    <th style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 600, color: 'var(--text-muted, #9CA3AF)', width: 80 }}>Qty</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600, color: 'var(--text-muted, #9CA3AF)', width: 110 }}>Rate</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600, color: 'var(--text-muted, #9CA3AF)', width: 110 }}>Amount</th>
                    <th style={{ padding: '8px 10px', width: 40 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {formData.items.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--border-color, #E5E7EB)' }}>
                      <td style={{ padding: '6px 10px' }}>
                        <input type="text" value={item.description} onChange={(e) => updateItem(idx, 'description', e.target.value)}
                          placeholder="Service or product"
                          style={{
                            width: '100%', padding: '8px 10px', border: '1px solid var(--border-color, #E5E7EB)',
                            borderRadius: 6, fontSize: 13, background: 'var(--bg-primary, #F9FAFB)',
                            color: 'var(--text-primary, #111827)', outline: 'none'
                          }}
                          required
                        />
                      </td>
                      <td style={{ padding: '6px 10px' }}>
                        <input type="number" min="1" step="1" value={item.quantity} onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                          style={{
                            width: '100%', padding: '8px 10px', border: '1px solid var(--border-color, #E5E7EB)',
                            borderRadius: 6, fontSize: 13, background: 'var(--bg-primary, #F9FAFB)',
                            color: 'var(--text-primary, #111827)', textAlign: 'center', outline: 'none'
                          }}
                          required
                        />
                      </td>
                      <td style={{ padding: '6px 10px' }}>
                        <input type="number" min="0" step="0.01" value={item.rate} onChange={(e) => updateItem(idx, 'rate', e.target.value)}
                          style={{
                            width: '100%', padding: '8px 10px', border: '1px solid var(--border-color, #E5E7EB)',
                            borderRadius: 6, fontSize: 13, background: 'var(--bg-primary, #F9FAFB)',
                            color: 'var(--text-primary, #111827)', textAlign: 'right', outline: 'none'
                          }}
                          required
                        />
                      </td>
                      <td style={{ padding: '6px 10px', textAlign: 'right', fontWeight: 700, color: 'var(--text-primary, #111827)' }}>
                        {formatCurrency((Number(item.quantity) || 0) * (Number(item.rate) || 0))}
                      </td>
                      <td style={{ padding: '6px 10px', textAlign: 'center' }}>
                        <button type="button" onClick={() => removeItem(idx)} disabled={formData.items.length <= 1}
                          style={{
                            border: 'none', background: 'transparent', cursor: formData.items.length <= 1 ? 'not-allowed' : 'pointer',
                            opacity: formData.items.length <= 1 ? 0.3 : 1, fontSize: 16, padding: 4
                          }}
                        >❌</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary, #6B7280)', marginBottom: 6 }}>
                💰 Tax Rate (%)
              </label>
              <input type="number" min="0" max="100" step="0.1" value={formData.taxRate} onChange={(e) => setFormData(prev => ({ ...prev, taxRate: e.target.value }))}
                style={{
                  width: '100%', padding: '10px 14px', border: '1px solid var(--border-color, #E5E7EB)',
                  borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: 'var(--bg-card, #fff)',
                  color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary, #6B7280)', marginBottom: 6 }}>
                📅 Due Date
              </label>
              <input type="date" value={formData.dueDate} onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                style={{
                  width: '100%', padding: '10px 14px', border: '1px solid var(--border-color, #E5E7EB)',
                  borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: 'var(--bg-card, #fff)',
                  color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary, #6B7280)', marginBottom: 6 }}>
              📝 Notes
            </label>
            <textarea value={formData.notes} onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              rows={3}
              placeholder="Optional notes..."
              style={{
                width: '100%', padding: '10px 14px', border: '1px solid var(--border-color, #E5E7EB)',
                borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: 'var(--bg-card, #fff)',
                color: 'var(--text-primary, #111827)', outline: 'none', resize: 'vertical',
                fontFamily: 'inherit', boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #EEF2FF, #E0E7FF)',
            borderRadius: 'var(--border-radius, 10px)',
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 6
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: 'var(--text-secondary, #6B7280)' }}>
              <span>Subtotal</span>
              <span style={{ fontWeight: 600 }}>{formatCurrency(calcSubtotal())}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: 'var(--text-secondary, #6B7280)' }}>
              <span>Tax ({Number(formData.taxRate) || 0}%)</span>
              <span style={{ fontWeight: 600 }}>{formatCurrency(calcTax())}</span>
            </div>
            <div style={{
              display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 800,
              color: 'var(--text-primary, #111827)', borderTop: '2px solid var(--border-color, #E5E7EB)', paddingTop: 8, marginTop: 4
            }}>
              <span>Total</span>
              <span style={{ color: 'var(--primary, #4F46E5)' }}>{formatCurrency(calcTotal())}</span>
            </div>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!showPayment} onClose={() => setShowPayment(null)} title="💳 Record Payment" size="sm"
        footer={
          <>
            <button onClick={() => setShowPayment(null)}
              style={{
                padding: '10px 20px', border: '1px solid var(--border-color, #E5E7EB)',
                background: 'var(--bg-card, #fff)', borderRadius: 'var(--border-radius, 8px)',
                cursor: 'pointer', fontSize: 14, fontWeight: 500, color: 'var(--text-primary, #111827)',
                transition: 'all 0.15s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--gray-50, #F9FAFB)' }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--bg-card, #fff)' }}
            >Cancel</button>
            <button onClick={handleSavePayment}
              style={{
                padding: '10px 24px', border: 'none',
                background: 'linear-gradient(135deg, #059669, #10B981)',
                borderRadius: 'var(--border-radius, 8px)', cursor: 'pointer', fontSize: 14, fontWeight: 600,
                color: '#fff', transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: 8
              }}
            >💾 Record Payment</button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary, #6B7280)', marginBottom: 6 }}>💰 Amount</label>
            <input type="number" min="0" step="0.01" value={paymentData.amount} onChange={(e) => setPaymentData(prev => ({ ...prev, amount: e.target.value }))}
              style={{
                width: '100%', padding: '10px 14px', border: '1px solid var(--border-color, #E5E7EB)',
                borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: 'var(--bg-card, #fff)',
                color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
              }}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary, #6B7280)', marginBottom: 6 }}>💳 Payment Method</label>
            <select value={paymentData.method} onChange={(e) => setPaymentData(prev => ({ ...prev, method: e.target.value }))}
              style={{
                width: '100%', padding: '10px 14px', border: '1px solid var(--border-color, #E5E7EB)',
                borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: 'var(--bg-card, #fff)',
                color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
              }}
            >
              <option value="cash">💵 Cash</option>
              <option value="bank">🏦 Bank Transfer</option>
              <option value="card">💳 Card</option>
              <option value="online">🌐 Online</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary, #6B7280)', marginBottom: 6 }}>📅 Payment Date</label>
            <input type="date" value={paymentData.date} onChange={(e) => setPaymentData(prev => ({ ...prev, date: e.target.value }))}
              style={{
                width: '100%', padding: '10px 14px', border: '1px solid var(--border-color, #E5E7EB)',
                borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: 'var(--bg-card, #fff)',
                color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary, #6B7280)', marginBottom: 6 }}>🔑 Transaction ID</label>
            <input type="text" value={paymentData.transactionId} onChange={(e) => setPaymentData(prev => ({ ...prev, transactionId: e.target.value }))}
              placeholder="Optional"
              style={{
                width: '100%', padding: '10px 14px', border: '1px solid var(--border-color, #E5E7EB)',
                borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: 'var(--bg-card, #fff)',
                color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary, #6B7280)', marginBottom: 6 }}>📝 Notes</label>
            <textarea value={paymentData.notes} onChange={(e) => setPaymentData(prev => ({ ...prev, notes: e.target.value }))}
              rows={2} placeholder="Optional"
              style={{
                width: '100%', padding: '10px 14px', border: '1px solid var(--border-color, #E5E7EB)',
                borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: 'var(--bg-card, #fff)',
                color: 'var(--text-primary, #111827)', outline: 'none', resize: 'vertical',
                fontFamily: 'inherit', boxSizing: 'border-box'
              }}
            />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Invoice?"
        message={`Are you sure you want to delete invoice #${deleteTarget?.invoiceNumber || deleteTarget?._id?.slice(-6).toUpperCase() || ''}? This action cannot be undone.`}
        confirmText="🗑️ Delete"
        confirmClass="danger"
      />
    </div>
  )
}

const btnIconStyle = {
  width: 32,
  height: 32,
  border: 'none',
  background: 'transparent',
  borderRadius: 8,
  cursor: 'pointer',
  fontSize: 16,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.15s ease'
}
