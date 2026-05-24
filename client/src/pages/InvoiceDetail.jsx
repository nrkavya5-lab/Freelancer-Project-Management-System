import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from '../utils/axios'
import { formatCurrency, formatDate } from '../utils/helpers'
import Modal from '../components/common/Modal'
import StatusBadge from '../components/common/StatusBadge'
import Loader from '../components/common/Loader'
import { toast } from '../components/common/Toast'

const statusGradients = {
  paid: 'linear-gradient(135deg, #059669, #10B981)',
  unpaid: 'linear-gradient(135deg, #D97706, #F59E0B)',
  partial: 'linear-gradient(135deg, #2563EB, #3B82F6)',
  overdue: 'linear-gradient(135deg, #DC2626, #EF4444)'
}

export default function InvoiceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showPayment, setShowPayment] = useState(false)
  const [paymentData, setPaymentData] = useState({
    amount: '', method: 'cash', date: '', transactionId: '', notes: ''
  })
  const [sendingReminder, setSendingReminder] = useState(false)

  const fetchInvoice = useCallback(async () => {
    setLoading(true)
    try {
      const res = await axios.get(`/invoices/${id}`)
      setInvoice(res.data.invoice || res.data.data || res.data)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load invoice')
      navigate('/invoices')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => { fetchInvoice() }, [fetchInvoice])

  const handleDownloadPdf = async () => {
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

  const handlePrint = () => { window.print() }

  const handleSavePayment = async () => {
    try {
      await axios.post(`/invoices/${id}/payment`, paymentData)
      toast.success('Payment recorded 💳')
      setShowPayment(false)
      setPaymentData({ amount: '', method: 'cash', date: '', transactionId: '', notes: '' })
      fetchInvoice()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record payment')
    }
  }

  const handleSendReminder = async () => {
    setSendingReminder(true)
    try {
      await axios.post(`/invoices/${id}/reminder`)
      toast.success('Reminder sent 📧')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reminder')
    } finally {
      setSendingReminder(false)
    }
  }

  const handleMarkPaid = async () => {
    try {
      await axios.put(`/invoices/${id}`, { status: 'paid' })
      toast.success('Invoice marked as paid 💵')
      fetchInvoice()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update invoice')
    }
  }

  if (loading) return <Loader fullPage />

  if (!invoice) return null

  const inv = invoice
  const client = inv.client || {}
  const subtotal = inv.items?.reduce((s, item) => s + (Number(item.quantity) || 0) * (Number(item.rate) || 0), 0) || 0
  const taxAmount = subtotal * (Number(inv.taxRate) || 0) / 100
  const total = subtotal + taxAmount
  const paidAmount = inv.payments?.reduce((s, p) => s + (Number(p.amount) || 0), 0) || inv.paidAmount || 0
  const remaining = total - paidAmount

  return (
    <div>
      <div style={{
        background: 'linear-gradient(135deg, #312E81, #4F46E5)',
        borderRadius: 'var(--border-radius-lg, 16px)',
        padding: '24px 32px',
        marginBottom: 28,
        boxShadow: '0 8px 32px rgba(79,70,229,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => navigate('/invoices')}
            style={{
              width: 40, height: 40, border: 'none',
              background: 'rgba(255,255,255,0.15)',
              borderRadius: 'var(--border-radius, 10px)',
              cursor: 'pointer', fontSize: 18, color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.15s'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.25)' }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)' }}
          >←</button>
          <div>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: '#fff' }}>
              Invoice #{inv.invoiceNumber || inv._id?.slice(-6).toUpperCase() || ''}
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: 14, color: 'rgba(255,255,255,0.75)' }}>
              {formatDate(inv.createdAt || inv.date)}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button onClick={handleDownloadPdf}
            style={actionBtnStyle('#4F46E5')}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)' }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)' }}
          >📄 Download PDF</button>
          <button onClick={handlePrint}
            style={actionBtnStyle('#6B7280')}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)' }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)' }}
          >🖨️ Print</button>
          {inv.status !== 'paid' && (
            <button onClick={() => { setShowPayment(true); setPaymentData(prev => ({ ...prev, amount: remaining })) }}
              style={actionBtnStyle('#059669')}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)' }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)' }}
            >💳 Record Payment</button>
          )}
          {inv.status === 'unpaid' && (
            <>
              <button onClick={handleMarkPaid}
                style={actionBtnStyle('#059669')}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)' }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)' }}
              >✅ Mark Paid</button>
              <button onClick={handleSendReminder} disabled={sendingReminder}
                style={{ ...actionBtnStyle('#D97706'), opacity: sendingReminder ? 0.7 : 1 }}
                onMouseEnter={(e) => { if (!sendingReminder) { e.currentTarget.style.transform = 'translateY(-2px)' } }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)' }}
              >{sendingReminder ? '⏳ Sending...' : '📧 Send Reminder'}</button>
            </>
          )}
        </div>
      </div>

      <div id="invoice-print" style={{
        background: 'var(--bg-card, #fff)',
        borderRadius: 'var(--border-radius-lg, 16px)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        padding: '40px 48px',
        maxWidth: 800,
        margin: '0 auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: 28, fontWeight: 900, background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Freelancer Tracker
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted, #9CA3AF)' }}>
              Professional Project Management
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h1 style={{
              margin: '0 0 8px', fontSize: 36, fontWeight: 900,
              letterSpacing: '0.05em', color: 'var(--text-primary, #111827)'
            }}>INVOICE</h1>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary, #6B7280)', fontFamily: 'monospace', fontWeight: 600 }}>
              #{inv.invoiceNumber || inv._id?.slice(-6).toUpperCase() || 'N/A'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 36, flexWrap: 'wrap', gap: 24 }}>
          <div>
            <p style={{ margin: '0 0 8px', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted, #9CA3AF)' }}>
              Bill To
            </p>
            <p style={{ margin: '0 0 2px', fontSize: 16, fontWeight: 700, color: 'var(--text-primary, #111827)' }}>
              {client.name || 'Client Name'}
            </p>
            {client.company && <p style={{ margin: '0 0 2px', fontSize: 14, color: 'var(--text-secondary, #6B7280)' }}>{client.company}</p>}
            {client.email && <p style={{ margin: '0 0 2px', fontSize: 14, color: 'var(--text-secondary, #6B7280)' }}>{client.email}</p>}
            {client.phone && <p style={{ margin: '0', fontSize: 14, color: 'var(--text-secondary, #6B7280)' }}>{client.phone}</p>}
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ marginBottom: 12 }}>
              <StatusBadge status={inv.status} type="invoice" />
            </div>
            <table style={{ fontSize: 13, borderCollapse: 'collapse' }}>
              <tbody>
                <tr>
                  <td style={{ padding: '2px 16px 2px 0', color: 'var(--text-muted, #9CA3AF)', fontWeight: 500 }}>Date:</td>
                  <td style={{ padding: '2px 0', color: 'var(--text-primary, #111827)', fontWeight: 600 }}>{formatDate(inv.date || inv.createdAt)}</td>
                </tr>
                <tr>
                  <td style={{ padding: '2px 16px 2px 0', color: 'var(--text-muted, #9CA3AF)', fontWeight: 500 }}>Due Date:</td>
                  <td style={{ padding: '2px 0', color: inv.dueDate && new Date(inv.dueDate) < new Date() && inv.status !== 'paid' ? '#DC2626' : 'var(--text-primary, #111827)', fontWeight: 600 }}>
                    {formatDate(inv.dueDate) || '—'}
                    {inv.dueDate && new Date(inv.dueDate) < new Date() && inv.status !== 'paid' ? ' ⏰' : ''}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 32 }}>
          <thead>
            <tr style={{
              background: 'linear-gradient(135deg, #EEF2FF, #E0E7FF)',
              borderTopLeftRadius: 8, borderTopRightRadius: 8
            }}>
              <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#4F46E5' }}>Description</th>
              <th style={{ padding: '14px 16px', textAlign: 'center', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#4F46E5', width: 80 }}>Qty</th>
              <th style={{ padding: '14px 16px', textAlign: 'right', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#4F46E5', width: 120 }}>Rate</th>
              <th style={{ padding: '14px 16px', textAlign: 'right', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#4F46E5', width: 120 }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {(inv.items || []).map((item, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid var(--border-color, #E5E7EB)' }}>
                <td style={{ padding: '14px 16px', color: 'var(--text-primary, #111827)', fontWeight: 500 }}>{item.description}</td>
                <td style={{ padding: '14px 16px', textAlign: 'center', color: 'var(--text-secondary, #6B7280)' }}>{item.quantity}</td>
                <td style={{ padding: '14px 16px', textAlign: 'right', color: 'var(--text-secondary, #6B7280)' }}>{formatCurrency(item.rate)}</td>
                <td style={{ padding: '14px 16px', textAlign: 'right', color: 'var(--text-primary, #111827)', fontWeight: 600 }}>
                  {formatCurrency((Number(item.quantity) || 0) * (Number(item.rate) || 0))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{
          marginLeft: 'auto',
          maxWidth: 320,
          padding: '16px 20px',
          background: 'var(--gray-50, #F9FAFB)',
          borderRadius: 'var(--border-radius, 10px)',
          marginBottom: 32
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 14 }}>
            <span style={{ color: 'var(--text-secondary, #6B7280)' }}>Subtotal</span>
            <span style={{ fontWeight: 600, color: 'var(--text-primary, #111827)' }}>{formatCurrency(subtotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 14 }}>
            <span style={{ color: 'var(--text-secondary, #6B7280)' }}>Tax ({(inv.taxRate || 0)}%)</span>
            <span style={{ fontWeight: 600, color: 'var(--text-primary, #111827)' }}>{formatCurrency(taxAmount)}</span>
          </div>
          <div style={{
            display: 'flex', justifyContent: 'space-between', padding: '10px 0 0',
            borderTop: '2px solid var(--border-color, #E5E7EB)', marginTop: 6,
            fontSize: 20, fontWeight: 800
          }}>
            <span style={{ color: 'var(--text-primary, #111827)' }}>Total</span>
            <span style={{
              background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
            }}>{formatCurrency(total)}</span>
          </div>
          {paidAmount > 0 && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 14, marginTop: 4 }}>
                <span style={{ color: '#059669' }}>💰 Paid</span>
                <span style={{ fontWeight: 600, color: '#059669' }}>{formatCurrency(paidAmount)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 14 }}>
                <span style={{ color: '#DC2626' }}>🔴 Remaining</span>
                <span style={{ fontWeight: 700, color: '#DC2626' }}>{formatCurrency(Math.max(0, remaining))}</span>
              </div>
            </>
          )}
        </div>

        {inv.notes && (
          <div style={{
            marginBottom: 32,
            padding: '16px 20px',
            background: '#FFFBEB',
            borderRadius: 'var(--border-radius, 10px)',
            border: '1px solid #FDE68A'
          }}>
            <p style={{ margin: '0 0 4px', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#92400E' }}>
              📝 Notes
            </p>
            <p style={{ margin: 0, fontSize: 14, color: '#92400E', lineHeight: 1.6 }}>{inv.notes}</p>
          </div>
        )}

        {(inv.payments || []).length > 0 && (
          <div style={{ marginTop: 32 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary, #111827)', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
              💳 Payment History
            </h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color, #E5E7EB)' }}>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted, #9CA3AF)' }}>Date</th>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted, #9CA3AF)' }}>Method</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600, color: 'var(--text-muted, #9CA3AF)' }}>Amount</th>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted, #9CA3AF)' }}>Transaction ID</th>
                </tr>
              </thead>
              <tbody>
                {(inv.payments || []).map((p, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-color, #E5E7EB)' }}>
                    <td style={{ padding: '10px 12px', color: 'var(--text-primary, #111827)' }}>{formatDate(p.date || p.createdAt)}</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-secondary, #6B7280)' }}>
                      {p.method === 'cash' ? '💵 Cash' : p.method === 'bank' ? '🏦 Bank Transfer' : p.method === 'card' ? '💳 Card' : p.method === 'online' ? '🌐 Online' : p.method || '—'}
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, color: '#059669' }}>{formatCurrency(p.amount)}</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted, #9CA3AF)', fontFamily: 'monospace', fontSize: 12 }}>{p.transactionId || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={showPayment} onClose={() => setShowPayment(false)} title="💳 Record Payment" size="sm"
        footer={
          <>
            <button onClick={() => setShowPayment(false)}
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
            <span style={{ fontSize: 11, color: 'var(--text-muted, #9CA3AF)', marginTop: 2, display: 'block' }}>
              Remaining: {formatCurrency(Math.max(0, remaining))}
            </span>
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

      <style>{`@media print { #root > * > :not(#invoice-print) { display: none !important } body { background: #fff !important } }`}</style>
    </div>
  )
}

const actionBtnStyle = (color) => ({
  padding: '10px 20px',
  border: 'none',
  background: 'rgba(255,255,255,0.15)',
  backdropFilter: 'blur(10px)',
  borderRadius: 'var(--border-radius, 10px)',
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 600,
  color: '#fff',
  transition: 'all 0.2s ease',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
})
