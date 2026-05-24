import { useState, useEffect, useCallback, useRef } from 'react'
import axios from '../utils/axios'
import { formatDate } from '../utils/helpers'
import Modal from '../components/common/Modal'
import Pagination from '../components/common/Pagination'
import Loader from '../components/common/Loader'
import EmptyState from '../components/common/EmptyState'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { toast } from '../components/common/Toast'

const categories = [
  { key: 'All', label: 'All', icon: '📁' },
  { key: 'document', label: 'Documents', icon: '📄' },
  { key: 'image', label: 'Images', icon: '🖼️' },
  { key: 'zip', label: 'ZIP', icon: '📦' },
  { key: 'other', label: 'Other', icon: '📁' }
]

const fileIcons = {
  'application/pdf': '📄',
  'image/jpeg': '🖼️',
  'image/png': '🖼️',
  'image/gif': '🖼️',
  'image/webp': '🖼️',
  'image/svg+xml': '🖼️',
  'application/zip': '📦',
  'application/x-zip-compressed': '📦',
  'application/x-rar-compressed': '📦',
  'application/gzip': '📦'
}

function getFileIcon(mimeType) { return fileIcons[mimeType] || '📁' }

function formatFileSize(bytes) {
  if (!bytes) return '—'
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  let size = bytes
  while (size >= 1024 && i < units.length - 1) { size /= 1024; i++ }
  return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

export default function Files() {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [projectFilter, setProjectFilter] = useState('')
  const [projects, setProjects] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [showUpload, setShowUpload] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const fileInputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)
  const [uploadData, setUploadData] = useState({
    file: null,
    category: 'document',
    project: ''
  })
  const [preview, setPreview] = useState(null)

  const fetchFiles = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 20 }
      if (categoryFilter !== 'All') params.category = categoryFilter
      if (projectFilter) params.project = projectFilter
      const res = await axios.get('/files', { params })
      setFiles(res.data.files || res.data.data || res.data.results || res.data || [])
      setTotalPages(res.data.totalPages || res.data.pages || 1)
      setTotalItems(res.data.total || res.data.totalItems || 0)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load files')
    } finally {
      setLoading(false)
    }
  }, [categoryFilter, projectFilter, page])

  useEffect(() => { fetchFiles() }, [fetchFiles])

  useEffect(() => {
    axios.get('/projects', { params: { limit: 200 } })
      .then(res => setProjects(res.data.projects || res.data.data || res.data.results || res.data || []))
      .catch(() => {})
  }, [])

  const handleFileSelect = (file) => {
    setUploadData(prev => ({ ...prev, file }))
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => setPreview(e.target.result)
      reader.readAsDataURL(file)
    } else {
      setPreview(null)
    }
  }

  const handleUpload = async () => {
    if (!uploadData.file) { toast.warning('Please select a file'); return }
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', uploadData.file)
      formData.append('category', uploadData.category)
      if (uploadData.project) formData.append('project', uploadData.project)
      const config = { headers: { 'Content-Type': 'multipart/form-data' } }
      await axios.post('/files/upload', formData, config)
      toast.success('File uploaded successfully 📤')
      setShowUpload(false)
      setUploadData({ file: null, category: 'document', project: '' })
      setPreview(null)
      fetchFiles()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload file')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await axios.delete(`/files/${deleteTarget._id}`)
      toast.success('File deleted 🗑️')
      setDeleteTarget(null)
      fetchFiles()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete file')
    }
  }

  const handleDownload = async (file) => {
    try {
      const res = await axios.get(`/files/${file._id}/download`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', file.originalName || file.name || 'download')
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast.success('File downloaded 📥')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to download file')
    }
  }

  const handleDragOver = (e) => { e.preventDefault(); setDragOver(true) }
  const handleDragLeave = (e) => { e.preventDefault(); setDragOver(false) }
  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) handleFileSelect(droppedFile)
  }

  const categoryFileCounts = files.reduce((acc, f) => {
    const cat = f.category || 'other'
    acc[cat] = (acc[cat] || 0) + 1
    return acc
  }, {})
  categoryFileCounts['All'] = files.length

  return (
    <div>
      <div style={{
        background: 'linear-gradient(135deg, #065F46, #059669)',
        borderRadius: 'var(--border-radius-lg, 16px)',
        padding: '28px 32px',
        marginBottom: 28,
        boxShadow: '0 8px 32px rgba(5,150,105,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
            📎 Files
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: 'rgba(255,255,255,0.75)' }}>
            Manage your project files and documents
          </p>
        </div>
        <button onClick={() => setShowUpload(true)}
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
        >📤 Upload File</button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <button key={cat.key} onClick={() => { setCategoryFilter(cat.key); setPage(1) }}
              style={{
                padding: '8px 18px',
                border: 'none',
                borderRadius: 999,
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: categoryFilter === cat.key ? 700 : 500,
                background: categoryFilter === cat.key
                  ? 'linear-gradient(135deg, #059669, #10B981)'
                  : 'var(--gray-100, #F3F4F6)',
                color: categoryFilter === cat.key ? '#fff' : 'var(--text-secondary, #6B7280)',
                transition: 'all 0.2s ease',
                boxShadow: categoryFilter === cat.key ? '0 4px 12px rgba(5,150,105,0.35)' : 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
              onMouseEnter={(e) => { if (categoryFilter !== cat.key) e.currentTarget.style.background = 'var(--gray-200, #E5E7EB)' }}
              onMouseLeave={(e) => { if (categoryFilter !== cat.key) e.currentTarget.style.background = 'var(--gray-100, #F3F4F6)' }}
            >
              {cat.icon} {cat.label}
              {categoryFileCounts[cat.key] > 0 && (
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: 20,
                  height: 20,
                  padding: '0 6px',
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 700,
              background: categoryFilter === cat.key ? 'rgba(255,255,255,0.25)' : 'var(--gray-200, #E5E7EB)',
              color: categoryFilter === cat.key ? '#fff' : 'var(--text-secondary, #6B7280)'
            }}>{categoryFileCounts[cat.key]}</span>
              )}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: 'auto', position: 'relative' }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 14, pointerEvents: 'none' }}>📋</span>
          <select value={projectFilter} onChange={(e) => { setProjectFilter(e.target.value); setPage(1) }}
            style={{
              padding: '10px 14px 10px 38px',
              border: '1px solid var(--border-color, #E5E7EB)',
              borderRadius: 'var(--border-radius, 8px)',
              fontSize: 14,
              background: 'var(--bg-card, #fff)',
              color: 'var(--text-primary, #111827)',
              outline: 'none',
              cursor: 'pointer',
              minWidth: 160,
              appearance: 'none'
            }}
          >
            <option value="">All Projects</option>
            {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <Loader size="lg" />
      ) : files.length === 0 ? (
        <EmptyState
          icon="📎"
          title="No files found"
          message="Upload your first file to get started!"
          action={{ label: '📤 Upload File', onClick: () => setShowUpload(true) }}
        />
      ) : (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: 16
          }}>
            {files.map(file => (
              <div key={file._id} style={{
                background: 'var(--bg-card, #fff)',
                borderRadius: 'var(--border-radius-lg, 12px)',
                padding: '20px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                border: '1px solid var(--border-color, #E5E7EB)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative'
              }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.1)' }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)' }}
              >
                <div style={{ fontSize: 48, textAlign: 'center', marginBottom: 12, lineHeight: 1 }}>
                  {getFileIcon(file.mimeType || file.type)}
                </div>
                <p style={{
                  margin: '0 0 8px',
                  fontSize: 14,
                  fontWeight: 600,
                  color: 'var(--text-primary, #111827)',
                  textAlign: 'center',
                  wordBreak: 'break-word',
                  lineHeight: 1.3
                }}>
                  {file.originalName || file.name || 'Unnamed File'}
                </p>
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 12,
                  fontSize: 12,
                  color: 'var(--text-muted, #9CA3AF)',
                  marginBottom: 4
                }}>
                  <span>📦 {formatFileSize(file.size || file.fileSize)}</span>
                  {file.category && <span>{file.category === 'document' ? '📄' : file.category === 'image' ? '🖼️' : file.category === 'zip' ? '📦' : '📁'} {file.category.charAt(0).toUpperCase() + file.category.slice(1)}</span>}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted, #9CA3AF)', textAlign: 'center', marginBottom: 14 }}>
                  📅 {formatDate(file.createdAt || file.uploadDate)}
                </div>
                <div style={{ marginTop: 'auto', display: 'flex', gap: 8 }}>
                  <button onClick={() => handleDownload(file)}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #4F46E5, #3730A3)',
                      borderRadius: 'var(--border-radius, 8px)',
                      cursor: 'pointer',
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#fff',
                      transition: 'all 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)' }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)' }}
                  >📥 Download</button>
                  <button onClick={() => setDeleteTarget(file)}
                    style={{
                      padding: '8px 12px',
                      border: '1px solid #FCA5A5',
                      background: 'transparent',
                      borderRadius: 'var(--border-radius, 8px)',
                      cursor: 'pointer',
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#EF4444',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = '#FEF2F2' }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
                  >🗑️</button>
                </div>
              </div>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} totalItems={totalItems} onPageChange={setPage} />
        </>
      )}

      <Modal isOpen={showUpload} onClose={() => { setShowUpload(false); setUploadData({ file: null, category: 'document', project: '' }); setPreview(null) }}
        title="📤 Upload File" size="md"
        footer={
          <>
            <button onClick={() => { setShowUpload(false); setUploadData({ file: null, category: 'document', project: '' }); setPreview(null) }}
              style={{
                padding: '10px 20px', border: '1px solid var(--border-color, #E5E7EB)',
                background: 'var(--bg-card, #fff)', borderRadius: 'var(--border-radius, 8px)',
                cursor: 'pointer', fontSize: 14, fontWeight: 500, color: 'var(--text-primary, #111827)',
                transition: 'all 0.15s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--gray-50, #F9FAFB)' }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--bg-card, #fff)' }}
            >Cancel</button>
            <button onClick={handleUpload} disabled={uploading || !uploadData.file}
              style={{
                padding: '10px 28px', border: 'none',
                background: 'linear-gradient(135deg, #059669, #10B981)',
                borderRadius: 'var(--border-radius, 8px)', cursor: (uploading || !uploadData.file) ? 'not-allowed' : 'pointer',
                fontSize: 14, fontWeight: 600, color: '#fff',
                opacity: (uploading || !uploadData.file) ? 0.7 : 1, transition: 'all 0.15s',
                display: 'flex', alignItems: 'center', gap: 8
              }}
            >
              {uploading ? '⏳ Uploading...' : '📤 Upload'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${dragOver ? '#059669' : 'var(--border-color, #E5E7EB)'}`,
              borderRadius: 'var(--border-radius, 12px)',
              padding: '40px 20px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              background: dragOver ? 'rgba(5,150,105,0.05)' : 'var(--gray-50, #F9FAFB)'
            }}
          >
            {preview ? (
              <img src={preview} alt="Preview" style={{ maxHeight: 160, maxWidth: '100%', borderRadius: 8, marginBottom: 12, objectFit: 'contain' }} />
            ) : (
              <div style={{ fontSize: 56, marginBottom: 12, lineHeight: 1 }}>📂</div>
            )}
            <p style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 600, color: 'var(--text-primary, #111827)' }}>
              {uploadData.file ? uploadData.file.name : 'Drop files here or click to browse'}
            </p>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted, #9CA3AF)' }}>
              Supports: PDF, Images, ZIP, DOC (max 50MB)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,.svg,.zip,.rar,.doc,.docx"
              onChange={(e) => handleFileSelect(e.target.files[0])}
              style={{ display: 'none' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary, #6B7280)', marginBottom: 6 }}>
              📂 Category
            </label>
            <select value={uploadData.category} onChange={(e) => setUploadData(prev => ({ ...prev, category: e.target.value }))}
              style={{
                width: '100%', padding: '10px 14px', border: '1px solid var(--border-color, #E5E7EB)',
                borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: 'var(--bg-card, #fff)',
                color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
              }}
            >
              <option value="document">📄 Document</option>
              <option value="image">🖼️ Image</option>
              <option value="zip">📦 ZIP Archive</option>
              <option value="other">📁 Other</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary, #6B7280)', marginBottom: 6 }}>
              📋 Project (optional)
            </label>
            <select value={uploadData.project} onChange={(e) => setUploadData(prev => ({ ...prev, project: e.target.value }))}
              style={{
                width: '100%', padding: '10px 14px', border: '1px solid var(--border-color, #E5E7EB)',
                borderRadius: 'var(--border-radius, 8px)', fontSize: 14, background: 'var(--bg-card, #fff)',
                color: 'var(--text-primary, #111827)', outline: 'none', boxSizing: 'border-box'
              }}
            >
              <option value="">No project</option>
              {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>

          {uploadData.file && (
            <div style={{
              padding: '12px 16px',
              background: '#ECFDF5',
              borderRadius: 'var(--border-radius, 8px)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              fontSize: 13,
              color: '#065F46'
            }}>
              <span style={{ fontSize: 24 }}>✅</span>
              <div>
                <strong>{uploadData.file.name}</strong>
                <span style={{ marginLeft: 8, color: '#059669' }}>({formatFileSize(uploadData.file.size)})</span>
              </div>
            </div>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete File?"
        message={`Are you sure you want to delete "${deleteTarget?.originalName || deleteTarget?.name || 'this file'}"? This action cannot be undone.`}
        confirmText="🗑️ Delete"
        confirmClass="danger"
      />
    </div>
  )
}
