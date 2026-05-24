import { useState, useEffect, useRef } from 'react'
import axios from '../utils/axios'
import { formatDate, formatCurrency } from '../utils/helpers'
import StatusBadge from '../components/common/StatusBadge'
import Loader from '../components/common/Loader'
import EmptyState from '../components/common/EmptyState'
import { toast } from '../components/common/Toast'
import { useAuth } from '../context/AuthContext'
import ProjectView from '../components/client-portal/ProjectView'

export default function ClientPortal() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [uploadData, setUploadData] = useState({ label: '', project: '', file: null })
  const fileInputRef = useRef(null)

  useEffect(() => {
    fetchPortalData()
  }, [])

  async function fetchPortalData() {
    setLoading(true)
    try {
      const [projRes, invRes] = await Promise.all([
        axios.get('/client-portal/projects').catch(() => ({ data: [] })),
        axios.get('/client-portal/invoices').catch(() => ({ data: [] }))
      ])
      const unwrap = (r) => r.data?.data ?? r.data ?? []
      setProjects(Array.isArray(projRes.data) ? projRes.data : unwrap(projRes))
      setInvoices(Array.isArray(invRes.data) ? invRes.data : unwrap(invRes))
    } catch {
      toast.error('Failed to load portal data')
    } finally {
      setLoading(false)
    }
  }

  async function handleUpload(e) {
    e.preventDefault()
    if (!uploadData.file || !uploadData.label.trim()) {
      toast.warning('Please provide a label and select a file')
      return
    }
    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', uploadData.file)
      form.append('label', uploadData.label)
      form.append('project', uploadData.project)
      await axios.post('/client-portal/requirements', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      toast.success('Requirement uploaded successfully')
      setUploadData({ label: '', project: '', file: null })
      if (fileInputRef.current) fileInputRef.current.value = ''
    } catch {
      toast.error('Failed to upload requirement')
    } finally {
      setUploading(false)
    }
  }

  if (loading) return <Loader size="lg" fullPage />

  return (
    <div style={{ padding: 24, maxWidth: 1400, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{
          fontSize: 28, fontWeight: 800,
          background: 'linear-gradient(135deg, #0D9488, #10B981)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          display: 'flex', alignItems: 'center', gap: 10, margin: 0
        }}>
          🏠 Client Portal
        </h1>
      </div>

      <div style={{
        padding: '20px 24px', borderRadius: 'var(--border-radius-lg)', marginBottom: 24,
        background: 'linear-gradient(135deg, #0D9488, #0F766E)',
        boxShadow: '0 4px 20px rgba(13,148,136,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12
      }}>
        <div>
          <p style={{ margin: 0, fontSize: 14, color: 'rgba(255,255,255,0.8)' }}>Welcome back,</p>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: '#fff' }}>{user?.name || 'Client'} 👋</h2>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ textAlign: 'center', padding: '8px 20px', background: 'rgba(255,255,255,0.15)', borderRadius: 10 }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#fff' }}>{projects.length}</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>Projects</div>
          </div>
          <div style={{ textAlign: 'center', padding: '8px 20px', background: 'rgba(255,255,255,0.15)', borderRadius: 10 }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#fff' }}>{invoices.length}</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>Invoices</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div className="card" style={{ padding: 24, background: 'var(--bg-card)', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', border: '1px solid var(--border-color)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: 8 }}>
            📁 My Projects
          </h2>
          {projects.length === 0 ? (
            <EmptyState icon="📁" title="No Projects" message="You don't have any projects assigned yet." />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
              {projects.map((project) => (
                <ProjectView key={project._id} project={project} />
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ padding: 24, background: 'var(--bg-card)', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', border: '1px solid var(--border-color)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: 8 }}>
            📄 My Invoices
          </h2>
          {invoices.length === 0 ? (
            <EmptyState icon="📄" title="No Invoices" message="No invoices have been issued yet." />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
                <thead>
                  <tr>
                    {['Invoice #', 'Amount', 'Status', 'Due Date', 'Download'].map((h) => (
                      <th key={h} style={{ padding: '12px 16px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', borderBottom: '2px solid var(--border-color)', textAlign: 'left' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => (
                    <tr key={inv._id}>
                      <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>#{inv.invoiceNumber || inv._id?.slice(-6).toUpperCase() || 'N/A'}</td>
                      <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{formatCurrency(inv.amount)}</td>
                      <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)' }}><StatusBadge status={inv.status} type="invoice" /></td>
                      <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', fontSize: 14, color: 'var(--text-secondary)' }}>{formatDate(inv.dueDate)}</td>
                      <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)' }}>
                        <a
                          href={inv.pdfUrl || inv.fileUrl || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: 6,
                            padding: '6px 14px', borderRadius: 'var(--border-radius)',
                            background: 'linear-gradient(135deg, #4F46E5, #3730A3)',
                            color: '#fff', fontSize: 12, fontWeight: 600,
                            textDecoration: 'none', transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 10px rgba(79,70,229,0.3)' }}
                          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}
                        >
                          📥 Download PDF
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card" style={{ padding: 24, background: 'var(--bg-card)', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', border: '1px solid var(--border-color)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: 8 }}>
            📤 Upload Requirements
          </h2>
          <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Label</label>
                <input
                  style={{
                    width: '100%', padding: '10px 16px', border: '1px solid var(--border-color)',
                    borderRadius: 'var(--border-radius)', fontSize: 14,
                    background: 'var(--bg-secondary)', color: 'var(--text-primary)',
                    outline: 'none', transition: 'all 0.2s'
                  }}
                  value={uploadData.label}
                  onChange={(e) => setUploadData({ ...uploadData, label: e.target.value })}
                  placeholder="e.g. Logo Design Brief"
                  onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(79,70,229,0.1)' }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.boxShadow = 'none' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>Project</label>
                <select
                  style={{
                    width: '100%', padding: '10px 16px', border: '1px solid var(--border-color)',
                    borderRadius: 'var(--border-radius)', fontSize: 14,
                    background: 'var(--bg-secondary)', color: 'var(--text-primary)',
                    outline: 'none', cursor: 'pointer'
                  }}
                  value={uploadData.project}
                  onChange={(e) => setUploadData({ ...uploadData, project: e.target.value })}
                  onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(79,70,229,0.1)' }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.boxShadow = 'none' }}
                >
                  <option value="">Select a project</option>
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>File</label>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '14px 20px', borderRadius: 'var(--border-radius)',
                border: '2px dashed var(--border-color)',
                background: 'var(--gray-50, #F9FAFB)', cursor: 'pointer',
                transition: 'all 0.2s'
              }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.background = 'rgba(79,70,229,0.05)' }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.background = 'var(--gray-50, #F9FAFB)' }}
                onClick={() => fileInputRef.current?.click()}
              >
                <span style={{ fontSize: 28 }}>📎</span>
                <div>
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                    {uploadData.file ? uploadData.file.name : 'Click to upload a file'}
                  </span>
                  <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
                    {uploadData.file ? `${(uploadData.file.size / 1024).toFixed(1)} KB` : 'PDF, images, or documents'}
                  </p>
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                style={{ display: 'none' }}
                onChange={(e) => setUploadData({ ...uploadData, file: e.target.files?.[0] || null })}
              />
            </div>
            <div>
              <button
                type="submit"
                disabled={uploading}
                style={{
                  padding: '12px 28px', border: 'none', borderRadius: 'var(--border-radius)', cursor: uploading ? 'not-allowed' : 'pointer',
                  fontSize: 14, fontWeight: 700, color: '#fff',
                  background: 'linear-gradient(135deg, #0D9488, #0F766E)',
                  boxShadow: '0 4px 14px rgba(13,148,136,0.35)',
                  opacity: uploading ? 0.7 : 1,
                  transition: 'all 0.2s', display: 'inline-flex', alignItems: 'center', gap: 8
                }}
                onMouseEnter={(e) => { if (!uploading) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(13,148,136,0.45)' } }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(13,148,136,0.35)' }}
              >
                {uploading ? (
                  <>
                    <span style={{
                      width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)',
                      borderTop: '2px solid #fff', borderRadius: '50%', display: 'inline-block',
                      animation: 'spin 0.6s linear infinite'
                    }} />
                    Uploading...
                  </>
                ) : (
                  <>📤 Upload Requirement</>
                )}
              </button>
            </div>
          </form>
          <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
      </div>
    </div>
  )
}
