import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/axios'

const s = {
  heading: {
    fontSize: 24,
    fontWeight: 800,
    color: '#111827',
    marginBottom: 4,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 28,
  },
  inputGroup: {
    position: 'relative',
    marginBottom: 20,
  },
  inputIcon: {
    position: 'absolute',
    left: 14,
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: 16,
    pointerEvents: 'none',
  },
  input: {
    width: '100%',
    padding: '12px 14px 12px 44px',
    border: '1px solid #E5E7EB',
    borderRadius: 10,
    fontSize: 14,
    background: '#F9FAFB',
    color: '#111827',
    outline: 'none',
    transition: 'all 0.2s ease',
    boxSizing: 'border-box',
  },
  inputFocused: {
    borderColor: '#4F46E5',
    boxShadow: '0 0 0 3px rgba(79,70,229,0.1)',
    background: '#fff',
  },
  submitBtn: (loading) => ({
    width: '100%',
    padding: '14px 24px',
    background: loading ? '#818CF8' : 'linear-gradient(135deg, #4F46E5, #3730A3)',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    fontSize: 15,
    fontWeight: 700,
    cursor: loading ? 'not-allowed' : 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: loading ? 'none' : '0 4px 14px rgba(79,70,229,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  }),
  backLink: {
    textAlign: 'center',
    marginTop: 24,
    fontSize: 14,
    color: '#6B7280',
  },
  backLinkA: {
    color: '#4F46E5',
    fontWeight: 700,
    textDecoration: 'none',
  },
  errorAlert: {
    background: '#FEF2F2',
    border: '1px solid #FECACA',
    borderRadius: 10,
    padding: '12px 16px',
    marginBottom: 16,
    fontSize: 13,
    color: '#991B1B',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  successAlert: {
    background: '#F0FDF4',
    border: '1px solid #BBF7D0',
    borderRadius: 10,
    padding: '12px 16px',
    marginBottom: 16,
    fontSize: 13,
    color: '#166534',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  spinner: {
    width: 18,
    height: 18,
    border: '2px solid rgba(255,255,255,0.3)',
    borderTop: '2px solid #fff',
    borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
  },
}

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)
  const [focusedField, setFocusedField] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim()) {
      setError('Please enter your email address')
      return
    }
    setError(null)
    setMessage(null)
    setLoading(true)
    try {
      const res = await api.post('/auth/forgot-password', { email })
      setMessage(res.data.message || 'Password reset link sent to your email')
      setEmail('')
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to send reset link')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 style={s.heading}><span role="img" aria-label="key">🔑</span> Forgot Password?</h1>
      <p style={s.subtitle}>Enter your email and we&apos;ll send you a reset link</p>

      {error && (
        <div style={s.errorAlert}>
          <span>❌</span> {error}
        </div>
      )}

      {message && (
        <div style={s.successAlert}>
          <span>✅</span> {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={s.inputGroup}>
          <span style={s.inputIcon}>📧</span>
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onFocus={() => setFocusedField('email')}
            onBlur={() => setFocusedField(null)}
            style={{
              ...s.input,
              ...(focusedField === 'email' ? s.inputFocused : {}),
            }}
            autoComplete="email"
          />
        </div>

        <button type="submit" style={s.submitBtn(loading)} disabled={loading}>
          {loading && <div style={s.spinner} />}
          {loading ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>

      <p style={s.backLink}>
        <Link to="/login" style={s.backLinkA}>← Back to Login</Link>
      </p>
    </div>
  )
}
