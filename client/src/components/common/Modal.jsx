import { useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'

const sizeMap = { sm: 400, md: 600, lg: 800 }

export default function Modal({ isOpen, onClose, title, children, footer, size = 'md' }) {
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') onClose?.()
  }, [onClose])

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen, handleKeyDown])

  if (!isOpen) return null

  const maxW = sizeMap[size] || 600

  return createPortal(
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16
    }}>
      <div
        onClick={onClose}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          animation: 'modal-fade-in 0.2s ease'
        }}
      />
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: maxW,
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--bg-card, #fff)',
        borderRadius: 'var(--border-radius-lg, 12px)',
        boxShadow: 'var(--shadow-xl, 0 20px 25px rgba(0,0,0,0.1))',
        animation: 'modal-slide-up 0.25s ease'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 24px 0',
          minHeight: 56
        }}>
          <h2 style={{
            margin: 0,
            fontSize: 18,
            fontWeight: 700,
            color: 'var(--text-primary, #111827)'
          }}>{title}</h2>
          <button
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              border: 'none',
              background: 'var(--gray-100, #F3F4F6)',
              borderRadius: '50%',
              cursor: 'pointer',
              fontSize: 18,
              lineHeight: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-secondary, #6B7280)',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--gray-200, #E5E7EB)'; e.currentTarget.style.color = 'var(--text-primary, #111827)' }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--gray-100, #F3F4F6)'; e.currentTarget.style.color = 'var(--text-secondary, #6B7280)' }}
          >×</button>
        </div>
        <div style={{
          padding: '20px 24px',
          overflowY: 'auto',
          flex: 1,
          color: 'var(--text-secondary, #4B5563)',
          fontSize: 14,
          lineHeight: 1.6
        }}>
          {children}
        </div>
        {footer && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 12,
            padding: '16px 24px',
            borderTop: '1px solid var(--border-color, #E5E7EB)'
          }}>
            {footer}
          </div>
        )}
      </div>
      <style>{`
        @keyframes modal-fade-in { from { opacity: 0 } to { opacity: 1 } }
        @keyframes modal-slide-up { from { opacity: 0; transform: translateY(20px) scale(0.96) } to { opacity: 1; transform: translateY(0) scale(1) } }
      `}</style>
    </div>,
    document.body
  )
}
