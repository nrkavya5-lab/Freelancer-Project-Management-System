import { useState } from 'react'
import Modal from './Modal'

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure?',
  confirmText = 'Confirm',
  confirmClass = 'primary'
}) {
  const [loading, setLoading] = useState(false)

  const handleConfirm = async () => {
    setLoading(true)
    try {
      await onConfirm()
    } catch {
      // promise rejection handled by caller
    } finally {
      setLoading(false)
      onClose()
    }
  }

  const isDanger = confirmClass === 'danger'

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="" size="sm"
      footer={
        <>
          <button
            onClick={onClose}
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
          <button
            onClick={handleConfirm}
            disabled={loading}
            style={{
              padding: '10px 24px',
              border: 'none',
              background: isDanger
                ? 'linear-gradient(135deg, #EF4444, #DC2626)'
                : 'linear-gradient(135deg, var(--primary, #4F46E5), var(--primary-dark, #3730A3))',
              borderRadius: 'var(--border-radius, 8px)',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: 14,
              fontWeight: 600,
              color: '#fff',
              opacity: loading ? 0.7 : 1,
              transition: 'all 0.15s',
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}
          >
            {loading ? (
              <span style={{
                width: 16,
                height: 16,
                border: '2px solid rgba(255,255,255,0.3)',
                borderTop: '2px solid #fff',
                borderRadius: '50%',
                display: 'inline-block',
                animation: 'spin 0.6s linear infinite'
              }} />
            ) : null}
            {confirmText}
          </button>
        </>
      }
    >
      <div style={{ textAlign: 'center', padding: '8px 0' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>
          {isDanger ? '⚠️' : 'ℹ️'}
        </div>
        <h3 style={{
          margin: '0 0 8px',
          fontSize: 18,
          fontWeight: 700,
          color: 'var(--text-primary, #111827)'
        }}>{title}</h3>
        <p style={{
          margin: 0,
          fontSize: 14,
          color: 'var(--text-secondary, #6B7280)',
          lineHeight: 1.6
        }}>{message}</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </Modal>
  )
}
